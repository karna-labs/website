# Roadmap

This page lists the project's eight phases, item by item, each with its status and one sentence on where it stands, and ends with what is being worked on next.

Read each row as a statement about today: **Implemented** means it runs in the emulator (QEMU), **In development** means work has started, **Planned** means it is intended and not built, and **Research** means an idea only. Dates are not promised for any item.

Nothing has yet run on a phone. Phases 1 to 3 are largely implemented in the emulator, phase 4 has its foundations implemented and its tools for app developers planned, phase 5 is partly implemented, and phases 6 and 7 are planned.

## Phase 0: Foundation

| Item | Status | Where it stands |
|---|---|---|
| The project as separate repositories (core, apps, website) under the main karna repository | **Implemented** | The system, the apps and the website each have a repository of their own, and the main one records the versions of them that work together. |
| Architecture | **Implemented** | The layers described in [architecture.md](architecture.md) are built and run together. |
| Development environment | **Implemented** | The image builds in a container on an Apple Silicon Mac or directly on a Linux host, and runs in QEMU. |
| Documentation | **Implemented** | The core repository documents the bus, apps, packages, confinement, system updates, the assistant and the design language. |
| Governance | **In development** | The contribution guide, the code of conduct and the security policy are published in the organisation's `.github` repository on GitHub. A short governance document is written and will be published with the source. The list of maintainers and the address for private reports are not decided. |
| Licensing | **Implemented** | The project is licensed under the Apache License 2.0. A `LICENSE` file with its text and a `NOTICE` file are at the root of each of the four repositories. |

## Phase 1: Boot

| Item | Status | Where it stands |
|---|---|---|
| ARM64 | **Implemented** | The image is built for ARM64 and runs on QEMU's `virt` machine. |
| Linux kernel | **Implemented** | Linux 6.12. |
| Buildroot | **Implemented** | The image is built with Buildroot and the project's external tree. Pinning Buildroot to a tag for repeatable builds is **Planned**. |
| QEMU | **Implemented** | `make run` boots the image to the home screen. |
| Custom init | **Implemented** | `karna-init` is process 1 and starts and supervises every service. |
| Basic file system | **Implemented** | Two system slots, the running one mounted read-only, with rollback from a slot that does not come up, and a separate data partition that is formatted on first boot. |
| Basic networking | **Implemented** | A wired network with DHCP in the emulator. |

## Phase 2: System

| Item | Status | Where it stands |
|---|---|---|
| System services | **Implemented** | System, settings, notifications, app manager, shared files and assistant, on one service bus. |
| Security model | **Implemented** | One Linux user per app, namespaces, no capabilities and a system-call filter. See [security.md](security.md). |
| Permissions | **Implemented** | Checked on every call; an installed app holds none until the person approves it in the Apps app. |
| A permission prompt at first use | **Implemented** | An app can also ask at the moment it needs a permission: the Apps app asks the person, and an allowed permission is held at once (the network after the app starts again); a refusal is remembered until the person turns the permission on. |
| Storage | **Implemented** | Private data per app, shared storage behind one service, and the hand-over of one chosen file to an app. |
| Networking | **Implemented** | An app has no network unless it holds the `network` permission. A network status service is **Planned**. |
| Logging | **Implemented** | A system log and one log per app, kept in memory and lost on reboot. |
| Package management | **Implemented** | Signed `.kpk` packages install, update and uninstall on a running device. |
| Installing a package file from the interface | **Implemented** | The Apps app lists the signed `.kpk` files in the shared Downloads folder and says what installing each would do. Installing asks first, showing the version, the publisher's key and the permissions the app asks for, and the app holds none of them until the person approves them. Exactly the verified bytes are installed; a file that changed since it was listed, a link, or an older version than the installed one is refused. See [security.md](security.md#installing-a-package-file). |
| App store | **Planned** | A catalogue of signed packages, a review step, and a store app to browse it, install and update. |
| Limits on an app's memory and processor time | **Implemented** | Each app runs in a control group of its own: the home screen may use 768 MiB of memory, any other app 512 MiB, and no app more than two processors' worth of time. An app that runs out of memory is ended as a whole. The app cannot see or change its limits. |
| Limits on an app's disk space | **Planned** | An app can still fill the data partition. |
| Two system slots with rollback | **Implemented** | A slot put on trial is kept once the home screen stays up and given up on otherwise. |
| Signed system updates | **Implemented** | Written to the slot that is not running, newer versions only, applied by root with a developer command. |
| A verified system | **Implemented** | The boot stage starts only a system whose seal is good, and the kernel checks every block as it is read. The sealing key is a development key. |
| Verified boot from the hardware up | **Planned** | Checking the kernel and the boot stage, and refusing an older sealed system. Needs a phone. |

## Phase 3: UI

| Item | Status | Where it stands |
|---|---|---|
| Wayland | **Implemented** | Apps are Wayland clients. |
| Compositor | **Implemented** | An interim compositor, Weston, with software rendering. The project's own compositor is **Planned**. |
| Window management | **Implemented** | One app at a time, full screen. An app switcher and a system-wide navigation layer are **Planned** and need the project's compositor. |
| Touch input | **Implemented** | A tablet-style pointer in the emulator, with a cursor. A touch screen comes with hardware and is **Planned**. |
| On-screen keyboard | **Implemented** | English and the script of each of the system's languages. |
| Launcher | **Implemented** | The home screen with its dial of apps, and an app drawer with search. |
| Settings | **Implemented** | Language, theme, time zone and clock format, applied system-wide and live. |
| Notifications | **Implemented** | A notifications service and a shade on the home screen. |
| Lock screen | **Implemented** | A PIN keeps a person out of the interface. It does not encrypt data. |
| Languages | **Implemented** | 23 languages. English and Kannada were written by the project; the other 21 are drafts awaiting review by native speakers. |

## Phase 4: Developer platform

| Item | Status | Where it stands |
|---|---|---|
| SDK | **Implemented** | `karna_sdk`, a Dart client for the bus, and `karna_ui`, the shared UI package. |
| The `karna` command-line tool | **Planned** | One command for what are separate scripts today, in a repository of its own, `tools`, which does not exist yet. Build scripts and the `karna-pkg` and `karna-busctl` tools exist. |
| KARNA IDE | **Planned** | An environment for building KARNA apps, in a repository of its own, `ide`, which does not exist yet. Its form is not decided. |
| Application APIs | **Implemented** | The methods of the system services, reached through the bus. The protocol is at version 0 and will change. |
| Application packaging | **Implemented** | Packages are signed with a publisher key and verified on the device. |
| Developer documentation | **Implemented** | The core repository explains how to write, translate, test, build and install an app. |
| SDK reference | **Planned** | API documentation for `karna_sdk` and `karna_ui`, generated from the source and published on this website. |
| Sample apps and templates | **Planned** | Small, complete apps that show one thing each: the bus, permissions, the file picker, translations. |
| Developer images | **Planned** | Ready-built emulator images, so that KARNA OS runs without the first build of one to two hours. |
| Testing framework | **Implemented** | `make test` runs every test that needs no device; `make boot-test` checks a booted image. |
| Continuous integration for `core` and `website` | **Implemented** | On every push and pull request, `core` runs the Rust services' tests with no compiler warnings allowed, the SDK packages' checks and the translation check, on GitHub Actions. The website builds, checks and tests itself on every push. The image build and the boot test are still run by hand. |
| Continuous integration for `apps` | **Planned** | The `apps` repository is not yet checked on every push. |

[ecosystem.md](ecosystem.md) describes the tools for app developers in full: the command-line tool, the IDE, and the stages they come in.

## Phase 5: AI OS

| Item | Status | Where it stands |
|---|---|---|
| AI runtime | **Implemented** | The `in.karna.assistant` service runs an inference engine on the device. |
| Local models | **Implemented** | A small default model; any GGUF chat model can take its place. |
| On-device inference | **Implemented** | No question or answer leaves the device. |
| AI permissions | **Implemented** | The assistant acts through the bus under its own limited identity. It has three kinds of action: open an app, change the theme, change the language. |
| Commands in Indian languages | **Implemented** | Commands are understood in all 23 languages, from word lists that are drafts for nine of them. |
| Conversation in Indian languages | **Planned** | The model converses in English only. |
| Voice | **Planned** | Needs audio. |
| Memory | **Planned** | Only the last few messages of a conversation are kept. |
| Context engine | **Planned** | Not started. |

See [ai.md](ai.md).

## Phase 6: Hardware

| Item | Status | Where it stands |
|---|---|---|
| ARM64 reference board | **Planned** | The system has only run in the emulator. |
| Mobile hardware | **Planned** | A phone with good mainline Linux support is to be chosen: display, touch, Wi-Fi, battery, then modem. |
| Calls and messages | **Planned** | In India calling needs VoLTE, which is the hardest part of mainline phone support. |
| Camera | **Planned** | No camera service or app. |
| Audio | **Planned** | No audio service; the device has no sound. |
| Sensors | **Planned** | Not started. |
| GPU | **Planned** | Graphics are rendered in software. |
| Power management | **Planned** | No battery handling. |

## Phase 7: KARNA device

| Item | Status | Where it stands |
|---|---|---|
| Reference phone | **Planned** | Follows hardware bring-up. |
| Hardware partnerships | **Planned** | Not started. |
| Production builds | **Planned** | Every image today is a development image with an open root console. |
| System updates over the network | **Planned** | Delivering system updates to the phone over the network. Signed system updates with rollback are **Implemented** in the emulator, applied by a developer command. |
| Security updates | **Planned** | Signed system updates can be applied by hand; nothing delivers them yet. A security audit is also **Planned**. |

## Beyond the phases

| Item | Status | Where it stands |
|---|---|---|
| A microkernel or seL4-style foundation with capability-based security | **Research** | An idea only. See [architecture.md](architecture.md#long-term-research-direction). |

## What is next

The current target is the Developer Edition: a complete system in the emulator that a developer can build apps for, install them on and use day to day. Everything in it can be built and verified without phone hardware. Still open:

- installing apps from a catalogue;
- delivering system updates (signed updates with rollback work, applied by hand);
- verified boot from the hardware up (the boot stage already verifies the system it starts);
- authenticated developer access in place of the open root console;
- sound;
- the project's own compositor, and with it back and home gestures and an app switcher;
- a system-call filter that lists what is allowed, and limits on an app's disk space;
- a network status service, a browser and a music app;
- continuous integration for the `apps` repository, and pinned, reproducible builds.

The tools for app developers that follow it, the `karna` command-line tool and KARNA IDE among them, are set out in [ecosystem.md](ecosystem.md).

After the Developer Edition comes a phone: choosing one with good mainline Linux support and bringing up its display, touch, Wi-Fi, sound, battery and modem. Then calling and messaging, a camera, graphics on the GPU, a security audit, review of every language by native speakers, and certification.
