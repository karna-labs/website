# Running KARNA OS in QEMU

This page covers starting the built image in the emulator, what you see when it boots, where the device keeps its data, how to leave, the scripts that drive the device from your terminal, and what the emulator does not have.

QEMU is the only place KARNA OS runs today. Nothing has yet run on a phone.

## Start the device

Build the image first ([build.md](build.md)). Then, from the top folder of the clone, `karna`:

```bash
make run
```

`make run` starts `core/scripts/run-qemu.sh`. It opens the device screen in a window and gives you a root shell on the device's serial console in the terminal you started it from.

The virtual device is an ARM64 machine (QEMU's `virt`) with four processors, 2 GB of memory, a 540x960 screen, a keyboard, a pointer and a wired network. On an Apple Silicon Mac it runs on the host's processor through the Hypervisor framework (`hvf`). On other hosts the default is software emulation (`tcg`).

The script reads these environment variables:

| Variable | Meaning | Default |
|---|---|---|
| `KARNA_ACCEL` | `hvf`, `kvm` or `tcg` | `hvf` on Apple Silicon, otherwise `tcg` |
| `KARNA_DISPLAY` | `window` or `none` | `window` |
| `KARNA_IMAGES` | The directory holding `Image`, `boot.cpio.gz` and `system.img` | `core/out/images` |
| `KARNA_DATA` | The device's data disk | `core/out/data.img` |
| `KARNA_SSH_PORT` | The port on your machine that `core/scripts/shell.sh` connects to | `2222` |
| `KARNA_KERNEL_ARGS` | Extra words for the kernel command line | none |
| `KARNA_QEMU_ARGS` | Extra arguments appended to the QEMU command line | none |

## What you see

The terminal shows the kernel starting, the boot stage checking and choosing a system slot, and then the project's init bringing up the services. These lines are from a boot of the image, trimmed:

```text
Run /init as init process
karna-boot: slot b is not verified: it holds no system
karna-boot: starting slot a, system version 20261130120354
karna-init: KARNA OS init starting
karna-init: bus: started (pid 96)
karna-init: system: started (pid 97)
karna-busd: listening on /run/karna/bus.sock
karna-system: serving in.karna.system
karna-settings: serving in.karna.settings
karna-notifications: serving in.karna.notifications
karna-files: serving in.karna.files
karna-assistantd: using model qwen2.5-0.5b-instruct-q4_k_m.gguf
karna-appd: 11 apps installed
karna-appd: home screen started from /usr/lib/karna/apps/karna_home
```

The line that names a model appears only if you fetched one before building. Without a model the assistant service reports that none was found and that the assistant is unavailable.

In the window:

1. **First start.** On a fresh device the home screen asks for a language before anything else. The list shows each of the system's languages in its own script. Your choice becomes the system language at once and can be changed later in Settings.
2. **The home screen.** A sky that follows the time of day, with the time and the date. Below it is a dark ground with a dial of apps, example requests, an **All apps** chip that opens the app drawer, and a command bar. Typing in the command bar asks the assistant.

Every app has the same ground at the bottom of its screen, with Back and Home.

## The data disk

The device keeps everything it remembers in one file, `core/out/data.img`: installed apps, app data, settings, notes and shared files. The file is created empty on first use, formatted by the device on its first boot, and kept across image rebuilds. It is a sparse file of 1 GB, so it takes no space until the device writes to it.

Beside it are the two system slots, `core/out/data.system-a.img` and `core/out/data.system-b.img`, and the record of which one to start, `core/out/data.boot.img`. When the built image is not the one last put in slot A, `make run` puts the new build in slot A and starts that. A system update is written to the slot that is not running.

To start again with a factory-fresh device, power the device off and delete the file:

```bash
rm core/out/data.img
```

The next `make run` creates a new one, resets the slots and the record with it, and the language chooser appears again.

## Leaving the emulator

In the serial console, power the device off:

```bash
karnactl poweroff
```

Or press Ctrl-A, then X, which stops QEMU at once.

## Driving the device from scripts

With the device running, these scripts in `core/scripts/` act on it from a second terminal. They find their own repository, so they work from any folder; the examples below are run from the top folder of the clone. Coordinates are in screen pixels; the screen is 540 wide and 960 high.

| Script | What it does |
|---|---|
| `shell.sh` | Opens an interactive root shell on the device over SSH. With arguments, runs one command and returns its output. It works with images built on this machine, because the build installs this checkout's developer key into the image. |
| `screenshot.sh [file.png]` | Saves the device screen as a PNG. The default file is `core/out/screenshot.png`. |
| `tap.sh <x> <y>` | Taps the screen at that point, as a finger would. |
| `swipe.sh <x1> <y1> <x2> <y2> [milliseconds]` | Drags a finger across the screen. The drag takes 300 ms unless a time is given. Useful for turning the dial or pulling the shade down. |
| `type.sh "text"` | Types text on the device's hardware keyboard, into whatever field has focus. Tap the field first with `tap.sh`. Lower-case letters, digits, spaces and common punctuation are supported. With `--enter` it presses Enter afterwards. |
| `install-app.sh <name>` | Builds `apps/<name>`, packages and signs it with the developer key, and installs it on the running device. An app that is already installed is updated in place and keeps its data. `--no-build <name>` installs the bundle already in `core/out/apps`. `--remove <app-id>` uninstalls an app, for example `in.karna.notes`. |
| `make-update.sh [file.ksu]` | Makes a signed system update from the sealed image of the last build. The default file is `core/out/update.ksu`. Apply it with `./core/scripts/shell.sh karna-update apply - < core/out/update.ksu` and restart the device. |
| `push-file.sh <file> [folder]` | Copies a file from your computer into the device's shared storage, where apps such as Files and Gallery find it. Without a folder it goes into `Pictures`; a named folder such as `Documents` or `Pictures/Trip` is created if it is missing. An app that is open shows the file after it is reopened. |

Examples:

```bash
./core/scripts/shell.sh karna-busctl call in.karna.system info
```

```bash
./core/scripts/screenshot.sh core/out/home.png
```

```bash
./core/scripts/install-app.sh karna_notes
```

```bash
./core/scripts/shell.sh "karna-busctl call in.karna.assistant ask '{\"text\": \"open the clock\"}'"
```

`karna-busctl` is the bus's command-line client on the device. From the root shell it can call any method of any service, because root passes every permission check. See [architecture.md](architecture.md#the-service-bus).

> The serial console is a root shell with no login, and the SSH server accepts the developer key of the machine that built the image. Both exist because these are development images, and root is outside the security model. See [security.md](security.md#known-limits).

## What the emulator does not have

| Missing | What it means |
|---|---|
| GPU acceleration | Graphics are rendered in software. QEMU on macOS has no GPU passthrough. GPU-accelerated rendering is **Planned**, with hardware. |
| A touch screen | The pointer is a mouse-style tablet device, so a cursor is drawn. A touch device comes with real hardware (**Planned**). |
| Sound | There is no audio on the device, so there is no voice input or output (**Planned**). |
| A modem | No calls, messages or mobile data (**Planned**). |
| Camera, location, battery | None of these exist in the emulator, and the system has no handling for them yet (**Planned**). |

## Next

- How the parts you just saw fit together: [architecture.md](architecture.md).
- What the assistant in the command bar can do: [ai.md](ai.md).
