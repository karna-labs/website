# The developer ecosystem

This page sets out the plan for the tools that app developers use with KARNA OS: the repositories the project is kept in, what exists today, the tools that come next, and what comes after them. Every item carries its status, and no dates are given: none have been set.

Read each status as a statement about today: **Implemented** means it exists and works, **In development** means work has started, **Planned** means it is intended and not built, and **Research** means an idea only.

## Who develops it

KARNA OS is developed by KARNA Labs, the project's organisation on GitHub. This website is published with GitHub Pages; no custom domain is chosen or configured. Every repository is under the Apache License 2.0.

## The repositories

| Repository | State | What it holds |
|---|---|---|
| `karna` | **Implemented**, private | The main repository: it ties the others together, and holds the roadmap, the project's documents and the Makefile. |
| `core` | **Implemented**, private | The image build, the init, the bus, the system services, the SDK (`karna_sdk` and `karna_ui`) and the scripts. |
| `apps` | **Implemented**, private | The eleven apps. |
| `website` | **Implemented**, public | This website and its documentation pages. |
| `.github` | **Implemented**, public | The organisation's profile page and the policies shared by every repository: the security policy, the code of conduct, the contribution guide, support, and the issue forms. |
| `tools` | **Planned** | The `karna` command-line tool for app developers. |
| `ide` | **Planned** | KARNA IDE, for building KARNA apps. |

The source of `karna`, `core` and `apps` is being prepared for public release.

## The plan, in three stages

### Now: the Developer Edition, in the emulator

**Implemented.** The system runs in QEMU. Apps are built with the Dart SDK and Flutter against `karna_sdk` and `karna_ui`. Developers use separate scripts in `core/scripts/` (`build-app.sh`, `install-app.sh`, `run-qemu.sh`, `screenshot.sh`, `shell.sh`, `l10n.py`) and the `karna-pkg` tool for signed `.kpk` packages. [roadmap.md](roadmap.md) gives the status of each part of the system.

### Next: tools for app developers

| Item | Status | Where it stands |
|---|---|---|
| The `karna` command-line tool, in the repository `tools` | **Planned** | One command for what are separate scripts today. See [The karna command-line tool](#the-karna-command-line-tool). |
| KARNA IDE, in the repository `ide` | **Planned** | An environment for building KARNA apps. See [KARNA IDE](#karna-ide). |
| SDK reference | **Planned** | API documentation for `karna_sdk` and `karna_ui`, generated from the source and published on this website. |
| Sample apps and templates | **Planned** | Small, complete apps that show one thing each: the bus, permissions, the file picker, translations. |
| Developer images | **Planned** | Ready-built emulator images, so that a developer can run KARNA OS without the first build, which takes one to two hours. |
| Continuous integration for `core` and `website` | **Implemented** | On every push and pull request, `core` runs the Rust services' tests, the SDK packages' checks and the translation check. The website builds, checks and tests itself on every push. The image build and `make boot-test` are run by hand. |
| Continuous integration for `apps` | **Planned** | The `apps` repository is not yet checked on every push. |
| Opening the source | **In development** | The licence is chosen (Apache-2.0). `karna`, `core` and `apps` become public when the maintainers decide. |

### Later: a phone and a store

| Item | Status | Where it stands |
|---|---|---|
| App store | **Planned** | A catalogue of signed packages, a review step, and a store app on the device. Installing an app from a package file through the interface is already **Implemented** in the emulator. |
| A reference phone | **Planned** | Bring-up on a phone with good mainline Linux support: display, touch, Wi-Fi, audio, battery, then modem; then calls and messages (VoLTE in India), camera, GPU graphics. |
| System updates over the network, verified boot from the hardware up, authenticated developer access | **Planned** | None of these exists yet. The boot stage verifies the system it starts. Signed system updates with rollback work in the emulator, applied by a developer command. |
| A security audit, then certification | **Planned** | For a device release. |

### Research

| Item | Status | Where it stands |
|---|---|---|
| A microkernel or seL4-style foundation with capability-based security | **Research** | An idea only. |

## The karna command-line tool

**Planned**, in a repository of its own, `tools`, which does not exist yet. It is to be one command for what are separate scripts today. The commands proposed for it are below; the names are not final.

| Proposed command | What it does |
|---|---|
| `karna new` | Creates an app from a template: a manifest, translations for 23 languages, and a first screen in the Udaya design. |
| `karna build` | Builds the app for ARM64. |
| `karna package` | Makes a signed `.kpk`. |
| `karna install` | Installs it on the running emulator. |
| `karna run` | Starts the emulator. |
| `karna device` | Logs, screenshots, the developer shell. |
| `karna l10n` | Checks that every text is translated into every language. |

Everything the IDE does will go through this tool, so all of it can also be done from a terminal or in continuous integration.

### What it will replace

These exist today, in the `core` repository, and are what a developer uses until the tool exists:

| Today | Proposed command |
|---|---|
| Nothing yet | `karna new` |
| `core/scripts/build-app.sh` | `karna build` |
| The `karna-pkg` tool | `karna package` |
| `core/scripts/install-app.sh` | `karna install` |
| `core/scripts/run-qemu.sh` | `karna run` |
| `core/scripts/screenshot.sh` and `core/scripts/shell.sh` | `karna device` |
| `core/scripts/l10n.py` | `karna l10n` |

## KARNA IDE

**Planned**, in a repository of its own, `ide`, which does not exist yet. It is to be an environment for building KARNA apps, with:

- project templates for KARNA apps;
- an editor for the app's manifest and the permissions it asks for;
- a translation editor: every text of the app in all 23 languages side by side, missing ones marked, right-to-left languages shown as they are drawn;
- a live preview of screens in the Udaya design, by day and by night, in any of the languages;
- build, sign, install and run in the emulator with one action;
- a device panel: logs, screenshots, and a bus inspector that shows the app's calls to the system and any permission it was refused.

Its form is not decided: an editor of its own, or extensions for an existing editor. Whichever it is, it works through the `karna` command-line tool.

## Where to go from here

[roadmap.md](roadmap.md) lists every phase of the project item by item. [build.md](build.md) and [run-qemu.md](run-qemu.md) describe how to build and run the system with what exists today, and [contributing.md](contributing.md) how to take part.
