#!/usr/bin/env node
/**
 * Print Clerk redirect URLs from NEXT_PUBLIC_APP_URL for copy-paste into Clerk Dashboard.
 * Usage: node scripts/print-clerk-urls.mjs
 *        NEXT_PUBLIC_APP_URL=https://app.example.com node scripts/print-clerk-urls.mjs
 */

const base = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

const paths = [
  "/",
  "/sign-in",
  "/sign-up",
  "/dashboard",
  "/pricing",
  "/zh",
  "/zh/sign-in",
  "/zh/sign-up",
  "/zh/dashboard",
  "/zh/pricing",
];

console.log("\n=== Clerk Dashboard — add these (Developers → Paths / Allowed redirect URLs) ===\n");
console.log("Minimum (often enough): only the site origin:\n");
console.log(`  ${base}\n`);
console.log("If Clerk requires explicit paths, add all of:\n");
for (const p of paths) {
  console.log(`  ${base}${p === "/" ? "" : p}`);
}
console.log("\n=== Also set in apps/web/.env.local (from Clerk API Keys) ===\n");
console.log("  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...");
console.log("  CLERK_SECRET_KEY=sk_test_...");
console.log("  NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in");
console.log("  NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up");
console.log("  NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard");
console.log("  NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard");
console.log("\nNote: Sign-in pages now set locale-aware redirects in code (/zh/dashboard for Chinese).\n");
