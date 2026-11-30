// The security section: what is built, the status of each security goal, and
// the known limits. The statuses match docs/security.md; change both together.

import type { Status } from './status'

export interface SecurityFact {
  title: string
  text: string
}

export interface SecurityGoal {
  name: string
  status: Status
  note: string
}

export const SECURITY_INTRO =
  'The model below runs in the emulator. The images are development images, and nobody outside the project has reviewed the security of the system.'

// The model as it is built today. Every entry here is implemented.
export const SECURITY_BUILT: SecurityFact[] = [
  {
    title: 'Identity comes from the kernel',
    text: 'A client of the service bus never states who it is. The broker asks the kernel for the user id at the other end of the connection. Every app runs as a Linux user of its own, so it cannot claim to be another app.',
  },
  {
    title: 'A permission check on every call',
    text: 'A service declares the permission each method needs, and the broker checks it on every call. A call the caller is not permitted to make is never delivered to the service.',
  },
  {
    title: 'Nothing is held until it is approved',
    text: 'An installed app holds no permission until the person approves it in the Apps app, one switch per permission. Withdrawing a permission stops the app.',
  },
  {
    title: 'Every app is confined',
    text: 'Its own view of the file system, its own process list, no network without the network permission, no capability in any set, a filter that refuses the system calls no app should make, and limits on its memory and processor time that it cannot see or change. If the environment cannot be set up, the app is not started.',
  },
  {
    title: 'Signed packages',
    text: 'An app is one signed .kpk file. The device installs it only if the signature matches a publisher key in the read-only system image. A file changed by a single bit is refused, and so is an older version than the one installed.',
  },
  {
    title: 'A verified system',
    text: 'The boot stage starts only a system whose seal is signed with the sealing key, and the kernel checks every block of it as it is read. Nothing checks the kernel and the boot stage yet.',
  },
  {
    title: 'One file at a time',
    text: 'A person’s own files are kept by one service. An app that does not manage files asks the person to choose, and receives a token for that file alone.',
  },
]

// The goals named for the platform, each with where it stands.
export const SECURITY_GOALS: SecurityGoal[] = [
  { name: 'Application isolation', status: 'implemented', note: 'One Linux user per app, each in its own view of files, processes and network.' },
  { name: 'Sandboxing', status: 'implemented', note: 'Namespaces, no capabilities and a system-call filter for every app. The filter lists what is refused; a filter that lists what is allowed is planned.' },
  { name: 'Explicit permissions', status: 'implemented', note: 'Approved per app in the Apps app, or when an app asks at the moment it needs a permission.' },
  { name: 'Privacy controls', status: 'implemented', note: 'Per-app permission switches, no network without a permission, and an assistant that runs on the device. Nothing further exists yet.' },
  { name: 'A verified system', status: 'implemented', note: 'The boot stage starts only a system whose seal is signed with the sealing key, and the kernel checks every block of it as it is read. The sealing key is a development key.' },
  { name: 'Verified boot from the hardware up', status: 'planned', note: 'Checking the kernel, its command line and the boot stage before they run, and refusing an older sealed system. Needs a phone.' },
  { name: 'Signed system components', status: 'in-development', note: 'App packages, system updates and the system image are signed and checked, with development keys. The kernel and the boot stage are not signed.' },
  { name: 'Rollback', status: 'implemented', note: 'Two system slots. A slot put on trial is kept only once the home screen stays up; otherwise the device starts the previous slot again. The running slot is read-only in the kernel, which stops mistakes; root can still undo that. A new system reaches a slot as a signed system update.' },
  { name: 'Signed system updates', status: 'implemented', note: 'An update key of their own, newer versions only, checked as written and read back, applied to the slot that is not running. Applied by root with a developer command, with a development key.' },
  { name: 'System updates over the network', status: 'planned', note: 'Nothing delivers updates yet.' },
  { name: 'Secure storage', status: 'planned', note: 'App data is private to each app’s user, but data on the device is not encrypted.' },
  { name: 'Security disclosure process', status: 'implemented', note: 'The security policy is published in the organisation’s .github repository on GitHub. Reports are made privately with “Report a vulnerability” on the Security tab of the public website repository. Response times are not agreed yet.' },
  { name: 'Capability-oriented design', status: 'research', note: 'Today’s model is named permissions checked per call, and tokens for single files. A capability-based foundation is an idea only.' },
]

// What the model does not cover today, stated plainly.
export const SECURITY_LIMITS: string[] = [
  'The developer console is an open root shell. Authenticated developer access is planned.',
  'Verified boot starts at the boot stage. Nothing checks the kernel, its command line, the boot stage or the key it holds. An older sealed system can be put back by whoever can write the disks, and the sealing key is a development key.',
  'System updates are applied by root with a developer command. Nothing delivers them, and the update key is a development key.',
  'The screen lock keeps a person out of the interface. It does not encrypt anything.',
  'An app’s use of disk space is not limited. An app can fill the data partition.',
  'The system-call filter lists what is refused. Every other call is allowed.',
  'Nobody outside the project has reviewed the design or the code.',
]
