import { Suspense } from "react";
import { DocsView } from "@/components/DocsView";

export default function DocsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-6 py-10 text-sm" style={{ color: "var(--ink-muted)" }}>
          Loading&hellip;
        </div>
      }
    >
      <DocsView />
    </Suspense>
  );
}
