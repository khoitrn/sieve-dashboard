import type { Metadata } from "next";
import { IntroPage } from "@/components/IntroPage";

export const metadata: Metadata = {
  title: "Sieve: a multi-agent system that codes like a team you hired",
  description:
    "A multi-agent system and toolkit. An inception layer turns your idea into a signed plan; agents work like employees and prove it with evidence. Bring your own agent.",
};

export default function Home() {
  return <IntroPage />;
}
