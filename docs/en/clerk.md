# Clerk Configuration

This project uses [Clerk](https://clerk.com) for authentication (sign-in, sign-up, sessions, and protected routes).

## 1. Create a Clerk application

1. Sign up at [https://dashboard.clerk.com](https://dashboard.clerk.com).
2. Create a new application.
3. Choose sign-in methods (Email, Google, GitHub, etc.).

## 2. Environment variables

Copy the root `.env.example` to `apps/web/.env.local`:

```bash
cp .env.example apps/web/.env.local
```

Set these values from **Clerk Dashboard → API Keys**:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Publishable key (`pk_test_...` or `pk_live_...`) |
| `CLERK_SECRET_KEY` | Secret key (`sk_test_...` or `sk_live_...`) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/dashboard` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | `/dashboard` |

> **Demo mode:** If keys are missing or contain `placeholder`, the app runs without Clerk (marketing pages only). Configure real keys to enable sign-in and `/dashboard`.

## 3. Redirect URLs (required)

In **Clerk Dashboard → Configure → Paths** (or **Domains**), add URLs for each environment.

### Local development

```
http://localhost:3000
http://localhost:3000/sign-in
http://localhost:3000/sign-up
http://localhost:3000/dashboard
http://localhost:3000/zh/sign-in
http://localhost:3000/zh/sign-up
http://localhost:3000/zh/dashboard
```

### Production (replace with your domain)

```
https://your-domain.com
https://your-domain.com/sign-in
https://your-domain.com/sign-up
https://your-domain.com/dashboard
https://your-domain.com/zh/sign-in
https://your-domain.com/zh/sign-up
https://your-domain.com/zh/dashboard
```

## 4. Cloudflare Workers secrets

For production on Cloudflare, set the secret (do not commit):

```bash
cd apps/web
npx wrangler secret put CLERK_SECRET_KEY
```

`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is embedded at build time — pass it when building:

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxx pnpm build
```

Or add it to your CI/CD environment before `pnpm deploy`.

## 5. How it works in this repo

| Piece | Location |
|-------|----------|
| Middleware | `apps/web/src/middleware.ts` — protects `/dashboard` and `/api/ai/*` |
| Provider | `apps/web/src/app/[locale]/layout.tsx` |
| Sign-in UI | `apps/web/src/app/[locale]/sign-in/[[...sign-in]]/page.tsx` |
| Config helper | `apps/web/src/lib/clerk-config.ts` |

## 6. Troubleshooting

| Issue | Fix |
|-------|-----|
| `Publishable key not valid` | Use real keys from Clerk Dashboard, not placeholders |
| `auth() was called but clerkMiddleware` | Ensure `middleware.ts` runs and keys are configured |
| Redirect loop after sign-in | Add production domain and paths to Clerk allowed URLs |
| Chinese routes fail auth | Include `/zh/sign-in` and `/zh/dashboard` in Clerk URLs |
