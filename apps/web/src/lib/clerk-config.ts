export function isClerkConfigured(): boolean {
  const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
  if (!key) return false;
  if (key.includes("placeholder")) return false;
  if (key === "pk_test_...") return false;
  return key.startsWith("pk_test_") || key.startsWith("pk_live_");
}
