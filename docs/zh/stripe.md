# Stripe 配置指南

Stripe 负责 **Pro 订阅**：通过 Checkout 收款，Webhook 将状态同步到 **Cloudflare D1**。

## 1. 创建产品与价格

1. 登录 [Stripe Dashboard](https://dashboard.stripe.com)。
2. 开发阶段保持 **测试模式（Test mode）**。
3. **产品目录 → 添加产品**，例如「Pro 套餐」按月订阅。
4. 复制 recurring **价格 ID**（`price_...`）。

## 2. 环境变量

写入 `apps/web/.env.local`：

| 变量 | 说明 |
|------|------|
| `STRIPE_SECRET_KEY` | `sk_test_...` / `sk_live_...` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_test_...`（Checkout 跳转流程可选） |
| `STRIPE_PRICE_ID_PRO` | 上一步的价格 ID |
| `STRIPE_WEBHOOK_SECRET` | Webhook 签名密钥 `whsec_...` |
| `NEXT_PUBLIC_APP_URL` | 应用地址，如 `http://localhost:3000` |

## 3. Webhook

接口路径：**`/api/stripe/webhook`**（无语言前缀）。

### 本地调试（Stripe CLI）

```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

将终端输出的 `whsec_...` 填入 `STRIPE_WEBHOOK_SECRET`。

```bash
stripe trigger checkout.session.completed
```

### 生产环境（Cloudflare）

1. 先部署获得公网地址，如 `https://xxx.workers.dev`。
2. **Stripe → 开发者 → Webhook → 添加端点**
3. URL：`https://your-domain.com/api/stripe/webhook`
4. 建议订阅事件：
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. 设置 Wrangler Secret：

```bash
cd apps/web
npx wrangler secret put STRIPE_WEBHOOK_SECRET
npx wrangler secret put STRIPE_SECRET_KEY
```

## 4. 用户关联

Checkout 会写入 `metadata.userId`（Clerk 用户 ID），Webhook 据此更新 D1 `subscriptions` 表。请确保用户已登录后再在 `/pricing` 点击升级。

## 5. 相关代码

| 功能 | 路径 |
|------|------|
| 创建 Checkout | `apps/web/src/app/api/stripe/checkout/route.ts` |
| Webhook | `apps/web/src/app/api/stripe/webhook/route.ts` |
| 定价页 | `apps/web/src/app/[locale]/pricing/page.tsx` |

## 6. 测试清单

- [ ] 登录用户打开定价页并点击升级
- [ ] 跳转 Stripe（测试卡 `4242 4242 4242 4242`）
- [ ] 支付后回到 `/dashboard`
- [ ] Dashboard 中 Webhook 事件成功
- [ ] D1 中订阅状态为 `active`

## 7. 上线

切换 Stripe **正式模式**，更换 live 密钥与 Price ID，并在正式域名配置 Webhook 后重新部署。
