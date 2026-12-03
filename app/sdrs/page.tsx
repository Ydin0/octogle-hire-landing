import type { Metadata } from "next";
import SdrQuiz from "@/components/SdrQuiz";

export const metadata: Metadata = {
  title: "How much could one SDR add to your sales? | Octogle Hire",
  description: "A 60-second calculator. Our SDRs average 20+ booked meetings a month.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <SdrQuiz />;
}
