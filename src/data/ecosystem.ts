// The project's repositories: the four that exist and the two that are
// planned. The names of the four come from the configuration, so that a
// repository is called here what it is called on GitHub. The planned ones
// match the table of repositories in the main repository's README.

import type { RepositoryKey } from '../../scripts/lib/github.mjs'
import { KARNA_CONFIG } from './config'

export interface EcosystemEntry {
  /** The repository's name. */
  name: string
  /** Which of the configured repositories it is. Absent for one that does not exist yet. */
  key?: RepositoryKey
  /** What sets it apart from the others, in two or three words. */
  role: string
  text: string
  /** What it is written with. Absent for one that does not exist yet. */
  stack?: string
}

const names = KARNA_CONFIG.github.repositories

export const ECOSYSTEM_INTRO =
  'KARNA OS is more than one codebase. The system, the apps and this website each have a repository of their own, and a main repository ties them together.'

export const ECOSYSTEM: EcosystemEntry[] = [
  {
    name: names.main,
    key: 'main',
    role: 'The main repository',
    text: 'Ties the rest together: the versions of the other repositories that work together, the roadmap, the documents of the project as a whole, and a Makefile that drives everything from the top.',
    stack: 'Make, shell',
  },
  {
    name: names.core,
    key: 'core',
    role: 'The system',
    text: 'The image build, the init, the service bus, the system services, the SDK that apps are built on, and the build, run and test scripts.',
    stack: 'Rust, Buildroot; the SDK in Dart',
  },
  {
    name: names.apps,
    key: 'apps',
    role: 'The apps',
    text: 'The eleven apps that ship with the system, each with its translations.',
    stack: 'Flutter, Dart',
  },
  {
    name: names.website,
    key: 'website',
    role: 'This site',
    text: 'The website you are reading and its documentation pages.',
    stack: 'React, TypeScript',
  },
  {
    name: 'ide',
    role: 'An IDE',
    text: 'An IDE for building apps. It does not exist yet.',
  },
  {
    name: 'tools',
    role: 'Developer tools',
    text: 'Other tools for app developers. It does not exist yet.',
  },
]
