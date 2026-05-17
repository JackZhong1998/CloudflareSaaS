# Clerk 配置指南

本项目使用 [Clerk](https://clerk.com) 实现登录、注册、会话与受保护路由。

## 1. 创建 Clerk 应用

1. 打开 [Clerk Dashboard](https://dashboard.clerk.com) 注册/登录。
2. 创建新 Application。
3. 选择登录方式（邮箱、Google、GitHub 等）。

## 2. 环境变量

将根目录 `.env.example` 复制为 `apps/web/.env.local`：

```bash
cp .env.example apps/web/.env.local
```

在 **Clerk Dashboard → API Keys** 中复制以下变量：

| 变量 | 说明 |
|------|------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | 公钥 `pk_test_...` / `pk_live_...` |
| `CLERK_SECRET_KEY` | 私钥 `sk_test_...` / `sk_live_...` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/dashboard` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | `/dashboard` |

> **演示模式：** 未配置或仍为 `placeholder` 时，仅可浏览官网/博客/协议页；配置真实密钥后启用登录与控制台。

## 3. 重定向 URL

**代码已处理双语跳转**：在 `/zh/sign-in` 登录后会自动回到 `/zh/dashboard`（见 `clerk-redirects.ts`），无需在环境变量里写两套路径。

在 **Clerk Dashboard** 里，通常只需添加**站点根地址**（同源下所有路径即可用）：

```bash
pnpm clerk:urls
```

会按 `NEXT_PUBLIC_APP_URL` 打印可复制清单。

若控制台要求逐条填写，在 **Configure → Paths / Domains** 中添加：

### 本地开发

```
http://localhost:3000
http://localhost:3000/sign-in
http://localhost:3000/sign-up
http://localhost:3000/dashboard
http://localhost:3000/zh/sign-in
http://localhost:3000/zh/sign-up
http://localhost:3000/zh/dashboard
```

### 生产环境（替换为你的域名）

```
https://your-domain.com
https://your-domain.com/sign-in
https://your-domain.com/sign-up
https://your-domain.com/dashboard
https://your-domain.com/zh/sign-in
https://your-domain.com/zh/sign-up
https://your-domain.com/zh/dashboard
```

## 4. Cloudflare 生产 Secrets

```bash
cd apps/web
npx wrangler secret put CLERK_SECRET_KEY
```

公钥在构建时注入：

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxx pnpm build
```

## 5. 代码位置

| 模块 | 路径 |
|------|------|
| 中间件 | `apps/web/src/middleware.ts` |
| Provider | `apps/web/src/app/[locale]/layout.tsx` |
| 登录页 | `apps/web/src/app/[locale]/sign-in/` |
| 配置检测 | `apps/web/src/lib/clerk-config.ts` |

## 6. 常见问题

| 现象 | 处理 |
|------|------|
| `Publishable key not valid` | 使用 Dashboard 真实密钥 |
| 登录后循环跳转 | 检查生产域名与路径是否已加入 Clerk |
| 中文路由登录失败 | 添加 `/zh/sign-in`、`/zh/dashboard` 等 URL |
