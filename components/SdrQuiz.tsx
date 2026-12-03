"use client";

import QuizPage from "@/components/QuizPage";
import type { QuizConfig } from "@/components/Quiz";

// SDR quiz. Claims are the ones Dan confirmed on 18 Nov 2026: our SDRs average
// 20+ booked meetings a month; 2M+ cold calls; we replace the rep if they're
// not right; rolling monthly, no recruiter fee; set up in a day. Prices: from
// £2,000 a month (UK), from $2,500 a month (US).
const config: QuizConfig = {
  kind: "sdrs",
  eyebrow: "60-second quiz",
  headline: "How many more sales meetings could one SDR book you?",
  sub: "Five quick taps. See what a trained SDR on the phones would look like for your business.",
  questions: [
    { key: "what_you_sell", q: "What do you sell?", options: ["An agency service", "Software", "A professional service", "Something else"] },
    { key: "who_books_now", q: "Who books your sales meetings now?", options: ["Me / the founder", "My sales team", "An agency", "Nobody yet"] },
    { key: "meetings_needed", q: "How many sales meetings do you book a month?", options: ["0 to 5", "6 to 15", "16 to 40", "More than 40"] },
    { key: "headcount", q: "How many reps would you want?", options: ["1", "2 to 3", "4 or more", "Not sure yet"] },
  ],
  lead: { service: "Hire sales reps", demand_type: "Sales", role: "SDR", location: "quiz - sdrs" },
  result: (market) => ({
    title: "A trained SDR could fill your calendar.",
    points: [
      "Our SDRs average 20+ booked meetings a month.",
      market === "uk" ? "From £2,000 a month, rolling monthly, no recruiter fee." : "From $2,500 a month, rolling monthly, no recruiter fee.",
      "Set up in a day, and we replace the rep if they're not right.",
    ],
  }),
  bookingNote: "SDR quiz",
};

export default function SdrQuiz() {
  return (
    <QuizPage
      config={config}
      proof={["2M+ cold calls made by our reps", "Our SDRs average 20+ booked meetings a month", "Rolling monthly, no recruiter fee"]}
    />
  );
}
