// Repository addresses in the documentation pages.
//
// A page in `docs/` does not write the address of a repository, because the
// address depends on the configuration (`github` in site.config.json). It
// writes a token instead:
//
//   {{repo:main}}      the main repository, `karna`
//   {{repo:core}}      the core repository
//   {{repo:apps}}      the apps repository
//   {{repo:website}}   the website repository
//
// A token whose repository has an address to show (a public repository of a
// configured organisation) becomes that address, as in
// "https://github.com/<organization>/website".
//
// A token whose repository has none, because it is private or because no
// organisation is configured, cannot be written truthfully, so whatever
// contains it is replaced by one plain sentence (ADDRESS_PENDING):
//   - a fenced code block that contains a token is replaced as a whole;
//   - in running text, each sentence that contains a token is replaced.
// Two replacements in a row are shown once.
//
// Use a token in a fenced block or in a sentence of a paragraph or a list
// item. A table row or a heading has no sentence to replace, so a token
// there would take the whole row or heading with it. A sentence ends at a
// full stop, a question mark or an exclamation mark that is followed by
// white space.

/** @typedef {{ main: string | null, core: string | null, apps: string | null, website: string | null }} ShownRepositoryAddresses */

/** The sentence shown in place of anything that needs an address that does not exist yet. */
export const ADDRESS_PENDING = "The repository's address will be published here when the source is opened."

const TOKEN = /\{\{repo:([^}]*)\}\}/g
const TOKEN_START = '{{repo:'
const KEYS = ['main', 'core', 'apps', 'website']

// The start of a fenced code block: its indentation, then the fence.
const FENCE_OPEN = /^(\s*)(`{3,}|~{3,})/

// What may stand before the first sentence of a paragraph: the markers of a
// list item or of a quotation.
const LEADING_MARKERS = /^\s*(?:(?:[-*+]|\d+[.)]|>)\s+)*/

function hasToken(text) {
  return text.includes(TOKEN_START)
}

// Stops the build when a page names a repository the configuration does not have.
function checkTokens(markdown) {
  for (const match of markdown.matchAll(TOKEN)) {
    if (!KEYS.includes(match[1])) {
      throw new Error(`${match[0]} names no repository. The tokens are ${KEYS.map((key) => `{{repo:${key}}}`).join(', ')}.`)
    }
  }
}

// The index of the line that closes the fence opened at `start`, or of the
// last line when it is never closed.
function fenceEnd(lines, start, fence) {
  const close = new RegExp(`^\\s*${fence[0]}{${fence.length},}\\s*$`)
  for (let index = start + 1; index < lines.length; index += 1) {
    if (close.test(lines[index])) return index
  }
  return lines.length - 1
}

// A paragraph with each sentence that contains a token replaced. The white
// space between sentences is kept as it is, line breaks included, and a
// sentence that begins a line keeps the markers before it.
function withoutAddressSentences(paragraph) {
  // Sentences are at the even positions, the white space between them at the odd ones.
  const parts = paragraph.split(/(?<=[.!?])(\s+)/)
  let result = ''
  let lastWasPending = false
  for (let index = 0; index < parts.length; index += 2) {
    const sentence = parts[index]
    const gap = index > 0 ? parts[index - 1] : ''
    if (!hasToken(sentence)) {
      result += gap + sentence
      lastWasPending = false
      continue
    }
    if (lastWasPending) continue
    const beginsLine = index === 0 || gap.includes('\n')
    const markers = beginsLine ? (LEADING_MARKERS.exec(sentence)?.[0] ?? '') : ''
    result += gap + markers + ADDRESS_PENDING
    lastWasPending = true
  }
  return result
}

/**
 * Replaces the repository tokens of a Markdown page, as the comment at the
 * top of this file describes.
 * @param {string} markdown
 * @param {ShownRepositoryAddresses | null} addresses The address of each
 *   repository, null for one that has none to show, or null in place of all
 *   of them while no repository has one.
 * @returns {string}
 */
export function substituteRepositoryTokens(markdown, addresses) {
  if (!hasToken(markdown)) return markdown
  checkTokens(markdown)
  // The tokens that have an address become it; the others are left for the
  // replacement below.
  const withAddresses =
    addresses === null ? markdown : markdown.replace(TOKEN, (whole, key) => addresses[key] ?? whole)
  if (!hasToken(withAddresses)) return withAddresses
  return withoutPendingTokens(withAddresses)
}

// Replaces whatever holds a token that is left, as the comment at the top of
// this file describes.
function withoutPendingTokens(markdown) {
  const lines = markdown.split('\n')
  const result = []
  // True while the last thing written, blank lines aside, ends with the
  // sentence, so that the next one is not written again below it.
  let pendingShown = false
  // Writes a block. One that is the sentence alone is left out when the
  // sentence has just been shown, together with the blank lines before it.
  const write = (block) => {
    const isPending = block.trim() === ADDRESS_PENDING
    if (isPending && pendingShown) {
      while (result.length > 0 && result[result.length - 1].trim() === '') result.pop()
      return
    }
    result.push(block)
    pendingShown = block.endsWith(ADDRESS_PENDING)
  }

  let index = 0
  while (index < lines.length) {
    const line = lines[index]
    const fence = FENCE_OPEN.exec(line)
    if (fence) {
      const end = fenceEnd(lines, index, fence[2])
      const block = lines.slice(index, end + 1)
      write(block.some(hasToken) ? fence[1] + ADDRESS_PENDING : block.join('\n'))
      index = end + 1
      continue
    }
    if (line.trim() === '') {
      result.push(line)
      index += 1
      continue
    }
    // A paragraph: the lines up to the next blank line or fence.
    let end = index
    while (end + 1 < lines.length && lines[end + 1].trim() !== '' && !FENCE_OPEN.test(lines[end + 1])) end += 1
    const paragraph = lines.slice(index, end + 1).join('\n')
    write(hasToken(paragraph) ? withoutAddressSentences(paragraph) : paragraph)
    index = end + 1
  }
  return result.join('\n')
}
