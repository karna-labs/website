// The project's repositories on GitHub. The project is a set of
// repositories under one organisation, and `site.config.json` names the
// organisation and the repositories under "github". Every GitHub address the
// site shows, and every one the checks allow, is formed here from those
// names:
//
//   https://github.com/<organization>/<repository>
//
// While "organization" is null no address can be formed, and each function
// below returns null.
//
// An address is formed for every repository, but the pages show only the
// ones that answer for a reader: the organisation's own page, and a
// repository once it is public. A private repository's address answers
// "not found" to anyone outside the project.
//
// This file has no imports, so the site, the build plugins and the build
// scripts can all use it.

/**
 * @typedef {'main' | 'core' | 'apps' | 'website'} RepositoryKey
 * @typedef {{ main: string, core: string, apps: string, website: string }} RepositoryNames
 * @typedef {{
 *   organization: string | null,
 *   repositories: RepositoryNames,
 *   publicRepositories?: readonly string[],
 *   sourcePublic?: boolean,
 * }} GithubNames
 * @typedef {{ main: string, core: string, apps: string, website: string }} RepositoryAddresses
 * @typedef {{ main: string | null, core: string | null, apps: string | null, website: string | null }} ShownRepositoryAddresses
 */

/** The address every organisation and repository address begins with. */
export const GITHUB_ORIGIN = 'https://github.com'

/**
 * The name of the organisation's profile repository. GitHub fixes the name:
 * an organisation's public profile is read from a public repository called
 * ".github", which also holds the policies shared by every repository.
 */
export const PROFILE_REPOSITORY = '.github'

/** The repositories the configuration names, in the order the site lists them. */
export const REPOSITORY_KEYS = /** @type {readonly RepositoryKey[]} */ (['main', 'core', 'apps', 'website'])

// What GitHub accepts as the name of an organisation: letters, digits and
// single hyphens, not at either end, at most 39 characters.
const ORGANIZATION_NAME = /^(?!.*--)[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/

// What GitHub accepts as the name of a repository.
const REPOSITORY_NAME = /^(?!\.{1,2}$)[A-Za-z0-9._-]{1,100}$/

/**
 * The address of the organisation, without a trailing slash, or null while
 * no organisation is configured.
 * @param {GithubNames} github
 * @returns {string | null}
 */
export function organizationAddress(github) {
  return github.organization === null ? null : `${GITHUB_ORIGIN}/${github.organization}`
}

/**
 * The address of each repository, or null while no organisation is
 * configured.
 * @param {GithubNames} github
 * @returns {RepositoryAddresses | null}
 */
export function repositoryAddresses(github) {
  const organization = organizationAddress(github)
  if (organization === null) return null
  return {
    main: `${organization}/${github.repositories.main}`,
    core: `${organization}/${github.repositories.core}`,
    apps: `${organization}/${github.repositories.apps}`,
    website: `${organization}/${github.repositories.website}`,
  }
}

/**
 * The address of the organisation's profile repository, or null while no
 * organisation is configured.
 * @param {GithubNames} github
 * @returns {string | null}
 */
export function profileRepositoryAddress(github) {
  const organization = organizationAddress(github)
  return organization === null ? null : `${organization}/${PROFILE_REPOSITORY}`
}

/**
 * True when a repository is public: every one once "sourcePublic" is true,
 * and before that the ones listed in "publicRepositories".
 * @param {GithubNames} github
 * @param {RepositoryKey} key
 * @returns {boolean}
 */
export function isPublicRepository(github, key) {
  if (github.sourcePublic === true) return true
  return Array.isArray(github.publicRepositories) && github.publicRepositories.includes(key)
}

/**
 * The addresses the pages may show. The organisation's address, and that of
 * its profile repository, whenever an organisation is configured: both are
 * public by GitHub's design. A repository's address only while it is
 * public, and null for a private one.
 * @param {GithubNames} github
 * @returns {{ organization: string | null, profile: string | null, repositories: ShownRepositoryAddresses }}
 */
export function shownAddresses(github) {
  const all = repositoryAddresses(github)
  /** @param {RepositoryKey} key */
  const shown = (key) => (all !== null && isPublicRepository(github, key) ? all[key] : null)
  return {
    organization: organizationAddress(github),
    profile: profileRepositoryAddress(github),
    repositories: { main: shown('main'), core: shown('core'), apps: shown('apps'), website: shown('website') },
  }
}

/**
 * What is wrong with the "github" part of a configuration, one sentence for
 * each problem. Empty when it can be used.
 * @param {unknown} github
 * @returns {string[]}
 */
export function githubProblems(github) {
  if (github === null || typeof github !== 'object' || Array.isArray(github)) {
    return ['"github" must be an object with "organization", "repositories", "publicRepositories" and "sourcePublic"']
  }
  const { organization, repositories, publicRepositories, sourcePublic } = /** @type {Record<string, unknown>} */ (github)
  const wrong = []
  if (organization !== null && !(typeof organization === 'string' && ORGANIZATION_NAME.test(organization))) {
    wrong.push(
      '"github.organization" must be null, or the name of the organisation as it appears in its GitHub address, with no address around it',
    )
  }
  const names = repositories !== null && typeof repositories === 'object' ? /** @type {Record<string, unknown>} */ (repositories) : {}
  for (const key of REPOSITORY_KEYS) {
    const name = names[key]
    if (!(typeof name === 'string' && REPOSITORY_NAME.test(name))) {
      wrong.push(`"github.repositories.${key}" must be the name of a repository by itself, such as "${key === 'main' ? 'karna' : key}"`)
    }
  }
  if (!Array.isArray(publicRepositories)) {
    wrong.push('"github.publicRepositories" must be a list of the repositories that are public, such as ["website"], or [] for none')
  } else {
    for (const entry of publicRepositories) {
      if (!REPOSITORY_KEYS.includes(/** @type {RepositoryKey} */ (entry))) {
        wrong.push(
          `"github.publicRepositories" lists ${JSON.stringify(entry)}, which is not one of the repositories: ${REPOSITORY_KEYS.map((key) => `"${key}"`).join(', ')}`,
        )
      }
    }
    if (publicRepositories.length > 0 && organization === null) {
      wrong.push('"github.publicRepositories" must be empty while "github.organization" is null: a public repository has an address')
    }
  }
  if (typeof sourcePublic !== 'boolean') {
    wrong.push('"github.sourcePublic" must be true or false')
  } else if (sourcePublic && organization === null) {
    wrong.push('"github.sourcePublic" cannot be true while "github.organization" is null: a public repository has an address')
  }
  return wrong
}
