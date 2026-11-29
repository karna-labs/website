// The developers section: the real commands from the READMEs of the main
// and the core repositories, and real lines from a boot of the image.

export const RUN_COMMAND = 'make run'

export interface TerminalLine {
  kind: 'comment' | 'command' | 'output'
  text: string
}

export const DEVELOPERS = {
  headline: 'Build the OS with us.',
  text: 'KARNA OS is being built in public. Developers can explore the architecture, run the system, build services, create applications and contribute to the platform.',
  // Shown while the repositories have no address to clone from.
  noAddressNote:
    'The repositories are private until the public release. These are the steps from the main repository’s README, run from the top folder of a clone; the clone command will be shown here when the source is opened.',
  // Shown while the repositories have an address but are still private.
  privateNote:
    'The repositories are private until the public release. These are the steps from the main repository’s README; the clone step works once the repositories open.',
  buildNote:
    'The first image build downloads Buildroot and compiles a toolchain, LLVM and the kernel. Expect one to two hours. Later builds only rebuild what changed. On a Linux host the image builds directly, without a container.',
} as const

// The steps from a clone to a running system. `cloneUrl` is the address of
// the main repository, or null while it has none: the clone command is then
// left out, because it could not be written truthfully. `directory` is the
// folder a clone of the main repository makes, which is the repository's name.
export function buildLines(cloneUrl: string | null, directory: string): TerminalLine[] {
  const source: TerminalLine[] =
    cloneUrl === null
      ? [{ kind: 'comment', text: '# in a clone of the main repository, with core, apps and website inside it' }]
      : [
          { kind: 'comment', text: '# the main repository, with core, apps and website inside it' },
          { kind: 'command', text: `git clone --recurse-submodules ${cloneUrl}` },
        ]
  return [
    ...source,
    { kind: 'command', text: `cd ${directory}` },
    { kind: 'comment', text: '# what the machine needs is listed in core/README.md; on macOS with Apple Silicon:' },
    { kind: 'command', text: 'brew install colima docker qemu' },
    { kind: 'command', text: 'colima start --cpu 6 --memory 8 --disk 60' },
    { kind: 'comment', text: '# optional: the assistant’s language model, 470 MB' },
    { kind: 'command', text: './core/scripts/fetch-model.sh' },
    { kind: 'comment', text: '# build the apps and the image that ships them' },
    { kind: 'command', text: 'make all' },
    { kind: 'comment', text: '# boot the image in QEMU' },
    { kind: 'command', text: RUN_COMMAND },
  ]
}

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
