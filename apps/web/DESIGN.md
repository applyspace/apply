# Apply design system

One art direction for the website and the app, taken from the v4 website. These rules are **definitive**. Read this before any UI work. Tokens: `src/styles/tokens.css`. Fonts: `src/styles/fonts.ts`.

## Tokens (`src/styles/tokens.css`)

Imported by `src/site/site.css` and `src/app/(app)/globals.css`. Change a value there and both follow. Light theme only, no dark mode for the alpha.

| Token | Value | Use |
|---|---|---|
| `stone-50…950` | warm plum greys, `#2b2229` at 950 | every grey, border and text. Replaces Tailwind's stone in the app too |
| `ink` / `--foreground` | `#2b2229` | all text. Never purple text |
| `--ink-soft` | ink at 70 % | leads and muted text on the pastel wash |
| `plum` | `#3D012D` | the logo and the plume only. Nothing else |
| `--primary` / `--button-primary` | `stone-950` `#2b2229` (hover `stone-900`) | primary buttons, checked boxes, the selected ring. Flat, no gradient |
| `brand-50…950` | lilac | backgrounds and charts only |
| `plan-*` | Free `#f5f3f4`, Plus `#e5e0fe`, Max `#fee2e8` (ink `#6b1530`) | plan tags and check chips |
| `wash-*` | butter, sky, violet, pink, mint | pale fills for icon tiles, tips and illustrations |
| `page` | `#fdfcfd` | page background, site and app |

## Type

- **Exposure** (`.font-display`, one weight, never bold): the logo, page and section titles on the site, big titles in the app, onboarding step titles. Licence: web licence issued for applyspace.app, to be extended to get-apply.app; no other domain. Never embed it elsewhere (artifacts, desktop builds) without checking the licence.
- **Geist SemiBold** for UI text, buttons and small headings. The app also loads the variable Geist for its Regular body text.
- **Geist Mono Medium** (`font-mono`, weight 500) for leads under titles, plan descriptions and small labels.
- Fraunces is gone.

## Rules

- Titles end with a period (questions keep their question mark). Title and subtitle on one line each when they fit.
- Primary button: flat `stone-950` (`#2b2229`), no gradient, white text, pill. Secondary: 2px outline (`border-2 border-stone-950/20`), translucent white. "Download for macOS" (site): near-flat ink `#110d10`, darker than the primary button.
- Hover on nav and links is a pill background, never an underline. Only inline links in body text are underlined.
- Visuals and menu cards sit on a flat translucent pale-grey panel. No gradients and no coloured frames on them.
- Cards on the wash are translucent white with a faint ink contour. A selected card turns white with a 2px ink ring (`ring-primary`, stone-950).
- Tips and guidance blocks use a pale `wash-*` fill, no border.
- The pastel wash appears on the website and the onboarding only. The app shell is plain `#fdfcfd`.
- No drop shadows. Elevation comes from rings and fills.
- No layout shift: content is anchored from the top and never moves when something appears.
- One logo everywhere: the plume + wordmark in `#3D012D`. Never recoloured, redrawn or boxed. Brand logos are Brandfetch assets, unaltered.
- Icons: Hugeicons only.
- Copy: the brand is always "Apply". Never write "Apply does X" (use "we" or the user). No "hunt".

## Shared data

Plans (names, prices, limits, features) live in `@apply/core/plans`. /pricing and the onboarding plan step both read them.
