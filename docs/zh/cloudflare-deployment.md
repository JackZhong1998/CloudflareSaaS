# Cloudflare 部署、测试与域名绑定

使用 [OpenNext Cloudflare](https://opennext.js.org/cloudflare) 将 Next.js + API + D1 部署到 **Cloudflare Workers**。

## 架构

| 层级 | 服务 |
|------|------|
| 前端 + API | Cloudflare Workers（OpenNext） |
| 数据库 | Cloudflare D1（SQLite） |
| 静态资源 | Workers Assets |

## 前置条件

- Cloudflare 账号（免费额度可用于 MVP）
- Node.js 20+、pnpm
- 已登录 Wrangler：

```bash
cd apps/web
npx wrangler login
```

## 1. 创建 D1 数据库

```bash
cd apps/web
npx wrangler d1 create cloudflare-saas-db
```

将返回的 `database_id` 写入 `apps/web/wrangler.jsonc` 的 `REPLACE_WITH_YOUR_D1_DATABASE_ID`。

## 2. 执行迁移

在**仓库根目录**执行：

```bash
# 本地 D1
pnpm db:migrate:local

# 线上 D1
pnpm db:migrate:remote
```

## 3. 配置 Secrets

```bash
cd apps/web
npx wrangler secret put CLERK_SECRET_KEY
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put STRIPE_WEBHOOK_SECRET
```

部署前设置公共变量（CI 或本地 export）：

```bash
export NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
export NEXT_PUBLIC_APP_URL=https://your-domain.com
export STRIPE_PRICE_ID_PRO=price_...
```

## 4. 构建与部署

```bash
cd apps/web
pnpm deploy
```

默认访问地址：`https://cloudflare-saas.<子域>.workers.dev`

## 5. 部署后必做

1. **Clerk** — 添加生产域名（含 `/zh/*` 路径），见 [clerk.md](./clerk.md)。
2. **Stripe** — Webhook：`https://your-domain.com/api/stripe/webhook`，见 [stripe.md](./stripe.md)。
3. 将 `NEXT_PUBLIC_APP_URL` 改为最终域名后重新部署。

## 6. 生产环境测试

### 冒烟测试

| 步骤 | 操作 | 预期 |
|------|------|------|
| 1 | 打开 `/` | 英文首页正常 |
| 2 | 打开 `/zh` | 中文首页正常 |
| 3 | `/pricing` | 定价页正常 |
| 4 | 登录 | Clerk 跳转至 `/dashboard` |
| 5 | AI 对话 | 需配置 `OPENROUTER_API_KEY` |
| 6 | 升级 Pro | 跳转 Stripe Checkout |
| 7 | Webhook | Stripe 后台事件为 200 |

### 查看日志

```bash
cd apps/web
npx wrangler tail
```

### 本地 Preview（Workers 运行时）

```bash
cd apps/web
pnpm preview
```

### 查询 D1

```bash
npx wrangler d1 execute cloudflare-saas-db --remote --command "SELECT * FROM subscriptions LIMIT 5"
```

## 7. 绑定自定义域名

### 方式 A：Workers 自定义域名（推荐）

1. 打开 **Cloudflare 控制台 → Workers 和 Pages → 选择 Worker → 设置 → 域和路由**
2. 点击 **添加自定义域**
3. 填写例如 `app.example.com`
4. 若域名已在 Cloudflare 解析，系统会自动添加 DNS
5. 等待 SSL 状态为 **有效**

### 方式 B：手动 DNS

1. 添加 `CNAME`：`app` → `cloudflare-saas.<子域>.workers.dev`
2. 在 Worker 设置中添加相同主机名

### 绑定完成后

1. 设置 `NEXT_PUBLIC_APP_URL=https://app.example.com`
2. 重新 `pnpm deploy`
3. 更新 **Clerk** 重定向 URL 与允许的源
4. 更新 **Stripe** Webhook 为 `https://app.example.com/api/stripe/webhook`

### 根域名（`example.com`）

可使用 Cloudflare 的 CNAME 拉平或在 Cloudflare DNS 下按向导将根域指向 Worker。

## 8. 免费额度说明

- **Workers**：注意每日请求上限
- **D1**：关注读写与存储配额
- 超出后可在控制台升级套餐

## 9. 故障排查

| 问题 | 处理 |
|------|------|
| D1 绑定失败 | 检查 `wrangler.jsonc` 中 `database_id` |
| Webhook 500 | 核对 `STRIPE_WEBHOOK_SECRET`，查看 `wrangler tail` |
| 自定义域名 Clerk 报错 | 在 Clerk 添加该域名 |
| `/zh` 404 | 重新部署并清理 CDN 缓存 |
| 构建缺少 Clerk | 构建时传入 `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` |
