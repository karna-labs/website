// The AI architecture section: the flow of a request, stage by stage, with
// the parts that exist today told apart from the planned ones.

import type { Status } from './status'

export interface FlowPart {
  name: string
  detail: string
  status: Status
}

export interface FlowStage {
  id: string
  name: string
  role: string
  parts: FlowPart[]
}

export const AI_FLOW: FlowStage[] = [
  {
    id: 'user',
    name: 'User',
    role: 'A person asks for something.',
    parts: [],
  },
  {
    id: 'input',
    name: 'Input',
    role: 'How the request reaches the system.',
    parts: [
      { name: 'Text', detail: 'The command bar on the home screen, and the Assistant app.', status: 'implemented' },
      { name: 'Touch', detail: 'Example requests as chips on the home screen. A pointer in the emulator.', status: 'implemented' },
      { name: 'Voice', detail: 'Needs audio.', status: 'planned' },
    ],
  },
  {
    id: 'karna-ai',
    name: 'KARNA AI',
    role: 'The service in.karna.assistant. Plain rules recognise commands; everything else goes to a small model on the device.',
    parts: [
      { name: 'Intent', detail: 'Three kinds of command: open an app, change the theme, change the language.', status: 'implemented' },
      { name: 'Context', detail: 'What is on screen and what the person is doing.', status: 'planned' },
      { name: 'Memory', detail: 'Nothing is remembered between restarts.', status: 'planned' },
    ],
  },
  {
    id: 'permission-engine',
    name: 'Permission engine',
    role: 'The service bus. The assistant runs under its own limited identity, and the broker checks each of its calls exactly as it checks an app’s.',
    parts: [
      { name: 'Per-call check', detail: 'The assistant holds three permissions: provide its service, launch apps, write settings.', status: 'implemented' },
    ],
  },
  {
    id: 'os-apis',
    name: 'KARNA OS APIs',
    role: 'The methods of the system services that the assistant is allowed to call.',
    parts: [
      { name: 'Apps', detail: 'Launch an installed app.', status: 'implemented' },
      { name: 'Settings', detail: 'Change the theme or the language.', status: 'implemented' },
      { name: 'Messages', detail: 'Not an action today. Needs a phone.', status: 'planned' },
      { name: 'Files', detail: 'Not an action today. The assistant holds no files permission.', status: 'planned' },
    ],
  },
  {
    id: 'result',
    name: 'User',
    role: 'The reply, and the action that was taken. A refusal is reported, not hidden.',
    parts: [],
  },
]

export const AI_PRINCIPLE =
  'KARNA AI should never silently perform privileged actions. System actions should pass through explicit permission and capability boundaries.'

// How the model is kept from doing harm. All of this is built.
export const AI_SAFEGUARDS: string[] = [
  'The model is treated as untrusted. It never touches the system directly.',
  'It can only produce a structured answer: an action from a fixed list, and a target that must be an installed app, a theme or a language.',
  'The service validates the answer anyway. An action that does not fit becomes a plain reply with no action.',
  'Actions go through the bus under the assistant’s own identity, which holds three permissions.',
  'Conversations are kept per app. One app never sees what another asked.',
]

export const AI_LIMITS: string[] = [
  'Only three kinds of action.',
  'Questions are answered in English only.',
  'The default model is small. Its general knowledge is thin and it can be confidently wrong.',
  'No voice, and no memory between restarts.',
]
