import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite'
import { docsPlugin } from './plugins/docs.ts'
import { routePagesPlugin } from './plugins/routes.ts'
import { shownAddresses, type GithubNames } from './scripts/lib/github.mjs'
import { HOME_META } from './src/data/meta.ts'

// The shared configuration, read as the build scripts read it.
const siteConfig = JSON.parse(readFileSync(new URL('./site.config.json', import.meta.url), 'utf8')) as {
  name: string
  website: string
  github: GithubNames
}

// The addresses on GitHub that the pages may show, formed here so that the
// application carries them as plain values: the organisation's, and each
// public repository's. A private repository has none, and while no
// organisation is configured nothing in the built site names GitHub.
const githubAddresses = shownAddresses(siteConfig.github)

// The path the site is served under: "/" for a domain of its own, or
// "/<repository-name>/" for a GitHub project page. Set with BASE_PATH.
function resolveBase(): string {
  const raw = (process.env.BASE_PATH ?? '/').trim()
  const inner = raw.replace(/^\/+|\/+$/g, '')
  return inner === '' ? '/' : `/${inner}/`
}

// The full address the site is published at, without a trailing slash. It is
// used for canonical URLs and the social image. Set with SITE_URL; without
// it, the configured website address is used.
function resolveSiteUrl(): string {
  const fromEnv = process.env.SITE_URL?.trim()
  return (fromEnv || siteConfig.website).replace(/\/+$/, '')
}

// Writes the home page's title, description, canonical address and social
// metadata into index.html. The application replaces the title, description
// and addresses when it shows another page.
function headPlugin(siteUrl: string, base: string): Plugin {
  return {
    name: 'karna-head',
    transformIndexHtml(_html, context) {
      // The fonts the first screen is set in are fetched early, so that the
      // text does not wait for the style sheet to ask for them.
      const fonts = Object.keys(context.bundle ?? {})
        .filter((file) => /ibm-plex-(sans-latin-(400|500)|mono-latin-500)-normal-[\w-]+\.woff2$/.test(file))
        .sort()
        .map(
          (file): HtmlTagDescriptor => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: context.server ? file : base + file, crossorigin: true },
            injectTo: 'head',
          }),
        )
      const home = `${siteUrl}/`
      const image = `${siteUrl}/og-image.png`
      const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs, injectTo: 'head' })
      return [
        ...fonts,
        { tag: 'title', children: HOME_META.title, injectTo: 'head' },
        meta({ name: 'description', content: HOME_META.description }),
        { tag: 'link', attrs: { rel: 'canonical', href: home }, injectTo: 'head' },
        meta({ property: 'og:type', content: 'website' }),
        meta({ property: 'og:site_name', content: siteConfig.name }),
        meta({ property: 'og:locale', content: 'en_IN' }),
        meta({ property: 'og:title', content: HOME_META.title }),
        meta({ property: 'og:description', content: HOME_META.description }),
        meta({ property: 'og:url', content: home }),
        meta({ property: 'og:image', content: image }),
        meta({ property: 'og:image:width', content: '1200' }),
        meta({ property: 'og:image:height', content: '630' }),
        meta({ property: 'og:image:alt', content: HOME_META.imageAlt }),
        meta({ name: 'twitter:card', content: 'summary_large_image' }),
        meta({ name: 'twitter:title', content: HOME_META.title }),
        meta({ name: 'twitter:description', content: HOME_META.description }),
        meta({ name: 'twitter:image', content: image }),
        meta({ name: 'twitter:image:alt', content: HOME_META.imageAlt }),
      ]
    },
  }
}

const siteUrl = resolveSiteUrl()
const base = resolveBase()

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), docsPlugin(), headPlugin(siteUrl, base), routePagesPlugin(siteUrl)],
  define: {
    __SITE_URL__: JSON.stringify(siteUrl),
    __GITHUB_ADDRESSES__: JSON.stringify(githubAddresses),
  },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    // The pages loaded later bring no style sheets of their own, so the
    // helper that would preload them is left out.
    modulePreload: false,
    // The 3D scene, with three.js, is one chunk of about 600 kB (155 kB
    // gzipped) that is loaded after the page is drawn; it is not split
    // further, and the warning for chunks above 500 kB would only repeat it.
    chunkSizeWarningLimit: 700,
  },
})
