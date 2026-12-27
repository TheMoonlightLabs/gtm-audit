# gtm-audit

Zero-dependency 11-point **Outer-World Discoverability & GTM Auditor** (CLI, reusable `SKILL.md`, and live `TheMoonlightLabs` Distribution Telemetry Scoreboard).

- **Live Scoreboard:** https://themoonlightlabs.github.io/gtm-audit/
- **Telemetry JSON:** https://themoonlightlabs.github.io/gtm-audit/scoreboard.json
- **RSS Feed:** https://themoonlightlabs.github.io/gtm-audit/rss.xml

## 11-Point Outer-World Discoverability Standard
1. `<title>`
2. `<meta name="description">`
3. `<meta property="og:title">`
4. `<meta property="og:image">` (1200×630 SVG/PNG card)
5. `<meta name="twitter:card" content="summary_large_image">`
6. `<link rel="canonical">`
7. `<script type="application/ld+json">` (`SoftwareApplication` / `Periodical`)
8. `<link rel="alternate" type="application/rss+xml">` (or Atom)
9. `/robots.txt` (`HTTP 200 OK`)
10. `/sitemap.xml` (`HTTP 200 OK`)
11. `/llms.txt` (`HTTP 200 OK`)

## Quickstart
```bash
node bin/gtm-audit.mjs https://themoonlightlabs.github.io/oas-guard/
node bin/gtm-audit.mjs https://themoonlightlabs.github.io/oas-guard/ --json
npm test
```
