import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getDb } from "@/lib/cloudflare";
import { subscriptions } from "@cloudflare-saas/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const now = Date.now();

  try {
    const db = getDb();

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId ?? session.client_reference_id;
        if (!userId) break;

        const subId =
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription?.id;
        const customerId =
          typeof session.customer === "string" ? session.customer : session.customer?.id;

        await db
          .insert(subscriptions)
          .values({
            id: crypto.randomUUID(),
            userId,
            stripeCustomerId: customerId ?? null,
            stripeSubscriptionId: subId ?? null,
            stripePriceId: session.metadata?.priceId ?? null,
            status: "active",
            currentPeriodEnd: null,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: subscriptions.userId,
            set: {
              stripeCustomerId: customerId ?? null,
              stripeSubscriptionId: subId ?? null,
              status: "active",
              updatedAt: now,
            },
          });
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.userId;
        if (!userId) break;

        const periodEnd =
          "current_period_end" in sub &&
          typeof (sub as { current_period_end?: number }).current_period_end === "number"
            ? (sub as { current_period_end: number }).current_period_end * 1000
            : null;

        await db
          .insert(subscriptions)
          .values({
            id: crypto.randomUUID(),
            userId,
            stripeCustomerId:
              typeof sub.customer === "string" ? sub.customer : (sub.customer as { id?: string })?.id ?? null,
            stripeSubscriptionId: sub.id,
            stripePriceId: sub.items?.data[0]?.price?.id ?? null,
            status: sub.status,
            currentPeriodEnd: periodEnd,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: subscriptions.userId,
            set: {
              stripeSubscriptionId: sub.id,
              stripePriceId: sub.items?.data[0]?.price?.id ?? null,
              status: sub.status,
              currentPeriodEnd: periodEnd,
              updatedAt: now,
            },
          });
        break;
      }
    }
  } catch (err) {
    console.error("Webhook DB sync failed", err);
  }

  return NextResponse.json({ received: true });
}
