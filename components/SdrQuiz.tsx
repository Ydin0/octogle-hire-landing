"use client";

import QuizPage from "@/components/QuizPage";
import type { Market, QuizConfig } from "@/components/Quiz";

// SDR quiz, three taps (Dan, 14 Dec 2026): meetings booked last month,
// meetings needed, deal value band. Then a commitment screen with the estimate,
// the gateway form (Lead), then the result with Connor's calendar.
//
// Estimate: extra meetings x 20% close rate x the deal band's midpoint. The
// 20% close rate is an assumption (Dan to confirm) and is shown as one on the
// page. Extra meetings = needed - booked now, capped at 20, our verified SDR
// average of 20+ booked meetings a month, so one SDR is never credited with
// more than that. Other claims are the ones Dan confirmed on 18 Nov 2026:
// rolling monthly, no recruiter fee, set up in a day, we replace the rep.
// Prices: from £2,000 a month (UK), from $2,500 a month (US). Leadey lines are
// worded as set-up, not as "included in the price" (dialler and data were
// extra on 20 Nov).
const SDR_MEETINGS = 20;
const CLOSE_RATE = 0.2;
const PRICE: Record<Market, number> = { uk: 2000, us: 2500 };

const money = (n: number, m: Market) =>
  (m === "uk" ? "£" : "$") + Math.round(n).toLocaleString(m === "uk" ? "en-GB" : "en-US");

const NOW: Record<string, number> = { "0 to 5": 3, "6 to 15": 10, "16 to 40": 28, "More than 40": 50 };
const NEEDED: Record<string, number> = { "Up to 10": 5, "10 to 20": 15, "20 to 40": 30, "More than 40": 50 };
const dealBands = (m: Market) => {
  const c = m === "us" ? "$" : "£";
  return [`Under ${c}2,000`, `${c}2,000 to ${c}5,000`, `${c}5,000 to ${c}20,000`, `More than ${c}20,000`];
};
const DEAL_MID = [1500, 3500, 10000, 25000];

function estimate(m: Market, a: Record<string, string>) {
  const gap = Math.min(SDR_MEETINGS, (NEEDED[a.meetings_needed] ?? 0) - (NOW[a.meetings_now] ?? 0));
  const band = dealBands(m).indexOf(a.deal_value);
  const mid = band >= 0 ? DEAL_MID[band] : 0;
  return { gap, mid, value: gap > 0 && mid > 0 ? gap * CLOSE_RATE * mid : 0 };
}

const config: QuizConfig = {
  kind: "sdrs",
  eyebrow: "60-second calculator",
  // Repeats the Founder Calls ad hook (Dan, 7 Dec 2026).
  headline: "Still booking your own sales meetings?",
  sub: "Three quick taps. See what one trained SDR, booking meetings for you, could add to your sales.",
  questions: [
    { key: "meetings_now", q: "How many sales meetings did you book last month?", options: ["0 to 5", "6 to 15", "16 to 40", "More than 40"] },
    { key: "meetings_needed", q: "How many sales meetings do you need a month?", options: ["Up to 10", "10 to 20", "20 to 40", "More than 40"] },
    { key: "deal_value", q: "How much do you sell your product or service for?", options: dealBands },
  ],
  lead: { service: "Hire sales reps", demand_type: "Sales", role: "SDR", location: "quiz - sdrs" },
  offer: (m, a) => {
    const e = estimate(m, a);
    return {
      title: e.value > 0 ? `We can help: one SDR could add around ${money(e.value, m)} a month.` : "We can help you fill your calendar.",
      line:
        e.value > 0
          ? `${e.gap} extra meetings a month, assuming you close 1 in 5, at your average deal size. Our SDRs average 20+ booked meetings a month.`
          : "Our SDRs average 20+ booked meetings a month, straight into your calendar.",
      button: "See your full numbers and available SDRs",
    };
  },
  gateway: { heading: "Get access to available SDRs", button: "Get access" },
  result: (market, _first, a) => {
    const e = estimate(market, a);
    const multiple = Math.floor(e.value / PRICE[market]);
    return {
      title: e.value > 0 ? `One SDR could bring you around ${money(e.value, market)} in new sales a month.` : "A trained SDR could fill your calendar.",
      sub:
        e.value > 0
          ? `You book ${a.meetings_now} meetings a month and need ${a.meetings_needed.toLowerCase()}.${multiple >= 2 ? ` That's about ${multiple}x what the SDR costs.` : ""}`
          : undefined,
      breakdown:
        e.value > 0
          ? `${e.gap} extra meetings × 20% close rate (assumed) × ${money(e.mid, market)} average deal = ${money(e.value, market)} a month`
          : undefined,
      points: [
        `From ${money(PRICE[market], market)} a month. Rolling contract, no recruiter fee.`,
        "Set up in a day, and we replace the rep if they're not right.",
        "We set you up on Leadey.ai: the dialler and CRM your SDR calls from.",
        "We show you where to get the leads, and run it end to end until meetings land in your calendar.",
      ],
      footnote:
        e.value > 0
          ? `Based on the ranges you picked, a 20% close rate and our SDRs' average of ${SDR_MEETINGS}+ booked meetings a month. An estimate, not a promise: your results will vary.`
          : undefined,
    };
  },
  bookingNote: "SDR quiz",
  extraLead: (market, a): Record<string, string> => {
    const e = estimate(market, a);
    return e.value > 0 ? { sdr_revenue_estimate: `${money(e.value, market)} a month (20% close rate assumed)` } : {};
  },
  // Worth a sales call (14 Dec 2026): a work email and a deal value of
  // £2,000 / $2,000 or more.
  qualifies: (market, a, workEmail) => workEmail && dealBands(market).indexOf(a.deal_value) >= 1,
};

export default function SdrQuiz() {
  return (
    <QuizPage
      config={config}
      proof={["2M+ cold calls across our agencies and businesses", "Our SDRs average 20+ booked meetings a month", "Rolling monthly, no recruiter fee"]}
    />
  );
}
