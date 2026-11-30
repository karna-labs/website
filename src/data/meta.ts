// Titles and descriptions of the pages, as search engines and link previews
// show them.

export const HOME_META = {
  title: 'KARNA OS — Open Source AI-Native Operating System',
  description:
    'KARNA OS is an open-source, AI-native, privacy-first operating system built for developers, researchers and the future of mobile computing.',
  imageAlt: 'KARNA OS: a sun on its path above a horizon',
} as const

export const DOCS_META = {
  title: 'Documentation — KARNA OS',
  description:
    'The KARNA OS documentation: getting started, building the image, running it in QEMU, the architecture, security, the assistant, contributing, the roadmap and the developer ecosystem.',
} as const

export const NOT_FOUND_META = {
  title: 'Page not found — KARNA OS',
  description: 'There is no page at this address on the KARNA OS website.',
} as const

export function docMeta(title: string, summary: string): { title: string; description: string } {
  return { title: `${title} — KARNA OS documentation`, description: summary }
}
