# zeebrojungle / uwp.rs — project spec

## What this is
Personal blog + merch store for zeebrojungle / uwp.rs.
Funny dev shirts, €14 per shirt donated to real people and organizations doing actual work.
Ko-fi handles payment. Printify handles printing + shipping.
GitHub Pages serves the static site. Cloudflare Worker handles order fulfillment.

## Repo
https://github.com/qza/company

## Live site
Served from GitHub Pages — branch: main, root: /

## Ko-fi
https://ko-fi.com/zeebrojungle
Payment via PayPal (already linked).
Shop items must have size variants: S / M / L / XL / XXL

## Fulfillment pipeline
Ko-fi webhook → Cloudflare Worker (fulfillment/) → Printify API → ships to customer

## Shirts (9 designs)
- Ping me Dong         — dark tee
- Where is your desk?  — light tee
- Bring me |           — dark tee
- tree -so "me"        — dark tee
- Mr ✓                 — dark tee
- u/sheet/head         — light tee
- Fingermando          — dark tee (middle finger, SVG illustration)
- Young Potatos        — light tee (3 baby spuds with sprouts)
- Potato Daddy         — dark tee (big red potato, ninja headband)

All shirts: €28 + shipping. €14 donated per shirt to whoever is actually doing something.

## File map
| file | purpose |
|---|---|
| merch.html | merch store page |
| github_pages_blog.html | blog index |
| github_pages_cv.html | CV page |
| uwp_site_index.html | site homepage |
| cv.html | cv (alternate) |
| shared.css | shared design tokens |
| blog_post_agent.py | AI blog post generator agent |
| fulfillment/worker.js | Cloudflare Worker — webhook handler |
| fulfillment/productMap.js | Ko-fi product name → Printify IDs |
| fulfillment/wrangler.toml | Cloudflare Worker config |

## Design system
- Font: Syne + Syne Mono (Google Fonts)
- Dark bg: #0d1b2a
- Amber accent: --amber (defined in shared.css)
- Red accent: --red
- All SVG shirt illustrations are inline in merch.html

## Environment secrets (never commit)
KOFI_VERIFICATION_TOKEN — Ko-fi Settings → API
PRINTIFY_API_TOKEN      — Printify → My Profile → Connections → Generate token
PRINTIFY_SHOP_ID        — GET https://api.printify.com/v1/shops.json

## TODO / not yet done
- [ ] Fill productMap.js with real Printify blueprint + variant IDs (after uploading designs)
- [ ] Set PRINTIFY_SHOP_ID in wrangler secrets after creating Printify shop
- [ ] List all 9 shirts in Ko-fi Shop with S/M/L/XL/XXL variants
- [ ] Export each shirt SVG as print-ready PNG (min 300dpi, 4500x4500px recommended)
- [ ] Add error notification email when Printify order fails
