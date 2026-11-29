# Contributing

This page says what is in place for contributors and what is not yet, describes the intended workflow, lists the areas where help is needed with what exists in each, and explains the conventions a change must follow.

KARNA OS is an early project. What exists runs in the emulator (QEMU); nothing has yet run on a phone. There is useful work at every layer, and most of it does not need a phone.

## What is in place and what is not

The project documents listed below do not exist yet. They are **Planned** and will be published with the source.

| Document | Status |
|---|---|
| Contribution guide | **Planned** |
| Code of conduct | **Planned** |
| Security policy and a private address for reports | **Planned** |
| Issue templates | **Planned** |
| Governance | **Planned** |
| Licence | **Planned**. No licence has been chosen yet. |

Until a licence is published, the terms under which a contribution would be accepted are not defined. This page describes how contributing is intended to work, and the technical conventions, which are already real.

Continuous integration on the repository is also **Planned**. Today the tests are run by hand, by the person proposing the change.

## The intended workflow

1. **Find or open an issue.** Say what you want to change and why.
2. **Discuss.** Agree on the approach before writing much code.
3. **Fork** the KARNA OS repository and make a branch.
4. **Build.** See [build.md](build.md).
5. **Test.** Run the tests described under [Before you propose a change](#before-you-propose-a-change).
6. **Open a pull request** that says what changed and how you tested it.
7. **Review.** A maintainer reads the change and may ask for changes.
8. **Merge.**

To get the source of the KARNA OS repository:

```bash
git clone https://github.com/kajeevan025/karna-os.git
```

## How the repository is organised for parallel work

Each system service has its own directory under `services/`, each app its own Flutter project under `apps/`, and the two shared Dart packages live under `packages/`. A piece of work normally stays inside one of those directories, so several people can work at once without editing the same files. [architecture.md](architecture.md#repository-layout) shows the full layout.

## Where help is needed

You do not need to build the whole system to contribute. A translation review needs only a text editor and Python.

| Area | What exists today |
|---|---|
| Kernel | Linux 6.12 for ARM64, as Buildroot configures it for QEMU. The project's image configuration adds no kernel options of its own. |
| Boot | `karna-init`, the project's own process 1, which mounts the data partition and supervises the services. Verified boot is **Planned**. |
| System services | Six services on the bus (system, settings, notifications, apps, files, assistant) and the broker, in Rust. Network status and audio services are **Planned**. |
| Security | App confinement with namespaces and a system-call filter that lists what is refused. A filter that lists what is allowed, and resource limits, are **Planned**. |
| UI | The home screen, app drawer, notification shade and lock screen, on an interim compositor. The project's own compositor is **Planned**. |
| SDK | `karna_sdk`, a Dart client for the bus with typed access to every service, and `karna_ui`. |
| Applications | Eleven apps. A browser and a music app are **Planned**. |
| AI | An on-device model behind `in.karna.assistant`, with three kinds of action. See [ai.md](ai.md). |
| Voice | Nothing. The device has no audio. **Planned**. |
| Indian languages | Every screen exists in 23 languages. English and Kannada were written by the project; the other 21 are drafts. See [Improving translations](#improving-translations). |
| Documentation | The repository's README and its `docs/` folder, and these pages. |
| Testing | `make test` and `make boot-test`. Continuous integration is **Planned**. |
| Hardware | Nothing. Bringing the system up on a phone is **Planned**. |
| Developer tooling | Scripts to build, run, install apps and drive the device. A command-line tool for app developers is **Planned**. |

## Before you propose a change

Run both test commands. [build.md](build.md#tests) says what each covers.

```bash
make test
```

```bash
make boot-test
```

`make test` needs no running device. `make boot-test` boots the built image, so build the apps and the image first with `make all`.

## Conventions

These are the repository's own conventions. `make test` enforces several of them.

### System services

- Services are written in Rust, in one Cargo workspace under `services/`.
- Third-party crates are vendored in `services/vendor`, and the workspace is configured to use only those, so the image builds offline. A new dependency must be vendored with the change that adds it.
- The services must build without compiler warnings. `make test` fails if there are any.
- A service is started by a file in `br2-external/board/karna/rootfs-overlay/etc/karna/services.d/` and must stay in the foreground. `make check` validates those files.
- A service that offers methods on the bus names, for each method, the permission a caller must hold.

### Apps

- Apps are Flutter applications in `apps/<name>/`. The directory name is also the Dart package name and the name of the executable.
- Flutter is not installed on your machine. Every Flutter command runs in the build container:

  ```bash
  ./scripts/build-app.sh --run sh -c 'cd apps/karna_notes && flutter test'
  ```

- An app is wrapped in `KarnaApp` and builds its screens with `KarnaScaffold` and the other shared widgets from `karna_ui`. Colours, radii and text sizes come from `karna_ui`; an app never writes a colour value.
- An app talks to the system only through `karna_sdk`, and must cope with the bus being unreachable, as it is on a development machine.
- No plugins that contain native code. Use plain Dart and `dart:io`.
- Lay out for both reading directions, because Urdu, Kashmiri and Sindhi run from the right.
- `make test` runs the formatter, the analyzer and the tests of every package and app.

### Text

- Every text a person reads goes through the translation lookup, with the English text as the key:

  ```dart
  tr(context, 'Delete this note?')
  ```

- Every text exists in every language of the system. A change that adds a text adds it to every language file, and `make test` fails if one is missing.

### Comments

Comments are written in plain English and say what the code does.

## Improving translations

This is the most accessible first contribution, and one of the most useful. Of the 23 languages, only English and Kannada were written by the project. The other 21 are drafts that no native speaker has reviewed. The drafts for the less widely written languages (Santali, Bodo, Dogri, Kashmiri, Manipuri, Maithili, Konkani, Sindhi and Sanskrit) need review most.

If you read one of these languages natively, you can help without building anything.

| What | Where |
|---|---|
| The texts of one app | `apps/<name>/lib/l10n/<code>.dart`, one file per language. `en.dart` lists the English texts. |
| Texts shared by all apps, such as dates and times | `packages/karna_ui/lib/src/l10n/<code>.dart` |
| An app's name on the home screen | `names` in `apps/<name>/manifest.json` |
| The words the assistant recognises in commands, and its replies | `services/karna-assistant/src/vocabulary.rs` and `replies.rs` |

`<code>` is the language code, for example `hi` for Hindi, `ta` for Tamil or `sat` for Santali.

After editing, check that every language still has every text, with the same placeholders:

```bash
./scripts/l10n.py check
```

A translation keeps each `{placeholder}` exactly as it appears in the English text. Labels are not cut to the length of the English: the same label may be longer in Malayalam and taller in Devanagari, and the layouts allow for that.
