# Architecture

This page describes how KARNA OS is put together today, layer by layer, then what is planned, the long-term research direction, and how the repositories are laid out.

Everything described under "The layers today" is **Implemented**: it runs in the emulator (QEMU). Nothing has yet run on a phone. The architecture will change as the project grows; where a part is interim, this page says so.

## The layers today

```text
apps (Flutter, one Linux user each)      home, settings, files, notes, contacts, ...
        |  karna_sdk
service bus (karna-busd)                 identity from the kernel, permission per call
        |
system services                          settings, notifications, apps, files, assistant
compositor (Weston, interim)             Wayland, 540x960 screen
karna-init (PID 1)                       starts and supervises everything above
karna-boot (initial RAM disk)            checks and chooses system slot A or B
Linux kernel
```

Three rules hold the design together:

- An app never talks to a system service directly. Every call goes through the bus, which checks the permissions the app holds.
- Apps do not start other apps. They ask the app manager, which runs each app as its own user, confined.
- The assistant is a language model running on the device. It acts only through the bus, under its own limited identity, like any app.

### Apps

Apps are Flutter applications compiled to native ARM64 code. There are eleven: Home, Settings, Notes, Clock, Calculator, Calendar, Contacts, Files, Gallery, Apps and Assistant. The home screen is an app like the others, marked by `"role": "home"` in its manifest.

Each app carries a `manifest.json` that names it and lists the permissions it asks for:

```json
{
  "id": "in.karna.notes",
  "name": "Notes",
  "names": { "kn": "ಟಿಪ್ಪಣಿಗಳು" },
  "exec": "karna_notes",
  "icon": "notes",
  "version": "0.1.0",
  "permissions": []
}
```

The screen shows one app at a time. Opening an app stops the others, except the one that opened it. There is no app switcher yet (**Planned**).

### The SDK and the shared UI package

Two Dart packages sit between an app and the system.

| Package | What it gives an app |
|---|---|
| `karna_sdk` | A client for the bus (`KarnaBus`) and typed access to each service: `KarnaSystem`, `KarnaSettings`, `KarnaNotifications`, `KarnaFiles`, `KarnaAssistant`, `KarnaApps`. |
| `karna_ui` | The system theme, the screen layout (`KarnaApp`, `KarnaScaffold`), shared widgets, the on-screen keyboard, the fonts of every script, and the translation lookup `tr`. |

```dart
final bus = await KarnaBus.connect();
final settings = KarnaSettings(bus);

final language = await settings.get('language');
await settings.set('theme', 'dark'); // needs the settings.write permission
```

### The service bus

One broker, `karna-busd`, listens on the Unix socket `/run/karna/bus.sock`. Apps and services connect to it and to nothing else. It is the single place where "may this app do that?" is decided.

A message is a 4-byte length followed by a JSON object, at most 1 MiB. Bulk data does not belong on the bus. The protocol is at version 0 and will change before 1.0.

### How a call travels

1. The app connects to the socket. It never states who it is. The broker asks the kernel for the user id of the other end of the connection and maps it to an identity. Root is `system`. An app's user id maps to the app and its permissions through a file the app manager wrote. The assistant and the files service each have a user id whose identity is fixed in the system image. Anything else is `unknown` and holds no permission.
2. The app sends a `call` naming a service and a method.
3. The broker looks up the permission that the service declared for that method when it registered. **This is where the permission check happens.** If the caller does not hold the permission, the broker answers with `permission-denied` and the call is never delivered to the service.
4. Otherwise the broker forwards the call as an `invoke`, with a `caller` field (app, user id, process id) that the broker filled in and the service can trust.
5. The service answers the broker, and the broker answers the app.

```json
{ "op": "call", "id": 7, "service": "in.karna.system", "method": "power_off", "args": null }
```

```json
{ "op": "reply", "id": 7, "ok": false, "error": { "code": "permission-denied", "message": "requires permission system.power" } }
```

Permission names are compared as whole strings. Holding `system.lock` does not give `system.lock.pin`, and there are no wildcards. Events work the same way: a service names the permission a subscriber must hold.

### System services

The services are written in Rust. Each registers one name on the bus.

| Bus name | Program | What it does |
|---|---|---|
| `in.karna.system` | `karna-system` | Device information, power off and restart, and the screen lock with its PIN. |
| `in.karna.settings` | `karna-settingsd` | Language, theme, time zone and clock format, stored persistently, with an event when one changes. |
| `in.karna.notifications` | `karna-notifyd` | Apps post notifications; the system UI lists and dismisses them. The poster's identity comes from the broker, so an app cannot post in another app's name. |
| `in.karna.files` | `karna-filesd` | Shared storage for the files a person owns across apps, and the hand-over of one chosen file to an app. Runs as its own unprivileged user. |
| `in.karna.assistant` | `karna-assistantd` | The on-device language model. Runs as its own unprivileged user. See [ai.md](ai.md). |
| `in.karna.apps` | `karna-appd` | The app manager: lists, launches, installs and uninstalls apps, records approved permissions, and keeps the home screen running. |

### The compositor

The display is a Wayland compositor. Today it is Weston, which the project treats as interim. It gives each app the whole 540x960 screen and composites on the processor. Apps run on Flutter's GTK-based Linux embedder and reach the compositor through a socket that only the display group can open; the app manager gives that group to every app it starts.

Because there is no system-wide layer above the apps, the status line and the Back and Home buttons are drawn by each app's own screen, through `karna_ui`.

### Init

The kernel first runs the boot stage, `karna-boot`, from a small RAM disk. It checks the seals of the two system slots, chooses one, has the kernel check every block of it as it is read, and hands over to `karna-init`.

`karna-init` is process 1. It mounts the early file systems, finds and mounts the data partition (formatting it on the first boot of a blank disk), and then starts the services listed in `/etc/karna/services.d`, in file-name order. It also keeps a slot on trial once the home screen stays up.

```text
# 30-example.service
exec    = /usr/bin/example --foreground
restart = always        # always | on-failure (default) | never
wait    = false         # true: boot waits for it to finish
```

Services stay in the foreground. A service that keeps crashing is restarted with a delay that doubles from 1 second up to 30 seconds. `karnactl poweroff` asks init to shut the system down.

### The kernel

The kernel is Linux 6.12 for ARM64. The image is built with Buildroot from its QEMU ARM64 configuration plus the project's own settings. The image uses glibc, and has neither BusyBox init nor systemd.

## How an app is started and confined

1. An app that holds `apps.launch`, normally the home screen, calls `launch` on `in.karna.apps`.
2. The app manager works out what the app may see and executes `karna-confine`, a small single-threaded launcher.
3. The launcher makes the app's namespaces: its own mounts, its own process list, its own IPC, and its own empty network unless the app holds the `network` permission.
4. Inside, a second `karna-confine` process builds the app's view of the file system, gives up root, and starts the app with a filter on its system calls.
5. The app manager answers the launch only after the launcher reports that the app's program has been executed.

By the time the app starts, nothing in its process tree runs as root. If the environment cannot be set up, the app is not started; there is no unconfined way to run an app. Each app also runs in a control group of its own, which limits its memory and processor time. [security.md](security.md#confinement) describes what an app can and cannot reach, and its limits.

## Where data lives

| Place | On the device | What is there |
|---|---|---|
| System partition | `/`, read-only | Services, the apps shipped with the system (`/usr/lib/karna/apps`), fonts, trusted publisher keys (`/etc/karna/keys`), update keys (`/etc/karna/update-keys`), the sealing key (`/etc/karna/seal-keys`), the assistant's model. |
| Data partition | `/data` | Everything the device remembers. System services reach their state through `/var/lib/karna`, which leads to `/data/karna`. |
| Private app data | `/data/karna/apps/<exec>` | One directory per app, given to the app as its `HOME`. No other app can see it. |
| Installed apps | `/data/apps/<exec>` | The code of apps installed on the device, and of updates to shipped apps. Read-only to the app. |
| Shared storage | `/data/karna/shared` | Documents, Downloads, Pictures and Music. Owned by the files service's user; apps reach it only through `in.karna.files`. |

Logs are kept in memory and are lost on reboot.

## The package format

An app is delivered as one signed file, `<name>.kpk`.

```text
"KARNAPK1"        8 bytes
signature         64 bytes: Ed25519 over SHA-512("karna-pkg-v1\0" + entries)
entries, repeated:
    path length   2 bytes, big-endian; 0 ends the list
    path          UTF-8, relative, '/'-separated
    flags         1 byte; bit 0 = executable
    size          8 bytes, big-endian
    contents
```

The device installs a package only if its signature matches a publisher key it trusts, and nothing in the file is interpreted before that check passes. New files are unpacked beside the old ones and swapped in with a rename, so an interrupted install leaves the old version or the new one, never a mix. The `karna-pkg` tool creates keys, packs, inspects and installs packages. On the device, the Apps app installs a package file from the shared Downloads folder; see [security.md](security.md#installing-a-package-file).

## The design language

The interface follows a design language called Udaya, the sunrise. Karna was the son of the Sun, and every screen is built from a sky, a sun and a ground. The sky is where content is; on the home screen it follows the time of day. The sun is the system itself: its mark, its assistant and the way home. The ground is the dark band with a curved horizon at the bottom of every screen, holding Back, Home and the keyboard. The system is light by day and dark by night by default, shows one language at a time, and is drawn so that it stays cheap to render on a processor without a GPU.

## What is planned

| Item | Status | Notes |
|---|---|---|
| The project's own compositor | **Planned** | It replaces the interim one and makes a system-wide navigation layer, back and home gestures and an app switcher possible. |
| System updates over the network | **Planned** | Nothing delivers updates yet. Signed system updates, written to the slot that is not running and kept only if they come up, are **Implemented**, applied by root with a developer command. |
| Verified boot from the hardware up | **Planned** | Checking the kernel and the boot stage, which needs a phone. The boot stage already starts only a system whose seal is good, and the kernel checks every block as it is read. |
| Authenticated developer access | **Planned** | Today the developer console is an open root shell. |
| Network status and audio services | **Planned** | Audio is what voice needs. |
| Hardware | **Planned** | A reference phone with good mainline Linux support: display, touch, Wi-Fi, sound, battery, then modem. |

## Long-term research direction

> **Research.** This section describes an idea. Nothing in it is built, designed in detail or scheduled.

Today the foundation is the Linux kernel, and isolation rests on Linux users, namespaces and a system-call filter, with permissions decided in the bus. A possible long-term direction is a smaller trusted foundation: a microkernel in the style of seL4 under the system services, with capability-based security in place of named permissions.

```text
KARNA applications
KARNA services
capability security
microkernel (research)
hardware
```

Whether such a foundation is practical for this project is an open question. No part of the current system depends on the answer.

## Repository layout

KARNA OS is kept in four repositories.

| Repository | What it holds |
|---|---|
| `karna` | The main repository. It ties the others together: the versions of them that work together, the documents of the project as a whole, the roadmap, and a Makefile that drives everything from the top. |
| `core` | The core of the system: the image build, the init, the service bus, the system services, the SDK that apps are built on, the build, run and test scripts, and the technical documents. |
| `apps` | The eleven apps, one Flutter project each, with their translations. |
| `website` | This website and its documentation pages. |

The main repository holds the other three as submodules, each at the commit that is known to work with the rest. A clone of it made with its submodules ([build.md](build.md#prerequisites)) lays them out as they are:

```text
karna/                     the main repository
  core/                    the core repository
    services/
      karna-init/            PID 1: early mounts, service supervisor, shutdown; also karnactl
      karna-boot/            the boot stage, the seal and its checking
      karna-bus/             the broker karna-busd, a Rust client, karna-busctl
      karna-system/          in.karna.system
      karna-apps/            in.karna.apps: the app manager and the confinement launcher
      karna-settings/        in.karna.settings
      karna-pkg/             the .kpk package and system update formats; karna-pkg and karna-update
      karna-notifications/   in.karna.notifications
      karna-assistant/       in.karna.assistant
      karna-files/           in.karna.files
      vendor/                third-party Rust crates, vendored so the image builds offline
    packages/
      karna_sdk/             Dart client for the bus
      karna_ui/              shared theme, layout, keyboard and translation lookup
    br2-external/          Buildroot external tree: packages, image configuration, root file system overlay
    scripts/               build, run, test and drive the device
    tools/                 the image build container and the Flutter build container
    docs/                  the bus, apps, packages, security, updates, assistant, design
    out/                   what the build writes; not tracked
  apps/                    the apps repository: one Flutter project for each app
    karna_home/              the home screen
    karna_settings/  karna_notes/  karna_clock/  karna_calculator/  karna_calendar/
    karna_contacts/  karna_files/  karna_gallery/  karna_manager/  karna_assistant/
  website/                 the website repository: this site and these pages
  docs/                    the roadmap, how the project is run, how the repositories fit together
  scripts/                 status.sh and foreach.sh, for working across the repositories
  Makefile                 drives everything from the top
```

The apps are built against the two packages in `core/packages/`, with the scripts in `core/scripts/`, so the apps repository needs the core repository beside it. The core repository builds and tests by itself, and packs the app builds it is given into the image. The website needs neither. The app guide, which says how an app is written, translated, tested and built, is `core/docs/apps.md`.

Two more repositories are **Planned**: `ide`, an IDE for building apps, and `tools`, other tools for app developers. Neither exists yet.

### Proposed long-term layout

> **Proposed.** The project is organised as several repositories, and this proposal describes how the parts might be arranged inside them as they grow. Nothing is organised this way today: it is a possible layout for a later stage, when the project has parts that do not exist yet.

```text
kernel/
boot/
system/
  init/
  services/
  security/
  networking/
ui/
  compositor/
  launcher/
  settings/
sdk/
apps/
ai/
  inference/
  voice/
  memory/
  context/
build/
tests/
docs/
```
