// The links of the header and the footer. `to` is a path on this site.

export interface NavItem {
  label: string
  to: string
}

export const HEADER_NAV: NavItem[] = [
  { label: 'Overview', to: '/#why' },
  { label: 'Architecture', to: '/#architecture' },
  { label: 'Developers', to: '/#developers' },
  { label: 'Roadmap', to: '/#roadmap' },
  { label: 'Documentation', to: '/docs/' },
]

export const FOOTER_NAV: NavItem[] = [
  { label: 'Documentation', to: '/docs/' },
  { label: 'Architecture', to: '/#architecture' },
  { label: 'Roadmap', to: '/#roadmap' },
  { label: 'What comes next', to: '/#next' },
  { label: 'Contributing', to: '/#contribute' },
  { label: 'Security', to: '/#security' },
  { label: 'Community', to: '/#community' },
  { label: 'License', to: '/#licence' },
]
