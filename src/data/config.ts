// The project's name, addresses and status. The values live in
// `site.config.json` at the project root, which the build scripts read too;
// this file gives them types and derives the links the site shows.

import raw from '../../site.config.json'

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
    repository: string
    /** False while the source repository is private. */
    sourcePublic: boolean
  }
  /** Addresses of documents and pages of the source repository. `null` until each exists. */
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

const whenPublic = (url: string | null): string | null => (KARNA_CONFIG.github.sourcePublic ? url : null)

// Every outgoing address the site may show. A `null` entry is rendered as
// plain text with a "Planned" label, never as a link.
export const KARNA_LINKS = {
  repository: KARNA_CONFIG.github.repository,
  clone: `${KARNA_CONFIG.github.repository}.git`,
  issues: whenPublic(`${KARNA_CONFIG.github.repository}/issues`),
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

export const SOURCE_PUBLIC = KARNA_CONFIG.github.sourcePublic
export const LICENSE_CHOSEN = KARNA_CONFIG.project.license !== 'TBD'
