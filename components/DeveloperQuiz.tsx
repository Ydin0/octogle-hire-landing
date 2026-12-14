"use client";

import QuizPage, { type QuizTestimonial } from "@/components/QuizPage";
import type { QuizConfig } from "@/components/Quiz";
import type { DevHero } from "@/lib/hero-variants";

// Developer quiz. Claims are the verified ones only (story-ad-copy config):
// AI engineers building with Claude Code, full time, from £1,500 a month, no
// placement fee; three engineer profiles within 48 hours (profiles, not a hire).
// No price in this funnel (Dan, 3 Dec 2026): pricing is for the call.
// Budget is asked after the contact step, so the lead is captured first
// (Dan, 3 Dec 2026; replaces "never ask budget" for this quiz only).
// The offer (Dan, 14 Dec 2026, do not change): "Get access to the best AI
// engineers who build in Claude Code." Not a build plan. "Available now" is
// backed by the verified "three engineer profiles within 48 hours". "No
// minimum term, month to month" approved 7 Dec. Pricing stays off the page.
// Flow (14 Dec): three one-tap questions plus the blocker hook, a commitment
// screen, the gateway form (Lead), then budget.

// Products our engineers have built, with the numbers Dan gave on 3 Dec 2026
// (revenue toned down by Dan the same day: Leadey $100k+, Beekey $75k+).
// "Quoted" is what each was pitched elsewhere; "built" is what our engineers
// built it for (Dan, 3 Dec 2026). UK figures are the USD figures at 0.79:
// quotes rounded down and build costs rounded up, so the saving is never
// overstated.
type Money = { us: number; uk: number };
type Work = {
  name: string;
  line: string;
  img: string;
  stats: { n: string; nUk?: string; l: string }[];
  quoted: Money;
  built: Money;
};

const CASES: Work[] = [
  {
    name: "Beekey",
    line: "Recruitment software, built end to end by a couple of our developers.",
    img: "/work/beekey.jpg",
    stats: [{ n: "11,000+", l: "users" }, { n: "$75k+", nUk: "£55k+", l: "revenue a month" }],
    quoted: { us: 250000, uk: 195000 },
    built: { us: 16000, uk: 13000 },
  },
  {
    name: "Leadey",
    line: "A sales platform: find leads, call, email and close in one place.",
    img: "/work/leadey.jpg",
    stats: [{ n: "6,000+", l: "users" }, { n: "$100k+", nUk: "£75k+", l: "revenue a month" }],
    quoted: { us: 300000, uk: 235000 },
    built: { us: 20000, uk: 16000 },
  },
  {
    name: "Workchats",
    line: "An end-to-end work communication app: chat, calls and team feeds.",
    img: "/work/workchats.jpg",
    stats: [{ n: "3,000+", l: "users" }],
    quoted: { us: 200000, uk: 155000 },
    built: { us: 20000, uk: 16000 },
  },
  {
    name: "Unichats",
    line: "Communication for universities: chats, events and societies in one app.",
    img: "/work/unichats.jpg",
    stats: [{ n: "5,000+", l: "users" }],
    quoted: { us: 200000, uk: 155000 },
    built: { us: 20000, uk: 16000 },
  },
];

const MORE = ["Hyrra", "Artista Tours", "Shipyon", "The Care App", "Scylla", "1VA"];

const fmt = (n: number, market: "uk" | "us") => (market === "uk" ? "£" : "$") + n.toLocaleString("en-GB");

function PriceCompare({ w, market }: { w: Work; market: "uk" | "us" }) {
  const quoted = w.quoted[market];
  const built = w.built[market];
  const less = Math.floor((1 - built / quoted) * 100);
  return (
    <div className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[12.5px] uppercase tracking-wide text-white/50">Quoted elsewhere</p>
        <p className="font-display text-[17px] font-semibold text-white/50 line-through decoration-rose-400/80 decoration-2">{fmt(quoted, market)}</p>
      </div>
      <div className="mt-2 h-2.5 w-full rounded-full bg-white/15" />
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <p className="text-[12.5px] uppercase tracking-wide text-sky-300">We built it for</p>
        <p className="font-display text-[24px] font-semibold leading-none text-white">{fmt(built, market)}</p>
      </div>
      <div className="mt-2 h-2.5 rounded-full bg-sky-300" style={{ width: `${Math.max(4, (built / quoted) * 100)}%` }} />
      <p className="mt-4 inline-block rounded-full bg-good/15 px-3 py-1 text-[13px] font-semibold text-good">{less}% less than the quote</p>
    </div>
  );
}

function Showcase({ market }: { market: "uk" | "us" }) {
  return (
    <section className="bg-navy-950 px-5 py-14 text-white sm:px-8 md:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="eyebrow text-[11px] text-sky-300">Built by our engineers</p>
          <h3 className="mt-3 font-display text-[clamp(1.8rem,4.6vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
            Real products. Real users. <span className="text-sky-300">A fraction of the quote.</span>
          </h3>
          <p className="mx-auto mt-4 max-w-[38rem] text-[16px] leading-relaxed text-white/65">
            Each of these was quoted six figures elsewhere. Our engineers built them for a fraction of that, and they&apos;re live today.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {CASES.map((w) => (
            <article key={w.name} className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[.04]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={w.img} alt={`${w.name}, built by our engineers`} className="aspect-[16/9] w-full object-cover object-top" loading="lazy" />
              <div className="flex flex-1 flex-col p-6">
                <p className="font-display text-[24px] font-semibold">{w.name}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-white/70">{w.line}</p>
                <div className="mt-5 flex gap-8">
                  {w.stats.map((st) => (
                    <div key={st.l}>
                      <p className="font-display text-[28px] font-semibold leading-none text-sky-300">{market === "uk" && st.nUk ? st.nUk : st.n}</p>
                      <p className="mt-1 text-[12.5px] text-white/55">{st.l}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-auto">
                  <PriceCompare w={w} market={market} />
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-10 text-center">
          <p className="text-[13.5px] text-white/55">Also built by our engineers</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {MORE.map((n) => (
              <li key={n} className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[14px] text-white/85">{n}</li>
            ))}
          </ul>
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="mt-9 inline-block rounded-2xl bg-white px-7 py-4 font-display text-[17px] font-medium text-navy-900 shadow-cta transition hover:bg-ice-100">
            Book your call with Connor
          </a>
        </div>
      </div>
    </section>
  );
}

// Real client quotes, as published on octoglehire.com. Connor's and Dan's own
// reviews are left out (team members), as on the main site.
const TESTIMONIALS: QuizTestimonial[] = [
  {
    quote: "Our initial budget for a developer in the UK was £75,000. OctogleHire placed an equally skilled engineer for just £38,000, saving us nearly half without compromising on quality.",
    name: "Eduardo Middleton",
    role: "Founder",
    company: "1VA",
    avatar: "/people/eduardo.png",
  },
  {
    quote: "We were about to commit to three senior frontend engineers at London rates. OctogleHire matched us with equally talented engineers in under a week, and we're saving over £200k a year.",
    name: "Ricardo Machado",
    role: "CEO",
    company: "Beekey",
    avatar: "/people/ricardo.jpg",
  },
];

// Compact case cards for the desktop side column: what each product was
// quoted elsewhere and what our engineers built it for (UK figures).
function CaseColumn() {
  return (
    <div className="space-y-3">
      <p className="eyebrow text-[11px] text-sky-600">Built by our engineers</p>
      {CASES.map((w) => {
        const less = Math.floor((1 - w.built.uk / w.quoted.uk) * 100);
        return (
          <article key={w.name} className="flex gap-4 rounded-2xl border border-[var(--border-default)] bg-white p-3 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={w.img} alt="" className="h-20 w-28 shrink-0 rounded-xl object-cover object-top" loading="lazy" />
            <div className="min-w-0">
              <p className="font-display text-[16px] font-semibold text-navy-900">{w.name}</p>
              <p className="mt-0.5 text-[13px] text-steel-600">
                Quoted <span className="line-through decoration-rose-400/80">£{w.quoted.uk.toLocaleString("en-GB")}</span> · built for{" "}
                <span className="font-semibold text-navy-900">£{w.built.uk.toLocaleString("en-GB")}</span>
              </p>
              <p className="mt-1 text-[12.5px] text-steel-500">
                <span className="font-semibold text-good">{less}% less</span> · {w.stats.map((st) => `${st.nUk ?? st.n} ${st.l}`).join(" · ")}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

const DEFAULT_HERO: DevHero = {
  eyebrow: "AI engineers, available now",
  headline: "Get access to the best AI engineers who build in Claude Code.",
  sub: "Full-time engineers on your product. See three engineer profiles within 48 hours. No placement fee, month to month.",
};

const config: QuizConfig = {
  kind: "developers",
  ...DEFAULT_HERO,
  questions: [
    {
      key: "blocker",
      q: "What's stopping you building it?",
      options: ["Agency quotes are too high", "Can't find good developers", "Built it with AI tools, now stuck", "No technical co-founder"],
    },
    { key: "build", q: "What are you building?", options: ["A SaaS product", "An AI feature or agent", "An internal tool", "Something else"] },
    {
      key: "build_stage",
      q: "Where is it at?",
      options: ["Just an idea", "Building the first version", "Built it with AI tools, now stuck", "Live with users", "Scaling"],
    },
    { key: "timeline", q: "When do you want to start?", options: ["Now", "This month", "Next quarter", "Just exploring"] },
  ],
  lead: { service: "Hire engineers", demand_type: "Engineering", role: "Developer", location: "quiz - developers" },
  offer: () => ({
    title: "Good news: we can help you build this.",
    line: "We have AI engineers who build in Claude Code available now, matched to what you told us.",
    button: "See available engineers for your project",
  }),
  gateway: { heading: "Get access to available engineers", button: "Get access" },
  finalQuestion: {
    key: "budget",
    q: "What's your budget to build it?",
    options: (m) => {
      const c = m === "us" ? "$" : "£";
      return [`${c}5,000 to ${c}20,000`, `${c}20,000 to ${c}50,000`, `${c}50,000+`, "Not sure yet"];
    },
  },
  result: () => ({
    title: "You're in. Let's match your engineers.",
    sub: "Book your call below and Connor will walk you through the engineers available for your project.",
    points: [
      "AI engineers who build in Claude Code, full time on your product.",
      "Three engineer profiles within 48 hours of the call.",
      "No minimum term. Month to month, no placement fee.",
    ],
  }),
  bookingNote: "Developer quiz",
  showcase: (market) => <Showcase market={market} />,
  // Worth a sales call: a work email, past the idea stage, and not just
  // exploring. Unchanged on 14 Dec (QualifiedLead is what the ads optimise
  // on). Budget is asked after the form, so it isn't used here.
  qualifies: (_m, a, workEmail) => workEmail && a.build_stage !== "Just an idea" && a.timeline !== "Just exploring",
};

// The ticker shows how far under the quote each product was built, as a
// percentage so it reads the same before the visitor picks UK or US. It takes
// the lower of the two markets, so it never says more than the result page.
const pctUnder = (w: Work) =>
  Math.min(...(["us", "uk"] as const).map((m) => Math.floor((1 - w.built[m] / w.quoted[m]) * 100)));

const TICKER = [
  ...CASES.map((w) => ({
    name: w.name,
    stat: `${pctUnder(w)}% under the quote · ${w.stats[0].n} ${w.stats[0].l}`,
  })),
  ...["Scylla", "The Care App", "Hyrra"].map((name) => ({ name, stat: "Built by our engineers" })),
];

export default function DeveloperQuiz({ hero }: { hero?: DevHero | null }) {
  return (
    <QuizPage
      config={hero ? { ...config, ...hero } : config}
      aside={<CaseColumn />}
      testimonials={TESTIMONIALS}
      ticker={TICKER}
      proof={[
        "Full-time AI engineers building in Claude Code",
        "Three engineer profiles within 48 hours",
        "No minimum term, month to month",
        "No placement fee",
      ]}
    />
  );
}
