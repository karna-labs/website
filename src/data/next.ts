// "The road for developers": the plan for the developer ecosystem in three
// stages, and the two tools it centres on, the KARNA IDE and the `karna`
// command-line tool. Every item carries its status. No dates are given:
// none have been set. docs/ecosystem.md states the same plan in full; change
// both together.

import type { Status } from './status'

export interface StageItem {
  name: string
  status: Status
  note: string
}

export interface Stage {
  id: string
  /** Now, Next or Later. */
  name: string
  title: string
  items: StageItem[]
}

export const NEXT = {
  headline: 'The road for developers.',
  lead: 'What app developers have today, the tools that come next, and what comes after them. No dates are set for any of it.',
} as const

export const STAGES: Stage[] = [
  {
    id: 'now',
    name: 'Now',
    title: 'The Developer Edition, in the emulator',
    items: [
      { name: 'The system in QEMU', status: 'implemented', note: 'An emulated ARM64 device runs the system and its eleven apps.' },
      { name: 'Apps with the Dart SDK and Flutter', status: 'implemented', note: 'Built against karna_sdk and karna_ui.' },
      { name: 'Separate scripts', status: 'implemented', note: 'To build, install, run, take screenshots, open a shell and check translations, in core/scripts/.' },
      { name: 'Signed packages', status: 'implemented', note: 'The karna-pkg tool makes signed .kpk packages.' },
    ],
  },
  {
    id: 'next',
    name: 'Next',
    title: 'Tools for app developers',
    items: [
      { name: 'The karna command-line tool', status: 'planned', note: 'One command for what are separate scripts today.' },
      { name: 'KARNA IDE', status: 'planned', note: 'An environment for building KARNA apps.' },
      { name: 'SDK reference', status: 'planned', note: 'API documentation for karna_sdk and karna_ui, generated from the source and published on this website.' },
      { name: 'Sample apps and templates', status: 'planned', note: 'Small, complete apps that show one thing each: the bus, permissions, the file picker, translations.' },
      { name: 'Developer images', status: 'planned', note: 'Ready-built emulator images, so KARNA OS runs without the first build of one to two hours.' },
      { name: 'Continuous integration for core and website', status: 'implemented', note: 'On every push and pull request, core runs the Rust services’ tests, the SDK packages’ checks and the translation check. The website builds, checks and tests itself on every push.' },
      { name: 'Continuous integration for apps', status: 'planned', note: 'The apps repository is not yet checked on every push. The image build and the boot test are run by hand.' },
      { name: 'Opening the source', status: 'in-development', note: 'The licence is chosen. karna, core and apps become public when the maintainers decide.' },
    ],
  },
  {
    id: 'later',
    name: 'Later',
    title: 'A phone and a store',
    items: [
      { name: 'App store', status: 'planned', note: 'A catalogue of signed packages, a review step, and a store app on the device. Installing an app from a package file through the interface already works in the emulator.' },
      { name: 'A reference phone', status: 'planned', note: 'A phone with good mainline Linux support: display, touch, Wi-Fi, audio, battery, then modem; then calls and messages, camera, GPU graphics.' },
      { name: 'Updates, verified boot, developer access', status: 'planned', note: 'System updates delivered to the phone over the network, verified boot from the hardware up, and authenticated developer access. In the emulator today, signed system updates with rollback work, applied by a developer command, and the boot stage verifies the system it starts.' },
      { name: 'A security audit, then certification', status: 'planned', note: 'Before any device release.' },
    ],
  },
]

export const NEXT_RESEARCH: StageItem = {
  name: 'A microkernel or seL4-style foundation with capability-based security',
  status: 'research',
  note: 'An idea only.',
}

export interface ToolPlan {
  id: string
  name: string
  /** The repository it is planned for. */
  repository: string
  status: Status
  text: string
  /** A label for the list of features. */
  featuresLabel: string
  /** Each feature; `command` is a proposed command name, shown in mono. */
  features: { command?: string; text: string }[]
  note: string
}

export const CLI_PLAN: ToolPlan = {
  id: 'cli',
  name: 'The karna command-line tool',
  repository: 'tools',
  status: 'planned',
  text: 'One command for what are separate scripts today.',
  featuresLabel: 'Proposed commands, names not final',
  features: [
    { command: 'karna new', text: 'create an app from a template: manifest, translations for 23 languages, a first screen in the Udaya design' },
    { command: 'karna build', text: 'build the app for ARM64' },
    { command: 'karna package', text: 'make a signed .kpk' },
    { command: 'karna install', text: 'install it on the running emulator' },
    { command: 'karna run', text: 'start the emulator' },
    { command: 'karna device', text: 'logs, screenshots, the developer shell' },
    { command: 'karna l10n', text: 'check that every text is translated into every language' },
  ],
  note: 'Everything the IDE does will go through this tool, so all of it can also be done from a terminal or in continuous integration.',
}

export const IDE_PLAN: ToolPlan = {
  id: 'ide',
  name: 'KARNA IDE',
  repository: 'ide',
  status: 'planned',
  text: 'An environment for building KARNA apps.',
  featuresLabel: 'Planned features',
  features: [
    { text: 'Project templates for KARNA apps.' },
    { text: 'An editor for the app’s manifest and the permissions it asks for.' },
    { text: 'A translation editor: every text of the app in all 23 languages side by side, missing ones marked, right-to-left languages shown as they are drawn.' },
    { text: 'A live preview of screens in the Udaya design, by day and by night, in any of the languages.' },
    { text: 'Build, sign, install and run in the emulator with one action.' },
    { text: 'A device panel: logs, screenshots, and a bus inspector that shows the app’s calls to the system and any permission it was refused.' },
  ],
  note: 'Its form is not decided: an editor of its own, or extensions for an existing editor.',
}
