# Versalo landing page

One-page landing for **Versalo** (a fictional Shopify translation app), built for the
AI Marketing Engineer practical task.

- **Live:** https://daria-sobko-dev.github.io/versalo-landing/
- **Stack:** Astro 7 (static output), zero client framework, ~2 KB of inline JS
- **Hosting:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`)

## What the brief asked for, and where it lives

| Requirement | Implementation |
| --- | --- |
| Headline `Sell in 30 languages by Friday` | `<h1>` in `src/pages/index.astro` |
| Three benefit blocks | `.benefits` list |
| Pricing card: Starter, $19/month | `.plan` card next to the signup form |
| Signup form, errors next to fields, success without reload | `novalidate` form + inline script: `preventDefault`, per-field `aria-invalid` + `aria-describedby` error text, success panel gets focus |
| `window.dataLayer.push({event: "generate_lead", plan: "starter"})` | Fires exactly once, only after both fields pass validation. `dataLayer` is initialised in `<head>`, so a GTM container can be dropped in without code changes |
| Title, meta description, OG title/description/image, canonical | `<head>`; all URLs absolute, built from `SITE_URL` + `BASE_PATH` set by the deploy workflow |
| 390 px, no sideways scroll | Fluid type with `clamp()`, `min()` wrapper, single-column below 48 rem; verified by `scripts/check.mjs` |
| Mobile PageSpeed ≥ 90 | Inlined CSS (one HTML request), self-hosted preloaded variable font with metric-matched fallback (CLS 0), no third-party scripts |

Extras: `SoftwareApplication` JSON-LD with the Starter offer, Twitter card tags, `theme-color`,
SVG favicon, `robots.txt`, visible keyboard focus, `prefers-reduced-motion` respected, RTL preview for Arabic.

## Run locally

```bash
npm ci
npm run dev          # http://localhost:4321
npm run build && npm run preview
npm run check        # acceptance checks against the preview (needs Chrome; set CHROME_PATH if not at /usr/bin/google-chrome)
npm run og:image     # re-render public/og.png (1200x630)
```

`scripts/check.mjs` opens the page at 390 px in headless Chrome and checks the headline, meta tags,
OG image response, horizontal overflow, empty and invalid inputs (5 malformed emails), success without
reload, and that the `generate_lead` event is pushed exactly once with the exact payload.
Pass a URL to run it against production: `node scripts/check.mjs https://…/`.

## Results (local Lighthouse 13, mobile)

Performance 100 · Accessibility 100 · Best Practices 100 · SEO 100 — LCP 0.6 s, TBT 30 ms, CLS 0.

## Notes

- The form has no backend by design (the brief asks for client-side behaviour only). In production
  the submit handler would POST to a Laravel endpoint (CSRF token, server-side validation, rate limit)
  and push the event only after a 2xx response.
- The page footer states that Versalo is fictional.
- Font: Bricolage Grotesque, SIL Open Font License 1.1.
