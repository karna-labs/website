// Addresses. A "site path" is a path as the site's own pages name each other,
// such as "/docs/build/#tests"; the functions here place it under the base
// path the site is served from, or give its full public address.

/** The base path the site is served under. Always ends with "/". */
export const BASE: string = import.meta.env.BASE_URL

/** The public address of the site, without a trailing slash. */
export const SITE_URL: string = __SITE_URL__

/** The address of a site path, for an href. */
export function href(sitePath: string): string {
  return BASE + sitePath.replace(/^\//, '')
}

/** The full public address of a site path, for canonical links. */
export function publicUrl(sitePath: string): string {
  return SITE_URL + sitePath
}

/** The site path of a browser pathname: the base path removed, a trailing slash ensured. */
export function toSitePath(pathname: string): string {
  const baseWithoutSlash = BASE.replace(/\/$/, '')
  let path = pathname.startsWith(baseWithoutSlash) ? pathname.slice(baseWithoutSlash.length) : pathname
  path = path.replace(/\/index\.html$/, '/')
  if (!path.startsWith('/')) path = `/${path}`
  if (!path.endsWith('/')) path = `${path}/`
  return path
}
