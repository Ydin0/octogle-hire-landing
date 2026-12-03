import type { Metadata } from "next";
import DeveloperQuiz from "@/components/DeveloperQuiz";

export const metadata: Metadata = {
  title: "Find your AI engineer | Octogle Hire",
  description: "A 60-second quiz. AI engineers building with Claude Code, full time. Three engineer profiles within 48 hours.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DeveloperQuiz />;
}
