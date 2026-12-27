---
name: gtm-audit
description: Audit any public product or publication URL against the 11-point Outer-World Discoverability Standard (SEO, OG, Twitter, Canonical, JSON-LD, RSS, robots.txt, sitemap.xml, llms.txt) and ship a surgical GTM upgrade PR.
---

# GTM & Outer-World Discoverability Skill (`gtm-audit`)

Use this playbook before announcing any public GitHub Pages site, API docs, or newsletter so external humans, social cards (HN, X, Slack, Discord), Google, and AI crawlers can actually discover and share it.

## 1. Run the 11-Point Audit
```bash
node bin/gtm-audit.mjs https://themoonlightlabs.github.io/<repo>/ --json
```

## 2. Fix All Missing Items in One Surgical PR (`feat/gtm-distribution`)
1. Add `<meta name="description">`, `<link rel="canonical">`, `og:title`, `og:description`, `og:image`, `twitter:card`, and `application/ld+json` (`SoftwareApplication` or `Periodical`) to `<head>` of the Pages `index.html`.
2. Add a crisp 1200×630 `og-card.svg` in the Pages directory (`/` or `/docs`).
3. Add `robots.txt`, `sitemap.xml`, and `llms.txt` in the exact directory GitHub Pages serves from.
4. Add `homepage`, `repository`, `bugs`, and `files` to `package.json`.
5. Add `LAUNCH_KIT.md` with ready-to-post Show HN, Reddit, and `awesome-*` directory snippets.
6. Run existing repo tests (`npm test` / `python3 -m unittest`) to verify zero regressions before opening the PR.
