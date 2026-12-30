# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

Marketing / lead-gen site for NeuroGrowth Tech, an AI engineering studio in Nairobi. Its job is to turn a Kenyan / East African SME owner into a booked call (contact form or WhatsApp). The studio's own live products (SmartChama, Gikuyu AI Translator) are the main proof of delivery. Visitors are mostly on mobile, often on limited data, and prefer WhatsApp.

## Commands

```bash
npm run dev       # http://localhost:3001 (port is 3001, not 3000)
npm run lint      # eslint . (flat config: next core-web-vitals + typescript)
npx tsc --noEmit  # type check without building
npm run build     # production build (also type-checks)
npm start         # serve the production build on 3001
```

There is no test suite. Verify with `lint`, `tsc`, and by loading the affected routes on :3001 at mobile (390px) and desktop widths. Pushing to `main` deploys to production on Vercel, so don't push unverified work.

Asset scripts (run from the repo root):
- `python scripts/generate-art.py` (needs `numpy scipy pillow`): regenerates and **overwrites** every image in `public/images/art/`, makes team duotones from `public/team/<slug>.*` into `public/images/team/<slug>-duotone.webp`, and trims the logo into `public/brand/` only if `public/logo.png` exists (it currently doesn't).
- `python scripts/import-product-assets.py` and `node scripts/capture-translator.mjs` read from a sibling folder `../_ng-assets/` that is not in the repo (and absent on this machine). Don't run them unless it exists.

`.env.local` holds `OPENAI_API_KEY`, used only by `/api/row`. Nothing else needs secrets; the Formspree form ID is public and hard-coded.

## Next.js 16 specifics (heed AGENTS.md)

- `params` and `searchParams` are **Promises**: `await` them in pages and `generateMetadata`.
- Pages stay Server Components so `metadata` / `generateMetadata` work. Add `"use client"` only to leaf components that need state, effects or handlers.
- Don't use `useSearchParams` (it needs a Suspense boundary or the tree client-renders). Read `searchParams` in the server page and pass props down; `/contact` is the only page doing this.
- `next/image`: use `preload`, not the deprecated `priority`. `next.config.ts` sets `images.qualities: [60, 75]`; any other `quality` value is silently coerced to the nearest allowed one, so add it to the config if you really need it.
- `products/[slug]` and `insights/[slug]` use `generateStaticParams` + `dynamicParams = false`, so slugs not in content 404.

## Architecture

### Content layer: all copy and data
`src/content/*.ts` holds every string, list and number the site renders, typed by `src/content/types.ts` and re-exported from `src/content/index.ts`. Don't put copy in JSX.
- `site.ts` holds company name, URL, email, phone (`phoneDisplay` / `phoneE164`), WhatsApp number, socials, nav links and the primary CTA. Build WhatsApp URLs with `waLink(text?)`. It is **not** the only copy of the contact details: the email and/or phone are also hard-coded in `src/components/blocks/legal-page.tsx`, `src/content/legal/privacy.ts`, `src/content/legal/terms.ts` and the system prompt in `src/app/api/row/route.ts`, and `src/components/StructuredData.tsx` hard-codes the org name and descriptions. Update those too when details change.
- **Truth gating:** stats render only if `verified: true` (filter with `verified()` from `stats.ts`); testimonials only if `permission: true`; sections hide themselves when nothing passes. The old template numbers ("50+", "300% ROI", "10x", "2B+ KSh"…) are kept as `legacyClaims` in `stats.ts` with `verified: false`. Never flip these flags, render `legacyClaims`, or invent metrics. Unconfirmed client facts are marked `// TODO(client)` in content files.
- Content strings support `**bold**` and `[label](/path)`, rendered by `parseInline()` in `src/lib/inline.tsx` (no `dangerouslySetInnerHTML`). External links get `target=_blank` and screen-reader text automatically.

### Domain model (closed union types, so `tsc` catches misses)
- **Systems** (`systems.ts`): 4 systems with 10 services. `System["id"]` is `"ai-strategy" | "growth-systems" | "customer-intelligence" | "data-prediction"`.
- **Products** (`products.ts`): `slug` is `"smartchama" | "gikuyu-translator"`. Adding one means widening that type (and `applicationCategory` if needed), adding a `contactTopics` entry, and adding assets under `public/images/products/<slug>/`. Feature icons are **string names** looked up in `iconMap` in `src/components/ui/icon.tsx`; a lucide icon not in that map renders a `Circle` (with a dev-only console warning), so add it to the map.
- **Plans** (`pricing.ts`): ids `starter | growth | enterprise`, prices in **KSh only**, `priceKsh: null` means custom (Enterprise).
- **Contact topics** (`contact.ts`): `/contact?topic=<key>` preselects the form topic. Keys are `general`, the 4 system ids, the 2 product slugs and the 3 plan ids. `resolveTopic()` falls back to `general`.
- **Case studies** (`work.ts`, `CaseStudy`): drafts live in `caseStudyDrafts`; only `published: true` entries are exported as `caseStudies` and get a `/work/<slug>` page and sitemap entry. Results go through `verified()` and quotes need `permission: true`, like everywhere else. With none published, `/work` shows an honest "being written up" panel plus the in-house products.
- **Careers** (`careers.ts`): `roles` with `open: true` list on `/careers`; with none, the page shows a "no open roles, email us" panel.
- **FAQ page** (`faq-page.ts`): `/faq` regroups the existing `homeFaqs` / `servicesFaqs` / `pricingFaqs`, so edit questions in `faqs.ts`. It renders `FaqBlock` with `schema={false}` because those questions already carry `FAQPage` JSON-LD on their own pages; keep each question marked up on one URL only.
- **Integrations** (`partners-page.ts`, route `/partners`): tools are platforms we integrate with, not formal partnerships. Don't word them as partnerships unless the owner confirms one.

### Components
- `components/ui/`: primitives. `Button` variants: `green` (primary "Book a call" CTA only), `ink` (default), `white`, `glass` (on dark), `outline`, `ghost`; it renders `Link`, `<a>` or `<button>` from `href`/`external`, and shows a cyan dot by default on `ink`/`white`. `Panel` is the rounded inset container (`tone="dark" | "light" | "white"`). `Dialog` is not in the `ui/index.ts` barrel; import it from `@/components/ui/dialog`.
- `components/site/`: shell. `HeroPanel` (dark art panel that **contains `SiteNav`**) is the top of every page, via `HomeHero`, `PageHero`, `ProductHero`, or directly in `insights/[slug]` and `not-found`. There is no separate top nav. `app/layout.tsx` mounts the skip link, global `StructuredData`, `SiteFooter`, `StickyNav` (appears once the hero sentinel scrolls above the viewport) and `WhatsAppButton` (hidden on `/contact`). Sentinels are `#hero-end` (in `HeroPanel`) and `[data-hero-end]` (in `StrandHero`); `StickyNav` uses the first one that is displayed, via a scroll check rather than an IntersectionObserver (jumps past a zero-height sentinel never intersect).
- **Home hero is two heroes.** `app/page.tsx` renders `StrandHero` (`.strand-only`) and the static `HomeHero` (`.strand-fallback`) inside `[data-strands]`; a media query in `globals.css` shows the WebGL one only at ≥821px, landscape, no reduced motion, and `StrandHero` sets `data-strands="off"` when WebGL2 is missing or data-saver is on. Keep that media query identical to `CAPABLE_QUERY` in `strand-hero.tsx`. The static hero owns the page's only `<h1>`; the strand headline is `role="heading" aria-level=1` so source HTML keeps one `<h1>`. Strand copy (and the example dashboard, labelled sample data) lives in `home.strandHero`.
- **Strand engine** (`src/lib/strands/engine.ts`, no dependencies): WebGL2 strands keyed on "reel time" (`tau`), which `StrandHero` derives from scroll (`storyToTau`, `K = 0.22 × innerHeight` px per story unit, `STORY_END` units long; the section's height is set in JS). Scene keyframes live in `TR`; DOM text keyframes in `strand-hero.tsx`. The frame loop skips work when the section is hidden or scrolled past. Headless Chrome renders it in software at a few fps, so screenshot tests need several seconds per stop for the smoothed scroll to settle.
- **Logo** (`components/ui/logo.tsx`): inline SVG `LogoMark` (the "neuron sprout": a stem with two dendrites and hollow synapse nodes in a blue-to-green gradient, tipped with the orange CTA colour; owner-approved) plus a Geist wordmark. The gradient colours are `--color-sprout-*` in a plain `:root` block in `globals.css`, not `@theme`, because Tailwind drops theme variables no utility uses and the SVG stops read them through `var()`; `markOnly` for the mark alone. Brand files: `public/brand/neurogrowth-{icon,mark,logo-dark,logo-light}.svg`; the favicon is `app/icon.svg`. The old raster `neurogrowth-logo.{png,webp}` is no longer used by the site.
- `components/blocks/`: reusable blocks, including `product/*` and `insights/*`. `components/sections/<page>/` exists for home, services, about and pricing; other pages compose blocks directly.
- **Legacy, don't use or edit:** top-level `src/components/Navbar.tsx`, `ContactForm.tsx` and `WhatsAppButton.tsx` are pre-redesign and imported by nothing (they also contain old hard-coded hex/contact data). Only `src/components/StructuredData.tsx` at that level is live.

### Pages, SEO and structured data
- Every page exports `metadata`/`generateMetadata` with a `title` (root template `"%s | NeuroGrowth Tech"`), a description of 160 chars or fewer, and `alternates.canonical`. One `<h1>` per page.
- JSON-LD is inlined per page with `<script type="application/ld+json">` (services `ItemList`, product `SoftwareApplication` + `BreadcrumbList`, case study `BreadcrumbList`, pricing `OfferCatalog`, `AboutPage`, `ContactPage`, `Article` + `BreadcrumbList`). The global `StructuredData` holds the site-wide `Organization` + `WebSite`. Build absolute URLs from `site.url`.
- `app/sitemap.ts` lists static routes by hand and derives product, article and published case-study URLs from content: **a new static page must be added to `staticRoutes`**. `robots.ts` disallows `/dev/` and `/api/`. `opengraph-image.tsx` is the one place hex values and inline styles are expected (ImageResponse needs them).
- `/dev/ui` is a primitives preview; it calls `notFound()` in production.

### Insights (articles)
Articles are TS data, not MDX (`Article` / `ArticleBlock` in `src/content/insights/types.ts`; `h2` blocks need an `id` for the TOC). To publish: create `src/content/insights/<slug>.ts` exporting an `Article` (`excerpt` ≤ 160 chars, since it is the meta description), add it to the `articles` array in `src/content/insights/index.ts` (it sorts newest first itself), and use a cover from `public/images/art/`. The listing, page, TOC, reading time and sitemap entry follow automatically.

### Other server pieces
- The contact form (`components/blocks/contact-form.tsx`, client) POSTs JSON straight to Formspree (`mdavdkee`). There is no backend of our own.
- `app/api/row/route.ts`: POST chat endpoint for the "ROW" persona (OpenAI `gpt-4o-mini`, last 10 messages, 503 without the key). Nothing calls it yet.
- `next.config.ts`: permanent redirects (`/home` → `/`, `/solutions` → `/products`, `/resources/*` → `/insights/*`), global security headers, `poweredByHeader: false`.

## Styling and design system

Source of truth: `docs/redesign/00-brief.md` ("Signal Window"). Read `docs/redesign/qa-report.md` before touching fonts, buttons, the services pill scroller, the lightbox or hero image loading. Later client changes depart from the brief: no phone pill or logo in the nav, no giant footer wordmark, and the CTA colour (below).

- Tailwind v4, CSS-first: tokens are in `@theme` in `src/app/globals.css`; there is **no `tailwind.config`**. Use token utilities (`bg-navy`, `text-ink-2`, `text-on-dark-2`, `border-line`, `text-cyan-deep`…), never hex in components.
- Type and layout classes (in `globals.css`): `t-display` (home H1), `t-h1` (inner H1), `t-h2`, `t-h2-sm`, `t-h3`, `t-h4`, `t-num`, `t-tag`; `container-site`, `section-y`, `hero-scrim`.
- Colour roles: navy panels on a mist page; `cyan` accents on dark, `cyan-deep` on light; `whatsapp` only for WhatsApp; `teal` only for live/success. `green` / `green-hi` / `green-ink` are the primary-CTA tokens, reserved for "Book a call", and change in `globals.css`, never per component.
- **The CTA colour is orange, by the owner's decision.** `--color-green` is `#FC734D` and `--color-green-hi` is `#FD8A68`. This overrides the brief's green (`#00A83A` / `#00C244`). Commit `4225a22` ("Revert orange back to green") only changed `green-ink`. The `green` token names are kept for compatibility, so call the colour orange in copy and docs. Don't switch it back. The home hero highlight word also uses it (`text-green`).
- Font: Geist via `next/font/google` (`--font-geist-sans`). Never add `--font-sans: var(--font-sans)` in `@theme inline`; that cycle once dropped the whole site to Times New Roman.
- Hard rules from the brief:
  - Headlines weight 400, never bold. No serif, no mono labels, no gradient text.
  - Motion only for hover transitions, a gentle card-image zoom and the product slider. No scroll-reveal, marquee, glow or animation libraries; respect `prefers-reduced-motion`. **Owner-approved exception:** the desktop home `StrandHero` (scroll-scrubbed WebGL + text scramble). Don't spread that style to other pages without asking.
  - No inline `style={{}}` except CSS custom properties, no JS hover handlers, no injected `<style>` tags.
  - `next/image` for every image, served from `public/` (no remote domains configured).
  - Icons from `lucide-react` (plus the custom `WhatsAppIcon`). No emoji in the UI.
  - Visible cyan focus ring, touch targets ≥ 44px, working skip link.
  - The hero art is the only `preload`ed image on a page; don't add competing preloads.
- Mobile: never `scrollIntoView` inside sticky containers (it scrolls the whole page; it once trapped mobile users on `/services`). Scroll the container with `scrollTo`. Panels shrink inset and radius below 680px (`max-[680px]:`).

## Repo conventions

- File names are lowercase-kebab-case. Imports must match on-disk casing exactly: Vercel is case-sensitive, Windows isn't. Do case-only renames in two steps (`git mv a.tsx a-tmp.tsx && git mv a-tmp.tsx A.tsx`).
- `.gitattributes` forces LF line endings.
- `three`, `d3-geo` (+ their `@types`) and `public/africa.geojson` are unused leftovers; don't build on them (the strand hero uses raw WebGL2, not `three`). `shadcn` and `tw-animate-css` stay because `globals.css` imports their CSS.
