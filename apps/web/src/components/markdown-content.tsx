import type { ReactNode } from "react";

export function MarkdownContent({ content }: { content: string }) {
  const blocks = content.split("\n\n");

  return (
    <article className="prose prose-neutral max-w-none dark:prose-invert">
      {blocks.map((block, i) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("## ")) {
          return (
            <h2 key={i} className="mt-8 mb-3 text-xl font-semibold">
              {trimmed.slice(3)}
            </h2>
          );
        }
        if (trimmed.startsWith("| ")) {
          const rows = trimmed.split("\n").filter((r) => !r.includes("---"));
          return (
            <div key={i} className="my-4 overflow-x-auto rounded-lg border border-[var(--color-border)]">
              <table className="w-full text-sm">
                <tbody>
                  {rows.map((row, ri) => {
                    const cells = row.split("|").filter(Boolean).map((c) => c.trim());
                    const Tag = ri === 0 ? "th" : "td";
                    return (
                      <tr key={ri} className="border-b border-[var(--color-border)] last:border-0">
                        {cells.map((cell, ci) => (
                          <Tag
                            key={ci}
                            className={`px-4 py-2 text-left ${ri === 0 ? "font-medium bg-[var(--color-border)]/30" : ""}`}
                          >
                            {cell}
                          </Tag>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        }
        if (trimmed.startsWith("- ")) {
          const items = trimmed.split("\n").map((l) => l.replace(/^- /, ""));
          return (
            <ul key={i} className="my-3 list-disc space-y-1 pl-6 text-[var(--color-muted)]">
              {items.map((item, ii) => (
                <li key={ii}>{formatInline(item)}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={i} className="my-3 leading-relaxed text-[var(--color-muted)]">
            {formatInline(trimmed)}
          </p>
        );
      })}
    </article>
  );
}

function formatInline(text: string): ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-[var(--color-border)]/50 px-1.5 py-0.5 font-mono text-sm text-[var(--color-foreground)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
