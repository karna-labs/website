// The documentation hub: five categories of topics. A topic links to a page
// in docs/ when that page exists (and to a heading in it, when the heading
// exists); otherwise it is listed with a "Planned" chip.

export interface DocTopic {
  name: string
  /** The file in docs/, without ".md". */
  slug?: string
  /** A heading id inside that page. */
  anchor?: string
}

export interface DocCategory {
  id: string
  name: string
  text: string
  topics: DocTopic[]
}

export const DOC_CATEGORIES: DocCategory[] = [
  {
    id: 'getting-started',
    name: 'Getting Started',
    text: 'What the project is, and the path from a clone to a running system.',
    topics: [
      { name: 'Introduction', slug: 'getting-started' },
      { name: 'Development setup', slug: 'build', anchor: 'prerequisites' },
      { name: 'Build', slug: 'build' },
      { name: 'Run with QEMU', slug: 'run-qemu' },
      { name: 'Roadmap', slug: 'roadmap' },
    ],
  },
  {
    id: 'architecture',
    name: 'Architecture',
    text: 'How the layers fit together, as they are built.',
    topics: [
      { name: 'System architecture', slug: 'architecture' },
      { name: 'Boot process', slug: 'architecture', anchor: 'init' },
      { name: 'Services', slug: 'architecture', anchor: 'system-services' },
      { name: 'Security', slug: 'security' },
      { name: 'AI architecture', slug: 'ai', anchor: 'the-flow-of-a-request' },
      { name: 'Application model', slug: 'architecture', anchor: 'apps' },
    ],
  },
  {
    id: 'developers',
    name: 'Developers',
    text: 'Writing apps and services against the platform.',
    topics: [
      { name: 'The developer ecosystem', slug: 'ecosystem' },
      { name: 'SDK', slug: 'architecture', anchor: 'the-sdk-and-the-shared-ui-package' },
      { name: 'APIs' },
      { name: 'Application development' },
      { name: 'System services' },
      { name: 'CLI' },
      { name: 'Testing', slug: 'build', anchor: 'tests' },
    ],
  },
  {
    id: 'contributors',
    name: 'Contributors',
    text: 'How work on the project is organised.',
    topics: [
      { name: 'Contribution guide', slug: 'contributing' },
      { name: 'Code style', slug: 'contributing', anchor: 'conventions' },
      { name: 'Git workflow', slug: 'contributing', anchor: 'the-intended-workflow' },
      { name: 'Issue templates' },
      { name: 'Pull requests', slug: 'contributing', anchor: 'before-you-propose-a-change' },
      { name: 'Governance' },
    ],
  },
  {
    id: 'ai',
    name: 'AI',
    text: 'The assistant: what it does, what it cannot, and how it is checked.',
    topics: [
      { name: 'KARNA AI', slug: 'ai' },
      { name: 'Local models', slug: 'ai', anchor: 'the-model' },
      { name: 'Voice' },
      { name: 'Memory' },
      { name: 'Context' },
      { name: 'Permissions', slug: 'ai', anchor: 'how-an-action-is-carried-out' },
    ],
  },
]

// The order of pages in the sidebar and for "previous" and "next". Pages in
// docs/ that are not named here follow in alphabetical order.
export const DOC_ORDER: string[] = [
  'getting-started',
  'build',
  'run-qemu',
  'architecture',
  'security',
  'ai',
  'contributing',
  'roadmap',
  'ecosystem',
]
