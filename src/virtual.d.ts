// Types for the modules the docs plugin provides and for build-time constants.

declare const __SITE_URL__: string

/**
 * The address of the project's organisation on GitHub and of each of its
 * repositories, formed by the build from site.config.json. Both are null
 * while the configuration names no organisation.
 */
declare const __GITHUB_ADDRESSES__: {
  organization: string | null
  repositories: { main: string; core: string; apps: string; website: string } | null
}

declare module 'virtual:docs/index' {
  export interface DocEntry {
    slug: string
    title: string
    /** The ids of the page's headings. */
    anchors: string[]
  }
  export const docs: DocEntry[]
}

declare module 'virtual:docs/details' {
  export interface DocHeading {
    id: string
    text: string
    level: 2 | 3
  }
  export interface DocDetails {
    summary: string
    headings: DocHeading[]
  }
  export const details: Record<string, DocDetails>
}

declare module 'virtual:docs/loaders' {
  /** For each page, a function that fetches its HTML. */
  export const loaders: Record<string, () => Promise<string>>
}
