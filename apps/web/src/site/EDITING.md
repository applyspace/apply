# Editing the website by hand

The website is this folder (`apps/web/src/site`) plus its routes in `apps/web/src/app/(site)/site/[locale]`. Paths below are relative to this folder, except those starting with `app/` (that is `apps/web/src/app/`).

## Run it

From the repo root, once per checkout: `pnpm install`, then `pnpm db:build` (the typecheck needs the db package built).

```bash
pnpm web          # same as: pnpm --filter web dev  →  http://localhost:3000
```

Signed out, `/` is the website. No `.env.local` is needed for it: without Sanity keys the pages read `content/fallback`, without `NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL` the download buttons go to `/#download`.

If the page looks unstyled or out of date (it can happen after switching branches while `pnpm web` runs), stop it, delete `apps/web/.next/dev` and start it again.

Before a commit, from the repo root: `pnpm --filter web exec tsc --noEmit`, `pnpm --filter web lint`, `pnpm --filter web test`.

**Comments on localhost (Vercel Toolbar).** Link the folder to the Vercel project once per checkout, then restart `pnpm web`:

```bash
cd apps/web && vercel link --scope applyspace --project apply
```

The toolbar exists in development only (`components/dev/DevToolbar.tsx`); it never reaches a build. Not linked, it logs one line in the terminal and shows nothing.

**Design reference overlay (development only).** Put the design screenshot at `apps/web/public/dev/da-reference.png` (the folder is git-ignored, the image is never committed). With `pnpm web` running, press `R` to lay it over the page, scaled to the viewport width and pinned to the top of the document, then `+` / `-` (or the slider that appears bottom left) to change its opacity; `R` hides it. Mouse clicks go through it, keys typed in fields and Ctrl/Cmd shortcuts are ignored, and the browser remembers its state. The code is `components/dev/DevReference.tsx`; like the toolbar it never reaches a build.

## Where to change what

| I want to change | Go to |
|---|---|
| A colour, font, size, spacing or radius used across the site | `site.css` |
| The wordmark and the tagline of the homepage | `components/home/HomeHero.tsx` |
| Where the title, the description and the product card sit on the homepage | `.home-*` rules in `site.css` ("Homepage hero" block) |
| A word shared by header, footer and pages (Sign in, Soon, Cookie settings...) | `content/ui.ts` |
| The header links (Product, Resources, Pricing), site name, footer links | `content/fallback/settings.ts` |
| The header menus (the Features card's label and "All features" button, the Resources list) | `content/nav.ts` |
| The three product areas (Search, Apply, Process) and their features: menu cards, area pages, `/features` | `content/fallback/areas.ts` |
| The layout of the Search, Apply, Process and Features pages | `components/areas/*.tsx`, classes in `site.css` ("AREA PAGES") |
| A page's tab title and search description | `content/fallback/pages.ts` (`home.seo`) |
| A section of /product or /pricing (layout, order) | `components/sections/<Section>.tsx`, order in `content/fallback/pages.ts` |
| The live demos on /product | `components/demos/*.tsx` |
| Button height, padding, shape | `components/ui/buttonStyles.ts` |
| Button colours: primary buttons and the header pill (flat `--color-stone-950`, `--color-stone-900` on hover, no gradient), then "Download for macOS" | `components/ui/buttonStyles.ts` and `.site-pill`, then `.home-download`, in `site.css` |
| The font files | `src/styles/fonts.ts` |

### Design tokens: `site.css`

Six numbered sections, in this order: colours, fonts, font sizes, spacing, radii and widths, motion. **A name declared in `@theme` is also a Tailwind class**: `--text-display-md` is `text-display-md`, `--radius-card` is `rounded-card`, `--container-page` is `max-w-page`, `--color-hairline` is `border-hairline`. Change the value there and every use follows.

| Token | What it controls |
|---|---|
| `--text-display-md` | Title size of the product pages, with its line height |
| `--text-body` | Card text, buttons, menus, tabs, links (15px) |
| `--radius-card` | 28px, the feature tiles of the product pages |
| `--container-page` | Content width of the footer and the product pages (1240px); the header spans the full width |
| `--gutter` | Side margin of the home hero, the product pages and the footer (16px, 24px from 640px) |
| `--section-xs / -sm / -md / -lg / -xl` | Vertical rhythm, mobile then from 640px (see below) |
| `--bg-base` | Page background (`body` rule): a flat near white. The site uses flat colours, no gradients |
| `--pink` | Soft accent (menu cards, button hover) |
| `--tile-lilac` | Flat lilac of the "Soon" tags |
| `--body-tracking` | Geist SemiBold for every text; titles use `.font-display` (Exposure), defined in `src/styles/tokens.css` |
| `--font-wordmark`, `--wordmark-tracking`, `--font-mono`, `--mono-tracking` | Art direction v4: Exposure (`.font-wordmark`, -9 %) for the wordmark and the page titles, Geist Mono Medium (`.font-mono`, -3 %) for small labels |

Spacing in use: the home hero ends with `--section-xl` (its top and the gaps between the wordmark, the tagline and the card are fixed in the `.home-*` rules and scale with the width, 1512px being the reference); the product pages use `--section-md` and `--section-xl`. `--section-xs / -sm / -lg` are not used by any component today: they stay as the rhythm scale for the next sections.

The header has its own variables on `.site-header` (HEADER block of `site.css`, not in `@theme`): `--axis` (height of the line the plume, nav and buttons sit on), `--pad-l` / `--pad-r` (side margins), `--nav-gap`, and `--menu-width` (width of the Features card).

Colours come from the shared tokens in `src/styles/tokens.css` (see `apps/web/DESIGN.md`): text is the ink `#2b2229` or the `stone-*` greys; `#3D012D` is for the logo only; primary buttons are flat `stone-950`; the `brand-*` lilac is for backgrounds only, never for text.

Two things to know:
- A new `--text-*`, `--radius-*` or `--container-*` name must also be added to `lib/cn.ts`, otherwise `cn()` does not recognise it (a `text-body` next to a text colour would be dropped). `pnpm --filter web test` fails until it is.
- Pass such classes to shadcn components (`Badge`, `Button`) through `cn` from `@/site/lib/cn`, never `@/lib/utils`. `src/components/ui` is never edited.

Left in the components on purpose, change them in the file: text widths like `max-w-[620px]`, shadows, gaps inside a section.

### Copy: the homepage

The homepage is the hero and nothing else: the title (`TITLE`, in Exposure) and the description (`LEAD`), both in `components/home/HomeHero.tsx`, above a card showing the product's Applications board. Its tab title and search description are `home.seo` in `content/fallback/pages.ts`. The hero text is never read from Sanity.

The site is English only: `lib/i18n.ts` lists `en`, and only `content/ui.ts` and `content/nav.ts` hold one entry per language. The files of `content/fallback` (`pages.ts`, `settings.ts`...) would need the same shape before `fr` can be added.

If Sanity is configured, its `siteSettings` and `page` documents override the header links and tab titles; the header menus and the homepage text stay in code.

### Copy: `content/fallback/areas.ts`

The three product areas (Search, Apply, Process) and their features, in reading order. This one list feeds the Features menu card in the header, the three area pages (`/search`, `/apply`, `/process`) and `/features`. A feature is `{ key, title, description? }`: `key` is its anchor (`/search#job-alerts`), `title` its name, and its tile shows a description only when you write one (today there are names only). The page title is the area's name and the search description is the site description (change them in `components/areas`). The lists are always read from this file, never from Sanity.

To add an area page: add its slug to `AreaSlug` in `content/types.ts` and its entry here, copy a route file from `app/(site)/site/[locale]/search/page.site.tsx`, then add the path to `PAGE_PREFIXES` in `apps/web/src/lib/site-routing.ts` (and its test) and to `STATIC_PATHS` in `app/sitemap.xml/route.site.ts`.

### Images and visuals

The homepage has no image file to swap: the product card renders the app's demo board in code (`.home-card`), the page background is the `body` rule of `site.css`, and the paper grain is an inline SVG in `.site-grain`. The Features menu cards draw provisional line illustrations in SVG (`components/ui/AreaArt.tsx`); the final ones come later.
