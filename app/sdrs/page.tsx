import type { Metadata } from "next";
import SdrQuiz from "@/components/SdrQuiz";

export const metadata: Metadata = {
  title: "How many more meetings could one SDR book you? | Octogle Hire",
  description: "A 60-second quiz. Our SDRs average 20+ booked meetings a month.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <SdrQuiz />;
}
