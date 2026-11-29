// The project's name, addresses and status. The values live in
// `site.config.json` at the project root, which the build scripts read too;
// this file gives them types and derives the links the site shows.

import raw from '../../site.config.json'
import type { RepositoryKey } from '../../scripts/lib/github.mjs'

export interface KarnaConfig {
  name: string
  fullName: string
  /** The address the project intends to use. Canonical URLs come from the build's SITE_URL. */
  website: string
  /** The domain the site is meant to be served from once DNS is set up. */
  customDomain: string
  /** True only when DNS and GitHub Pages are configured for `customDomain`. */
  customDomainActive: boolean
  github: {
    /** The name of the project's organisation on GitHub. `null` until it is decided. */
    organization: string | null
    /** The name of each of the project's repositories inside that organisation. */
    repositories: Record<RepositoryKey, string>
    /** False while the source repositories are private. */
    sourcePublic: boolean
  }
  /** Addresses of documents and pages of the source repositories. `null` until each exists. */
  documents: {
    contributing: string | null
    codeOfConduct: string | null
    securityPolicy: string | null
    goodFirstIssues: string | null
    discussions: string | null
  }
  /** Community channels. `null` until the channel exists. */
  community: {
    discord: string | null
    matrix: string | null
    forum: string | null
    meetings: string | null
  }
  project: {
    status: string
    /** "TBD" until the maintainers choose one, then an identifier such as "Apache-2.0". */
    license: string
    version: string
  }
}

export const KARNA_CONFIG: KarnaConfig = raw

// The build forms every GitHub address from `github.organization` and
// `github.repositories` (see scripts/lib/github.mjs) and hands them over as
// values, so a site built without an organisation does not name GitHub.
const addresses = __GITHUB_ADDRESSES__.repositories

/** The address of the organisation on GitHub, or `null` while none is configured. */
export const ORGANIZATION_URL: string | null = __GITHUB_ADDRESSES__.organization

/** The address of each repository, or `null` for each while no organisation is configured. */
export const REPOSITORY_URLS: Record<RepositoryKey, string | null> = {
  main: addresses?.main ?? null,
  core: addresses?.core ?? null,
  apps: addresses?.apps ?? null,
  website: addresses?.website ?? null,
}

export const SOURCE_PUBLIC = KARNA_CONFIG.github.sourcePublic && ORGANIZATION_URL !== null

const whenPublic = (url: string | null): string | null => (SOURCE_PUBLIC ? url : null)

// Every outgoing address the site may show. A `null` entry is never rendered
// as a link: it is plain text with a note that says why.
export const KARNA_LINKS = {
  /** The main repository, which is also the address given to `git clone`. */
  repository: REPOSITORY_URLS.main,
  /** The issues of the core repository, where the project's issue forms are. */
  issues: whenPublic(REPOSITORY_URLS.core === null ? null : `${REPOSITORY_URLS.core}/issues`),
  discussions: whenPublic(KARNA_CONFIG.documents.discussions),
  contributing: KARNA_CONFIG.documents.contributing,
  codeOfConduct: KARNA_CONFIG.documents.codeOfConduct,
  securityPolicy: KARNA_CONFIG.documents.securityPolicy,
  goodFirstIssues: whenPublic(KARNA_CONFIG.documents.goodFirstIssues),
  discord: KARNA_CONFIG.community.discord,
  matrix: KARNA_CONFIG.community.matrix,
  forum: KARNA_CONFIG.community.forum,
  meetings: KARNA_CONFIG.community.meetings,
} as const

export const LICENSE_CHOSEN = KARNA_CONFIG.project.license !== 'TBD'
