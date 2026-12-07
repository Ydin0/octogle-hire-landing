import type { Metadata } from "next";
import DeveloperQuiz from "@/components/DeveloperQuiz";

export const metadata: Metadata = {
  title: "Find your AI engineer | Octogle Hire",
  description: "Get a free line-by-line plan to build your app with one full-time AI engineer. No minimum term.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DeveloperQuiz />;
}
