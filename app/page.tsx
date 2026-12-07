import type { Metadata } from "next";
import { IntroPage } from "@/components/IntroPage";

export const metadata: Metadata = {
  title: "Sieve: a supervised multi-agent system with a skill library",
  description:
    "Talk the idea through, approve the plan, and let agents do the work with evidence. A multi-agent system for Claude Code and a skill library any agent can use.",
};

export default function Home() {
  return <IntroPage />;
}
