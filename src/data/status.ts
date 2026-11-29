// The four words the site uses to say how far along something is.

export type Status = 'implemented' | 'in-development' | 'planned' | 'research'

export interface StatusInfo {
  label: string
  meaning: string
}

export const STATUS: Record<Status, StatusInfo> = {
  implemented: {
    label: 'Implemented',
    meaning: 'It runs today in the emulator (QEMU).',
  },
  'in-development': {
    label: 'In development',
    meaning: 'Work on it has started and is not finished.',
  },
  planned: {
    label: 'Planned',
    meaning: 'It is intended and not built.',
  },
  research: {
    label: 'Research',
    meaning: 'An idea only. Nothing is built and nothing is promised.',
  },
}

export const STATUS_ORDER: Status[] = ['implemented', 'in-development', 'planned', 'research']

// The sentence shown with the legend.
export const STATUS_NOTE =
  'Everything marked Implemented runs in an emulator (QEMU, emulating an ARM64 device) today. Nothing has yet run on a phone.'
