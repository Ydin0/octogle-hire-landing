"use client";

import QuizPage from "@/components/QuizPage";
import type { QuizConfig } from "@/components/Quiz";

// Developer quiz. Claims are the verified ones only (story-ad-copy config):
// AI engineers building with Claude Code, full time, from £1,500 a month, no
// placement fee; three engineer profiles within 48 hours (profiles, not a hire).
// US developer price is not signed off yet, so the US result shows no price.
// Budget is asked after the contact step, so the lead is captured first
// (Dan, 3 Dec 2026; replaces "never ask budget" for this quiz only).
const US_DEV_PRICE: string | null = null;

// Products our engineers have built, with the numbers Dan gave on 3 Dec 2026.
// Revenue is shown in the visitor's currency: UK figures are the USD figures
// converted at 0.79 and rounded down. Items with no line yet show the name.
type Work = { name: string; line: string; img?: string; logo?: string; stats?: { n: string; nUk?: string; l: string }[] };

const CASES: Work[] = [
  {
    name: "Beekey",
    line: "Recruitment software. Built end to end by our engineers.",
    img: "/work/beekey.jpg",
    logo: "/work/logo-beekey.svg",
    stats: [{ n: "11,000+", l: "users" }, { n: "$600k+", nUk: "£470k+", l: "revenue a month" }],
  },
  {
    name: "Leadey",
    line: "A sales platform: find leads, call, email and close in one place.",
    img: "/work/leadey.jpg",
    stats: [{ n: "6,000+", l: "users" }, { n: "$175k+", nUk: "£135k+", l: "revenue a month" }],
  },
  {
    name: "Workchats",
    line: "An end-to-end work communication app: chat, calls and team feeds.",
    img: "/work/workchats.jpg",
    logo: "/work/logo-workchats.svg",
    stats: [{ n: "3,000+", l: "users" }],
  },
  {
    name: "Unichats",
    line: "Communication for universities: chats, events and societies in one app.",
    img: "/work/unichats.jpg",
    logo: "/work/logo-unichats.svg",
    stats: [{ n: "5,000+", l: "users" }],
  },
];

const MORE: { name: string; logo?: string }[] = [
  { name: "Hyrra" },
  { name: "Artista Tours", logo: "/work/logo-artistatours.svg" },
  { name: "Shipyon" },
  { name: "The Care App", logo: "/work/logo-thecareapp.svg" },
  { name: "Scylla" },
  { name: "1VA", logo: "/work/logo-1va.svg" },
];

function Showcase({ market }: { market: "uk" | "us" }) {
  return (
    <section className="-mx-5 -mb-5 mt-10 rounded-b-3xl sm:-mb-7 bg-navy-950 px-5 pb-8 pt-8 text-white sm:-mx-7 sm:px-7">
      <p className="eyebrow text-[11px] text-sky-300">Built by our engineers</p>
      <h3 className="mt-2 font-display text-[clamp(1.5rem,5vw,2rem)] font-semibold leading-tight">
        Real products. Real users. <span className="text-sky-300">Real revenue.</span>
      </h3>
      <div className="mt-6 space-y-6">
        {CASES.map((w) => (
          <article key={w.name} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[.04]">
            {w.img && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={w.img} alt={`${w.name}, built by our engineers`} className="block w-full" loading="lazy" />
            )}
            <div className="p-5">
              <p className="font-display text-[20px] font-semibold">{w.name}</p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-white/70">{w.line}</p>
              {w.stats && (
                <div className="mt-4 flex gap-6">
                  {w.stats.map((st) => (
                    <div key={st.l}>
                      <p className="font-display text-[26px] font-semibold leading-none text-sky-300">
                        {market === "uk" && st.nUk ? st.nUk : st.n}
                      </p>
                      <p className="mt-1 text-[12.5px] text-white/60">{st.l}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
      <p className="mt-7 text-[13px] text-white/60">Also built by our engineers</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {MORE.map((w) => (
          <li key={w.name} className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[13.5px] text-white/85">
            {w.name}
          </li>
        ))}
      </ul>
    </section>
  );
}

const config: QuizConfig = {
  kind: "developers",
  eyebrow: "60-second quiz",
  headline: "Find the AI engineer your product needs.",
  sub: "A few quick taps. Then see three engineer profiles within 48 hours. For companies already building. Not a job board.",
  questions: [
    { key: "build", q: "What are you building?", options: ["A SaaS product", "An AI feature or agent", "An internal tool", "Something else"] },
    { key: "build_stage", q: "Where is it at?", options: ["Just an idea", "Building the first version", "Live with users", "Scaling"] },
    { key: "build_plan", q: "How do you plan to build it?", options: ["Build it myself", "Hire developers", "Use a software agency", "Not decided yet"] },
    { key: "quote_status", q: "Have you spoken to any software companies?", options: ["Yes, and I have a price", "Yes, still talking", "Not yet"] },
    { key: "timeline", q: "When do you want to start?", options: ["Now", "This month", "Next quarter", "Just exploring"] },
  ],
  lead: { service: "Hire engineers", demand_type: "Engineering", role: "Developer", location: "quiz - developers" },
  finalQuestion: {
    key: "budget",
    q: "What's your budget to build it?",
    options: (m) => {
      const c = m === "us" ? "$" : "£";
      return [`${c}5,000 to ${c}20,000`, `${c}20,000 to ${c}50,000`, `${c}50,000+`, "Not sure yet"];
    },
  },
  result: (market) => ({
    title: "Good news: we can match you.",
    points: [
      "AI engineers building with Claude Code, full time.",
      market === "uk" ? "From £1,500 a month, no placement fee." : US_DEV_PRICE ? `From ${US_DEV_PRICE} a month, no placement fee.` : "No placement fee. Connor walks you through pricing on the call.",
      "Three engineer profiles within 48 hours of the call.",
    ],
  }),
  bookingNote: "Developer quiz",
  showcase: (market) => <Showcase market={market} />,
};

export default function DeveloperQuiz() {
  return (
    <QuizPage
      config={config}
      proof={["AI engineers building with Claude Code", "Three engineer profiles within 48 hours", "No placement fee"]}
    />
  );
}
