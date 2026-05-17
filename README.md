# Cloudflare SaaS

Open-source full-stack SaaS starter deployable on **Cloudflare's free tier** — Clerk auth, Stripe billing, OpenRouter AI, and D1 database.

**Default language: English.** Chinese (`/zh`) is available via the header language switcher.

## Features

| Module | Technology |
|--------|------------|
| Auth | [Clerk](https://clerk.com) |
| AI | [OpenRouter](https://openrouter.ai) |
| Payments | [Stripe](https://stripe.com) |
| App + API | Next.js 15 + [OpenNext Cloudflare](https://opennext.js.org/cloudflare) |
| Database | Cloudflare **D1** + Drizzle ORM |
| i18n | [next-intl](https://next-intl.dev) — `en` (default), `zh` |

### Routes

| Path | Description |
|------|-------------|
| `/` | Marketing home (English) |
| `/zh` | Marketing home (Chinese) |
| `/blog`, `/zh/blog` | Blog |
| `/privacy`, `/terms` | Legal pages |
| `/pricing` | Pricing + Stripe Checkout |
| `/dashboard` | Product app (auth required) |
| `/sign-in`, `/sign-up` | Clerk auth |

## Quick start

```bash
git clone <your-repo-url> cloudflare-saas
cd cloudflare-saas
pnpm install
cp .env.example apps/web/.env.local
# Edit apps/web/.env.local — see docs below
pnpm dev
```

Open http://localhost:3000 (English) or http://localhost:3000/zh (Chinese).

## Documentation

| Topic | English | 中文 |
|-------|---------|------|
| Index | [docs/README.md](./docs/README.md) | |
| Clerk setup | [docs/en/clerk.md](./docs/en/clerk.md) | [docs/zh/clerk.md](./docs/zh/clerk.md) |
| Stripe setup | [docs/en/stripe.md](./docs/en/stripe.md) | [docs/zh/stripe.md](./docs/zh/stripe.md) |
| Deploy, test & custom domain | [docs/en/cloudflare-deployment.md](./docs/en/cloudflare-deployment.md) | [docs/zh/cloudflare-deployment.md](./docs/zh/cloudflare-deployment.md) |

## Project structure

```
cloudflare-saas/
├── apps/web/              # Next.js app
│   ├── messages/          # en.json, zh.json
│   └── src/app/[locale]/  # Localized pages
├── packages/db/           # Drizzle + D1 migrations
├── docs/                  # Configuration & deployment guides
└── .env.example
```

## Deploy to Cloudflare (summary)

```bash
cd apps/web
npx wrangler d1 create cloudflare-saas-db
# Update database_id in wrangler.jsonc
pnpm db:migrate:remote   # from repo root
npx wrangler secret put CLERK_SECRET_KEY
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put STRIPE_WEBHOOK_SECRET
pnpm deploy
```

Full steps, testing checklist, and **custom domain binding**: [docs/en/cloudflare-deployment.md](./docs/en/cloudflare-deployment.md).

## License

MIT — see [LICENSE](./LICENSE)
