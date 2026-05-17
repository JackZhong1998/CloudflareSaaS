export function isStripeConfigured(): boolean {
  const secret = process.env.STRIPE_SECRET_KEY ?? "";
  const priceId = process.env.STRIPE_PRICE_ID_PRO ?? "";
  if (!secret || !priceId) return false;
  if (secret.includes("...") || priceId.includes("...")) return false;
  return secret.startsWith("sk_") && priceId.startsWith("price_");
}
