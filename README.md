# MiiN × GlamAR — Interactive B2C + brand-pitch mockup

A static HTML prototype demonstrating GlamAR's Skin / Hair / Makeup-VTO capabilities embedded natively on **miin-cosmetics.com**.

**Live:** https://imjaykariaa.github.io/miin-beauty-id-demo/

## What's inside

**Customer journey** (what Sara the shopper sees on miin-cosmetics.com)
- `index.html` — MiiN homepage clone with editorial hero
- `pdp-serum.html` — skincare PDP (Mediheal Pore Remedy) with **Skin AI** scan inline
- `pdp-shampoo.html` — haircare PDP (Dr.FORHAIR Rosemary) with **Hair AI** scan inline
- `pdp-lipstick.html` — makeup PDP (Laka Fruity Glam Tint) with **VTO** inline (8 shades, live camera overlay)
- `beauty-id.html` — her "My MiiN" account: stored scans, saved shades, routine, refill chips

**In-store**
- `store-mirror.html` — landscape self-serve kiosk at a MiiN boutique (ends-to-end hair scan → WhatsApp delivery)
- `store-operator.html` — associate's iPad when a known shopper walks in: dossier + actions + stock

**For MiiN (brand-pitch)**
- `brand-data.html` — internal deck explaining what each scan captures, the API schemas, and the CRM flow
- `nudges.html` — phone-bezel mocks of WhatsApp refill / email routine coach / geo-aware welcome

## Design system

Extracted from miin-cosmetics.com:
- **Colour:** `#F9E4E2` rose · `#2B2B2B` ink · `#C8D1B7` sage · `#D9D9D9` borders
- **Type:** Fraunces (open substitute for MiiN's proprietary Ciron Classic) + DM Sans
- **Radii:** 32px pill buttons (matches MiiN's PrestaShop theme)

## Running locally

No build step. Open `index.html` in a browser or:
```
python3 -m http.server 8097
```

## Tech

Vanilla HTML / CSS / JS. localStorage for the "Beauty ID" profile persistence. No framework. No backend. All AI output is deterministic mock data for demo stability.

---
Powered by GlamAR · mockup · not for distribution
