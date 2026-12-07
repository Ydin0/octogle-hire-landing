"use client";

import { useState } from "react";
import Quiz, { type Market, type QuizConfig } from "@/components/Quiz";

export type TickerItem = { name: string; stat: string };

// A slow, looping strip of products our engineers built, so the proof is on
// screen from the first second to the calendar (Dan, 7 Dec 2026).
function CaseTicker({ items }: { items: TickerItem[] }) {
  const row = (copy: number) =>
    items.map((it) => (
      <li key={`${copy}-${it.name}`} aria-hidden={copy > 0} className="flex shrink-0 items-center gap-2 whitespace-nowrap px-5 text-[13.5px]">
        <span className="font-semibold text-navy-900">{it.name}</span>
        <span className="text-steel-600">{it.stat}</span>
        <span aria-hidden className="ml-5 h-1 w-1 rounded-full bg-sky-500/60" />
      </li>
    ));
  return (
    <div className="ticker overflow-hidden border-y border-[var(--border-subtle)] bg-white/70 py-2.5" aria-label="Products built by our engineers">
      <ul className="ticker-track flex w-max">
        {row(0)}
        {row(1)}
      </ul>
    </div>
  );
}

// Page shell for the quiz funnels: centred logo, an optional case-study
// ticker, a short promise, the quiz card, proof lines and Connor. Narrow while
// the quiz runs; once the result shows, the page widens so the calendar and
// the case studies get room on desktop.
export default function QuizPage({ config, proof, ticker }: { config: QuizConfig; proof: string[]; ticker?: TickerItem[] }) {
  const [doneMarket, setDoneMarket] = useState<Market | null>(null);
  const done = doneMarket !== null;

  return (
    <div className="min-h-[100dvh] bg-[#f2f9fa] bg-[radial-gradient(70%_45%_at_50%_0%,rgba(102,184,214,.18),transparent_70%)]">
      <header className="flex justify-center px-5 pb-2 pt-7 md:pt-9">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/octogle-logo.svg" alt="Octogle Hire" width={150} height={35} className="h-[32px] w-auto md:h-[38px]" />
      </header>
      {ticker && ticker.length > 0 && (
        <div className="mt-4">
          <CaseTicker items={ticker} />
        </div>
      )}

      <main className={`mx-auto px-5 pb-14 pt-6 text-center sm:px-6 ${done ? "max-w-[52rem]" : "max-w-[34rem]"}`}>
        {!done && (
          <>
            <p className="eyebrow text-[11px] text-sky-600">{config.eyebrow}</p>
            <h1 className="mt-3 font-display text-[clamp(2rem,6.5vw,2.9rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-navy-900">
              {config.headline}
            </h1>
            <p className="mx-auto mt-4 max-w-[30rem] text-[16.5px] leading-relaxed text-steel-700">{config.sub}</p>
          </>
        )}

        <div className="mt-7 rounded-3xl border border-[var(--border-default)] bg-white p-5 text-left shadow-cta sm:p-8">
          <Quiz config={config} onDone={(m) => setDoneMarket(m)} />
        </div>

        {!done && (
          <ul className="mt-7 space-y-2 text-left">
            {proof.map((p) => (
              <li key={p} className="flex gap-2.5 text-[14.5px] text-steel-700">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className="mt-0.5 shrink-0 text-good">
                  <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {p}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-7 flex items-center justify-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/people/connor.jpg" alt="Connor" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
          <p className="text-[13.5px] text-steel-600">Your call is with Connor at Octogle Hire.</p>
        </div>
      </main>

      {done && config.showcase && <div className="text-left">{config.showcase(doneMarket)}</div>}

      <footer className="px-5 pb-8 pt-8 text-center text-[12.5px] text-steel-500">
        © {new Date().getFullYear()} Octogle Hire ·{" "}
        <a href="https://www.octoglehire.com/privacy" className="underline underline-offset-2">Privacy</a>
      </footer>
    </div>
  );
}
