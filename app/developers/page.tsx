import type { Metadata } from "next";
import DeveloperQuiz from "@/components/DeveloperQuiz";
import { matchHero } from "@/lib/hero-variants";

export const metadata: Metadata = {
  title: "Get access to AI engineers | Octogle Hire",
  description: "Get access to the best AI engineers who build in Claude Code. Three engineer profiles within 48 hours. No placement fee.",
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <DeveloperQuiz hero={matchHero(await searchParams)} />;
}
