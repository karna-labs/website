// The architecture section: the layers as they are built, the long-term
// research direction, the repositories as they are laid out today, and the
// arrangement proposed for a later stage.

import type { Status } from './status'

export interface LayerPart {
  name: string
  detail: string
  status: Status
}

export interface Layer {
  id: string
  name: string
  summary: string
  parts: LayerPart[]
}

// Top of the stack first. The order is the one calls travel in: an app
// reaches a service only through the SDK and the bus.
export const LAYERS: Layer[] = [
  {
    id: 'applications',
    name: 'KARNA Applications',
    summary: 'Eleven apps, written in Flutter, each running as its own Linux user.',
    parts: [
      { name: 'Home', detail: 'The home screen, app drawer, notification shade and lock screen.', status: 'implemented' },
      { name: 'Ten more apps', detail: 'Settings, Notes, Clock, Calculator, Calendar, Contacts, Files, Gallery, Apps and Assistant.', status: 'implemented' },
      { name: 'Browser', detail: 'Needs a web engine in the image.', status: 'planned' },
      { name: 'Music', detail: 'Needs audio.', status: 'planned' },
      { name: 'Phone, Messages, Camera', detail: 'Need hardware.', status: 'planned' },
    ],
  },
  {
    id: 'sdk',
    name: 'KARNA SDK',
    summary: 'What an app is written against.',
    parts: [
      { name: 'karna_sdk', detail: 'A Dart client for the service bus.', status: 'implemented' },
      { name: 'karna_ui', detail: 'The shared theme, screen layout, keyboard and translation lookup.', status: 'implemented' },
      { name: 'Developer CLI', detail: 'A separate command-line tool for app developers.', status: 'planned' },
    ],
  },
  {
    id: 'security',
    name: 'KARNA Security Layer',
    summary: 'The service bus and the confinement of apps. Every call from an app passes through here.',
    parts: [
      { name: 'Service bus', detail: 'One broker, karna-busd. The caller’s identity comes from the kernel, and a permission is checked on every call.', status: 'implemented' },
      { name: 'App confinement', detail: 'Own user, own mount, process and IPC namespaces, no network unless granted, no capabilities, a system-call filter.', status: 'implemented' },
      { name: 'Signed packages', detail: 'A .kpk file installs only if its signature matches a trusted publisher key.', status: 'implemented' },
      { name: 'Permission prompt at first use', detail: 'An app asks when it needs a permission; the Apps app asks the person, and an allowed permission is held at once.', status: 'implemented' },
      { name: 'Memory and processor limits', detail: 'A control group per app: 768 MiB of memory for the home screen, 512 MiB for any other app, and at most two processors’ worth of time.', status: 'implemented' },
      { name: 'Disk space limits', detail: 'Limits on the disk space an app may use.', status: 'planned' },
      { name: 'Capability-based security', detail: 'A foundation of capabilities in place of named permissions.', status: 'research' },
    ],
  },
  {
    id: 'services',
    name: 'KARNA System Services',
    summary: 'Written in Rust. Each provides one named service on the bus.',
    parts: [
      { name: 'System', detail: 'in.karna.system: device information, power and the screen lock.', status: 'implemented' },
      { name: 'Settings', detail: 'in.karna.settings: language, theme, time zone, clock format.', status: 'implemented' },
      { name: 'Notifications', detail: 'in.karna.notifications: apps post, the system UI reads.', status: 'implemented' },
      { name: 'Apps', detail: 'in.karna.apps: the app manager. Installs, launches and confines apps.', status: 'implemented' },
      { name: 'Storage', detail: 'in.karna.files: shared storage for the files a person owns across apps.', status: 'implemented' },
      { name: 'AI', detail: 'in.karna.assistant: the on-device language model.', status: 'implemented' },
      { name: 'UI', detail: 'An interim Wayland compositor, Weston, with software rendering. The project’s own compositor is planned.', status: 'implemented' },
      { name: 'Network', detail: 'A network status service.', status: 'planned' },
      { name: 'Voice', detail: 'An audio service, and voice input and output on top of it.', status: 'planned' },
      { name: 'Memory', detail: 'What the assistant remembers, under the person’s control.', status: 'planned' },
      { name: 'Updates', detail: 'Signed system updates, written to the system slot that is not running and kept only if it comes up. Applied by a developer command; delivery over the network is planned.', status: 'implemented' },
    ],
  },
  {
    id: 'core',
    name: 'OS Core',
    summary: 'The Linux kernel initially, and the project’s own init above it.',
    parts: [
      { name: 'karna-boot', detail: 'The boot stage. Starts only a system whose seal is good. Chooses system slot A or B, counts each try of a slot on trial, and falls back to the other slot.', status: 'implemented' },
      { name: 'karna-init', detail: 'Process 1. Starts and supervises every service, and keeps a slot on trial once the home screen stays up.', status: 'implemented' },
      { name: 'Linux kernel 6.12', detail: 'Built for ARM64.', status: 'implemented' },
      { name: 'System image', detail: 'Built with Buildroot. Two system slots, the running one mounted read-only, and a separate data partition.', status: 'implemented' },
      { name: 'A verified system', detail: 'The boot stage checks the signed seal of the system, and the kernel checks every block as it is read.', status: 'implemented' },
      { name: 'Verified boot from the hardware up', detail: 'Checking the kernel and the boot stage. Nothing checks them yet.', status: 'planned' },
      { name: 'Pinned, reproducible builds', detail: 'Buildroot pinned to a tag so that builds repeat exactly.', status: 'planned' },
    ],
  },
  {
    id: 'hardware',
    name: 'ARM64 Hardware',
    summary: 'An emulated ARM64 device today. Nothing has yet run on a phone or a board.',
    parts: [
      { name: 'QEMU', detail: 'The virt machine, on an Apple Silicon Mac or a Linux host.', status: 'implemented' },
      { name: 'Reference board', detail: 'An ARM64 development board.', status: 'planned' },
      { name: 'Phone', detail: 'Display, touch, Wi-Fi, sound, battery, modem, camera, sensors, GPU.', status: 'planned' },
    ],
  },
]

export const ARCHITECTURE_NOTE =
  'This is the architecture as it stands in the emulator. It will evolve: the compositor is interim, the bus protocol is at version 0, and the hardware layer does not exist yet.'

// An idea, drawn dashed. Nothing in it is built.
export const RESEARCH_STACK: string[] = [
  'KARNA Applications',
  'KARNA Services',
  'Capability Security',
  'Future Microkernel / seL4 Research',
  'Hardware',
]

export const RESEARCH_NOTE =
  'A possible long-term direction is a smaller trusted foundation: a microkernel in the style of seL4 under the system services, with capability-based security in place of named permissions. Nothing in it is built, designed in detail or scheduled, and no part of the current system depends on it.'

export interface TreeEntry {
  path: string
  detail?: string
  depth: 0 | 1 | 2
}

// The repositories as they are, laid out as a clone of the main repository
// with its submodules gives them.
export const REPOSITORY_LAYOUT: TreeEntry[] = [
  { path: 'karna/', detail: 'the main repository', depth: 0 },
  { path: 'core/', detail: 'repository: the system', depth: 1 },
  { path: 'services/', detail: 'init, bus, services, in Rust', depth: 2 },
  { path: 'packages/', detail: 'the SDK, in Dart', depth: 2 },
  { path: 'br2-external/', detail: 'the image, with Buildroot', depth: 2 },
  { path: 'scripts/', detail: 'build, run, test', depth: 2 },
  { path: 'tools/', detail: 'the build containers', depth: 2 },
  { path: 'docs/', detail: 'technical documents', depth: 2 },
  { path: 'apps/', detail: 'repository: the eleven apps', depth: 1 },
  { path: 'website/', detail: 'repository: this site', depth: 1 },
  { path: 'docs/', detail: 'roadmap, governance', depth: 1 },
  { path: 'scripts/', detail: 'work across repositories', depth: 1 },
  { path: 'Makefile', detail: 'drives it all from the top', depth: 1 },
]

export const REPOSITORY_LAYOUT_NOTE =
  'Each of core, apps and website is a repository of its own with its own history. The main repository records which commits of them work together.'

export const PROPOSED_LAYOUT_NOTE =
  'The project is organised as several repositories. This proposal describes how the parts might be arranged inside them as they grow; nothing is arranged this way today.'

// A possible arrangement for a later stage. Nothing is organised this way today.
export const PROPOSED_LAYOUT: TreeEntry[] = [
  { path: 'kernel/', depth: 0 },
  { path: 'boot/', depth: 0 },
  { path: 'system/', depth: 0 },
  { path: 'init/', depth: 1 },
  { path: 'services/', depth: 1 },
  { path: 'security/', depth: 1 },
  { path: 'networking/', depth: 1 },
  { path: 'ui/', depth: 0 },
  { path: 'compositor/', depth: 1 },
  { path: 'launcher/', depth: 1 },
  { path: 'settings/', depth: 1 },
  { path: 'sdk/', depth: 0 },
  { path: 'apps/', depth: 0 },
  { path: 'ai/', depth: 0 },
  { path: 'inference/', depth: 1 },
  { path: 'voice/', depth: 1 },
  { path: 'memory/', depth: 1 },
  { path: 'context/', depth: 1 },
  { path: 'build/', depth: 0 },
  { path: 'tests/', depth: 0 },
  { path: 'docs/', depth: 0 },
]

// The stack drawn in the hero, top first. `split` layers sit side by side.
export interface HeroLayer {
  name: string
  detail: string
  split?: { name: string; detail: string }
}

export const HERO_STACK: HeroLayer[] = [
  { name: 'KARNA AI', detail: 'assistant service · on-device model' },
  { name: 'KARNA Services', detail: 'system · settings · notifications · apps · files' },
  {
    name: 'Security',
    detail: 'service bus · a permission check on every call',
    split: { name: 'Application', detail: 'eleven apps · one Linux user each' },
  },
  { name: 'KARNA OS Core', detail: 'karna-boot · karna-init · Linux kernel 6.12' },
  { name: 'ARM64 Hardware', detail: 'emulated in QEMU today' },
]
