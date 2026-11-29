// The screenshots shown on the site. Each is an unedited capture of KARNA OS
// running in the emulator, stored at 270x480 and, for dense displays, at its
// original 540x960. The image files are made by scripts/make-assets.mjs.

import assistant from '../assets/screens/assistant.webp'
import assistant2x from '../assets/screens/assistant@2x.webp'
import calculator from '../assets/screens/calculator.webp'
import calculator2x from '../assets/screens/calculator@2x.webp'
import clock from '../assets/screens/clock.webp'
import clock2x from '../assets/screens/clock@2x.webp'
import drawer from '../assets/screens/drawer.webp'
import drawer2x from '../assets/screens/drawer@2x.webp'
import home from '../assets/screens/home.webp'
import home2x from '../assets/screens/home@2x.webp'
import homeNightKannada from '../assets/screens/home-night-kannada.webp'
import homeNightKannada2x from '../assets/screens/home-night-kannada@2x.webp'
import languages from '../assets/screens/languages.webp'
import languages2x from '../assets/screens/languages@2x.webp'
import lock from '../assets/screens/lock.webp'
import lock2x from '../assets/screens/lock@2x.webp'

export interface Screen {
  id: string
  src: string
  src2x: string
  width: number
  height: number
  alt: string
  caption: string
}

export const screens: Screen[] = [
  {
    id: 'home',
    src: home,
    src2x: home2x,
    width: 270,
    height: 480,
    alt: 'The home screen under a blue daytime sky: a sun on a dotted arc, the greeting "Good morning", the time 09:08 and the date Sunday, 29 November. Below a dark curved horizon are a dial of app icons (Notes, Clock, Calendar, Settings and Apps), the example requests "Open Calculator", "Open Contacts" and "Dark theme", an "All apps" button and a bar that reads "Ask or open anything".',
    caption: 'Home screen by day. Screenshot from the emulator.',
  },
  {
    id: 'home-night-kannada',
    src: homeNightKannada,
    src2x: homeNightKannada2x,
    width: 270,
    height: 480,
    alt: 'The home screen under a dark, starry sky with a moon on the dotted arc and the time 09:09. The greeting, the date, the names under the five app icons, the three example requests, the all-apps button and the bar for asking are all written in Kannada script.',
    caption: 'Home screen with the night sky, in Kannada. Screenshot from the emulator.',
  },
  {
    id: 'assistant',
    src: assistant,
    src2x: assistant2x,
    width: 270,
    height: 480,
    alt: 'The daytime home screen with a white card across the sky, just above the horizon. The card reads "Opening Calculator." and, beneath it beside a tick, "Opened Calculator", and has a close button. The dial of app icons, the example requests and the bar to ask or open anything are below.',
    caption: 'A reply from the assistant on the home screen. Screenshot from the emulator.',
  },
  {
    id: 'drawer',
    src: drawer,
    src2x: drawer2x,
    width: 270,
    height: 480,
    alt: 'The app drawer, a dark panel with a curved top edge that covers all but the top of the screen. It has a "Search apps" field with a close button beside it and eight round app icons in two rows: Apps, Assistant, Calculator and Calendar, then Clock, Contacts, Notes and Settings.',
    caption: 'App drawer. Screenshot from the emulator.',
  },
  {
    id: 'languages',
    src: languages,
    src2x: languages2x,
    width: 270,
    height: 480,
    alt: 'A list of languages over the sky and the horizon: a small sun above 23 white buttons in two columns, each naming one language in its own script. English is first; among the others are Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Tamil, Telugu and Urdu.',
    caption: 'Choosing a language. Screenshot from the emulator.',
  },
  {
    id: 'lock',
    src: lock,
    src2x: lock2x,
    width: 270,
    height: 480,
    alt: 'The lock screen: a daytime sky with the sun near the top of its dotted arc, the greeting "Good morning", the time 11:16 and the date Sunday, 29 November. On the dark ground below the horizon are the words "Enter PIN" and a keypad of round keys for the digits 0 to 9, with a delete key and a confirm key.',
    caption: 'Lock screen with the PIN keypad. Screenshot from the emulator.',
  },
  {
    id: 'clock',
    src: clock,
    src2x: clock2x,
    width: 270,
    height: 480,
    alt: 'The Clock app: a round dial showing 09:08:59 above the date Sunday, 29 November 2026, and a card of world times for Bengaluru, London, New York, Tokyo and Dubai, each with its UTC offset. A note says world times use fixed UTC offsets and ignore daylight saving. On the dark ground at the bottom are tabs for Clock (selected), Stopwatch and Timer, a back arrow and a sun button.',
    caption: 'Clock app with world times. Screenshot from the emulator.',
  },
  {
    id: 'calculator',
    src: calculator,
    src2x: calculator2x,
    width: 270,
    height: 480,
    alt: 'The Calculator app: a display showing 0 above a grid of round keys for clear, plus-minus, percent, the digits, the decimal point, delete and the four operations, with a filled teal equals key. On the dark ground at the bottom are a back arrow and a sun button.',
    caption: 'Calculator app. Screenshot from the emulator.',
  },
]
