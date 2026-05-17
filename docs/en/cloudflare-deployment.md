# Cloudflare Deployment, Testing & Custom Domain

Deploy the full stack (Next.js + API + D1) on **Cloudflare Workers** using [OpenNext for Cloudflare](https://opennext.js.org/cloudflare).

## Architecture

| Layer | Service |
|-------|---------|
| Frontend + API routes | Cloudflare Workers (OpenNext) |
| Database | Cloudflare D1 (SQLite) |
| Static assets | Workers Assets |

## Prerequisites

- Cloudflare account (free tier is enough for MVPs)
- Node.js 20+, pnpm
- Wrangler CLI (`pnpm` installs it in the project)

```bash
cd apps/web
npx wrangler login
```

## 1. Create D1 database

```bash
cd apps/web
npx wrangler d1 create cloudflare-saas-db
```

Copy the `database_id` from the output into `apps/web/wrangler.jsonc`:

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "cloudflare-saas-db",
    "database_id": "YOUR_DATABASE_ID_HERE",
    "migrations_dir": "../../packages/db/drizzle"
  }
]
```

## 2. Run migrations

From the **repository root**:

```bash
# Local D1 (for wrangler dev / preview)
pnpm db:migrate:local

# Remote production D1
pnpm db:migrate:remote
```

## 3. Configure secrets

Set production secrets (prompts for values):

```bash
cd apps/web
npx wrangler secret put CLERK_SECRET_KEY
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put STRIPE_WEBHOOK_SECRET
```

Build-time / public vars (set in CI or shell before deploy):

```bash
export NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
export NEXT_PUBLIC_APP_URL=https://your-domain.com
export STRIPE_PRICE_ID_PRO=price_...
```

## 4. Build & deploy

```bash
cd apps/web
pnpm deploy
```

This runs `opennextjs-cloudflare build` and deploys to Workers.

Default URL: `https://cloudflare-saas.<your-subdomain>.workers.dev`

## 5. Post-deploy configuration

1. **Clerk** — add production URLs (including `/zh/*` paths). See [clerk.md](./clerk.md).
2. **Stripe** — webhook URL `https://your-domain.com/api/stripe/webhook`. See [stripe.md](./stripe.md).
3. Update `NEXT_PUBLIC_APP_URL` to the final public URL and redeploy if needed.

## 6. Testing production

### Smoke test

| Step | URL / action | Expected |
|------|----------------|----------|
| 1 | `GET /` | 200, English homepage |
| 2 | `GET /zh` | 200, Chinese homepage |
| 3 | `GET /pricing` | Pricing page loads |
| 4 | Sign in | Clerk UI, redirect to `/dashboard` |
| 5 | Dashboard AI | Message returns (needs `OPENROUTER_API_KEY`) |
| 6 | Stripe upgrade | Redirects to Checkout |
| 7 | Webhook | Stripe dashboard shows `200` for events |

### Wrangler tail (logs)

```bash
cd apps/web
npx wrangler tail
```

### Preview locally (Workers runtime)

```bash
cd apps/web
pnpm preview
```

Uses local/remote bindings per `wrangler.jsonc`.

### D1 query

```bash
cd apps/web
npx wrangler d1 execute cloudflare-saas-db --remote --command "SELECT * FROM subscriptions LIMIT 5"
```

## 7. Custom domain binding

### Option A: Workers custom domain (recommended)

1. **Cloudflare Dashboard → Workers & Pages → your worker → Settings → Domains & Routes**
2. Click **Add Custom Domain**
3. Enter e.g. `app.example.com`
4. If the zone is on Cloudflare, DNS records are created automatically.
5. Wait for SSL status **Active** (usually minutes).

### Option B: Manual DNS (external DNS)

1. Add a `CNAME` record: `app` → `cloudflare-saas.<subdomain>.workers.dev`
2. In Workers settings, add the same hostname as a custom domain.

### After binding

1. Set `NEXT_PUBLIC_APP_URL=https://app.example.com`
2. Rebuild and redeploy: `pnpm deploy`
3. Update **Clerk** allowed origins and redirect URLs.
4. Update **Stripe** webhook endpoint to `https://app.example.com/api/stripe/webhook`.

### Apex domain (`example.com`)

Use Cloudflare **CNAME flattening** or route apex via Cloudflare DNS + Workers custom domain (dashboard guides you through setup).

## 8. Free tier notes

- **Workers**: daily request limits apply — fine for MVPs.
- **D1**: storage and read/write quotas — monitor in the dashboard.
- Upgrade to paid plans when you exceed limits.

## 9. Troubleshooting

| Issue | Solution |
|-------|----------|
| `DB` binding missing | Check `database_id` in `wrangler.jsonc` |
| 500 on webhook | Verify `STRIPE_WEBHOOK_SECRET`; check `wrangler tail` |
| Clerk fails on custom domain | Add domain to Clerk allowed list |
| `/zh` routes 404 | Redeploy after i18n changes; clear CDN cache |
| Build fails on Clerk | Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` at build time |
