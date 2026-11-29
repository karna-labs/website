# Getting started

This page says what KARNA OS is, what exists today and what does not, what you need to build it, and the shortest path from a clone of the repository to a running system.

## What KARNA OS is

KARNA OS is an operating system for phones. It is built on the Linux kernel with a user space of its own: its own init, service bus, system services, app model, package format, SDK and interface. It is not Android and it is not based on AOSP. There is no Android runtime and no Android hardware layer in it. The name stands for Knowledgeable AI for Responsive Needs & Assistance.

The project is at an early stage. What exists is a developer preview that runs in an emulator, and it is not ready for public use. Everything this documentation marks as **Implemented** runs today in QEMU, emulating an ARM64 device on an Apple Silicon Mac or a Linux host. Nothing has yet run on a phone.

## How status is marked

Every capability in this documentation carries one of four words.

| Word | Meaning |
|---|---|
| **Implemented** | It runs today in the emulator (QEMU). |
| **In development** | Work on it has started and is not finished. |
| **Planned** | It is intended and not built. |
| **Research** | An idea only. Nothing is built and nothing is promised. |

## What exists today and what does not

| Area | Status | Notes |
|---|---|---|
| Boot to a home screen in QEMU | **Implemented** | Linux 6.12 for ARM64, the project's own init as process 1, a read-only system partition and a separate data partition. |
| Service bus | **Implemented** | Apps reach the system only through a bus that checks a permission on every call. |
| System services | **Implemented** | System, settings, notifications, app manager, shared files and assistant, written in Rust. |
| Interface | **Implemented** | A home screen, an app drawer, a notification shade, a lock screen and eleven apps, written in Flutter. |
| App packages | **Implemented** | Signed `.kpk` packages install, update and uninstall on a running device. |
| App confinement | **Implemented** | Each app is its own Linux user in its own view of the files, processes and network. |
| Assistant | **Implemented** | A small language model on the device. It opens apps and changes the theme or the language, and answers questions in English. |
| Languages | **Implemented** | 23 languages. English and Kannada were written by the project; the other 21 are draft translations awaiting review by native speakers. |
| Installing a package file from the interface | **In development** | The app manager's side is being written. Today packages reach the device through the developer connection. |
| A prompt when an app first needs a permission | **Planned** | Today permissions are approved with switches in the Apps app. |
| Sound and voice | **Planned** | The device has no audio. |
| System updates, verified boot, disk encryption | **Planned** | See [security.md](security.md#known-limits). |
| The project's own compositor, an app switcher | **Planned** | The current compositor is an interim one. |
| A phone: display, touch, Wi-Fi, battery, modem, calls, messages, camera | **Planned** | The system has only run in the emulator. |
| A microkernel or seL4-style foundation | **Research** | See [architecture.md](architecture.md#long-term-research-direction). |

[roadmap.md](roadmap.md) lists every item with its status.

## What you need

- **A computer.** An Apple Silicon Mac, or a Linux host.
- **On macOS:** Homebrew, to install Colima, Docker and QEMU. The image is built inside a Linux container, and QEMU runs the result.
- **On Linux:** `make image` builds directly without a container. The apps are still built in a container, so Docker is needed, and QEMU for ARM64 (`qemu-system-aarch64`) runs the result.
- **Disk space.** The setup command in [build.md](build.md#prerequisites) gives the virtual machine that runs the build containers a 60 GB disk. The build writes a 2 GB system image and, on first run, a 1 GB data image. The optional assistant model is a 470 MB download.
- **Time.** The first image build downloads Buildroot and compiles a toolchain, LLVM and the kernel. Expect one to two hours. Later builds only rebuild what changed.

## From clone to a running system

Clone the KARNA OS repository:

```bash
git clone https://github.com/kajeevan025/karna-os.git
cd karna-os
```

Install the tools and start the container runtime (macOS):

```bash
brew install colima docker qemu
colima start --cpu 6 --memory 8 --disk 60
```

Fetch the assistant's language model. This step is optional; without it the image has no assistant.

```bash
./scripts/fetch-model.sh
```

Build the apps and the image that ships them:

```bash
make all
```

Start the system in the emulator:

```bash
make run
```

A window opens with the device screen, and the terminal becomes a root shell on the device's serial console. On a fresh device the first screen asks for a language. After you choose one, the home screen appears.

Each step is explained in [build.md](build.md) and [run-qemu.md](run-qemu.md).

## Where to go next

| If you want to | Read |
|---|---|
| Understand the build, its outputs and the tests | [build.md](build.md) |
| Run the system and drive it from scripts | [run-qemu.md](run-qemu.md) |
| See how the layers fit together | [architecture.md](architecture.md) |
| Know what protects a person's data, and what does not yet | [security.md](security.md) |
| Know what the assistant can and cannot do | [ai.md](ai.md) |
| See what is done and what is next | [roadmap.md](roadmap.md) |
| Help | [contributing.md](contributing.md) |
