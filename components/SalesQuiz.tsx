"use client";

import QuizPage from "@/components/QuizPage";
import type { QuizConfig } from "@/components/Quiz";

// Sales hiring page (Dan, 17 Dec 2026): one page for three offers.
// Appointment setters and SDRs on a rolling monthly contract, and account
// executives headhunted end to end ("360 headhunting").
// Claims used are the ones Dan cleared on 18 Nov 2026 for SDRs: average 20+
// booked meetings a month, rolling monthly, no recruiter fee. No prices on the
// page. The AE headhunting terms (fee, guarantee) are not on file, so the page
// says only that we headhunt them end to end.
const ROLES = {
  setter: "Appointment setters",
  sdr: "SDRs who book meetings",
  ae: "Account executives who close",
  mix: "A mix of these",
};

const config: QuizConfig = {
  kind: "sales",
  eyebrow: "Sales hiring",
  headline: "Hire the sales reps who book and close your deals.",
  sub: "Setters and SDRs on a rolling monthly contract. Account executives headhunted for you, end to end.",
  questions: [
    { key: "sales_role", q: "Who do you need to hire?", options: Object.values(ROLES) },
    { key: "sales_hires", q: "How many reps do you need?", options: ["1", "2 to 3", "4 to 10", "More than 10"] },
    { key: "sales_timeline", q: "When do you need them selling?", options: ["This month", "In 1 to 3 months", "Just exploring"] },
  ],
  lead: { service: "Hire sales reps", demand_type: "Sales", role: "Sales reps", location: "quiz - sales" },
  offer: (_m, a) => {
    const ae = a.sales_role === ROLES.ae;
    return {
      title: ae ? "Good news: we can headhunt your account executives." : "Good news: we have reps ready to start.",
      line: ae
        ? "We find, vet and bring you account executives matched to what you sell, from brief to signed offer."
        : "Trained setters and SDRs, on a rolling monthly contract. Our SDRs average 20+ booked meetings a month.",
      button: ae ? "See how we'd find yours" : "See available reps",
    };
  },
  gateway: { heading: "Get access to available sales reps", button: "Get access" },
  result: (_m, _first, a) => {
    const ae = a.sales_role === ROLES.ae;
    return {
      title: "You're in. Let's find your reps.",
      sub: "Book your call below and Connor will walk you through who's available for your team.",
      points: ae
        ? [
            "Account executives headhunted for you, end to end.",
            "Matched to what you sell and who you sell to.",
            "You meet only the shortlist.",
          ]
        : [
            "Setters and SDRs on a rolling monthly contract, no recruiter fee.",
            "Our SDRs average 20+ booked meetings a month.",
            "Account executives headhunted for you, end to end.",
          ],
    };
  },
  bookingNote: "Sales hiring quiz",
  // Worth a sales call: a work email and not just exploring.
  qualifies: (_m, a, workEmail) => workEmail && a.sales_timeline !== "Just exploring",
};

export default function SalesQuiz() {
  return (
    <QuizPage
      config={config}
      proof={["Appointment setters and SDRs, rolling monthly", "Our SDRs average 20+ booked meetings a month", "Account executives headhunted end to end", "No recruiter fee on setters and SDRs"]}
    />
  );
}
