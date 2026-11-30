// "What makes KARNA different": seven features, each with what exists today
// and what is planned. Every line carries its own status.

import type { Status } from './status'

export interface FeatureLine {
  text: string
  status: Status
}

export interface FeatureGroup {
  heading: string
  lines: FeatureLine[]
}

export interface Feature {
  id: string
  name: string
  statement: string
  description: string
  current: FeatureGroup
  planned: FeatureGroup
  /** A layered stack shown with the feature, top layer first. */
  stack?: string[]
  note?: string
}

const done = (text: string): FeatureLine => ({ text, status: 'implemented' })
const planned = (text: string): FeatureLine => ({ text, status: 'planned' })

export const FEATURES: Feature[] = [
  {
    id: 'ai-native',
    name: 'AI-Native',
    statement: 'Not an assistant application. An operating-system capability.',
    description:
      'The assistant is a system service on the same bus as every other service. It acts through the permission checks that apps pass through, under an identity of its own.',
    current: {
      heading: 'Current',
      lines: [
        done('A small language model runs on the device, behind the service in.karna.assistant.'),
        done('Three kinds of command are carried out: open an app, change the theme, change the language.'),
        done('Commands are understood in all 23 languages of the system, by plain rules, without the model.'),
        done('Questions are answered in English only. The model’s general knowledge is unreliable.'),
        done('No question or answer leaves the device.'),
      ],
    },
    planned: {
      heading: 'Planned',
      lines: [
        planned('Voice commands. They need sound, which the device does not have yet.'),
        planned('Conversation in Indian languages.'),
        planned('Personal memory and a context engine.'),
        planned('Notification intelligence, vision and actions across applications.'),
      ],
    },
  },
  {
    id: 'privacy-first',
    name: 'Privacy First',
    statement: 'Intelligence should not require surrendering your data.',
    description:
      'Privacy is built from the way apps are run, not from a settings page. An app starts with nothing and is given what the person approves.',
    current: {
      heading: 'Current',
      lines: [
        done('Every app is its own Linux user, with its own view of the files, the processes and the network.'),
        done('An app has no network unless it holds the network permission. None of the apps shipped with the system holds it.'),
        done('An installed app holds no permission until the person approves it, one switch per permission.'),
        done('An app that needs a permission it does not hold asks the person at that moment: Allow or Don’t allow.'),
        done('An app can be handed one file the person chooses instead of access to all shared files.'),
        done('The assistant’s model runs on the device.'),
      ],
    },
    planned: {
      heading: 'Planned',
      lines: [
        planned('Encryption of the data on the device. The screen lock does not encrypt anything today.'),
        planned('A person’s control over what the assistant remembers. Today it remembers nothing between restarts.'),
      ],
    },
  },
  {
    id: 'non-android',
    name: 'Non-Android',
    statement: 'KARNA OS is being designed as an independent platform, not as an Android fork.',
    description:
      'The Linux kernel is the initial foundation. Above it the user space is the project’s own. There is no AOSP code, no Android runtime and no Android hardware layer in it.',
    current: {
      heading: 'Current',
      lines: [
        done('The project’s own init, karna-init, is process 1.'),
        done('Its own service bus, system services, app model and signed package format.'),
        done('Its own SDK for apps, in Dart, and a shared UI package.'),
        done('An interim compositor, Weston. Apps are written with Flutter.'),
      ],
    },
    planned: {
      heading: 'Planned',
      lines: [
        planned('The project’s own compositor, with an app switcher and a system-wide navigation layer.'),
        planned('Delivering system updates over the network. Signed system updates, written to the other of two system slots and rolled back if they do not come up, already work, applied by a developer command.'),
      ],
    },
    stack: [
      'KARNA Applications',
      'KARNA APIs',
      'KARNA System Services',
      'KARNA Security Layer',
      'OS Core',
      'ARM64 Hardware',
    ],
  },
  {
    id: 'indian-first',
    name: 'Indian First',
    statement: 'Indian languages are part of the system from the first screen.',
    description:
      'The interface exists in 23 languages: English and the 22 scheduled languages of India. A language is chosen at first start. The state of each translation is stated exactly.',
    current: {
      heading: 'Current',
      lines: [
        done('Written by the project: English and Kannada.'),
        done(
          'Draft translations awaiting review by native speakers: Assamese, Bengali, Bodo, Dogri, Gujarati, Hindi, Kashmiri, Konkani, Maithili, Malayalam, Manipuri, Marathi, Nepali, Odia, Punjabi, Sanskrit, Santali, Sindhi, Tamil, Telugu and Urdu.',
        ),
        done('A keyboard for the script of each of the system’s languages.'),
        done('Right-to-left layout for Urdu, Kashmiri and Sindhi.'),
        done('The assistant’s three commands are understood in every one of these languages.'),
      ],
    },
    planned: {
      heading: 'Planned',
      lines: [
        planned('Review of every draft translation by native speakers.'),
        planned('Voice in any language.'),
        planned('Conversation with the assistant in Indian languages.'),
      ],
    },
    note: 'The 21 draft translations are not finished work. Until a native speaker has reviewed a language, the site calls it a draft.',
  },
  {
    id: 'developer-first',
    name: 'Developer First',
    statement: 'A platform is worth what developers can build on it.',
    description:
      'An app developer works against a running system in the emulator: build an app, sign it, install it on the running device and drive it from scripts.',
    current: {
      heading: 'Current',
      lines: [
        done('karna_sdk, a Dart client for the service bus, and karna_ui, the shared UI package.'),
        done('The system services’ methods, reached through the bus. The protocol is at version 0 and will change.'),
        done('One script builds, signs and installs an app on the running device.'),
        done('An emulated device in QEMU, with scripts to take a screenshot, tap, swipe and type.'),
        done('make test runs every test that needs no device; make boot-test checks a booted image.'),
        done('A signed package file in the Downloads folder installs from the Apps app, after the person sees its version, publisher key and permissions.'),
        done('Continuous integration on the core and website repositories, on every push.'),
      ],
    },
    planned: {
      heading: 'Planned',
      lines: [
        planned('A separate command-line tool for app developers.'),
        planned('An app store.'),
        planned('Continuous integration on the apps repository.'),
      ],
    },
  },
  {
    id: 'open-hardware-path',
    name: 'Open Hardware Path',
    statement: 'From an emulator to real hardware, one step at a time.',
    description:
      'The system runs only in the emulator today. The path to hardware starts with devices that have good mainline Linux support.',
    current: {
      heading: 'Current',
      lines: [
        done('QEMU, emulating an ARM64 device, on an Apple Silicon Mac or a Linux host.'),
        done('Graphics are rendered in software, and the pointer is a tablet-style device with a cursor.'),
      ],
    },
    planned: {
      heading: 'Planned',
      lines: [
        planned('An ARM64 reference board.'),
        planned('A phone with good mainline Linux support: display, touch, Wi-Fi, sound, battery, then modem.'),
        planned('Calls and messages, a camera, sensors, graphics on the GPU and power management.'),
        planned('Eventually, dedicated KARNA hardware.'),
      ],
    },
  },
  {
    id: 'offline-first',
    name: 'Offline First',
    statement: 'Your device should remain useful even when the network is unavailable.',
    description:
      'The system is built so that the network is something an app is granted, not something the system depends on.',
    current: {
      heading: 'Current',
      lines: [
        done('The assistant runs on the device. Its commands work on a device with no model at all.'),
        done('None of the apps shipped with the system holds the network permission.'),
        done('Settings, notes, shared files and installed apps are kept on the device’s own data partition.'),
      ],
    },
    planned: {
      heading: 'Planned',
      lines: [
        planned('A network status service.'),
        planned('Wi-Fi and mobile data, which come with hardware.'),
      ],
    },
  },
]
