// Tests of the repository tokens of the documentation pages
// (plugins/repo-tokens.mjs) and of the addresses they are replaced with
// (scripts/lib/github.mjs).

import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { ADDRESS_PENDING, substituteRepositoryTokens } from '../../plugins/repo-tokens.mjs'
import { githubProblems, organizationAddress, repositoryAddresses, shownAddresses } from '../lib/github.mjs'
import { GITHUB_WITH_ORGANIZATION } from './helpers.mjs'

const DOCS = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs')

const WITHOUT_ORGANIZATION = { ...GITHUB_WITH_ORGANIZATION, organization: null }
const ADDRESSES = repositoryAddresses(GITHUB_WITH_ORGANIZATION)

const PAGE = [
  '# Building',
  '',
  'Clone the main repository with its submodules. One command gets everything.',
  '',
  '```bash',
  'git clone --recurse-submodules {{repo:main}}',
  'cd karna',
  '```',
  '',
  'The apps are in a repository of their own. Its address is {{repo:apps}}. They are built with Flutter.',
  '',
  '```bash',
  'make all',
  '```',
  '',
].join('\n')

test('forms every address from the organisation and the repository names', () => {
  assert.equal(organizationAddress(GITHUB_WITH_ORGANIZATION), 'https://github.com/karna-fixture')
  assert.deepEqual(ADDRESSES, {
    main: 'https://github.com/karna-fixture/karna',
    core: 'https://github.com/karna-fixture/core',
    apps: 'https://github.com/karna-fixture/apps',
    website: 'https://github.com/karna-fixture/website',
  })
  const renamed = { organization: 'karna-fixture', repositories: { main: 'os', core: 'system', apps: 'apps', website: 'site' } }
  assert.equal(repositoryAddresses(renamed).main, 'https://github.com/karna-fixture/os')
  assert.equal(repositoryAddresses(renamed).website, 'https://github.com/karna-fixture/site')
})

test('forms no address while no organisation is configured', () => {
  assert.equal(organizationAddress(WITHOUT_ORGANIZATION), null)
  assert.equal(repositoryAddresses(WITHOUT_ORGANIZATION), null)
})

test('shows an address only once the source is public', () => {
  const stillPrivate = { ...GITHUB_WITH_ORGANIZATION, sourcePublic: false }
  assert.deepEqual(shownAddresses(stillPrivate), { organization: null, repositories: null })
  const open = { ...GITHUB_WITH_ORGANIZATION, sourcePublic: true }
  assert.deepEqual(shownAddresses(open), { organization: 'https://github.com/karna-fixture', repositories: ADDRESSES })
  assert.deepEqual(shownAddresses({ ...WITHOUT_ORGANIZATION, sourcePublic: false }), { organization: null, repositories: null })
})

test('accepts both states of the configuration and says what is wrong with any other', () => {
  assert.deepEqual(githubProblems(GITHUB_WITH_ORGANIZATION), [])
  assert.deepEqual(githubProblems(WITHOUT_ORGANIZATION), [])
  assert.equal(githubProblems(undefined).length, 1)
  assert.match(githubProblems({ ...WITHOUT_ORGANIZATION, organization: 'two--hyphens' })[0], /"github\.organization"/)
  assert.match(githubProblems({ ...WITHOUT_ORGANIZATION, organization: '-leading' })[0], /"github\.organization"/)
  assert.match(githubProblems({ ...WITHOUT_ORGANIZATION, sourcePublic: true })[0], /cannot be true while "github\.organization" is null/)
  assert.equal(githubProblems({ organization: null, sourcePublic: false }).length, 4)
})

test('with an organisation, every token becomes the address of its repository', () => {
  const result = substituteRepositoryTokens(PAGE, ADDRESSES)
  assert.equal(
    result,
    PAGE.replace('{{repo:main}}', 'https://github.com/karna-fixture/karna').replace('{{repo:apps}}', 'https://github.com/karna-fixture/apps'),
  )
  assert.match(result, /^git clone --recurse-submodules https:\/\/github\.com\/karna-fixture\/karna$/m)
  assert.doesNotMatch(result, /\{\{repo:/)
  assert.ok(!result.includes(ADDRESS_PENDING))

  const all = substituteRepositoryTokens('{{repo:main}} {{repo:core}} {{repo:apps}} {{repo:website}}', ADDRESSES)
  assert.equal(all, Object.values(ADDRESSES).join(' '))
})

test('without an organisation, a code block or a sentence that holds a token becomes the one plain sentence', () => {
  const result = substituteRepositoryTokens(PAGE, null)
  assert.equal(
    result,
    [
      '# Building',
      '',
      'Clone the main repository with its submodules. One command gets everything.',
      '',
      ADDRESS_PENDING,
      '',
      `The apps are in a repository of their own. ${ADDRESS_PENDING} They are built with Flutter.`,
      '',
      '```bash',
      'make all',
      '```',
      '',
    ].join('\n'),
  )
  assert.equal(ADDRESS_PENDING, "The repository's address will be published here when the source is opened.")
  // The whole block went, the command beside the address included.
  assert.doesNotMatch(result, /cd karna|git clone/)
  assert.doesNotMatch(result, /\{\{repo:|github\.com/)
})

test('without an organisation, the sentence is shown once where two replacements meet', () => {
  const page = [
    'The source is at {{repo:main}}. The apps are at {{repo:apps}}.',
    '',
    '```bash',
    'git clone {{repo:core}}',
    '```',
    '',
    '~~~text',
    '{{repo:website}}',
    '~~~',
    '',
    'After that, build.',
  ].join('\n')
  assert.equal(substituteRepositoryTokens(page, null), [ADDRESS_PENDING, '', 'After that, build.'].join('\n'))
})

test('without an organisation, a list item keeps its marker and a block in a list its indentation', () => {
  const page = [
    '1. Fork the repository at {{repo:core}}.',
    '2. Clone your fork:',
    '',
    '   ```bash',
    '   git clone {{repo:core}}',
    '   ```',
    '',
    '- See `core/README.md`. The address is {{repo:core}}!',
  ].join('\n')
  assert.equal(
    substituteRepositoryTokens(page, null),
    [`1. ${ADDRESS_PENDING}`, '2. Clone your fork:', '', `   ${ADDRESS_PENDING}`, '', `- See \`core/README.md\`. ${ADDRESS_PENDING}`].join('\n'),
  )
})

test('leaves a page without tokens exactly as it is', () => {
  const page = 'Run `make all`.\n\n```bash\nmake all\n```\n\nA brace pair {{like this}} is not a token.\n'
  assert.equal(substituteRepositoryTokens(page, null), page)
  assert.equal(substituteRepositoryTokens(page, ADDRESSES), page)
})

test('refuses a token that names no repository', () => {
  for (const addresses of [ADDRESSES, null]) {
    assert.throws(() => substituteRepositoryTokens('Clone {{repo:ide}}.', addresses), /\{\{repo:ide\}\} names no repository/)
  }
})

test('every documentation page reads whole in both states', () => {
  const pages = readdirSync(DOCS).filter((name) => name.endsWith('.md'))
  assert.ok(pages.length > 0)
  let withTokens = 0
  for (const name of pages) {
    const source = readFileSync(join(DOCS, name), 'utf8')
    // An address is never written into a page; it comes from the configuration.
    assert.doesNotMatch(source, /github\.com/, `${name} writes a GitHub address; use a {{repo:...}} token`)
    if (source.includes('{{repo:')) withTokens += 1

    const without = substituteRepositoryTokens(source, null)
    assert.doesNotMatch(without, /\{\{repo:/, name)
    assert.doesNotMatch(without, /github\.com/, name)
    assert.equal(without.includes(ADDRESS_PENDING), source.includes('{{repo:'), name)

    const withAddresses = substituteRepositoryTokens(source, ADDRESSES)
    assert.doesNotMatch(withAddresses, /\{\{repo:/, name)
    assert.ok(!withAddresses.includes(ADDRESS_PENDING), name)
  }
  assert.ok(withTokens > 0, 'no page of docs/ uses a repository token')
})
