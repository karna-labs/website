# Building KARNA OS

This page covers the prerequisites, the build commands and how they relate, what the build produces, how to rebuild after a change, and how to run the tests.

The build produces an image for the emulator (QEMU). Nothing has yet run on a phone, and there is no build for one.

## Prerequisites

Clone the KARNA OS repository first:

```bash
git clone https://github.com/kajeevan025/karna-os.git
cd karna-os
```

On macOS (Apple Silicon), install Colima, Docker and QEMU:

```bash
brew install colima docker qemu
```

Start the container runtime:

```bash
colima start --cpu 6 --memory 8 --disk 60
```

Buildroot does not run on macOS and needs a case-sensitive file system, so on a Mac the image is built inside a Linux container (`tools/builder`). The apps are built in a second container that holds Flutter (`tools/flutter-builder`). Flutter is not installed on your machine.

> The scripts also call a few programs on the host itself. `scripts/build.sh` runs `ssh-keygen` and `cargo` once to create the developer keys, `make test` runs `cargo test`, and the scripts that drive the device use `ssh`, `python3` and `nc`. The Rust workspace in `services/` asks for Rust 1.82 or newer.

### The assistant's model (optional)

```bash
./scripts/fetch-model.sh
```

This downloads the language model the assistant uses, about 470 MB, into `out/models`. The download resumes if it is interrupted. The next image build installs the model into the image.

Without it the build still succeeds and the image has no model, so the assistant cannot answer questions. The assistant service still recognises its three kinds of device command (open an app, change the theme, change the language), which are matched by rule without the model. See [ai.md](ai.md).

## The build commands

```bash
make all
```

`make all` builds every app and then the image that ships them. It is the same as running the two commands below in order.

| Command | What it does |
|---|---|
| `make apps` | Builds every app in `apps/` into `out/apps`, one bundle per app. |
| `make image` | Builds the kernel and the root file system from the services and from the app builds that are in `out/apps`. |
| `make all` | `make apps`, then `make image`. |

The image packs whatever app builds are in `out/apps` at the time. It does not build the apps itself. After you change an app or a shared Dart package, build the apps again before the image, or use `make all`.

The first `make image` downloads Buildroot and compiles a toolchain, LLVM and the kernel. Expect one to two hours. Later builds only rebuild what changed.

The first build also creates two developer keys in `out/dev`, which is not tracked: an SSH key that lets `scripts/shell.sh` log in to images built on this machine, and a package key that signs the apps you install with `scripts/install-app.sh`. The public half of each is built into the image.

## What the build produces

| File | What it is |
|---|---|
| `out/images/Image` | The Linux kernel for ARM64 (12 MB). |
| `out/images/rootfs.ext4` | The whole system as an ext4 image, mounted read-only (2 GB): services, apps, fonts, the assistant's model. |
| `out/data.img` | The device's own data as an ext4 image (1 GB): settings, notes, shared files, installed apps. It is made on first run, not by the build, and is kept across rebuilds. |
| `out/apps/<name>` | The build of one app, which the image build copies into the system. |
| `out/packages/<name>.kpk` | A signed app package, written when you install an app with `scripts/install-app.sh`. |

An app package is a `.kpk` file: a signed archive of the app's manifest and program, about 21 MB. There is no single installer file. For a phone the same content would be repackaged as the partition images its bootloader expects; that is **Planned**.

## Rebuilding after changes

| You changed | Run |
|---|---|
| A system service (`services/`) | `make image` |
| An app (`apps/`) or a shared Dart package (`packages/`) | `make all` |
| One app, with the device running | `./scripts/install-app.sh <name>` |

`./scripts/install-app.sh <name>` builds one app, signs it and installs or updates it on the running device without rebuilding the image. See [run-qemu.md](run-qemu.md#driving-the-device-from-scripts).

To build one app without installing it:

```bash
./scripts/build-app.sh karna_notes
```

## Troubleshooting

After changing toolchain options, discard the build output and build from scratch. Downloads are kept.

```bash
./scripts/build.sh clean
```

If a package fails because a library it uses was built before one of that library's optional dependencies was added, rebuild that library. Replace `<package>` with the library's Buildroot package name:

```bash
./scripts/build.sh <package>-dirclean
```

If a script reports `docker not found`, the container runtime is not installed or not started. See [Prerequisites](#prerequisites).

## Building on a Linux host

On a Linux host, `make image` builds directly without a container. Build state (Buildroot, its downloads and its output) is kept in `.work` inside the repository unless you set `KARNA_WORK` to another directory. That directory must be on a case-sensitive file system.

`make apps` uses the Flutter container on every host, so Docker is still needed.

`tools/builder/Dockerfile` lists the packages the build container installs on Debian 12. A Linux host that builds directly needs the same tools.

## Tests

### `make test`

```bash
make test
```

This runs everything that does not need a running device:

- the tests of the Rust services, and a check that they build without warnings;
- the service definitions shipped in the image, validated by `karna-init --check`;
- the translations: every language has every text, with the same placeholders;
- for every Dart package and app, the formatter, the analyzer and the tests, in the Flutter container.

It lists what failed at the end and exits non-zero if anything did. To run one half:

```bash
./scripts/test.sh rust
```

```bash
./scripts/test.sh dart
```

### `make boot-test`

```bash
make boot-test
```

This boots the built image in QEMU on a blank data disk of its own (`out/boot-test-data.img`), so it never touches your device's data and also exercises the first boot. It needs the image and the apps to be built, and no other virtual device running.

It checks the running system:

- the system partition is read-only;
- every service is up;
- apps launch and are confined;
- an app without a permission is refused;
- settings, notifications and shared files work;
- a file can be handed to one app;
- the screen locks and unlocks with a PIN;
- the assistant acts on commands in several languages;
- a signed update installs and a tampered package is refused;
- the device powers off cleanly.

Continuous integration on the repository is **Planned**. Today both commands are run by hand.

## Next

Run what you built: [run-qemu.md](run-qemu.md).
