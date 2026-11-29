# KARNA OS website

The public website of **KARNA OS** (Knowledgeable AI for Responsive Needs & Assistance), an operating system for mobile devices that is being built in public. The site explains what the project is, shows what runs today, publishes the roadmap, and carries the first pages of documentation.

It is a static site: React, TypeScript and Vite, with no server and no third-party requests. It is published with GitHub Pages.

## Philosophy

KARNA OS is meant to be open, so that anyone can read how the platform works and improve it. It is private by default, so that a person's data stays under that person's control. Its intelligence belongs to the system itself, behind explicit permissions, and is not an app added on top. And it is built in public, a step at a time.

The website follows one rule of its own: **it never claims what is not built.** Every capability on it is labelled Implemented, In development, Planned or Research, and a link to something that does not exist yet is not shown as a link. A change to the site that would break this rule is a bug.

## Requirements

- Node.js 22 or newer (22.12 at least)
- npm, which comes with Node.js

## Development

```sh
npm install
npm run dev
```

`npm run dev` starts a local server and prints its address. The page reloads when a source file or a Markdown page changes.

## Build

```sh
npm run build
```

This checks the types, builds the site into `dist/`, and then runs `scripts/postbuild.mjs`, which adds what a static host needs (see [What the build adds](#what-the-build-adds)).

Two environment variables decide the address the site is built for. Both are optional when building for a domain of its own.

| Variable | Meaning | Default |
| --- | --- | --- |
| `BASE_PATH` | The path the site is served under: `/` for a domain of its own, `/<repository>/` for a GitHub project page. | `/` |
| `SITE_URL` | The full public address of the site, without a trailing slash. For a project page it includes the repository name. It is used for canonical links, link previews, the sitemap and `robots.txt`. | `website` in `site.config.json` |

To build exactly as a project page would be built:

```sh
BASE_PATH=/karna-os-website/ SITE_URL=https://<owner>.github.io/karna-os-website npm run build
```

## Preview

```sh
npm run preview
```

This serves `dist/` as built. Set `BASE_PATH` to the value used for the build when previewing a project-page build.

## Checks

```sh
npm run lint              # ESLint, with no warnings allowed
npm run typecheck         # TypeScript
npm run verify            # checks the built dist/ (run after a build)
node --test scripts/test  # tests of the build scripts
```

`npm run verify` reads `BASE_PATH` and `SITE_URL` too, and must be given the same values as the build it checks. It fails, listing every problem, when:

- a route has no page, or `404.html`, `sitemap.xml`, `robots.txt` or `.nojekyll` is missing, or the sitemap does not list exactly the routes;
- an internal link or an asset does not resolve to a file in `dist/` (in the HTML, the style sheets, the web manifest, and the paths written as strings in the JavaScript), or leaves out the base path;
- a shipped file contains `YOUR_`, `TODO`, `FIXME`, `lorem`, `example.com`, `localhost` or `127.0.0.1`;
- a shipped file names a host other than the site itself, the configured GitHub repository, or a link set in `site.config.json`;
- `CNAME` is present while the custom domain is not active, or missing or wrong while it is;
- a page lacks its title, description, canonical link, Open Graph or Twitter tags, manifest link or icon link, or one of those points at a file that is not there.

It also prints the gzipped size of the JavaScript and the CSS, and warns when the JavaScript is above 120 kB. The lists of forbidden words and allowed hosts are constants at the top of `scripts/verify.mjs`.

## How the project is organised

```
karna-os-website/
├── site.config.json        the project's name, addresses, links and status (one place)
├── index.html              the page the application is loaded into
├── vite.config.ts          the build configuration; reads BASE_PATH and SITE_URL
├── docs/                   the documentation pages, one Markdown file each
├── plugins/                the build step that turns docs/ into pages
├── public/                 files copied to the site as they are: icons, the
│                           link-preview image, robots.txt, site.webmanifest
├── scripts/
│   ├── postbuild.mjs       completes dist/ for a static host
│   ├── verify.mjs          checks dist/ before it is published
│   ├── lib/                what the two scripts share
│   └── test/               their tests
├── src/
│   ├── data/               the site's text and facts: roadmap, security goals,
│   │                       features, navigation, the documentation hub
│   ├── sections/           the sections of the home page
│   ├── pages/              the home page, the documentation hub, a
│   │                       documentation page, the not-found page
│   ├── components/         parts shared by sections and pages
│   ├── styles/             the style sheets
│   └── assets/             the brand marks and the screenshots
└── .github/workflows/
    └── deploy.yml          builds, checks and publishes the site
```

The site has three kinds of address: `/` (the home page), `/docs/` (the documentation hub) and `/docs/<name>/` for every file `docs/<name>.md`.

## Changing content

**Change a status.** The statuses shown on the site live in the data files, mainly `src/data/roadmap.ts` and `src/data/security.ts`. Each item has a `status` that is one of `implemented`, `in-development`, `planned` or `research`, and a sentence saying where it stands. The roadmap and security pages in `docs/` state the same facts in prose, so change both together. Before marking anything `implemented`, check it against the main repository: the word means it runs today.

**Add a documentation page.** Put a Markdown file in `docs/`. The file's name becomes the address: `docs/app-model.md` is served at `/docs/app-model/`. Use lower-case letters, digits and hyphens in the name. The first line must be the title, written as `# Title`; the first paragraph becomes the page's description. Link to another page by its file name, as in `[the build guide](build.md#tests)`. The words **Implemented**, **In development**, **Planned** and **Research** in bold are shown as status labels. The build, the sitemap and the checks pick the new page up from the folder; to list it in the documentation hub, add it to `src/data/docs.ts`.

**Set a link.** Links to things outside the site come from `site.config.json`. An entry that is `null` is shown as plain text with a "Planned" label. Set it to an address and the button appears. Nothing else needs to change.

**Change other text.** The wording of the sections is in `src/data/`. Page titles and descriptions for search engines are in `src/data/meta.ts`.

## Configuration reference

Everything below is in `site.config.json`.

| Key | What it is | What changes on the site |
| --- | --- | --- |
| `name` | The project's short name. | Shown in the header and the footer. |
| `fullName` | What the name stands for. | Shown in the footer. |
| `website` | The address the project intends to use. | Used as the site's address when `SITE_URL` is not set, as in a local build. |
| `customDomain` | The domain the site is meant to be served from, with no scheme and no path. | Nothing until `customDomainActive` is true. |
| `customDomainActive` | `true` only once DNS and GitHub Pages are set up for `customDomain`. | When true, the workflow builds for `https://<customDomain>` at the path `/`, and the build writes `dist/CNAME`. When false, the workflow builds for the project page and no `CNAME` is written. |
| `github.repository` | The address of the source repository. | Every GitHub button points here, and the clone command shown to developers is built from it. The checks allow links to `github.com` only under this address. |
| `github.sourcePublic` | `true` once the source repository is public. | While false, the site says the source is being prepared for public release, and Issues, Discussions and Good First Issues are not linked even if they are set. When true, the wording becomes "View on GitHub" and those links appear. |
| `documents.contributing` | The address of the contribution guide. | The "Contributing Guide" button appears. |
| `documents.codeOfConduct` | The address of the code of conduct. | The "Code of Conduct" button appears. |
| `documents.securityPolicy` | The address of the security policy. | The "Security policy" button appears. |
| `documents.goodFirstIssues` | The address of the list of issues suited to a first contribution. | The "Good First Issues" button appears, once `sourcePublic` is true. |
| `documents.discussions` | The address of GitHub Discussions. | The Discussions buttons and the community entry become links, once `sourcePublic` is true. |
| `community.discord`, `community.matrix`, `community.forum`, `community.meetings` | The address of each community channel. | The channel becomes a link in the community section. Until then it is listed as planned. |
| `project.status` | The project's stage, in words. | Shown with the project's facts. |
| `project.license` | `"TBD"` until a licence is chosen, then its identifier. | While `"TBD"`, the site says the licence is yet to be selected. Afterwards it names the licence. |
| `project.version` | The project's version. | Shown with the project's facts. |

An address set under `documents` or `community` is accepted by `npm run verify` as it is. Any other address on another host is reported.

## What the build adds

`vite build` produces an application with one `index.html`. A static host has no rewrite rules, so `scripts/postbuild.mjs` completes `dist/`:

- **A page for every route.** It writes a copy of `index.html` to `docs/index.html` and to `docs/<name>/index.html` for every documentation page, so that opening any address directly answers with the application. A page that already exists at such a path is left alone.
- **`404.html`**, the same copy, which GitHub Pages serves for any other address. The application then shows its not-found page.
- **`sitemap.xml`**, listing every route as a full address.
- **`robots.txt`** with the sitemap's full address. The committed `public/robots.txt` carries the line `Sitemap: __SITEMAP_URL__`, which the build replaces.
- **`.nojekyll`**, so that a host that would otherwise run Jekyll serves every file as it is.
- **`CNAME`**, only when the custom domain is active (see [below](#why-the-cname-file-is-written-by-the-build)).

Both scripts take the project folder and the build folder from `--root` and `--dist` (or `KARNA_SITE_ROOT` and `KARNA_SITE_DIST`), which is how the tests point them at a temporary folder. They use only Node's standard library.

## Deployment

The site is deployed by `.github/workflows/deploy.yml`. On every push to `main`, and when started by hand, it installs the dependencies, lints, checks the types, tests the build scripts, builds the site for the address it will be served at, runs `npm run verify`, and publishes `dist/` to GitHub Pages. A build that fails a check is not published.

### Where the workflow runs

GitHub runs workflows only from `.github/workflows/` at the root of a repository. This folder is written to be the root of a repository of its own, and the workflow takes effect once it is. There are two ways to get there.

Copy the folder into a new repository:

```sh
cp -R karna-os-website ../karna-os-website-repository
cd ../karna-os-website-repository
git init -b main
```

Or keep the folder's history, with `git subtree split` run from the root of the main repository:

```sh
git subtree split --prefix=karna-os-website -b website
git push <address of the new, empty repository> website:main
```

The alternative is to leave the folder where it is and copy the workflow to `.github/workflows/` at the root of the main repository, with four changes:

- under the `build` job, add `defaults: { run: { working-directory: karna-os-website } }`, so that every command runs in this folder;
- in the "Set up Node" step, add `cache-dependency-path: karna-os-website/package-lock.json`;
- in the "Upload the site" step, set `path: karna-os-website/dist`;
- optionally, limit the `push` trigger with `paths: ['karna-os-website/**']`, so that only changes to the website deploy it.

A site published from a private repository is still public, and GitHub Pages for a private repository needs a paid GitHub plan.

### Enabling GitHub Pages

In the repository on GitHub, open **Settings → Pages** and, under **Build and deployment**, set **Source** to **GitHub Actions**. Do this before the first run: the workflow reads the Pages configuration and stops if Pages is not enabled.

The first deployment creates an environment named `github-pages`. By default only the default branch may deploy to it.

The workflow names the actions it uses by major version (`actions/checkout`, `actions/setup-node`, `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`). Check those versions against each action's releases when enabling the workflow.

### The project-page address

Without a custom domain, GitHub serves the site at

```
https://<owner>.github.io/<repository>/
```

The site is therefore built with the base path `/<repository>/`, and every internal link and asset address carries it. The workflow works both values out; nothing needs to be set by hand. `npm run verify` fails a build in which a link leaves the base path out.

Crawlers read `robots.txt` only at the root of a host, so on a project page the file has no effect. It takes effect with the custom domain.

### The custom domain

The intended domain is `karnaos.io`. It is in `site.config.json` as `customDomain`, with `customDomainActive` set to `false`: the site does not use the domain until the steps below are done. The records are the ones GitHub documents for Pages; confirm them against GitHub's current documentation ("Managing a custom domain for your GitHub Pages site") before creating them.

1. **Set the domain in the repository.** In **Settings → Pages → Custom domain**, enter `karnaos.io` and save. GitHub recommends doing this before creating the DNS records, and verifying the domain for the account as well (**account Settings → Pages → Add a domain**), so that nobody else can claim it.

2. **Create the DNS records** with the domain's DNS provider.

   For the apex domain (`karnaos.io`), four `A` records:

   | Type | Name | Value |
   | --- | --- | --- |
   | `A` | `@` | `185.199.108.153` |
   | `A` | `@` | `185.199.109.153` |
   | `A` | `@` | `185.199.110.153` |
   | `A` | `@` | `185.199.111.153` |

   For IPv6, four `AAAA` records:

   | Type | Name | Value |
   | --- | --- | --- |
   | `AAAA` | `@` | `2606:50c0:8000::153` |
   | `AAAA` | `@` | `2606:50c0:8001::153` |
   | `AAAA` | `@` | `2606:50c0:8002::153` |
   | `AAAA` | `@` | `2606:50c0:8003::153` |

   For `www`, one `CNAME` record that points at the account's Pages host, without the repository name:

   | Type | Name | Value |
   | --- | --- | --- |
   | `CNAME` | `www` | `<owner>.github.io` |

   With both in place, GitHub redirects `www.karnaos.io` to `karnaos.io`.

3. **Wait for the certificate.** The Pages settings show the result of the DNS check. Once it passes, GitHub requests a certificate for the domain. DNS changes can take up to a day to be seen everywhere; the certificate usually follows within the hour.

4. **Enforce HTTPS.** When the option becomes available in the Pages settings, tick **Enforce HTTPS**.

5. **Only then, switch the site over.** Set `customDomainActive` to `true` in `site.config.json` and push to `main`. The site is now built for `https://karnaos.io` at the path `/`, and its canonical links, sitemap and link previews use that address.

One thing to know about the time between steps 1 and 5. As soon as the domain is saved in step 1, GitHub serves the site at the root of the domain and redirects the `github.io` address to it, but the published build was made for the path `/<repository>/`, so its pages cannot find their style sheets and scripts. Start the workflow by hand after step 1 (**Actions → Deploy to GitHub Pages → Run workflow**). It sees where Pages now serves the site, builds for that address, and prints a warning as a reminder that `customDomainActive` is still false. Step 5 then makes the change permanent.

If `customDomainActive` is set to `true` while the repository's Pages settings have no custom domain, the workflow stops with an error and publishes nothing.

### Why the CNAME file is written by the build

On GitHub Pages a file named `CNAME` at the root of a published site names the site's domain. If such a file were committed in `public/`, every build would carry it, including builds made for the project page while the domain does not resolve yet. A site published from a branch would then send its visitors to a domain that does not answer.

So the file is not committed. `scripts/postbuild.mjs` writes `dist/CNAME` only when `customDomainActive` is true, removes one that has arrived in `dist/` by any other way while it is false, and `npm run verify` fails a build in which the file and the setting disagree.

When a site is deployed by a workflow, as this one is, GitHub takes the domain from the repository's Pages settings and does not read the file. The file matters when the contents of `dist/` are published from a branch or on another host that reads it. Writing it from the configuration keeps `dist/` right in both cases.

## Before the site goes public

The site is prepared for the moment the project opens. Go through this list before publishing it:

- [ ] Make the source repository public.
- [ ] Choose a licence, add it to the source repository, and set `project.license` to its identifier.
- [ ] Set `github.sourcePublic` to `true`.
- [ ] Add the contribution guide, the code of conduct and the security policy to the source repository, and set `documents.contributing`, `documents.codeOfConduct` and `documents.securityPolicy` to their addresses.
- [ ] If Discussions are wanted, enable them on the source repository and set `documents.discussions`.
- [ ] Re-read every status label on the site, in `src/data/` and in `docs/`, against the roadmap of the source repository. Anything that has changed since the site was written must change here too.
- [ ] Run `npm run build` and `npm run verify`, and open the site with `npm run preview`.

## Contributing to the website

Changes to the website are welcome: corrections, clearer wording, accessibility and performance improvements, and documentation pages.

- Keep to the rule above. Describe what exists, then what is planned, and give each capability its true status. Do not add numbers, quotations, logos or dates that cannot be checked.
- Keep the site self-contained. It loads nothing from other hosts, and `npm run verify` reports any address that would.
- Add no dependency without a reason. The build scripts use only Node's standard library.
- Before proposing a change, run `npm run lint`, `npm run typecheck`, `npm run build`, `npm run verify` and `node --test scripts/test`.
- Check the result at a phone's width and with the keyboard alone, and with reduced motion turned on.

The contribution guide of the project as a whole will be linked from the site once it exists.

## Licence

The licence of KARNA OS and of this website is to be selected by the project's maintainers. Until it is, `project.license` in `site.config.json` stays `"TBD"` and the site says that the licence is yet to be chosen.
