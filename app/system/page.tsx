import { Suspense } from "react";
import { SystemView } from "@/components/SystemView";

export default function SystemPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-6 py-10 text-sm" style={{ color: "var(--ink-muted)" }}>
          Loading&hellip;
        </div>
      }
    >
      <SystemView />
    </Suspense>
  );
}
