import type { Locale } from "@/i18n/routing";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  content: string;
};

const posts: Record<Locale, BlogPost[]> = {
  en: [
    {
      slug: "welcome-to-cloudflare-saas",
      title: "Welcome to Cloudflare SaaS",
      excerpt: "A full-stack open-source starter deployable on Cloudflare's free tier.",
      date: "2026-05-17",
      author: "Cloudflare SaaS Team",
      content: `
## Introduction

Cloudflare SaaS is an open-source framework for indie hackers and startups, combining Clerk authentication, Stripe subscriptions, OpenRouter AI, and Cloudflare D1.

## Highlights

- **Edge deployment**: OpenNext + Workers
- **Authentication**: Clerk sign-in and sign-up
- **Monetization**: Stripe Checkout and webhooks
- **AI**: Multiple models via OpenRouter

## Quick start

Copy \`.env.example\` to \`apps/web/.env.local\`, add your API keys, and run \`pnpm dev\`.
      `.trim(),
    },
    {
      slug: "deploy-on-cloudflare-free-tier",
      title: "Deploy SaaS on Cloudflare's free tier",
      excerpt: "Use Workers, D1, and OpenNext to run your stack on the edge.",
      date: "2026-05-10",
      author: "Cloudflare SaaS Team",
      content: `
## Architecture

| Component | Service |
|-----------|---------|
| Frontend + API | Workers (OpenNext) |
| Database | D1 (SQLite) |
| Static assets | Workers Assets |

## Steps

1. Create D1: \`wrangler d1 create cloudflare-saas-db\`
2. Run migrations: \`pnpm db:migrate:remote\`
3. Set secrets and \`pnpm deploy\`

See the deployment guide in \`docs/\` for custom domains and testing.
      `.trim(),
    },
    {
      slug: "integrate-openrouter-and-stripe",
      title: "Integrate OpenRouter and Stripe",
      excerpt: "How the dashboard calls AI and handles subscriptions.",
      date: "2026-05-03",
      author: "Cloudflare SaaS Team",
      content: `
## OpenRouter

The dashboard AI panel calls \`/api/ai/chat\`, which proxies requests to OpenRouter with your server-side API key.

## Stripe

The pricing page creates a Checkout Session; webhooks sync subscription status to D1.

Configure webhook endpoint: \`https://your-domain/api/stripe/webhook\`
      `.trim(),
    },
  ],
  zh: [
    {
      slug: "welcome-to-cloudflare-saas",
      title: "欢迎使用 Cloudflare SaaS 框架",
      excerpt: "一套可在 Cloudflare 免费额度上部署的全栈 SaaS 开源脚手架。",
      date: "2026-05-17",
      author: "Cloudflare SaaS Team",
      content: `
## 简介

Cloudflare SaaS 面向独立开发者与初创团队，整合 Clerk、Stripe、OpenRouter 与 D1。

## 核心能力

- **边缘部署**：OpenNext + Workers
- **身份认证**：Clerk 登录注册
- **商业化**：Stripe 订阅
- **AI**：OpenRouter 多模型

## 快速开始

复制 \`.env.example\` 为 \`apps/web/.env.local\`，填入密钥后运行 \`pnpm dev\`。
      `.trim(),
    },
    {
      slug: "deploy-on-cloudflare-free-tier",
      title: "在 Cloudflare 免费额度上部署 SaaS",
      excerpt: "使用 Workers、D1 与 OpenNext 将全栈应用部署到边缘网络。",
      date: "2026-05-10",
      author: "Cloudflare SaaS Team",
      content: `
## 部署架构

| 组件 | 服务 |
|------|------|
| 前端 + API | Workers (OpenNext) |
| 数据库 | D1 |
| 静态资源 | Workers Assets |

详细步骤与域名绑定请参阅 \`docs/zh/cloudflare-deployment.md\`。
      `.trim(),
    },
    {
      slug: "integrate-openrouter-and-stripe",
      title: "集成 OpenRouter 与 Stripe",
      excerpt: "产品内页如何调用 AI 并完成订阅支付。",
      date: "2026-05-03",
      author: "Cloudflare SaaS Team",
      content: `
## OpenRouter

控制台请求 \`/api/ai/chat\`，由服务端携带 API Key 调用 OpenRouter。

## Stripe

定价页创建 Checkout Session；Webhook 将订阅同步至 D1。

Webhook 端点：\`https://your-domain/api/stripe/webhook\`
      `.trim(),
    },
  ],
};

export function getBlogPosts(locale: Locale): BlogPost[] {
  return posts[locale] ?? posts.en;
}

export function getPostBySlug(locale: Locale, slug: string): BlogPost | undefined {
  return getBlogPosts(locale).find((p) => p.slug === slug);
}
