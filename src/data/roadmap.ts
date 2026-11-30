// The public roadmap: the project's eight phases, item by item. Each item
// carries one status and one sentence on where it stands. The statuses match
// docs/roadmap.md; change both together.

import type { Status } from './status'

export interface RoadmapItem {
  name: string
  status: Status
  note: string
}

export interface RoadmapPhase {
  id: string
  number: string
  name: string
  summary: string
  items: RoadmapItem[]
}

export const ROADMAP_INTRO =
  'Read each row as a statement about today. Dates are not promised for any item. Phases 1 to 3 are largely implemented in the emulator, phase 4 has its foundations implemented and its tools for app developers planned, phase 5 is partly implemented, and phases 6 and 7 are planned.'

export const ROADMAP: RoadmapPhase[] = [
  {
    id: 'foundation',
    number: '0',
    name: 'Foundation',
    summary: 'The repositories, their documents and the development environment.',
    items: [
      { name: 'The project as separate repositories (core, apps, website) under the main karna repository', status: 'implemented', note: 'The system, the apps and the website each have a repository of their own, and the main one records the versions of them that work together.' },
      { name: 'Architecture', status: 'implemented', note: 'The layers described in the architecture documentation are built and run together.' },
      { name: 'Development environment', status: 'implemented', note: 'The image builds in a container on an Apple Silicon Mac or directly on a Linux host, and runs in QEMU.' },
      { name: 'Documentation', status: 'implemented', note: 'The core repository documents the bus, apps, packages, confinement, system updates, the assistant and the design language.' },
      { name: 'Governance', status: 'in-development', note: 'The contribution guide, the code of conduct and the security policy are published in the organisation’s .github repository on GitHub. A short governance document is written and will be published with the source. The list of maintainers and the address for private reports are not decided.' },
      { name: 'Licensing', status: 'implemented', note: 'The project is licensed under the Apache License 2.0. A LICENSE file with its text and a NOTICE file are at the root of each of the four repositories.' },
    ],
  },
  {
    id: 'boot',
    number: '1',
    name: 'Boot',
    summary: 'From the kernel to a running system in the emulator.',
    items: [
      { name: 'ARM64', status: 'implemented', note: 'The image is built for ARM64 and runs on QEMU’s virt machine.' },
      { name: 'Linux kernel', status: 'implemented', note: 'Linux 6.12.' },
      { name: 'Buildroot', status: 'implemented', note: 'The image is built with Buildroot and the project’s external tree. Pinning Buildroot to a tag for repeatable builds is planned.' },
      { name: 'QEMU', status: 'implemented', note: 'make run boots the image to the home screen.' },
      { name: 'Custom init', status: 'implemented', note: 'karna-init is process 1 and starts and supervises every service.' },
      { name: 'Basic file system', status: 'implemented', note: 'Two system slots, the running one mounted read-only, with rollback from a slot that does not come up, and a separate data partition that is formatted on first boot.' },
      { name: 'Basic networking', status: 'implemented', note: 'A wired network with DHCP in the emulator.' },
    ],
  },
  {
    id: 'system',
    number: '2',
    name: 'System',
    summary: 'Services, permissions, storage and packages.',
    items: [
      { name: 'System services', status: 'implemented', note: 'System, settings, notifications, app manager, shared files and assistant, on one service bus.' },
      { name: 'Security model', status: 'implemented', note: 'One Linux user per app, namespaces, no capabilities and a system-call filter.' },
      { name: 'Permissions', status: 'implemented', note: 'Checked on every call; an installed app holds none until the person approves it in the Apps app.' },
      { name: 'A permission prompt at first use', status: 'implemented', note: 'An app can also ask at the moment it needs a permission: the Apps app asks the person, and an allowed permission is held at once (the network after the app starts again); a refusal is remembered until the person turns the permission on.' },
      { name: 'Storage', status: 'implemented', note: 'Private data per app, shared storage behind one service, and the hand-over of one chosen file to an app.' },
      { name: 'Networking', status: 'implemented', note: 'An app has no network unless it holds the network permission. A network status service is planned.' },
      { name: 'Logging', status: 'implemented', note: 'A system log and one log per app, kept in memory and lost on reboot.' },
      { name: 'Package management', status: 'implemented', note: 'Signed .kpk packages install, update and uninstall on a running device.' },
      { name: 'Installing a package file from the interface', status: 'implemented', note: 'The Apps app lists the signed .kpk files in the shared Downloads folder and says what installing each would do. Installing asks first, showing the version, the publisher’s key and the permissions the app asks for, and the app holds none of them until the person approves them. Exactly the verified bytes are installed; a file that changed since it was listed, a link, or an older version than the installed one is refused.' },
      { name: 'App store', status: 'planned', note: 'A catalogue of signed packages, a review step, and a store app to browse it, install and update.' },
      { name: 'Limits on an app’s memory and processor time', status: 'implemented', note: 'Each app runs in a control group of its own: the home screen may use 768 MiB of memory, any other app 512 MiB, and no app more than two processors’ worth of time. An app that runs out of memory is ended as a whole. The app cannot see or change its limits.' },
      { name: 'Limits on an app’s disk space', status: 'planned', note: 'An app can still fill the data partition.' },
      { name: 'Two system slots with rollback', status: 'implemented', note: 'A slot put on trial is kept once the home screen stays up and given up on otherwise.' },
      { name: 'Signed system updates', status: 'implemented', note: 'Written to the slot that is not running, newer versions only, applied by root with a developer command.' },
      { name: 'A verified system', status: 'implemented', note: 'The boot stage starts only a system whose seal is good, and the kernel checks every block as it is read. The sealing key is a development key.' },
      { name: 'Verified boot from the hardware up', status: 'planned', note: 'Checking the kernel and the boot stage, and refusing an older sealed system. Needs a phone.' },
    ],
  },
  {
    id: 'ui',
    number: '3',
    name: 'UI',
    summary: 'Graphics, input and the interface a person sees.',
    items: [
      { name: 'Wayland', status: 'implemented', note: 'Apps are Wayland clients.' },
      { name: 'Compositor', status: 'implemented', note: 'An interim compositor, Weston, with software rendering. The project’s own compositor is planned.' },
      { name: 'Window management', status: 'implemented', note: 'One app at a time, full screen. An app switcher and a system-wide navigation layer are planned and need the project’s compositor.' },
      { name: 'Touch input', status: 'implemented', note: 'A tablet-style pointer in the emulator, with a cursor. A touch screen comes with hardware and is planned.' },
      { name: 'On-screen keyboard', status: 'implemented', note: 'English and the script of each of the system’s languages.' },
      { name: 'Launcher', status: 'implemented', note: 'The home screen with its dial of apps, and an app drawer with search.' },
      { name: 'Settings', status: 'implemented', note: 'Language, theme, time zone and clock format, applied system-wide and live.' },
      { name: 'Notifications', status: 'implemented', note: 'A notifications service and a shade on the home screen.' },
      { name: 'Lock screen', status: 'implemented', note: 'A PIN keeps a person out of the interface. It does not encrypt data.' },
      { name: 'Languages', status: 'implemented', note: '23 languages. English and Kannada were written by the project; the other 21 are drafts awaiting review by native speakers.' },
    ],
  },
  {
    id: 'developer-platform',
    number: '4',
    name: 'Developer platform',
    summary: 'What an app developer builds with.',
    items: [
      { name: 'SDK', status: 'implemented', note: 'karna_sdk, a Dart client for the bus, and karna_ui, the shared UI package.' },
      { name: 'The karna command-line tool', status: 'planned', note: 'One command for what are separate scripts today, in a repository of its own, tools, which does not exist yet. Build scripts and the karna-pkg and karna-busctl tools exist.' },
      { name: 'KARNA IDE', status: 'planned', note: 'An environment for building KARNA apps, in a repository of its own, ide, which does not exist yet. Its form is not decided.' },
      { name: 'Application APIs', status: 'implemented', note: 'The methods of the system services, reached through the bus. The protocol is at version 0 and will change.' },
      { name: 'Application packaging', status: 'implemented', note: 'Packages are signed with a publisher key and verified on the device.' },
      { name: 'Developer documentation', status: 'implemented', note: 'The core repository explains how to write, translate, test, build and install an app.' },
      { name: 'SDK reference', status: 'planned', note: 'API documentation for karna_sdk and karna_ui, generated from the source and published on this website.' },
      { name: 'Sample apps and templates', status: 'planned', note: 'Small, complete apps that show one thing each: the bus, permissions, the file picker, translations.' },
      { name: 'Developer images', status: 'planned', note: 'Ready-built emulator images, so that KARNA OS runs without the first build of one to two hours.' },
      { name: 'Testing framework', status: 'implemented', note: 'make test runs every test that needs no device; make boot-test checks a booted image.' },
      { name: 'Continuous integration for core and website', status: 'implemented', note: 'On every push and pull request, core runs the Rust services’ tests with no compiler warnings allowed, the SDK packages’ checks and the translation check. The website builds, checks and tests itself on every push. The image build and the boot test are still run by hand.' },
      { name: 'Continuous integration for apps', status: 'planned', note: 'The apps repository is not yet checked on every push.' },
    ],
  },
  {
    id: 'ai-os',
    number: '5',
    name: 'AI OS',
    summary: 'The assistant as a system service, and what it may do.',
    items: [
      { name: 'AI runtime', status: 'implemented', note: 'The in.karna.assistant service runs an inference engine on the device.' },
      { name: 'Local models', status: 'implemented', note: 'A small default model; any GGUF chat model can take its place.' },
      { name: 'On-device inference', status: 'implemented', note: 'No question or answer leaves the device.' },
      { name: 'AI permissions', status: 'implemented', note: 'The assistant acts through the bus under its own limited identity. It has three kinds of action: open an app, change the theme, change the language.' },
      { name: 'Commands in Indian languages', status: 'implemented', note: 'Commands are understood in all 23 languages, from word lists that are drafts for nine of them.' },
      { name: 'Conversation in Indian languages', status: 'planned', note: 'The model converses in English only.' },
      { name: 'Voice', status: 'planned', note: 'Needs audio.' },
      { name: 'Memory', status: 'planned', note: 'Only the last few messages of a conversation are kept.' },
      { name: 'Context engine', status: 'planned', note: 'Not started.' },
    ],
  },
  {
    id: 'hardware',
    number: '6',
    name: 'Hardware',
    summary: 'A real device under the system.',
    items: [
      { name: 'ARM64 reference board', status: 'planned', note: 'The system has only run in the emulator.' },
      { name: 'Mobile hardware', status: 'planned', note: 'A phone with good mainline Linux support is to be chosen: display, touch, Wi-Fi, battery, then modem.' },
      { name: 'Calls and messages', status: 'planned', note: 'In India calling needs VoLTE, which is the hardest part of mainline phone support.' },
      { name: 'Camera', status: 'planned', note: 'No camera service or app.' },
      { name: 'Audio', status: 'planned', note: 'No audio service; the device has no sound.' },
      { name: 'Sensors', status: 'planned', note: 'Not started.' },
      { name: 'GPU', status: 'planned', note: 'Graphics are rendered in software.' },
      { name: 'Power management', status: 'planned', note: 'No battery handling.' },
    ],
  },
  {
    id: 'karna-device',
    number: '7',
    name: 'KARNA device',
    summary: 'A phone that ships with the system.',
    items: [
      { name: 'Reference phone', status: 'planned', note: 'Follows hardware bring-up.' },
      { name: 'Hardware partnerships', status: 'planned', note: 'Not started.' },
      { name: 'Production builds', status: 'planned', note: 'Every image today is a development image with an open root console.' },
      { name: 'System updates over the network', status: 'planned', note: 'Delivering system updates to the phone over the network. Signed system updates with rollback already work in the emulator, applied by a developer command.' },
      { name: 'Security updates', status: 'planned', note: 'Signed system updates can be applied by hand; nothing delivers them yet. A security audit is also planned.' },
    ],
  },
]

// Outside the phases: an idea, not a commitment.
export const ROADMAP_RESEARCH: RoadmapItem = {
  name: 'A microkernel or seL4-style foundation with capability-based security',
  status: 'research',
  note: 'An idea only. Nothing is built, designed in detail or scheduled.',
}
