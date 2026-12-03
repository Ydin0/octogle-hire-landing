"use client";

import QuizPage from "@/components/QuizPage";
import type { QuizConfig } from "@/components/Quiz";

// Developer quiz. Claims are the verified ones only (story-ad-copy config):
// AI engineers building with Claude Code, full time, from £1,500 a month, no
// placement fee; three engineer profiles within 48 hours (profiles, not a hire).
// US developer price is not signed off yet, so the US result shows no price.
const US_DEV_PRICE: string | null = null;

const config: QuizConfig = {
  kind: "developers",
  eyebrow: "60-second quiz",
  headline: "Find the AI engineer your product needs.",
  sub: "Six quick taps. Then see three engineer profiles within 48 hours. For companies already building. Not a job board.",
  questions: [
    { key: "build", q: "What are you building?", options: ["A SaaS product", "An AI feature or agent", "An internal tool", "Something else"] },
    { key: "build_stage", q: "Where is it at?", options: ["Just an idea", "Building the first version", "Live with users", "Scaling"] },
    { key: "who_builds_now", q: "Who builds it now?", options: ["Just me", "Freelancers", "An in-house team", "An agency"] },
    { key: "headcount", q: "How many developers do you need?", options: ["1", "2 to 3", "4 or more", "Not sure yet"] },
    { key: "timeline", q: "When do you need them?", options: ["Now", "This month", "Next quarter", "Just exploring"] },
  ],
  lead: { service: "Hire engineers", demand_type: "Engineering", role: "Developer", location: "quiz - developers" },
  result: (market) => ({
    title: "Good news: we can match you.",
    points: [
      "AI engineers building with Claude Code, full time.",
      market === "uk" ? "From £1,500 a month, no placement fee." : US_DEV_PRICE ? `From ${US_DEV_PRICE} a month, no placement fee.` : "No placement fee. Connor walks you through pricing on the call.",
      "Three engineer profiles within 48 hours of the call.",
    ],
  }),
  bookingNote: "Developer quiz",
};

export default function DeveloperQuiz() {
  return (
    <QuizPage
      config={config}
      proof={["AI engineers building with Claude Code", "Three engineer profiles within 48 hours", "No placement fee"]}
    />
  );
}
