import type { Metadata } from "next";
import SalesQuiz from "@/components/SalesQuiz";

export const metadata: Metadata = {
  title: "Hire setters, SDRs and account executives | Octogle Hire",
  description: "Setters and SDRs on a rolling monthly contract. Account executives headhunted for you, end to end.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <SalesQuiz />;
}
