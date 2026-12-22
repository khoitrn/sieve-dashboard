import type { Metadata } from "next";
import { DocsHome } from "@/components/DocsHome";

export const metadata: Metadata = {
  title: "Sieve docs",
  description: "Start here: install Sieve, run the inception layer, approve the plan. Concepts, bring your own agent, and the command reference.",
};

export default function DocsPage() {
  return <DocsHome />;
}
