"use client";

import QuizPage from "@/components/QuizPage";
import type { Market, QuizConfig } from "@/components/Quiz";

// SDR quiz, rebuilt as a revenue calculator (Dan, 3 Dec 2026). The result
// shows what one SDR could bring in: 20 booked meetings (our verified SDR
// average) x the visitor's close rate x their deal value. Other claims are the
// ones Dan confirmed on 18 Nov 2026: rolling monthly, no recruiter fee, set up
// in a day, we replace the rep. Prices: from £2,000 a month (UK), from $2,500
// a month (US). Leadey lines are worded as set-up, not as "included in the
// price": dialler and data were extra on 20 Nov, so check with Dan first.
const SDR_MEETINGS = 20;
const PRICE: Record<Market, number> = { uk: 2000, us: 2500 };

const money = (n: number, m: Market) =>
  (m === "uk" ? "£" : "$") + Math.round(n).toLocaleString(m === "uk" ? "en-GB" : "en-US");

const config: QuizConfig = {
  kind: "sdrs",
  eyebrow: "60-second calculator",
  // Repeats the Founder Calls ad hook (Dan, 7 Dec 2026).
  headline: "Still booking your own sales meetings?",
  sub: "Answer a few quick questions and see what one trained SDR, booking them for you, would add to your sales.",
  questions: [
    { key: "what_you_sell", q: "What do you sell?", options: ["An agency service", "Software", "A professional service", "Something else"] },
    { key: "who_books_now", q: "Who books your sales meetings now?", options: ["Me / the founder", "My sales team", "An agency", "Nobody yet"] },
    { key: "meetings_now", q: "How many sales meetings do you book a month now?", options: ["0 to 5", "6 to 15", "16 to 40", "More than 40"] },
    { key: "meetings_needed", q: "How many sales meetings do you need a month?", options: ["Up to 10", "10 to 20", "20 to 40", "More than 40"] },
    {
      key: "deal_value",
      q: "How much do you sell your product or service for?",
      input: { prefix: (m) => (m === "uk" ? "£" : "$"), placeholder: "5,000", help: "Your average deal value. A rough number is fine." },
    },
    {
      key: "close_rate",
      q: "What's your close rate?",
      input: { suffix: "%", placeholder: "25", max: 100, help: "Out of every 10 sales meetings, how many become customers? 3 out of 10 is 30%." },
    },
  ],
  lead: { service: "Hire sales reps", demand_type: "Sales", role: "SDR", location: "quiz - sdrs" },
  result: (market, _first, a) => {
    const value = Number(a.deal_value) || 0;
    const rate = Math.min(100, Number(a.close_rate) || 0);
    const revenue = SDR_MEETINGS * (rate / 100) * value;
    const multiple = Math.floor(revenue / PRICE[market]);
    const hasNumbers = value > 0 && rate > 0;
    return {
      title: hasNumbers
        ? `One SDR could bring you ${money(revenue, market)} in new sales a month.`
        : "A trained SDR could fill your calendar.",
      sub: hasNumbers
        ? `You close ${rate}% of your meetings at ${money(value, market)} each${a.meetings_needed ? `, and you need ${a.meetings_needed.toLowerCase()} meetings a month` : ""}.${multiple >= 2 ? ` That's ${multiple}x what the SDR costs.` : ""}`
        : undefined,
      breakdown: hasNumbers
        ? `${SDR_MEETINGS} meetings × ${rate}% close rate × ${money(value, market)} = ${money(revenue, market)} a month`
        : undefined,
      points: [
        `From ${money(PRICE[market], market)} a month. Rolling contract, no recruiter fee.`,
        "Set up in a day, and we replace the rep if they're not right.",
        "We set you up on Leadey.ai: the dialler and CRM your SDR calls from.",
        "We show you where to get the leads, and run it end to end until meetings land in your calendar.",
      ],
      footnote: hasNumbers
        ? `Based on our SDRs' average of ${SDR_MEETINGS}+ booked meetings a month and the numbers you entered. An estimate, not a promise: your results will vary.`
        : undefined,
    };
  },
  bookingNote: "SDR quiz",
  extraLead: (market, a): Record<string, string> => {
    const est = SDR_MEETINGS * (Math.min(100, Number(a.close_rate) || 0) / 100) * (Number(a.deal_value) || 0);
    return est > 0 ? { sdr_revenue_estimate: `${money(est, market)} a month` } : {};
  },
  // Worth a sales call: a work email, and the SDR would pay for itself on
  // their own numbers (estimated monthly revenue at least the monthly price).
  qualifies: (market, a, workEmail) => {
    const est = SDR_MEETINGS * (Math.min(100, Number(a.close_rate) || 0) / 100) * (Number(a.deal_value) || 0);
    return workEmail && est >= PRICE[market];
  },
};

export default function SdrQuiz() {
  return (
    <QuizPage
      config={config}
      proof={["2M+ cold calls across our agencies and businesses", "Our SDRs average 20+ booked meetings a month", "Rolling monthly, no recruiter fee"]}
    />
  );
}
