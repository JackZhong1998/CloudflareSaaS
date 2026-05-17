import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { isStripeConfigured } from "@/lib/stripe-config";
import { absoluteLocalizedUrl } from "@/lib/localized-url";
import type { Locale } from "@/i18n/routing";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not configured. Set STRIPE_SECRET_KEY and STRIPE_PRICE_ID_PRO in .env.local" },
      { status: 500 },
    );
  }

  let locale: Locale = "en";
  try {
    const body = (await request.json()) as { locale?: string };
    if (body.locale === "zh" || body.locale === "en") locale = body.locale;
  } catch {
    // empty body is fine
  }

  const priceId = process.env.STRIPE_PRICE_ID_PRO!;
  const user = await currentUser();
  const email = user?.emailAddresses[0]?.emailAddress;

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${absoluteLocalizedUrl(locale, "/dashboard")}?checkout=success`,
      cancel_url: `${absoluteLocalizedUrl(locale, "/pricing")}?checkout=cancelled`,
      client_reference_id: userId,
      customer_email: email ?? undefined,
      metadata: { userId, locale },
      subscription_data: {
        metadata: { userId, locale },
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create checkout session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
