// Types for the modules the docs plugin provides and for build-time constants.

declare const __SITE_URL__: string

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
