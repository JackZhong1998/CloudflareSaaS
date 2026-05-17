import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { subscriptions } from "@cloudflare-saas/db";
import { getDb } from "@/lib/cloudflare";
import { isClerkConfigured } from "@/lib/clerk-config";

export const runtime = "nodejs";

export async function GET() {
  if (!isClerkConfigured()) {
    return NextResponse.json({ status: "inactive", configured: false });
  }

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .limit(1);

    const sub = rows[0];
    if (!sub) {
      return NextResponse.json({ status: "inactive", configured: true });
    }

    return NextResponse.json({
      configured: true,
      status: sub.status,
      stripeSubscriptionId: sub.stripeSubscriptionId,
      currentPeriodEnd: sub.currentPeriodEnd,
    });
  } catch {
    return NextResponse.json({ status: "unknown", configured: true, db: false });
  }
}
