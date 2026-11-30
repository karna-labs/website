// The project's repositories: the ones that exist and the two that are
// planned. The names of the configured ones come from the configuration, so
// that a repository is called here what it is called on GitHub. The planned
// ones match the table of repositories in the main repository's README.

import type { RepositoryKey } from '../../scripts/lib/github.mjs'
import type { BrandProduct } from './brand'
import { KARNA_CONFIG } from './config'

export interface EcosystemEntry {
  /** The repository's name. */
  name: string
  /**
   * Where its address comes from: one of the configured repositories, the
   * organisation's profile repository, or none for one that does not exist yet.
   */
  source: { kind: 'repository'; key: RepositoryKey } | { kind: 'profile' } | { kind: 'planned' }
  /** What sets it apart from the others, in two or three words. */
  role: string
  text: string
  /** What it is written with. Absent for one that does not exist yet. */
  stack?: string
  /** Which tile of the logo family stands for it. */
  brand: BrandProduct
}

const names = KARNA_CONFIG.github.repositories

export const ECOSYSTEM_INTRO =
  'KARNA OS is more than one codebase. The system, the apps and this website each have a repository of their own, a main repository ties them together, and the organisation’s .github repository holds the policies they share. Two more repositories are planned, for the tools that app developers will use.'

export const ECOSYSTEM: EcosystemEntry[] = [
  {
    name: names.main,
    source: { kind: 'repository', key: 'main' },
    brand: 'os',
    role: 'The main repository',
    text: 'Ties the rest together: the versions of the other repositories that work together, the roadmap, the documents of the project as a whole, and a Makefile that drives everything from the top.',
    stack: 'Make, shell',
  },
  {
    name: names.core,
    source: { kind: 'repository', key: 'core' },
    brand: 'core',
    role: 'The system',
    text: 'The image build, the init, the service bus, the system services, the SDK that apps are built on (karna_sdk and karna_ui), and the build, run and test scripts.',
    stack: 'Rust, Buildroot; the SDK in Dart',
  },
  {
    name: names.apps,
    source: { kind: 'repository', key: 'apps' },
    brand: 'apps',
    role: 'The apps',
    text: 'The eleven apps that ship with the system, each with its translations.',
    stack: 'Flutter, Dart',
  },
  {
    name: names.website,
    source: { kind: 'repository', key: 'website' },
    brand: 'website',
    role: 'This site',
    text: 'The website you are reading and its documentation pages.',
    stack: 'React, TypeScript',
  },
  {
    name: '.github',
    source: { kind: 'profile' },
    brand: 'labs',
    role: 'The organisation',
    text: 'The organisation’s profile page and the policies shared by every repository: the security policy, the code of conduct, the contribution guide, support, and the issue forms.',
    stack: 'Markdown',
  },
  {
    name: 'tools',
    source: { kind: 'planned' },
    brand: 'tools',
    role: 'Command-line tool',
    text: 'The karna command-line tool for app developers: one command for what are separate scripts today, to create, build, package, install and run an app. It does not exist yet.',
  },
  {
    name: 'ide',
    source: { kind: 'planned' },
    brand: 'ide',
    role: 'KARNA IDE',
    text: 'An environment for building KARNA apps, with a translation editor, a live preview of screens and a device panel, working through the karna tool. Its form is not decided. It does not exist yet.',
  },
]
