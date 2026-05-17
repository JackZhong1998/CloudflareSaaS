"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

type SubState = {
  status: string;
  configured?: boolean;
  db?: boolean;
};

export function SubscriptionStatus() {
  const t = useTranslations("subscription");
  const [sub, setSub] = useState<SubState | null>(null);

  useEffect(() => {
    fetch("/api/subscription")
      .then((r) => r.json())
      .then((data) => setSub(data as SubState))
      .catch(() => setSub({ status: "unknown" }));
  }, []);

  if (!sub) return null;

  const active = sub.status === "active" || sub.status === "trialing";

  return (
    <p
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
        active
          ? "bg-green-500/15 text-green-700 dark:text-green-300"
          : "bg-[var(--color-border)]/50 text-[var(--color-muted)]"
      }`}
    >
      {active ? t("active") : t("inactive")}
    </p>
  );
}
