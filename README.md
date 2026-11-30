<img src="brand/icon-3d.png" width="96" height="96" alt="KARNA Website">

# KARNA OS website

The public website of **KARNA OS** (Knowledgeable AI for Responsive Needs & Assistance), an operating system for mobile devices that is being built in public. The site explains what the project is, shows what runs today, publishes the roadmap, and carries the first pages of documentation.

It is a static site: React, TypeScript and Vite, with a 3D scene drawn with three.js behind every page, no server and no third-party requests. It is published with GitHub Pages at `https://karna-labs.github.io/website/`.

This is the `website` repository of the project. KARNA OS is developed by KARNA Labs, the project's organisation on GitHub, `karna-labs`, and is kept in four repositories: `karna`, the main one, which ties the others together; `core`, the system and the SDK; `apps`, the eleven apps; and this one. The organisation's `.github` repository holds its profile page and the policies every repository shares. This repository and `.github` are public. The other three are private: the operating system's source is still being prepared for public release. The site needs none of the others to build. In a clone of the main repository made with its submodules, this repository is the folder `website/`, and `make website` and `make website-dev` at the top of that clone build it and serve it.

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

Two environment variables decide the address the site is built for. Without them the site is built for the path `/` and for the address in `website` in `site.config.json`, which is right for a local look at the build; the workflow sets both for the address the site is published at.

| Variable | Meaning | Default |
| --- | --- | --- |
| `BASE_PATH` | The path the site is served under: `/` for a domain of its own, `/website/` for the GitHub project page of this repository. | `/` |
| `SITE_URL` | The full public address of the site, without a trailing slash. For a project page it includes the repository name. It is used for canonical links, link previews, the sitemap and `robots.txt`. | `website` in `site.config.json` |

To build exactly as a project page would be built:

```sh
BASE_PATH=/website/ SITE_URL=https://karna-labs.github.io/website npm run build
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
- a shipped file names a host other than the site itself, the project's organisation on GitHub, or a link set in `site.config.json`;
- a shipped file names an address on `github.com` that is not under `https://github.com/<organization>/`, or names any address on `github.com` at all while `github.organization` is `null`;
- `CNAME` is present while the custom domain is not active, or missing or wrong while it is;
- a page lacks its title, description, canonical link, Open Graph or Twitter tags, manifest link or icon link, or one of those points at a file that is not there.

It also prints the gzipped size of the JavaScript and the CSS. The JavaScript is counted in two parts: what a page runs **at once** (the scripts `index.html` names and every script they import with an `import` statement) and what is loaded **later** with `import()` (the documentation pages, and the 3D scene with three.js). It warns when the first part is above 120 kB, or when any one script loaded later is above 200 kB. Today the first part is about 105 kB and the scene's script about 155 kB. The budgets, the lists of forbidden words and the allowed hosts are constants at the top of `scripts/verify.mjs`.

## How the project is organised

```
website/
├── LICENSE                 the text of the Apache License 2.0
├── NOTICE                  the project's copyright notice
├── site.config.json        the project's name, addresses, links and status (one place)
├── index.html              the page the application is loaded into
├── vite.config.ts          the build configuration; reads BASE_PATH and SITE_URL
├── docs/                   the documentation pages, one Markdown file each
├── plugins/                the build step that turns docs/ into pages, and the
│                           one that puts the repositories' addresses into them
├── public/                 files copied to the site as they are: icons, the
│                           link-preview image, robots.txt, site.webmanifest
├── scripts/
│   ├── postbuild.mjs       completes dist/ for a static host
│   ├── verify.mjs          checks dist/ before it is published
│   ├── lib/                what the two scripts share, and how a GitHub address
│   │                       is formed from the configuration
│   └── test/               their tests
├── src/
│   ├── data/               the site's text and facts: roadmap, security goals,
│   │                       features, navigation, the documentation hub
│   ├── sections/           the sections of the home page
│   ├── pages/              the home page, the documentation hub, a
│   │                       documentation page, the not-found page
│   ├── components/         parts shared by sections and pages
│   ├── scene/              the 3D scene behind the pages (see Design)
│   ├── styles/             the style sheets
│   └── assets/             the brand marks and the screenshots
└── .github/
    ├── dependabot.yml      asks for weekly updates of the dependencies
    └── workflows/
        └── deploy.yml      builds, checks and publishes the site
```

The site has three kinds of address: `/` (the home page), `/docs/` (the documentation hub) and `/docs/<name>/` for every file `docs/<name>.md`.

## Design

The site is drawn in one palette, "Ocean Sunset", and in front of one 3D scene.

**The palette.** Ink Black `#001219`, Dark Teal `#005f73`, Dark Cyan `#0a9396`, Pearl Aqua `#94d2bd`, Wheat `#e9d8a6`, Golden Orange `#ee9b00`, Burnt Caramel `#ca6702`, Rusty Spice `#bb3e03`, Oxidized Iron `#ae2012` and Brown Red `#9b2226`. The colour tokens at the top of `src/styles/index.css` are made from it, and Tailwind turns each into utilities (`bg-page`, `text-ink-2`, `border-line` and so on), so components never write a colour:

| Token | Colour | Used for |
| --- | --- | --- |
| `page` | Ink Black `#001219` | the page, the panels, text on the sun colour (`on-sun`) |
| `surface`, `raised`, `terminal` | Ink Black lifted towards Dark Teal, or deepened | cards, code, terminals |
| `line`, `line-strong`, `line-control` | tints of Dark Teal | hairlines; `line-control` outlines controls at 3:1 or more |
| `ink` | Wheat `#e9d8a6` | text |
| `ink-2`, `ink-3` | muted Wheat `#c4b791`, muted Pearl Aqua `#8fbfae` | secondary and quiet text |
| `sun`, `sun-deep` | Golden Orange, Burnt Caramel | the primary button, labels, focus outlines |
| `ok`, `research` | Pearl Aqua, a light Rusty Spice `#ef8a5b` on Oxidized Iron | the status chips |

The status chips are Pearl Aqua for Implemented, Golden Orange for In development, muted Wheat for Planned and Rusty Spice on Oxidized Iron, dashed, for Research. Every text colour has a contrast of at least 4.5:1 against what is behind it: the panels are Ink Black at 82% or more, and the hero's words, which stand on the open sky, have a soft band of Ink Black behind them.

**The scene.** One three.js scene is the stage of the whole site, behind the content; the content itself stays HTML, so it can be read, searched, selected and used with the keyboard and a screen reader. It is a sky (a dome painted by a shader, Ink Black above, Dark Teal, and a warm band of Golden Orange, Burnt Caramel and Rusty Spice at the horizon), the sun with its glow, faint Wheat stars, and the sea: a grid moved by waves in its vertex shader and drawn with flat facets, which catch the sun and make its golden path on the water. On the home page:

- **The hero.** The logo in 3D, the K of `src/assets/brand/mark.svg` (a stem, and a sun whose two rays are the arms of the letter), floats above the sea in polished gold, turning slowly from side to side, bobbing and leaning a little towards the pointer, with the sun's glow on the water below it. Its gold reflects a sunset sky made for it once at start. It is made in `src/scene/world/emblem.ts`, which nothing else depends on, so the emblem can be replaced there alone.
- **Scrolling** moves the camera forward over the sea while the sun sets: the sky deepens, the stars come out, and the page ends at night.
- **Architecture.** Six glass plates beside the heading, one for each layer, move apart as the section passes, with a light running down the line that joins them.
- **What comes next.** Three lights on the horizon, Now, Next and Later, come on one after another as the open space beside the heading passes over the horizon.
- **Built in public.** The seven product tiles of the family turn in a ring beside the heading. Each shows the product's rendered icon, `src/assets/brand/family3d/<product>.png`, or its flat tile, `src/assets/brand/family/<product>.svg`, if the icon cannot be loaded.

The documentation pages have the same scene, calm: a low camera, dusk, slow waves and none of the objects. Their reading column is an opaque Ink Black panel.

The places where the scene draws an object are empty `SceneAnchor` elements in the page (`src/scene/SceneAnchor.tsx`); each frame the scene reads where its anchor is and draws the object into that box, so the object moves with its section.

**How it is loaded and when it runs.** `src/scene/SceneStage.tsx` is part of the first script. It shows a gradient in CSS of the same sky, sun and sea at once, and once the page has been drawn and the browser is idle it loads `src/scene/world/`, with three.js, as a separate script, then fades the scene in over the gradient. The gradient stays where WebGL 2 is missing, or where the scene fails or loses its graphics context. There is one renderer for the whole visit, kept when the page changes; its pixel ratio is at most 1.5, and 1 on small screens, where the sea and the emblem have less detail and there are fewer stars. It stops drawing while the tab is hidden, draws at half the rate behind the documentation, and releases everything it made when it is removed. The canvas is hidden from assistive technology and takes no pointer events; the emblem follows the pointer through events on the window.

**Reduced motion.** When the reader's system asks for reduced motion, nothing moves by itself: the scene is one still frame at sunset, with no waves, no turning and no change as the page scrolls. A frame is drawn again only when the page is scrolled or resized, so that the objects stay beside their sections, each in a fixed pose.

**Dependencies.** `three` (three.js) is the one runtime dependency added for the scene, pinned to an exact version, with `@types/three` at the same version for the type check. Nothing else draws the scene: no wrapper library. Its textures are drawn in code or come from the repository's own files, so the scene makes no request to any other host.

## Changing content

**Change a status.** The statuses shown on the site live in the data files, mainly `src/data/roadmap.ts` and `src/data/security.ts`. Each item has a `status` that is one of `implemented`, `in-development`, `planned` or `research`, and a sentence saying where it stands. The roadmap and security pages in `docs/` state the same facts in prose, so change both together. Before marking anything `implemented`, check it against the roadmap, `docs/ROADMAP.md` in the main `karna` repository: the word means it runs today.

**Add a documentation page.** Put a Markdown file in `docs/`. The file's name becomes the address: `docs/app-model.md` is served at `/docs/app-model/`. Use lower-case letters, digits and hyphens in the name. The first line must be the title, written as `# Title`; the first paragraph becomes the page's description. Link to another page by its file name, as in `[the build guide](build.md#tests)`. The words **Implemented**, **In development**, **Planned** and **Research** in bold are shown as status labels. Never write the address of a repository into a page: write a token, as [GitHub addresses](#github-addresses) describes. The build, the sitemap and the checks pick the new page up from the folder; to list it in the documentation hub, add it to `src/data/docs.ts`.

**Set a link.** Links to things outside the site come from `site.config.json`. An entry that is `null` is shown as plain text with a "Planned" label. Set it to an address and the button appears. Nothing else needs to change. The addresses of the repositories are not set one by one; see [GitHub addresses](#github-addresses).

**Change other text.** The wording of the sections is in `src/data/`. Page titles and descriptions for search engines are in `src/data/meta.ts`.

## Configuration reference

Everything below is in `site.config.json`.

| Key | What it is | What changes on the site |
| --- | --- | --- |
| `name` | The project's short name. | Shown in the header and the footer. |
| `fullName` | What the name stands for. | Shown in the footer. |
| `website` | The address the site is published at, `https://karna-labs.github.io/website`. | Used as the site's address when `SITE_URL` is not set, as in a local build. |
| `customDomain` | A domain of the site's own, with no scheme and no path, or `null` while there is none. It is `null`: no custom domain is chosen. | Nothing until `customDomainActive` is true. |
| `customDomainActive` | `true` only once a `customDomain` is set and DNS and GitHub Pages are set up for it. It cannot be `true` while `customDomain` is `null`. | When true, the workflow builds for `https://<customDomain>` at the path `/`, and the build writes `dist/CNAME`. When false, the workflow builds for the project page and no `CNAME` is written. |
| `github.organization` | The name of the project's organisation on GitHub, by itself, or `null` while it is not decided. It is `karna-labs`. | Every GitHub link, the clone command and the addresses in the documentation pages are formed from it. The organisation's page is linked whenever it is set. See [GitHub addresses](#github-addresses). |
| `github.repositories` | The name of each repository inside the organisation: `main` (the main repository, `karna`), `core`, `apps` and `website`. | The second half of every repository address, and the names shown in "The ecosystem". The folder name in the `cd` command shown to developers is the `main` one. |
| `github.publicRepositories` | The keys of `github.repositories` (`main`, `core`, `apps`, `website`) whose repositories are public now, as a list. It is `["website"]`. It must be `[]` while `organization` is `null`. | A listed repository's address is shown: its name in "The ecosystem" is a link, and its `{{repo:...}}` token in the documentation pages becomes its address. |
| `github.sourcePublic` | `true` once all the source repositories are public. It cannot be `true` while `organization` is `null`. | While false, the site says the operating system's source is being prepared for public release, and only the organisation and the repositories in `publicRepositories` are linked; Discussions and Good First Issues are not linked even if they are set. When true, every repository's address, the clone command and those links appear. |
| `documents.contributing` | The address of the contribution guide, `CONTRIBUTING.md` in the organisation's `.github` repository. | The "Contributing Guide" button appears. |
| `documents.codeOfConduct` | The address of the code of conduct, `CODE_OF_CONDUCT.md` in the organisation's `.github` repository. | The "Code of Conduct" button appears. |
| `documents.securityPolicy` | The address of the security policy, `SECURITY.md` in the organisation's `.github` repository. | The "Security policy" button appears. |
| `documents.goodFirstIssues` | The address of the list of issues suited to a first contribution. | The "Good First Issues" button appears, once `sourcePublic` is true. |
| `documents.discussions` | The address of GitHub Discussions. | The Discussions buttons and the community entry become links, once `sourcePublic` is true. |
| `community.discord`, `community.matrix`, `community.forum`, `community.meetings` | The address of each community channel. | The channel becomes a link in the community section. Until then it is listed as planned. |
| `project.status` | The project's stage, in words. | Shown with the project's facts. |
| `project.license` | `"TBD"` until a licence is chosen, then its identifier. It is `"Apache-2.0"`. | While `"TBD"`, the site says the licence is yet to be selected. Afterwards it names the licence and says that a `LICENSE` file is at the root of each repository. For an identifier listed in `KNOWN_LICENCES` in `src/data/content.ts`, as `Apache-2.0` is, it shows the licence's full name and says what the licence means for a contribution; for any other it shows the identifier alone. |
| `project.version` | The project's version. | Shown with the project's facts. |

An address set under `documents` or `community` is accepted by `npm run verify` as it is, unless it is on `github.com`: there it must be under the organisation like every other. Any other address on another host is reported.

## GitHub addresses

The project is a set of repositories under one organisation on GitHub. The site never has one of their addresses written into it. Each is formed, in `scripts/lib/github.mjs`, from two values of `site.config.json`:

```
https://github.com/<github.organization>/<github.repositories.*>
```

The organisation's profile repository is the one exception to the configured names: GitHub reads an organisation's profile from a public repository that must be called `.github`, so its address is `https://github.com/<github.organization>/.github`.

A private repository's address answers "not found" to a reader, so the site shows an address only where it answers:

| What the site shows | The address | When |
| --- | --- | --- |
| "GitHub" in the header and the footer, "KARNA Labs" in the footer, the organisation's address in "Built in public", "KARNA Labs on GitHub" in the hero and in "Built in public" | the organisation | whenever `github.organization` is set |
| `.github` in "The ecosystem" | the profile repository | whenever `github.organization` is set |
| Each other name in "The ecosystem" | that repository | when the repository is public: `sourcePublic` is true or its key is in `publicRepositories` |
| "View on GitHub" in the hero, the first button of "Built in public", "Explore GitHub" at the end of the page, the clone command in the developers section | the main repository | when the main repository is public |
| Issues | the core repository's issues | when the core repository is public |

The organisation is `karna-labs`. Today `publicRepositories` is `["website"]` and `sourcePublic` is false, so the site links the organisation, `.github` and `website`, and shows `karna`, `core` and `apps` as names with the note "private until the source opens".

**While the main repository is private** (and while `github.organization` is `null`, when no address can be formed at all), nothing is rendered as a link that leads nowhere or to a guessed address:

- the "View on GitHub" and "Explore GitHub" buttons become a quiet chip that reads "Source: opening soon" and is not a control;
- "Built in public" says which parts are public and that the operating system's source is being prepared for public release;
- the developers section leaves the clone command out;
- with no organisation, "GitHub" in the header and the footer is plain text with the note "opening soon", and `npm run verify` fails if any shipped file names an address on `github.com`.

Add a repository's key to `publicRepositories` when it becomes public, or set `github.sourcePublic` to `true` when all of them are, and the links appear with nothing else to change.

**In the documentation pages**, a repository's address is written as a token: `{{repo:main}}`, `{{repo:core}}`, `{{repo:apps}}` or `{{repo:website}}`. When the repository is public, the build replaces the token with the address. While it is private, the build replaces whatever holds the token with the sentence "The repository's address will be published here when the source is opened.": a fenced code block as a whole, and in running text the sentence the token is in. So a token belongs in a code block or in a sentence of a paragraph or a list item, not in a table or a heading. `plugins/repo-tokens.mjs` does this and describes it in full, and `scripts/test/repo-tokens.test.mjs` tests it, including that every page of `docs/` reads whole in both states.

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

The site is deployed by `.github/workflows/deploy.yml` to `https://karna-labs.github.io/website/`. On every push to `main`, and when started by hand, it installs the dependencies, lints, checks the types, tests the build scripts, builds the site for the address it will be served at, runs `npm run verify`, and publishes `dist/` to GitHub Pages. A build that fails a check is not published.

### Where the workflow runs

This project is the whole of the `website` repository, so `.github/workflows/deploy.yml` is at the root of the repository, which is where GitHub runs workflows from. Every command in it runs at the root. Nothing needs to be copied or moved.

This repository is public. Were it private, the site published from it would still be public, and GitHub Pages for a private repository needs a paid GitHub plan.

### Enabling GitHub Pages

In the `website` repository on GitHub, open **Settings → Pages** and, under **Build and deployment**, set **Source** to **GitHub Actions**. Do this before the first run: the workflow reads the Pages configuration and stops if Pages is not enabled.

The first deployment creates an environment named `github-pages`. By default only the default branch may deploy to it.

### What a run is allowed to do

The workflow gives a run no more than it needs:

- **Actions are pinned.** Each of the five actions (`actions/checkout`, `actions/setup-node`, `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`) is named by the full commit SHA of a release, with the version in a comment beside it. A tag can be moved to other code; a commit cannot.
- **Permissions are set per job.** The workflow as a whole may only read the source. The build job may also read the repository's Pages settings, which is how it learns the address to build for. Only the deploy job may publish to Pages and ask for the identity token that Pages checks, and that job runs none of the repository's code.
- **The checkout keeps no credentials.** The token is not left in the clone's Git configuration, since no later step pushes or fetches.
- **No install scripts.** Dependencies are installed with `npm ci --ignore-scripts`: exactly the versions in `package-lock.json`, and no package's install script is run. The build needs none of them.
- **Each job has a time limit**: 15 minutes for the build and 10 for the deployment.

`.github/dependabot.yml` asks Dependabot to look for newer versions once a week, of the npm packages and of the actions, and to propose each kind as one pull request, with at most five open at a time. An update of an action changes the SHA and the version comment together.

### The project-page address

GitHub serves the site as the project page of the `website` repository:

```
https://karna-labs.github.io/website/
```

The site is therefore built with the base path `/website/`, and every internal link and asset address carries it. The workflow works both values out, from the name of the repository it runs in and from what GitHub Pages reports; nothing needs to be set by hand, and `github.organization` in `site.config.json` plays no part in it. `npm run verify` fails a build in which a link leaves the base path out.

Crawlers read `robots.txt` only at the root of a host, so on a project page the file has no effect. It would take effect with a custom domain.

### A custom domain

No custom domain is chosen. `customDomain` in `site.config.json` is `null` and `customDomainActive` is `false`, so the site is built for the project page and no `CNAME` file is written. To give the site a domain of its own later, follow the steps below. The records are the ones GitHub documents for Pages; confirm them against GitHub's current documentation ("Managing a custom domain for your GitHub Pages site") before creating them.

1. **Set the domain in the configuration, still inactive.** Set `customDomain` to the domain, with no scheme and no path (for example `example.org`), and leave `customDomainActive` at `false`.

2. **Set the domain in the repository.** In **Settings → Pages → Custom domain**, enter your domain and save. GitHub recommends doing this before creating the DNS records, and verifying the domain for the organisation as well (in the organisation's settings, under **Pages**), so that nobody else can claim it.

3. **Create the DNS records** with the domain's DNS provider.

   For the apex domain, four `A` records:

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

   For `www`, one `CNAME` record that points at the organisation's Pages host, without the repository name:

   | Type | Name | Value |
   | --- | --- | --- |
   | `CNAME` | `www` | `karna-labs.github.io` |

   With both in place, GitHub redirects the `www` name of your domain to the apex.

4. **Wait for the certificate.** The Pages settings show the result of the DNS check. Once it passes, GitHub requests a certificate for the domain. DNS changes can take up to a day to be seen everywhere; the certificate usually follows within the hour.

5. **Enforce HTTPS.** When the option becomes available in the Pages settings, tick **Enforce HTTPS**.

6. **Only then, switch the site over.** Set `website` to `https://` followed by your domain and `customDomainActive` to `true` in `site.config.json`, and push to `main`. The site is then built for your domain at the path `/`, and its canonical links, sitemap and link previews use that address.

One thing to know about the time between steps 2 and 6. As soon as the domain is saved in step 2, GitHub serves the site at the root of the domain and redirects the `github.io` address to it, but the published build was made for the path `/website/`, so its pages cannot find their style sheets and scripts. Start the workflow by hand after step 2 (**Actions → Deploy to GitHub Pages → Run workflow**). It sees where Pages now serves the site, builds for that address, and prints a warning as a reminder that `customDomainActive` is still false. Step 6 then makes the change permanent.

If `customDomainActive` is set to `true` while `customDomain` is `null`, the build and the workflow stop with an error. If it is `true` while the repository's Pages settings have no custom domain, the workflow stops with an error and publishes nothing.

### Why the CNAME file is written by the build

On GitHub Pages a file named `CNAME` at the root of a published site names the site's domain. If such a file were committed in `public/`, every build would carry it, including builds made for the project page while the domain does not resolve yet. A site published from a branch would then send its visitors to a domain that does not answer.

So the file is not committed. `scripts/postbuild.mjs` writes `dist/CNAME` only when `customDomainActive` is true, which needs a `customDomain`; it removes one that has arrived in `dist/` by any other way while it is false, and `npm run verify` fails a build in which the file and the setting disagree. With `customDomain` at `null`, as now, no `CNAME` is ever written.

When a site is deployed by a workflow, as this one is, GitHub takes the domain from the repository's Pages settings and does not read the file. The file matters when the contents of `dist/` are published from a branch or on another host that reads it. Writing it from the configuration keeps `dist/` right in both cases.

## Before the source opens

The organisation, `karna-labs`, exists on GitHub with the four repositories in it and its profile repository, `.github`. This repository and `.github` are public, and the site is published. The other three, `karna`, `core` and `apps`, are private: the operating system's source is still being prepared for public release. That is why `github.publicRepositories` is `["website"]` and `github.sourcePublic` is `false`. `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` and `SECURITY.md` are published in `.github`, and the `documents.*` entries for them point there. No community channel exists, so the `community.*` entries are `null`.

The steps that are done are ticked. Go through the rest when the source is opened:

- [x] Create the organisation on GitHub with the four repositories in it, named as `github.repositories` names them, and set `github.organization` to the organisation's name. The site shows GitHub addresses formed from it.
- [x] Choose a licence, add it to the repositories, and set `project.license` to its identifier. The licence is the Apache License 2.0, `Apache-2.0`.
- [ ] Make the `karna`, `core` and `apps` repositories public.
- [x] Publish `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` and `SECURITY.md` in the organisation's public `.github` repository, and set `documents.contributing`, `documents.codeOfConduct` and `documents.securityPolicy` to their addresses there.
- [ ] Set `github.sourcePublic` to `true` (or add each repository's key to `github.publicRepositories` as it opens).
- [ ] If Discussions are wanted, enable them on a repository of the organisation and set `documents.discussions` to their address there.
- [ ] Re-read every status label on the site, in `src/data/` and in `docs/`, against `docs/ROADMAP.md` in the main `karna` repository. Anything that has changed since the site was written must change here too.
- [ ] Run `npm run build` and `npm run verify`, and open the site with `npm run preview`. Check that every GitHub link leads to a page that answers.

## Contributing to the website

Changes to the website are welcome: corrections, clearer wording, accessibility and performance improvements, and documentation pages.

- Keep to the rule above. Describe what exists, then what is planned, and give each capability its true status. Do not add numbers, quotations, logos or dates that cannot be checked.
- Keep the site self-contained. It loads nothing from other hosts, and `npm run verify` reports any address that would.
- Add no dependency without a reason. The build scripts use only Node's standard library.
- Before proposing a change, run `npm run lint`, `npm run typecheck`, `npm run build`, `npm run verify` and `node --test scripts/test`.
- Check the result at a phone's width and with the keyboard alone, with reduced motion turned on, and in a browser with WebGL turned off, where the gradient in CSS stands in for the scene.

The contribution guide of the project as a whole is `CONTRIBUTING.md` in the organisation's `.github` repository. It says which repository a change belongs in, and how a change that spans repositories is made: a change to the system and the page of this site that describes it are two pull requests, followed by one in `karna`.

## Third-party material

The site is set in two typefaces, IBM Plex Sans and IBM Plex Mono. Their files come from the npm packages `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono`, and the build copies the ones the pages use into `dist/assets/`, so the published site carries them. The fonts are not under the project's licence: each package's `LICENSE` file names IBM Corp. as the copyright holder and licenses the font under the SIL Open Font License, Version 1.1, whose text it includes. After `npm install` the two files are `node_modules/@fontsource/ibm-plex-sans/LICENSE` and `node_modules/@fontsource/ibm-plex-mono/LICENSE`.

The 3D scene is drawn with three.js, from the npm package `three`, under the MIT licence; its text is `node_modules/three/LICENSE`. The other npm dependencies keep their own licences as well. `package-lock.json` records the licence of each package, and each package carries its licence in `node_modules/`.

## Licence

KARNA OS and this website are licensed under the Apache License 2.0 (`Apache-2.0`). The licence's text is in [`LICENSE`](LICENSE) and the project's copyright notice in [`NOTICE`](NOTICE), at the root of this repository, as they are in each of the project's repositories.

Contributions are accepted under the same licence. As its section 5 says, what you submit to the project is under the Apache License 2.0 unless you say otherwise. No separate contributor agreement exists.

`project.license` in `site.config.json` holds the licence's identifier, and the site names the licence from it.
