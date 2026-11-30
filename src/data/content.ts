// The words of the home page that are not a status list: positioning, the
// reasons for the project, its principles and its philosophy.

import { KARNA_CONFIG, LICENSE_CHOSEN, ORGANIZATION_URL, REPOSITORY_URLS, SOURCE_PUBLIC } from './config'
import type { Status } from './status'

// What the site says about a licence it knows, by the identifier that
// `project.license` in site.config.json holds. A licence chosen there that is
// not listed here is shown by its identifier alone, and the site then says
// nothing about the terms of a contribution.
const KNOWN_LICENCES: Record<string, { name: string; contributions: string }> = {
  'Apache-2.0': {
    name: 'Apache License 2.0',
    contributions:
      'Contributions are accepted under the project’s licence, the Apache License 2.0. As its section 5 says, what a contributor submits is under that licence unless they say otherwise. No separate contributor agreement exists.',
  },
}

const licenceId = KARNA_CONFIG.project.license
const knownLicence = LICENSE_CHOSEN ? KNOWN_LICENCES[licenceId] : undefined
// The licence as a sentence names it: "the Apache License 2.0", or the
// identifier alone for a licence the site has no name for.
const licenceInSentence = knownLicence === undefined ? licenceId : `the ${knownLicence.name}`

export const HERO = {
  eyebrow: 'Early development · runs in an emulator today',
  headline: 'A new operating system for an intelligent world.',
  supporting: 'KARNA OS — an open-source, AI-native operating system built from the ground up.',
  description:
    'KARNA OS is an ambitious open-source operating system designed to bring privacy, intelligent computing, developer freedom and Indian-first experiences together in one platform.',
  motto: 'Indian at heart. Open by design. Intelligent by default.',
} as const

export const TRUST_BADGES: string[] = [
  'Open source',
  'AI-native',
  'Privacy-first',
  'Non-Android',
  'ARM64',
  'India-first',
]

export const EARLY = {
  title: 'KARNA OS — Early Development.',
  text: 'KARNA OS is an early-stage open-source operating-system project. The platform is being built incrementally, starting with the core operating system, development environment and emulator.',
  detail:
    'What exists is a developer preview that runs in an emulator. It is not ready for public use: it has never run on a phone, it has no calls, messages, camera or sound, and nobody outside the project has reviewed its security or its translations.',
} as const

export const WHY = {
  headline: 'The mobile OS shouldn’t just run apps. It should understand you.',
  intro: 'Six things about mobile operating systems today led to this project.',
  problems: [
    'AI is treated as an application, not as part of the system.',
    'People have limited control over their own data.',
    'Operating systems are increasingly closed.',
    'Platforms restrict what developers may build.',
    'Local and offline intelligence is underused.',
    'Indian languages and local computing needs deserve first-class treatment.',
  ],
  approach: 'The approach KARNA OS takes, side by side:',
  comparison: [
    { traditional: 'AI as an app', karna: 'AI as an OS capability' },
    { traditional: 'Closed platform', karna: 'Open source' },
    { traditional: 'Cloud-dependent intelligence', karna: 'Local-first intelligence' },
    { traditional: 'Limited system transparency', karna: 'Transparent architecture' },
    { traditional: 'Generic localization', karna: 'Indian-first design' },
    { traditional: 'Application-centric', karna: 'Context-aware OS' },
  ],
  footnote:
    'The right-hand column is the direction of the project. The status chips on this page say how much of each is built.',
} as const

export interface Principle {
  name: string
  text: string
  today: string
}

// What "Open by Design" amounts to today depends on the configuration: it
// changes when the source is published and when a licence is chosen.
function openToday(): string {
  const source = SOURCE_PUBLIC
    ? 'The source is public on GitHub.'
    : 'The operating system’s source is being prepared for public release.'
  const licence = LICENSE_CHOSEN ? `The project is licensed under ${licenceInSentence}.` : 'The licence is not chosen yet.'
  return `${source} ${licence}`
}

export const PRINCIPLES: Principle[] = [
  {
    name: 'Open by Design',
    text: 'The source, the architecture and the development process are meant to be accessible to the community.',
    today: openToday(),
  },
  {
    name: 'Privacy by Default',
    text: 'User data stays under the user’s control.',
    today: 'An installed app holds no permission, and has no network, until the person approves it.',
  },
  {
    name: 'AI at the OS Layer',
    text: 'KARNA AI interacts with the operating system through explicit, permission-controlled capabilities.',
    today: 'The assistant is a system service with three permissions, checked on every call.',
  },
  {
    name: 'Developer First',
    text: 'Powerful APIs, documentation and tools.',
    today: 'A Dart SDK, a shared UI package, build scripts and an emulated device exist.',
  },
  {
    name: 'Indian First',
    text: 'Indian languages, voice interfaces and local computing requirements as first-class citizens.',
    today: 'The interface exists in 23 languages, 21 of them as drafts awaiting review. Voice is planned.',
  },
  {
    name: 'Security First',
    text: 'Sandboxing, capabilities, permission boundaries, secure updates and strong isolation.',
    today: 'Every app is confined. Signed system updates are rolled back when they do not come up. The boot stage verifies the system it starts; nothing verifies the kernel and the boot stage yet.',
  },
]

// What runs in the emulator, shown beside the screenshots. All implemented.
export const RUNNING_TODAY: string[] = [
  'An image built with Buildroot, with Linux kernel 6.12 for ARM64, booting in QEMU.',
  'karna-init, the project’s own init, starting and supervising every service.',
  'A service bus with a permission check on every call.',
  'System services in Rust: system, settings, notifications, app manager, shared files, assistant.',
  'A home screen, app drawer, notification shade, lock screen and eleven apps.',
  'Signed app packages that install, update and uninstall on a running device.',
  'Two system slots, with signed system updates that are rolled back when they do not come up.',
  'A boot stage that starts only a system whose seal is good, with every block checked as it is read.',
  'An on-device assistant that opens apps and changes the theme or the language.',
  'An automated test suite and a boot test of the built image.',
]

export const DESIGN_NOTE =
  'The interface is drawn in the system’s own design language, Udaya: a sky, a sun and a ground. Karna was the son of the Sun.'

// What "Built in public" says while the operating system's source is not
// public. It names what is public already, from the configuration: the
// organisation and the repositories that have an address to show.
function sourceNotYet(): string {
  if (ORGANIZATION_URL === null) {
    return 'The source is being prepared for public release. The repositories are not open yet, so no address is shown for them here, and issues and discussions are not yet available.'
  }
  const names = KARNA_CONFIG.github.repositories
  const keys = ['main', 'core', 'apps', 'website'] as const
  const open = keys.filter((key) => REPOSITORY_URLS[key] !== null)
  const closed = keys.filter((key) => REPOSITORY_URLS[key] === null)
  const list = (items: string[]) =>
    items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1] ?? ''}`
  const publicPart =
    open.length === 0
      ? 'The organisation is public on GitHub.'
      : `The organisation and the ${list(open.map((key) => names[key]))} ${open.length === 1 ? 'repository are' : 'repositories are'} public on GitHub.`
  const privatePart =
    closed.length === 0
      ? ''
      : ` The operating system’s source, in ${list(closed.map((key) => names[key]))}, is being prepared for public release; until then ${closed.length === 1 ? 'that repository is' : 'those repositories are'} private, and issues and discussions are not yet available.`
  return publicPart + privatePart
}

export const BUILT_IN_PUBLIC = {
  headline: 'Built in public.',
  text: 'KARNA OS is open source. The goal is to build the platform transparently and allow developers around the world to participate.',
  // Shown while the operating system's source is not public.
  noAddressYet: sourceNotYet(),
  // Shown beside a repository that exists and is not public yet.
  privateNote: 'private until the source opens',
} as const

export interface ContributionArea {
  name: string
  /** Something in the area that is intended and not built, shown with a "Planned" chip. */
  planned?: string
}

export const CONTRIBUTION = {
  headline: 'Every layer is open to contribution.',
  text: 'You don’t need to build the entire OS to contribute.',
  documents: 'The contribution guide, the code of conduct and the security policy are published in the organisation’s .github repository on GitHub.',
  // Shown after it while no licence is chosen. Once one is, the section says
  // what the licence means for a contribution instead.
  termsUndecided: 'Until a licence is published, the terms under which a contribution would be accepted are not defined.',
  areas: [
    { name: 'Kernel' },
    { name: 'Boot' },
    { name: 'System services' },
    { name: 'Security' },
    { name: 'UI' },
    { name: 'SDK' },
    { name: 'Applications' },
    { name: 'AI' },
    { name: 'Voice' },
    { name: 'Indian languages' },
    { name: 'Documentation' },
    { name: 'Testing' },
    { name: 'Hardware' },
    { name: 'Developer tooling', planned: 'the KARNA IDE and the karna command-line tool' },
  ] as ContributionArea[],
  workflow: ['Find an issue', 'Discuss', 'Fork', 'Build', 'Test', 'Pull request', 'Review', 'Merge'],
} as const

export const COMMUNITY = {
  headline: 'A community-built operating system.',
  text: 'No community channel exists yet. These are the channels the project intends to open; each appears here as a link once it is real.',
} as const

export const IDENTITY = {
  headline: 'Built in India. Designed for everyone.',
  line: 'From Bengaluru to the world.',
  text: 'KARNA OS starts from the needs of people who use Indian languages every day, and it is meant for anyone who wants an operating system they can inspect.',
  points: [
    { name: 'Indian developers', text: 'The project begins in India and is written to be picked up by developers anywhere.' },
    { name: 'Languages', text: 'English and the 22 scheduled languages of India in the interface. Two were written by the project; 21 are drafts awaiting review by native speakers.', status: 'implemented' as Status },
    { name: 'Voice interfaces', text: 'Voice in Indian languages, once the device has sound.', status: 'planned' as Status },
    { name: 'Localisation', text: 'A keyboard for the script of each of the system’s languages, and right-to-left layout for Urdu, Kashmiri and Sindhi.', status: 'implemented' as Status },
    { name: 'Local AI in Indian languages', text: 'The model on the device converses in English only today. Conversation in Indian languages is planned; it needs a larger model, or one trained for these languages.', status: 'planned' as Status },
    { name: 'Global collaboration', text: 'An open-source project, open to contributors from every country.' },
  ],
} as const

export const PHILOSOPHY = [
  { name: 'Transparency', text: 'Build in public.' },
  { name: 'Freedom', text: 'Anyone may inspect and improve the platform.' },
  { name: 'Collaboration', text: 'Contributors from around the world are welcome.' },
  { name: 'Privacy', text: 'People should be able to understand how their device works.' },
  { name: 'Long-term thinking', text: 'Build infrastructure rather than another app.' },
] as const

export const LICENCE = {
  headline: 'Licence',
  // While no licence is chosen.
  undecided: 'KARNA OS will use an open-source licence selected by the project maintainers.',
  pending: 'No licence has been chosen yet. This page will name it when one is.',
  // Once a licence is chosen.
  identifier: licenceId,
  /** The licence's full name, or `null` for a licence the site knows only by its identifier. */
  name: knownLicence?.name ?? null,
  chosen: `KARNA OS is licensed under ${licenceInSentence}.`,
  files: 'A LICENSE file with the licence’s text is at the root of each of the project’s repositories.',
  /** What the licence means for a contribution, or `null` when the site does not know the licence. */
  contributions: knownLicence?.contributions ?? null,
} as const

export const FINAL_CTA = {
  line1: 'The next operating system won’t be built by one company.',
  line2: 'Build it with us.',
} as const

export const FOOTER = {
  line: 'KARNA OS is an open-source project built in public.',
  // "KARNA OS is developed by KARNA Labs.", with the name a link to the organisation on GitHub.
  developedBy: 'KARNA OS is developed by',
  developer: 'KARNA Labs',
  privacy: 'This site makes no request to any third party: no analytics, no external fonts, no embeds.',
  copyright: '© 2026 KARNA OS contributors',
} as const
