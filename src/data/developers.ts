// The developers section: the real commands from the repository's README and
// real lines from a boot of the image.

export interface TerminalLine {
  kind: 'comment' | 'command' | 'output'
  text: string
}

export const DEVELOPERS = {
  headline: 'Build the OS with us.',
  text: 'KARNA OS is being built in public. Developers can explore the architecture, run the system, build services, create applications and contribute to the platform.',
  privateNote:
    'The repository is private until the public release. These are the steps from its README; the clone step works once the repository opens.',
  buildNote:
    'The first image build downloads Buildroot and compiles a toolchain, LLVM and the kernel. Expect one to two hours. Later builds only rebuild what changed. On a Linux host the image builds directly, without a container.',
} as const

export function buildLines(cloneUrl: string): TerminalLine[] {
  const directory = cloneUrl.replace(/\.git$/, '').split('/').pop() ?? ''
  return [
    { kind: 'comment', text: '# macOS on Apple Silicon: the tools, then the build machine' },
    { kind: 'command', text: 'brew install colima docker qemu' },
    { kind: 'command', text: 'colima start --cpu 6 --memory 8 --disk 60' },
    { kind: 'comment', text: '# the source' },
    { kind: 'command', text: `git clone ${cloneUrl}` },
    { kind: 'command', text: `cd ${directory}` },
    { kind: 'comment', text: '# optional: the assistant’s language model, 470 MB' },
    { kind: 'command', text: './scripts/fetch-model.sh' },
    { kind: 'comment', text: '# build the apps and the image that ships them' },
    { kind: 'command', text: 'make all' },
  ]
}

export const RUN_COMMAND = 'make run'

// Lines from a boot of the image, trimmed.
export const BOOT_LINES: string[] = [
  'Run /sbin/init as init process',
  'karna-init: KARNA OS init starting',
  'karna-init: bus: started (pid 95)',
  'karna-init: system: started (pid 96)',
  'karna-busd: listening on /run/karna/bus.sock',
  'karna-system: serving in.karna.system',
  'karna-settings: serving in.karna.settings',
  'karna-notifications: serving in.karna.notifications',
  'karna-files: serving in.karna.files',
  'karna-assistantd: using model qwen2.5-0.5b-instruct-q4_k_m.gguf',
  'karna-appd: 11 apps installed',
  'karna-appd: home screen started from /usr/lib/karna/apps/karna_home',
]

export const TEST_LINES: TerminalLine[] = [
  { kind: 'comment', text: '# every test that needs no running device' },
  { kind: 'command', text: 'make test' },
  { kind: 'comment', text: '# boot the built image and check the running system' },
  { kind: 'command', text: 'make boot-test' },
]
