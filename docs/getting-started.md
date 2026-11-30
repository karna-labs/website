# Getting started

This page says what KARNA OS is, what exists today and what does not, what you need to build it, how its repositories are laid out, and the shortest path from a clone to a running system.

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
| Boot to a home screen in QEMU | **Implemented** | Linux 6.12 for ARM64, the project's own init as process 1, two system slots, the running one mounted read-only, and a separate data partition. |
| Service bus | **Implemented** | Apps reach the system only through a bus that checks a permission on every call. |
| System services | **Implemented** | System, settings, notifications, app manager, shared files and assistant, written in Rust. |
| Interface | **Implemented** | A home screen, an app drawer, a notification shade, a lock screen and eleven apps, written in Flutter. |
| App packages | **Implemented** | Signed `.kpk` packages install, update and uninstall on a running device. |
| App confinement | **Implemented** | Each app is its own Linux user in its own view of the files, processes and network. |
| Assistant | **Implemented** | A small language model on the device. It opens apps and changes the theme or the language, and answers questions in English. |
| Languages | **Implemented** | 23 languages. English and Kannada were written by the project; the other 21 are draft translations awaiting review by native speakers. |
| Installing a package file from the interface | **Implemented** | The Apps app installs a signed package file from the Downloads folder, after showing its version, its publisher's key and the permissions it asks for. |
| Limits on an app's memory and processor time | **Implemented** | Each app runs in a control group of its own. Limits on disk space are **Planned**. |
| A prompt when an app first needs a permission | **Implemented** | The Apps app asks the person, Allow or Don't allow. Permissions can also be changed with switches in the Apps app. |
| Sound and voice | **Planned** | The device has no audio. |
| Signed system updates with rollback | **Implemented** | An update is written to the system slot that is not running and tried at the next restart; it is kept once the home screen stays up, and otherwise the device goes back to the previous system. Applied by a developer command. |
| System updates over the network | **Planned** | Nothing delivers updates yet. |
| A verified system | **Implemented** | The boot stage starts only a system whose seal is good, and the kernel checks every block as it is read. |
| Verified boot from the hardware up, disk encryption | **Planned** | See [security.md](security.md#known-limits). |
| The project's own compositor, an app switcher | **Planned** | The current compositor is an interim one. |
| A phone: display, touch, Wi-Fi, battery, modem, calls, messages, camera | **Planned** | The system has only run in the emulator. |
| A microkernel or seL4-style foundation | **Research** | See [architecture.md](architecture.md#long-term-research-direction). |

[roadmap.md](roadmap.md) lists every item with its status.

## What you need

- **A computer.** An Apple Silicon Mac, or a Linux host.
- **On macOS:** Homebrew, to install Colima, Docker and QEMU. The image is built inside a Linux container, and QEMU runs the result.
- **On Linux:** `make image` builds directly without a container. The apps are still built in a container, so Docker is needed, and QEMU for ARM64 (`qemu-system-aarch64`) runs the result.
- **Disk space.** The setup command in [build.md](build.md#prerequisites) gives the virtual machine that runs the build containers a 60 GB disk. The build writes the 2 GB system twice, plain and sealed. The first run adds two system slots of the same size and a 1 GB data image. Copies share their blocks, and empty space takes none, where the file system allows it. The optional assistant model is a 470 MB download.
- **Time.** The first image build downloads Buildroot and compiles a toolchain, LLVM and the kernel. Expect one to two hours. Later builds only rebuild what changed.

## The repositories

KARNA OS is kept in four repositories.

| Repository | What it holds |
|---|---|
| `karna` | The main repository. It ties the others together: the versions of them that work together, the documents of the project as a whole, the roadmap, and a Makefile that drives everything from the top. |
| `core` | The core of the system: the image build, the init, the service bus, the system services, the SDK that apps are built on, the build, run and test scripts, and the technical documents. |
| `apps` | The eleven apps, one Flutter project each, with their translations. |
| `website` | This website and its documentation pages. |

The main repository holds the other three as submodules, so one clone of it brings all four. Two more repositories, `ide` (an IDE for building apps) and `tools` (other tools for app developers), are **Planned**. Neither exists yet.

## From clone to a running system

Clone the main repository, `karna`, with its submodules. One command gets everything.

```bash
git clone --recurse-submodules {{repo:main}}
```

The clone is a folder named `karna`, with the other three repositories inside it:

```text
karna/
├── core/        the core of the system, a repository of its own
├── apps/        the eleven apps, a repository of their own
├── website/     the project's website, a repository of its own
├── docs/        the roadmap, how the project is run, how the repositories fit together
├── scripts/     status.sh and foreach.sh, for working across the repositories
├── Makefile     drives everything from the top
└── README.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md
```

Every command below is run from the top of that folder. `make` by itself lists the targets.

```bash
cd karna
```

Install the tools and start the container runtime (macOS):

```bash
brew install colima docker qemu
colima start --cpu 6 --memory 8 --disk 60
```

Fetch the assistant's language model. This step is optional; without it the image has no assistant.

```bash
./core/scripts/fetch-model.sh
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
