# Security

This page describes the security model as it is built, gives the status of each security goal of the project, lists the known limits, and says how vulnerability reports will be handled.

The model below is **Implemented** in the emulator (QEMU). Nothing has yet run on a phone, the images are development images, and nobody outside the project has reviewed the security of the system. Read [Known limits](#known-limits) before relying on any of it.

## The model as built

### Identity comes from the kernel

Apps and services reach each other only through the service bus. A client never states who it is. When a connection opens, the broker asks the kernel for the user id at the other end and maps it to an identity. Every app runs as a Linux user of its own, so an app is recognised by the user it runs as and cannot claim to be another app.

### A permission check on every call

A service declares, for each method and event, the permission a caller must hold. The broker checks it on every call. A call the caller is not permitted to make is never delivered to the service. Permission names are compared as whole strings, with no wildcards. See [architecture.md](architecture.md#how-a-call-travels).

### Permissions are held only after the person approves them

A manifest lists what an app asks for. That is a request, not a grant.

- An app shipped in the system image holds what its shipped manifest asks for.
- An installed app holds nothing until the person approves it. The same is true of any permission an update adds, and an approval that an update stopped asking for is forgotten.
- Permissions are approved and withdrawn in the Apps app, one switch per permission, or with `karna-pkg grant` from the developer shell.
- Until a permission is approved the app runs without it, and the bus refuses the calls that need it. Withdrawing a permission stops the app.

- An app can also ask at the moment it needs a permission. The Apps app shows the question in its own words (the app's name as its installed manifest gives it, and what the permission lets it do), and the person allows it or not. An allowed permission is held at once; the network takes effect when the app starts again, which allowing it does. A refusal is remembered until the person turns the permission on; leaving with Back or Home answers nothing. Nothing is asked while the screen is locked.

The question is drawn by the Apps app over the app that asked, which keeps running underneath. The interim compositor does not stop that app from drawing over it.

### Confinement

Every app, and the home screen, runs in an environment of its own. If that environment cannot be set up, the app is not started.

| What | How an app is confined |
|---|---|
| Files | Its own view of the file system. It sees the read-only system image, its own code, its private data directory, a `/tmp` of its own, and the sockets of the bus and the compositor. Other apps' code and data, shared files, settings and the PIN file are absent, not merely unreadable. |
| Processes | Its own process namespace. It cannot see or signal any other process. It has its own IPC namespace as well. |
| Network | Without the `network` permission, a network namespace of its own with one loopback interface and nothing else. None of the apps shipped with the system holds the permission. |
| Privileges | No capability in any set, and `no_new_privs` is set, so executing a program can never give it more. |
| Limits | At most 1024 open files (it may raise that to 4096) and at most 512 processes and threads. |
| Memory and processor time | A control group of its own. The home screen may use 768 MiB of memory and any other app 512 MiB. Memory is reclaimed from an app before it reaches its limit, and an app that runs out is ended as a whole. No app may use more than two processors' worth of time. The app cannot see or change its limits. |
| System calls | A seccomp filter refuses the calls no app has any business making: mounting, making namespaces, looking into other processes, loading kernel modules, setting the clock, unusual socket families and others. A refused call fails with `EPERM`. |

### Signed packages and trusted keys

An app is delivered as one signed `.kpk` file. The signature is Ed25519 over a SHA-512 hash of the contents. The device installs a package only if the signature matches a publisher key in `/etc/karna/keys`, which is part of the read-only system image. A file changed by a single bit, or with anything appended, is refused, and nothing in the file is interpreted before the signature passes.

A development image trusts one key: the developer key of the machine that built it.

### Installing a package file

The Apps app has **Install from Downloads**. It lists the signed package files in the person's shared Downloads folder and says what installing each would do: a new app, an update from one version to another, the version already installed, an older version, or why it cannot be installed (not signed by a trusted publisher, not an app package, damaged, too large).

- Installing asks first, showing the version, the publisher's key and the permissions the app asks for. The app holds none of them until the person approves them.
- The file is read once, and exactly the bytes that were verified are installed. A file that changed since it was listed, a link, or an older version than the installed one is refused.
- The package file can be deleted after installing.
- The Files app recognises a package file and says how to install it. It does not install it itself.

### A read-only system partition

The system is mounted read-only, through a device that checks every block as it is read. The boot stage starts it only if its seal is signed with the sealing key. Everything the device remembers lives on a separate data partition. Installed files are owned by root and writable by nobody else.

### Shared storage and one-file hand-over

A person's own files (documents, downloads, pictures, music) are kept by one service, `in.karna.files`, and are owned by that service's user. No app can open a shared file directly.

- `files.read` and `files.write` are separate permissions, and both are broad: they cover every shared file. Only apps that manage files should ask for them.
- Every other app asks the person to choose. The Files app shows the folders, the person picks one file, and the app receives a token for that file alone. The token belongs to the app that asked, stands for one path and one mode (read or write), cannot list, move or delete anything, and is forgotten after an hour without use.

### The screen lock

The system service keeps a screen lock with a PIN of 4 to 8 digits. The PIN is never stored or logged; a salted PBKDF2-HMAC-SHA-512 hash is kept in a file readable by root only. The fifth wrong PIN in a row starts a wait of 30 seconds, and each further wrong PIN lengthens the wait, up to 15 minutes. The count survives a restart.

The lock keeps a person who picks up the device out of the interface. It does not encrypt anything.

### The assistant

The language model is treated as untrusted. It acts only through the bus, under an identity that holds three permissions. See [ai.md](ai.md#how-an-action-is-carried-out).

## Status of the security goals

| Goal | Status | Where it stands |
|---|---|---|
| Capability-oriented design | **Research** | Today's model is named permissions checked per call, and tokens for single files. A capability-based foundation is an idea only. |
| Sandboxing | **Implemented** | Namespaces, no capabilities and a system-call filter for every app. The filter lists what is refused; a filter that lists what is allowed is **Planned**. |
| Explicit permissions | **Implemented** | Approved per app in the Apps app, or when an app asks at the moment it needs a permission. |
| A verified system | **Implemented** | The boot stage starts only a system whose seal is signed with the sealing key, and the kernel checks every block of it as it is read. The sealing key is a development key. |
| Verified boot from the hardware up | **Planned** | Checking the kernel, its command line and the boot stage before they run, and refusing an older sealed system. Needs a phone. |
| Signed system components | **In development** | App packages, system updates and the system image are signed and checked, with development keys. The kernel and the boot stage are not signed. |
| Rollback | **Implemented** | Two system slots. A slot put on trial is kept only once the home screen stays up; otherwise the device starts the previous slot again. The running slot is read-only in the kernel, which stops mistakes; root can still undo that. A new system reaches a slot as a signed system update. |
| Signed system updates | **Implemented** | An update key of their own, newer versions only, checked as written and read back, applied to the slot that is not running. Applied by root with a developer command, with a development key. |
| System updates over the network | **Planned** | Nothing delivers updates yet. |
| Secure storage | **Planned** | App data is private to each app's user, but data on the device is not encrypted. |
| Application isolation | **Implemented** | One Linux user per app, each in its own view of files, processes and network. |
| Privacy controls | **Implemented** | Per-app permission switches, no network without a permission, and an assistant that runs on the device. Nothing further exists yet. |
| Security disclosure process | **Implemented** | See [Reporting a vulnerability](#reporting-a-vulnerability). |

## Known limits

- **The developer console is open.** The serial console is a root shell with no login, and development images run an SSH server for the developer key. Root passes every permission check on the bus and can read any file. Authenticated developer access is **Planned**.
- **Verified boot starts at the boot stage.** It starts only a system whose seal is good, and the kernel checks every block as it is read. Nothing checks the kernel, its command line, the boot stage and the key it holds; in the emulator the host supplies them. An older sealed system can be put back by whoever can write the disks, and the sealing key is a development key.
- **No disk encryption.** Whoever can read the storage reads everything without the PIN, including shared files.
- **System updates are applied by hand.** Signed system updates are rolled back when they do not come up, but root applies them with a developer command, nothing delivers them over the network, and every image trusts a development update key. The kernel and the boot stage that chooses the slot are not updated.
- **No limit on disk space.** An app's memory and processor time are limited, but its use of disk space is not. An app can fill the data partition.
- **The system-call filter is a list of what is refused.** Every other call is allowed, so a flaw in the kernel behind an ordinary call can still be reached from an app. A refused call is not recorded anywhere.
- **The `network` permission is all or nothing.** An app that holds it is on the device's network with no further rule.
- **The compositor treats every app alike.** What one app can learn about another through it is not restricted by the project.
- **Any app can list the installed apps.** `in.karna.apps list` needs no permission.
- **One trust level for packages.** Any trusted key can sign any app, including an update to an app first published under another key.
- **A call on the bus has no time limit.** A service that never answers leaves its caller waiting.
- **No external audit.** Nobody outside the project has reviewed the design or the code.

## Reporting a vulnerability

The security policy is published in the organisation's `.github` repository on GitHub. Report a vulnerability privately in the public `website` repository, {{repo:website}}: open its **Security** tab and choose **Report a vulnerability**. Use it for any part of KARNA OS, including the repositories that are not public yet. The report is seen by you and the maintainers only. Response times are not agreed yet.

No supported release exists. The system is a developer preview that runs in an emulator, and it should not be used to hold data that matters.
