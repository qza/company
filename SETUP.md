# SETUP.md — zeebrojungle / qza/company

Full deployment guide. Three scenarios below — pick one.

---

## Scenario A — Simplest (recommended to start)
**GitHub Pages (site) + Cloudflare Worker (fulfillment) + Ko-fi Shop (payments)**
Zero monthly cost. No server. No Stripe setup. PayPal already works via Ko-fi.

## Scenario B — More control
**GitHub Pages + your own VPS webhook server (Node/Express on Hetzner €4/mo)**
Better logging, easier to debug, can send email alerts on failures.
Use this if Cloudflare Workers feels like a black box.

## Scenario C — Full shop later
**Shopify (€29/mo) + Printify plugin**
One-click Printify integration, proper storefront, inventory management.
Overkill right now. Revisit when you're doing 20+ orders/month.

---

## Scenario A — Full setup steps

### Phase 1 — Accounts (30 min, do once)

**Cloudflare**
1. Sign up at https://cloudflare.com (free)
2. No domain setup needed for the Worker — it gets a workers.dev subdomain automatically

**Printify**
1. Sign up at https://printify.com (free)
2. Go to My Profile → Connections → Generate API Token → copy it somewhere safe
3. Go to Manage My Stores → note your Shop ID (or get it via API below)

**Verify your Printify Shop ID**
```bash
curl -H "Authorization: Bearer YOUR_PRINTIFY_TOKEN" \
     https://api.printify.com/v1/shops.json
```
Returns something like: `[{"id": 12345678, "title": "zeebrojungle", ...}]`
That number is your PRINTIFY_SHOP_ID.

**Ko-fi**
You already have this. Just need:
- Ko-fi Settings → More → API → copy your Verification Token
- Ko-fi Settings → More → API → Webhook URL (fill in after Worker is deployed)

---

### Phase 2 — Prepare shirt designs (1-2 hours)

Each shirt SVG in merch.html needs to become a print-ready PNG.
Recommended: 4500 × 4500px at 300dpi, transparent background.

**Quickest approach — use a browser + screenshot tool:**
- Open merch.html locally
- Use browser DevTools to isolate each .tshirt-canvas SVG
- Export via Inkscape, Figma (paste SVG), or https://svgtopng.com at high resolution

**For each shirt you'll upload to Printify:**
- Design file: PNG, transparent background
- Placement: chest print (for most), left chest (for tree-so-me, u/sheet/head)
- Dark tee designs: export on transparent (Printify previews on the shirt color)
- Light tee designs: same

---

### Phase 3 — Set up products in Printify (1 hour)

For each of the 9 shirts:
1. Printify → My Products → Add product
2. Search for "Bella+Canvas 3001" (blueprint ID 5) — reliable EU print provider
3. Upload your PNG design, position on chest
4. Select print provider — filter by Europe, pick Latvia or Netherlands for fastest Serbia delivery
5. Set variants: S, M, L, XL, XXL — for both colors you need (black for dark tees, white for light tees)
6. Save as draft (don't publish to a storefront — you're using Ko-fi instead)
7. After saving, note the product URL — it contains the product ID

**Get variant IDs via API:**
```bash
curl -H "Authorization: Bearer YOUR_PRINTIFY_TOKEN" \
     https://api.printify.com/v1/shops/YOUR_SHOP_ID/products.json \
     | python3 -m json.tool | grep -A5 '"title"'
```
Or open the product in Printify UI → the URL contains the product ID.
Then:
```bash
curl -H "Authorization: Bearer YOUR_PRINTIFY_TOKEN" \
     https://api.printify.com/v1/shops/YOUR_SHOP_ID/products/PRODUCT_ID.json \
     | python3 -m json.tool
```
Look for `variants` array — each variant has an `id` and `title` like "Black / M".

**Fill in fulfillment/productMap.js** with all the IDs you collected.

---

### Phase 4 — List shirts on Ko-fi Shop (30 min)

For each shirt:
1. Ko-fi → Shop → Add a product → Physical item
2. Name: exact match to productMap.js key (e.g. "Potato Daddy")
3. Price: €28
4. Variants: add Size with options S, M, L, XL, XXL
5. Shipping: set your zones — enable Serbia + Europe at minimum
6. Description: copy from merch.html card
7. Upload a mockup image (Printify generates these for you — download from Printify product page)

---

### Phase 5 — Deploy the Cloudflare Worker (15 min)

```bash
# from repo root
cd fulfillment
npm install

# login to cloudflare (opens browser)
npx wrangler login

# deploy worker
npx wrangler deploy

# you'll see: https://zeebrojungle-fulfillment.YOURSUBDOMAIN.workers.dev
# copy that URL

# set secrets (run each, paste value when prompted)
npx wrangler secret put KOFI_VERIFICATION_TOKEN
npx wrangler secret put PRINTIFY_API_TOKEN
npx wrangler secret put PRINTIFY_SHOP_ID
```

---

### Phase 6 — Connect Ko-fi to the Worker (5 min)

1. Ko-fi → Settings → More → API
2. Webhook URL → paste your workers.dev URL
3. Click "Send test notification"
4. In a second terminal: `cd fulfillment && npx wrangler tail`
5. You should see: `Ignoring non-shop event: Donation` (test sends a tip, not an order)
6. To test a real order flow: place a test order on your own Ko-fi shop

---

### Phase 7 — Deploy site to GitHub Pages (10 min)

```bash
# from repo root
git init  # if not already
git remote add origin https://github.com/qza/company.git
git add .
git commit -m "initial deploy"
git push -u origin main
```

Then on GitHub:
- Settings → Pages → Source: Deploy from branch → main → / (root) → Save
- Your site will be at: https://qza.github.io/company/

Optional: add a custom domain (e.g. uwp.rs) in Pages settings + add CNAME record in your DNS.

---

## Ongoing workflow

**Adding a new shirt:**
```
1. Draw SVG in merch.html (copy existing card pattern)
2. Export PNG, upload to Printify
3. Add product to Ko-fi Shop
4. Add entry to fulfillment/productMap.js with real IDs
5. npx wrangler deploy (from fulfillment/)
6. git push (updates the site)
```

**Checking order status:**
```bash
cd fulfillment && npx wrangler tail
```
Or log into Printify → Orders to see fulfillment status.

**Updating the site only:**
```bash
git add . && git commit -m "update" && git push
```
GitHub Pages auto-deploys within ~60 seconds.

---

## Scenario B — VPS webhook server instead of Cloudflare

If you prefer a real server with easier debugging:

1. Get a Hetzner CX11 (€4/mo, pick Frankfurt for low latency to Serbia)
2. SSH in, install Node 20: `curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash - && sudo apt install nodejs`
3. Clone repo, `cd fulfillment`, `npm install`
4. Create `.env` with your 3 secrets
5. Run with PM2: `npm install -g pm2 && pm2 start "node server.js" --name fulfillment`
6. Install nginx as reverse proxy to port 3000
7. Get free TLS via certbot: `sudo certbot --nginx`
8. Paste your server URL into Ko-fi webhook

Add this `server.js` alongside `worker.js`:
```js
// server.js — Node.js version (for Scenario B)
import express from 'express'
import { products } from './productMap.js'
import 'dotenv/config'

const app = express()
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

app.get('/', (req, res) => res.send('ok'))

app.post('/kofi-webhook', async (req, res) => {
  // same logic as worker.js but use process.env instead of env
  // replace env.KOFI_VERIFICATION_TOKEN with process.env.KOFI_VERIFICATION_TOKEN
  // ... (copy handler body from worker.js)
})

app.listen(3000, () => console.log('fulfillment listening on 3000'))
```

---

## Cost comparison

| | Scenario A | Scenario B | Scenario C |
|---|---|---|---|
| Hosting | €0 (GH Pages) | €4/mo (Hetzner) | €29/mo (Shopify) |
| Worker/server | €0 (CF free tier) | included | included |
| Printify | €0 + per order | same | same |
| Ko-fi fee | 5% per sale | same | 0% (Shopify handles) |
| **Total fixed** | **€0/mo** | **€4/mo** | **€29/mo** |

---

## Secrets reference

| Secret | Where to get it |
|---|---|
| KOFI_VERIFICATION_TOKEN | ko-fi.com → Settings → More → API |
| PRINTIFY_API_TOKEN | printify.com → My Profile → Connections → Generate token |
| PRINTIFY_SHOP_ID | GET https://api.printify.com/v1/shops.json with your token |
