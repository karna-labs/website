# Contributing

This page says what is in place for contributors and what is not yet, which repository a change belongs in, describes the intended workflow, lists the areas where help is needed with what exists in each, and explains the conventions a change must follow.

KARNA OS is an early project. What exists runs in the emulator (QEMU); nothing has yet run on a phone. There is useful work at every layer, and most of it does not need a phone.

## What is in place and what is not

The policies shared by every repository are published in the organisation's public `.github` repository on GitHub: the contribution guide, the code of conduct and the security policy. The other documents are in the repositories, and become readable by everyone when the source is opened.

| Document | Status |
|---|---|
| Contribution guide | **Implemented**. Published in the organisation's `.github` repository. |
| Code of conduct | **Implemented**. The Contributor Covenant, published in the organisation's `.github` repository. |
| Security policy | **Implemented**. Published in the organisation's `.github` repository. Reports are made privately through "Report a vulnerability" on the `website` repository's Security tab. |
| Issue and pull-request forms | **Implemented**. The system's own forms are in the `core` repository; the organisation's `.github` repository holds the forms of every repository that has none of its own. |
| Governance | **In development**. A short document says how the project is run today; the list of maintainers and how one joins it are not decided. |
| Licence | **Implemented**. The Apache License 2.0 (`Apache-2.0`). A `LICENSE` file with its text and a `NOTICE` file are at the root of each of the four repositories. |

Contributions are accepted under the project's licence, the Apache License 2.0. As its section 5 says, what you submit to the project is under that licence unless you say otherwise. No separate contributor agreement exists. This page describes how contributing is intended to work, and the technical conventions, which are already real.

Continuous integration is **Implemented** for the `core` repository: on every push and pull request, GitHub Actions runs the Rust services' tests with no compiler warnings allowed, the SDK packages' checks and the translation check. For the `apps` repository it is **Planned**. The rest of `make test`, the image build and `make boot-test` are run by hand, by the person proposing the change.

## Which repository a change belongs in

KARNA OS is kept in four repositories: `karna`, the main one, which holds `core`, `apps` and `website` as submodules in folders of those names. The organisation's `.github` repository holds the policies they share. Paths on this page are given from the top folder of a clone of `karna` made with its submodules.

| A change to | Belongs in |
|---|---|
| A system service, the init, the app manager, or the bus and its protocol | `core` |
| The image: the Buildroot packages, the kernel configuration, the files laid over the root file system | `core` |
| The SDK (`karna_sdk`) and the shared interface package (`karna_ui`), with the texts every app shares | `core` |
| The build, run and test scripts, and the technical documents in `core/docs/` | `core` |
| An app, its translations, or its names in its manifest | `apps` |
| The site and its documentation pages | `website` |
| A policy shared by every repository: the contribution guide, the Code of Conduct, the security policy, support, the issue forms | `.github` |
| A document of the project as a whole (how the project is run), the roadmap, the Makefile and scripts at the top, or the versions that work together | `karna` |

A pull request goes to the repository that holds the files it changes. A change that needs files in more than one of them is made as [A change that spans repositories](#a-change-that-spans-repositories) describes.

## The intended workflow

1. **Find or open an issue**, in the repository the change belongs in. Say what you want to change and why.
2. **Discuss.** Agree on the approach before writing much code.
3. **Fork** that repository and make a branch. To build and test the change with the others, work in the matching folder of a clone of `karna`: `core/`, `apps/` and `website/` are each a full clone of their repository, with branches and remotes of their own.
4. **Build.** See [build.md](build.md).
5. **Test.** Run the tests described under [Before you propose a change](#before-you-propose-a-change).
6. **Open a pull request** in the repository the change belongs in. Say what changed and how you tested it.
7. **Review.** A maintainer reads the change and may ask for changes.
8. **Merge.** The `karna` repository is then moved to the merged commit, by a pull request there that changes the submodule's commit. From then on a fresh clone of `karna` has the change.

To get the source, clone the main repository with its submodules. One command gets everything.

```bash
git clone --recurse-submodules {{repo:main}}
```

Two things to know about the submodules. `make setup` checks out the commit of each repository that `karna` records, not a branch, so switch to a branch in a folder before committing there, for example with `git -C core switch main`. And `make status` prints each repository's branch and commit and whether it has uncommitted changes.

### A change that spans repositories

Some changes need files in more than one repository: a new bus method in `core` and the app in `apps` that calls it, or a feature and the roadmap row or website page that describes it. The order is:

1. **A pull request in each repository** the change touches. Name the others in each one, so that a reviewer can read them together, and say which must be merged first: when an app needs something new in the SDK or a service, that is the core pull request.
2. **Test them together before asking for review.** In your clone of `karna`, put each folder on your branch of that repository and run `make test` at the top, and `make boot-test` when a service, the image or the home screen is touched.
3. **Then one pull request in `karna`**, after the others are merged, that moves the submodules to the merged commits in a single commit. This is what records that those versions work together; until it is merged, a fresh clone of `karna` still gets the versions from before the change. If the change also touches files of `karna` itself, such as the roadmap, they go in this pull request.

## How the repositories are organised for parallel work

Each system service has its own directory under `core/services/`, each app its own Flutter project under `apps/`, and the two shared Dart packages live under `core/packages/`. A piece of work normally stays inside one of those directories, so several people can work at once without editing the same files. [architecture.md](architecture.md#repository-layout) shows the full layout.

## Where help is needed

You do not need to build the whole system to contribute. A translation review needs only a text editor and Python.

| Area | What exists today |
|---|---|
| Kernel | Linux 6.12 for ARM64, as Buildroot configures it for QEMU, with a few options of the project's own: processor-time limits for apps, an initial RAM disk for the boot stage, and dm-verity, which checks the system as it is read. |
| Boot | `karna-boot`, the project's boot stage, which checks the seals of two system slots, chooses one of them and falls back from one that does not come up; then `karna-init`, the project's own process 1, which mounts the data partition and supervises the services. Checking the kernel and the boot stage themselves is **Planned**. |
| System services | Six services on the bus (system, settings, notifications, apps, files, assistant) and the broker, in Rust. Network status and audio services are **Planned**. |
| Security | App confinement with namespaces, a system-call filter that lists what is refused, and limits on each app's memory and processor time. A filter that lists what is allowed, and limits on disk space, are **Planned**. |
| UI | The home screen, app drawer, notification shade and lock screen, on an interim compositor. The project's own compositor is **Planned**. |
| SDK | `karna_sdk`, a Dart client for the bus with typed access to every service, and `karna_ui`. |
| Applications | Eleven apps. A browser and a music app are **Planned**. |
| AI | An on-device model behind `in.karna.assistant`, with three kinds of action. See [ai.md](ai.md). |
| Voice | Nothing. The device has no audio. **Planned**. |
| Indian languages | Every screen exists in 23 languages. English and Kannada were written by the project; the other 21 are drafts. See [Improving translations](#improving-translations). |
| Documentation | The README of each repository, the technical documents in `core/docs/`, the documents of the project as a whole in `karna`, and these pages. |
| Testing | `make test` and `make boot-test`. Continuous integration runs on `core` and `website`; on `apps` it is **Planned**. |
| Hardware | Nothing. Bringing the system up on a phone is **Planned**. |
| Developer tooling | Scripts to build, run, install apps and drive the device, in `core/scripts/`. The `karna` command-line tool and KARNA IDE are **Planned**, in two repositories of their own, `tools` and `ide`: neither exists yet. [ecosystem.md](ecosystem.md) describes them. |

## Before you propose a change

Run both test commands. [build.md](build.md#tests) says what each covers.

```bash
make test
```

```bash
make boot-test
```

Both are run from the top folder of the clone. `make test` needs no running device. `make boot-test` boots the built image, so build the apps and the image first with `make all`. For a change to the website, run the checks its README lists instead.

## Conventions

These are the project's own conventions. `make test` enforces several of them.

### System services

- Services are written in Rust, in one Cargo workspace under `core/services/`.
- Third-party crates are vendored in `core/services/vendor`, and the workspace is configured to use only those, so the image builds offline. A new dependency must be vendored with the change that adds it.
- The services must build without compiler warnings. `make test` fails if there are any.
- A service is started by a file in `core/br2-external/board/karna/rootfs-overlay/etc/karna/services.d/` and must stay in the foreground. `make -C core check` validates those files.
- A service that offers methods on the bus names, for each method, the permission a caller must hold.

### Apps

- Apps are Flutter applications in `apps/<name>/`, in the apps repository. The directory name is also the Dart package name and the name of the executable. The app guide, `core/docs/apps.md`, says how an app is written, translated, tested and built.
- Flutter is not installed on your machine. Every Flutter command runs in the build container:

  ```bash
  ./core/scripts/build-app.sh --run sh -c 'cd apps/karna_notes && flutter test'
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

| What | Where | Repository |
|---|---|---|
| The texts of one app | `apps/<name>/lib/l10n/<code>.dart`, one file per language. `en.dart` lists the English texts. | `apps` |
| Texts shared by all apps, such as dates and times | `core/packages/karna_ui/lib/src/l10n/<code>.dart` | `core` |
| An app's name on the home screen | `names` in `apps/<name>/manifest.json` | `apps` |
| The words the assistant recognises in commands, and its replies | `core/services/karna-assistant/src/vocabulary.rs` and `replies.rs` | `core` |

A correction that touches files in both repositories is two pull requests.

`<code>` is the language code, for example `hi` for Hindi, `ta` for Tamil or `sat` for Santali.

After editing, check that every language still has every text, with the same placeholders:

```bash
./core/scripts/l10n.py check
```

A translation keeps each `{placeholder}` exactly as it appears in the English text. Labels are not cut to the length of the English: the same label may be longer in Malayalam and taller in Devanagari, and the layouts allow for that.
