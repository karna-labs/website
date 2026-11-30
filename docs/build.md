# Building KARNA OS

This page covers the prerequisites, where the commands are run, the build commands and how they relate, what the build produces, how to rebuild after a change, and how to run the tests.

The build produces an image for the emulator (QEMU). Nothing has yet run on a phone, and there is no build for one.

## Prerequisites

KARNA OS is kept in four repositories: `karna`, the main one, which holds `core` (the system and the SDK), `apps` (the eleven apps) and `website` as submodules. Clone the main repository with its submodules first. One command gets everything.

```bash
git clone --recurse-submodules {{repo:main}}
```

The clone is a folder named `karna`. The commands on this page are run from it.

```bash
cd karna
```

In a clone made without the submodules, `make setup` fetches them afterwards. It runs `git submodule update --init`.

On macOS (Apple Silicon), install Colima, Docker and QEMU:

```bash
brew install colima docker qemu
```

Start the container runtime:

```bash
colima start --cpu 6 --memory 8 --disk 60
```

Buildroot does not run on macOS and needs a case-sensitive file system, so on a Mac the image is built inside a Linux container (`core/tools/builder`). The apps are built in a second container that holds Flutter (`core/tools/flutter-builder`). Flutter is not installed on your machine.

> The scripts also call a few programs on the host itself. `core/scripts/build.sh` runs `ssh-keygen` and `cargo` to create the developer keys, and `cargo` after every build to seal the system image; `make test` runs `cargo test`, and the scripts that drive the device use `ssh`, `python3` and `nc`. The Rust workspace in `core/services/` asks for Rust 1.82 or newer.

### The assistant's model (optional)

```bash
./core/scripts/fetch-model.sh
```

This downloads the language model the assistant uses, about 470 MB, into `core/out/models`. The download resumes if it is interrupted. The next image build installs the model into the image.

Without it the build still succeeds and the image has no model, so the assistant cannot answer questions. The assistant service still recognises its three kinds of device command (open an app, change the theme, change the language), which are matched by rule without the model. See [ai.md](ai.md).

## Where the commands are run

The folder a clone makes:

```text
karna/           the main repository
├── core/        the core repository: services, SDK packages, image, scripts, build containers
│   ├── scripts/ the build, run and test scripts
│   └── out/     everything the build writes; not tracked
├── apps/        the apps repository: one folder for each app
├── website/     the website repository
└── Makefile     drives everything from the top
```

The `make` targets are run from the top folder, `karna`. Each one hands over to the Makefile of the core repository, which finds the apps in the folder beside it. The scripts are in `core/scripts/`; they find their own repository, so they work from any folder, and this page writes them as run from the top. The build writes its output into `core/out/`.

| Command | What it does |
|---|---|
| `make help` | Lists every target. `make` by itself does the same. |
| `make setup` | Fetches `core`, `apps` and `website` at the commits the main repository records. |
| `make status` | Prints each repository's branch and commit, and whether it has uncommitted changes. |

## The build commands

```bash
make all
```

`make all` builds every app and then the image that ships them. It is the same as running the two commands below in order.

| Command | What it does |
|---|---|
| `make apps` | Builds every app in `apps/` into `core/out/apps`, one bundle per app. |
| `make image` | Builds the kernel, the boot stage and the system, and seals the system, from the services and from the app builds that are in `core/out/apps`. |
| `make all` | `make apps`, then `make image`. |

The image packs whatever app builds are in `core/out/apps` at the time. It does not build the apps itself. After you change an app or a shared Dart package, build the apps again before the image, or use `make all`.

The first `make image` downloads Buildroot and compiles a toolchain, LLVM and the kernel. Expect one to two hours. Later builds only rebuild what changed.

The first build also creates four developer keys in `core/out/dev`, which is not tracked: an SSH key that lets `core/scripts/shell.sh` log in to images built on this machine, a package key that signs the apps you install with `core/scripts/install-app.sh`, an update key that signs the system updates you make with `core/scripts/make-update.sh`, and a sealing key that signs the seal of each system image, which the boot stage checks before it starts one. The public half of each is built into the image, and that of the sealing key into the boot stage as well.

## What the build produces

Everything is written under `core/out/`.

| File | What it is |
|---|---|
| `core/out/images/Image` | The Linux kernel for ARM64 (12 MB). |
| `core/out/images/boot.cpio.gz` | The boot stage (1 MB): the first program the kernel runs. It checks the seals of the two system slots and chooses which one to start. |
| `core/out/images/system.img` | The system as a device holds it: `rootfs.ext4`, then its seal and the hashes of its blocks (2 GB). |
| `core/out/images/rootfs.ext4` | The system as an ext4 image, before it is sealed (2 GB): services, apps, fonts, the assistant's model. No device runs this file. |
| `core/out/images/system-version` | The version of the system in the image, which an update must raise. |
| `core/out/data.img` | The device's own data as an ext4 image (1 GB): settings, notes, shared files, installed apps. It is made on first run, not by the build, and is kept across rebuilds. |
| `core/out/data.system-a.img` | System slot A: a copy of `system.img`, replaced whenever a new build is there. Made on first run. |
| `core/out/data.system-b.img` | System slot B, empty until a system update is written to it. Made on first run. |
| `core/out/data.boot.img` | Boot control: which slot to start (1 MB). Made on first run. |
| `core/out/apps/<name>` | The build of one app, which the image build copies into the system. |
| `core/out/packages/<name>.kpk` | A signed app package, written when you install an app with `core/scripts/install-app.sh`. |

An app package is a `.kpk` file: a signed archive of the app's manifest and program, about 21 MB. There is no single installer file. For a phone the same content would be repackaged as the partition images its bootloader expects; that is **Planned**.

## Rebuilding after changes

| You changed | Run |
|---|---|
| A system service (`core/services/`) | `make image` |
| An app (`apps/`) or a shared Dart package (`core/packages/`) | `make all` |
| One app, with the device running | `./core/scripts/install-app.sh <name>` |

`./core/scripts/install-app.sh <name>` builds one app, signs it and installs or updates it on the running device without rebuilding the image. See [run-qemu.md](run-qemu.md#driving-the-device-from-scripts).

To build one app without installing it:

```bash
./core/scripts/build-app.sh karna_notes
```

[contributing.md](contributing.md#which-repository-a-change-belongs-in) says which repository a change belongs in. The app guide, `core/docs/apps.md`, describes how an app is written, translated, tested and built.

## Troubleshooting

After changing toolchain options, discard the build output and build from scratch. Downloads are kept.

```bash
./core/scripts/build.sh clean
```

If a package fails because a library it uses was built before one of that library's optional dependencies was added, rebuild that library. Replace `<package>` with the library's Buildroot package name:

```bash
./core/scripts/build.sh <package>-dirclean
```

If a script reports `docker not found`, the container runtime is not installed or not started. See [Prerequisites](#prerequisites).

## Building on a Linux host

On a Linux host, `make image` builds directly without a container. Build state (Buildroot, its downloads and its output) is kept in `core/.work`, inside the core repository's folder, unless you set `KARNA_WORK` to another directory. That directory must be on a case-sensitive file system.

`make apps` uses the Flutter container on every host, so Docker is still needed.

`core/tools/builder/Dockerfile` lists the packages the build container installs on Debian 12. A Linux host that builds directly needs the same tools.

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
./core/scripts/test.sh rust
```

```bash
./core/scripts/test.sh dart
```

### `make boot-test`

```bash
make boot-test
```

This boots the built image in QEMU on a device of its own (`core/out/boot-test-data.img` and the slot and record files beside it), so it never touches your device's data and also exercises the first boot. It needs the image and the apps to be built, no other virtual device running, about 8 GB of free disk space, Python 3, and Docker or `debugfs` to change the test images.

It checks the running system:

- the system partition is read-only;
- every service is up, and no process can become root with a set-user-id program;
- apps launch and are confined, and each app's memory and processor time are limited;
- an app without a permission is refused, and can ask the person for it;
- settings, notifications and shared files work;
- a file can be handed to one app;
- the screen locks and unlocks with a PIN;
- the assistant acts on commands in several languages;
- a signed update installs and a tampered package is refused;
- a package file in Downloads installs by the rules: an older version, a file changed since it was listed, a link and an unknown publisher are refused, and an approval is kept or asked for again as it should be;
- a system slot that has no init, or whose home screen never starts, is given up on, and the device goes back to the other slot;
- a system that is not sealed, is sealed with another key, or has a changed seal, hash or block is not started, and with none that can be verified the device starts nothing;
- a signed, newer system update is written, started and kept; one with another key, an older version, damage, or stopped half-way is not;
- the device powers off cleanly.

Neither command runs in continuous integration, because the boot test needs a built image, which takes a long time to make, and QEMU. Both are run by hand. Continuous integration of the `core` repository is **Implemented**: on every push and pull request, GitHub Actions runs the Rust services' tests with no compiler warnings allowed, the SDK packages' checks and the translation check. Continuous integration of the `apps` repository is **Planned**.

## Next

Run what you built: [run-qemu.md](run-qemu.md).
