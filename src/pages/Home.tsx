import { HOME_META } from '../data/meta'
import { useHead } from '../head'
import { AiArchitecture } from '../sections/AiArchitecture'
import { Architecture } from '../sections/Architecture'
import { BuiltInPublic } from '../sections/BuiltInPublic'
import { Community } from '../sections/Community'
import { Contribution } from '../sections/Contribution'
import { Developers } from '../sections/Developers'
import { Different } from '../sections/Different'
import { DocsHub } from '../sections/DocsHub'
import { Early } from '../sections/Early'
import { FinalCta } from '../sections/FinalCta'
import { Hero } from '../sections/Hero'
import { Identity } from '../sections/Identity'
import { Next } from '../sections/Next'
import { Licence, Philosophy } from '../sections/Philosophy'
import { Principles } from '../sections/Principles'
import { Roadmap } from '../sections/Roadmap'
import { RunningToday } from '../sections/RunningToday'
import { Security } from '../sections/Security'
import { Why } from '../sections/Why'

/** The home page: every section, in the order that tells the story. */
export function Home() {
  useHead(HOME_META, '/')
  return (
    <>
      <Hero />
      <Early />
      <Why />
      <Principles />
      <Different />
      <RunningToday />
      <Architecture />
      <AiArchitecture />
      <Security />
      <Developers />
      <Roadmap />
      <Next />
      <DocsHub />
      <BuiltInPublic />
      <Contribution />
      <Community />
      <Identity />
      <Philosophy />
      <Licence />
      <FinalCta />
    </>
  )
}
