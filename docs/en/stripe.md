# Stripe Configuration

Stripe powers **Pro subscriptions** via Checkout and webhooks that sync status to **Cloudflare D1**.

## 1. Stripe account & product

1. Create an account at [https://dashboard.stripe.com](https://dashboard.stripe.com).
2. Stay in **Test mode** until you are ready for production.
3. **Product catalog → Add product** — e.g. "Pro Plan", recurring monthly.
4. Copy the **Price ID** (`price_...`) for the recurring price.

## 2. Environment variables

Add to `apps/web/.env.local`:

| Variable | Description |
|----------|-------------|
| `STRIPE_SECRET_KEY` | Secret key `sk_test_...` / `sk_live_...` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Publishable key `pk_test_...` (optional for Checkout redirect flow) |
| `STRIPE_PRICE_ID_PRO` | Price ID from step 1 |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret `whsec_...` (see below) |
| `NEXT_PUBLIC_APP_URL` | App base URL, e.g. `http://localhost:3000` or `https://your-domain.com` |

## 3. Webhook endpoint

Webhooks must reach your API route: **`/api/stripe/webhook`** (no locale prefix).

### Local testing with Stripe CLI

```bash
# Install: https://stripe.com/docs/stripe-cli
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the printed `whsec_...` into `STRIPE_WEBHOOK_SECRET` in `.env.local`.

Trigger a test event:

```bash
stripe trigger checkout.session.completed
```

### Production (Cloudflare Workers)

1. Deploy the app first to get a public URL, e.g. `https://cloudflare-saas.your-subdomain.workers.dev`.
2. **Stripe Dashboard → Developers → Webhooks → Add endpoint**
3. Endpoint URL: `https://your-domain.com/api/stripe/webhook`
4. Events to listen for (minimum):
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Copy **Signing secret** → set as Wrangler secret:

```bash
cd apps/web
npx wrangler secret put STRIPE_WEBHOOK_SECRET
npx wrangler secret put STRIPE_SECRET_KEY
```

## 4. Customer metadata

Checkout sets `metadata.userId` (Clerk user ID) and `subscription_data.metadata.userId` so webhooks can update the correct row in D1 (`subscriptions` table).

Ensure users are signed in via Clerk before clicking **Upgrade to Pro** on `/pricing`.

## 5. Code reference

| Piece | Path |
|-------|------|
| Create Checkout Session | `apps/web/src/app/api/stripe/checkout/route.ts` |
| Webhook handler | `apps/web/src/app/api/stripe/webhook/route.ts` |
| Pricing UI | `apps/web/src/app/[locale]/pricing/page.tsx` |
| DB schema | `packages/db/src/schema.ts` |

## 6. Test checklist

- [ ] Signed-in user opens `/pricing` and clicks upgrade
- [ ] Redirected to Stripe Checkout (test card `4242 4242 4242 4242`)
- [ ] After payment, redirected to `/dashboard?checkout=success`
- [ ] Webhook received (Stripe Dashboard → Webhooks → event log)
- [ ] D1 `subscriptions` row has `status = active` for the user

## 7. Go live

1. Toggle Stripe to **Live mode**.
2. Create live product/price; update `STRIPE_PRICE_ID_PRO`.
3. Replace keys with `sk_live_...` / `pk_live_...`.
4. Add live webhook endpoint on your production domain.
5. Redeploy with updated secrets.
