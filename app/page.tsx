import type { Metadata } from "next";
import { IntroPage } from "@/components/IntroPage";

export const metadata: Metadata = {
  title: "Sieve: your AI says done, Sieve asks who checked",
  description: "A small team for any coding agent: the fewest roles that can finish the job, a job board, and a check before anything is done.",
  openGraph: {
    title: "Sieve: your AI says done, Sieve asks who checked",
    description: "A small team for any coding agent. Plain files, one script, no dependencies.",
    url: "https://sieve.khoitrn.com",
    type: "website",
  },
};

export default function Home() {
  return <IntroPage />;
}
