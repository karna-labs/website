// The project's repositories on GitHub. The project is four repositories
// under one organisation, and `site.config.json` names the organisation and
// the repositories under "github". Every GitHub address the site shows, and
// every one the checks allow, is formed here from those names:
//
//   https://github.com/<organization>/<repository>
//
// While "organization" is null no address can be formed, and each function
// below returns null.
//
// This file has no imports, so the site, the build plugins and the build
// scripts can all use it.

/**
 * @typedef {'main' | 'core' | 'apps' | 'website'} RepositoryKey
 * @typedef {{ main: string, core: string, apps: string, website: string }} RepositoryNames
 * @typedef {{ organization: string | null, repositories: RepositoryNames, sourcePublic?: boolean }} GithubNames
 * @typedef {{ main: string, core: string, apps: string, website: string }} RepositoryAddresses
 */

/** The address every organisation and repository address begins with. */
export const GITHUB_ORIGIN = 'https://github.com'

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
 * The addresses the pages may show: the organisation's and each
 * repository's once "sourcePublic" is true, and null for both until then.
 * A private repository's address answers "not found" to a reader, so the
 * site names none before the source is open.
 * @param {GithubNames} github
 * @returns {{ organization: string | null, repositories: RepositoryAddresses | null }}
 */
export function shownAddresses(github) {
  const open = github.sourcePublic === true
  return {
    organization: open ? organizationAddress(github) : null,
    repositories: open ? repositoryAddresses(github) : null,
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
    return ['"github" must be an object with "organization", "repositories" and "sourcePublic"']
  }
  const { organization, repositories, sourcePublic } = /** @type {Record<string, unknown>} */ (github)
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
  if (typeof sourcePublic !== 'boolean') {
    wrong.push('"github.sourcePublic" must be true or false')
  } else if (sourcePublic && organization === null) {
    wrong.push('"github.sourcePublic" cannot be true while "github.organization" is null: a public repository has an address')
  }
  return wrong
}
