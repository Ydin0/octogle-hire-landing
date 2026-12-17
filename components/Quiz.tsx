"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookingFrame,
  ErrorLine,
  bookingSrc,
  emailOk,
  isFreeEmail,
  readAttribution,
  sendLead,
  setAdvancedMatching,
  track,
  trackGoogleAdsLead,
  trackStep,
} from "@/components/Funnel";
import { DIAL_CODES, PRIORITY_ISO2, composePhone } from "@/lib/dial-codes";

// One-tap quiz funnel for Meta traffic. UK only for now (Dan, 14 Dec 2026):
// the market is "uk" unless the link carries ?market=us, which sets the
// currency, the dialling code and the Leadey campaign (/api/lead sends US to
// Meta Lead Ads US, everything else to UK). Flow: a few one-tap questions, a
// commitment screen (the payoff, one button), the gateway form (fires Lead),
// an optional last question, then the result with Connor's calendar.

export type Market = "uk" | "us";

export type QuizConfig = {
  kind: "developers" | "sdrs" | "sales";
  eyebrow: string;
  headline: string;
  sub: string;
  questions: {
    key: string;
    q: string;
    options?: string[] | ((market: Market) => string[]);
    /** A typed number instead of one-tap options. */
    input?: { prefix?: (market: Market) => string; suffix?: string; placeholder: string; help?: string; max?: number };
  }[];
  lead: { service: string; demand_type: string; role: string; location: string };
  result: (
    market: Market,
    first: string,
    answers: Record<string, string>,
  ) => { title: string; sub?: string; breakdown?: string; points: string[]; footnote?: string };
  bookingNote: string;
  /** Extra fields sent to Leadey with the lead, worked out from the answers. */
  extraLead?: (market: Market, answers: Record<string, string>) => Record<string, string>;
  /** Asked after the contact step, so the lead is already captured (Dan, 3 Dec 2026). */
  finalQuestion?: { key: string; q: string; options: (market: Market) => string[] };
  /** The commitment screen between the last question and the form: no fields, one button. */
  offer?: (market: Market, answers: Record<string, string>) => { title: string; line: string; button: string };
  /** The gateway form's heading and button. */
  gateway?: { heading: string; button: string };
  /** Shown under the calendar on the result screen. */
  showcase?: (market: Market) => ReactNode;
  /**
   * A buyer worth a sales call, judged at the contact step. When true, a
   * QualifiedLead event fires alongside Lead; that is the event the ads
   * optimise on, so weak leads stop teaching Meta what to find.
   */
  qualifies?: (market: Market, answers: Record<string, string>, workEmail: boolean) => boolean;
};

const optionsFor = (q: QuizConfig["questions"][number], m: Market) =>
  typeof q.options === "function" ? q.options(m) : (q.options ?? []);

export default function Quiz({
  config,
  onDone,
  onStep,
}: {
  config: QuizConfig;
  onDone?: (market: Market) => void;
  onStep?: (step: number) => void;
}) {
  const [market, setMarket] = useState<Market>("uk");
  // 0..n-1 = questions, then the commitment screen (if any), the form, the last question.
  const [step, setStep] = useState(0);
  useEffect(() => {
    onStep?.(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  const [a, setA] = useState<Record<string, string>>({});
  const [f, setF] = useState({ name: "", email: "", phone: "", company: "", dialCc: "GB" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDoneState] = useState(false);
  const eventId = useRef("lead_" + crypto.randomUUID());
  const marketRef = useRef<Market>("uk");
  marketRef.current = market;
  const setDone = (v: boolean) => {
    setDoneState(v);
    if (v) onDone?.(marketRef.current);
  };
  const started = useRef(false);
  const leadPayload = useRef<Record<string, unknown>>({});

  const qCount = config.questions.length;
  const offerStep = config.offer ? qCount : -1;
  const contactStep = config.offer ? qCount + 1 : qCount;
  const finalStep = contactStep + 1;
  const total = contactStep + 1 + (config.finalQuestion ? 1 : 0);
  // Event step numbers keep the old scheme (1 was the UK/US screen), so the
  // per-question report lines up: question i is step i + 2.
  const evStep = (screen: number) => screen + 2;
  const freeEmail = emailOk(f.email) && isFreeEmail(f.email);

  const preview = useRef(false);

  // ?market=us switches to the US version (off until the UK is profitable).
  // ?preview=thanks shows the result screen without sending a lead.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const m: Market = q.get("market") === "us" ? "us" : "uk";
    marketRef.current = m;
    setMarket(m);
    setF((prev) => ({ ...prev, dialCc: m === "us" ? "US" : "GB" }));
    if (q.get("preview") === "thanks") {
      preview.current = true;
      setDone(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Step events carry the funnel and market, so the 4 funnels (developers /
  // sdrs x UK / US) read separately. Screens are numbered as the progress bar
  // shows them: 1 = UK or US, 2.. = questions, then contact, then budget.
  const ev = (
    name: Parameters<typeof trackStep>[0],
    extra: Record<string, string | number | undefined> = {},
    onceKey?: string,
  ) => {
    if (preview.current) return;
    trackStep(name, { funnel: config.kind, market: marketRef.current, ...extra }, onceKey);
  };

  useEffect(() => {
    if (step === offerStep) ev("OfferView", { step: evStep(offerStep) });
    if (step === contactStep) ev("ContactView", { step: evStep(contactStep) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (done) ev("ResultView");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, market]);

  const begin = () => {
    if (started.current) return;
    started.current = true;
    track("InitiateCheckout", { content_category: config.kind }, { eventID: "ic_" + eventId.current });
  };

  const pick = (key: string, value: string) => {
    const i = config.questions.findIndex((q) => q.key === key);
    const q = config.questions[i];
    // The first tap starts the funnel (InitiateCheckout + QuizFunnelStart).
    if (!started.current) {
      begin();
      ev("QuizFunnelStart");
    }
    // One-tap answers go with the event; typed numbers stay in the CRM only.
    ev("QuizStep", { step: evStep(i), question: key, answer: q?.options ? value : undefined }, `QuizStep:${evStep(i)}`);
    setA((prev) => ({ ...prev, [key]: value }));
    setStep((s) => s + 1);
  };

  const fail = (field: string, message: string) => {
    ev("ContactError", { field }, `ContactError:${field}`);
    setError(message);
  };

  const submit = async () => {
    if (f.name.trim().length < 2) return fail("name", "Add your name.");
    if (!emailOk(f.email)) return fail("email", "Add a valid email.");
    if (f.phone.replace(/\D/g, "").length < 6) return fail("phone", "Add your phone number so Connor can reach you.");
    if (f.company.trim().length < 2) return fail("company", "Add your company name.");
    setError("");
    setSubmitting(true);
    const phone = composePhone(f.dialCc, f.phone);
    const answers = config.questions.map((q) => `${q.q} ${a[q.key] ?? "-"}`).join("; ");

    setAdvancedMatching({ name: f.name, email: f.email, phone });
    track("Lead", { content_category: config.kind, content_name: `quiz_${market}` }, { eventID: eventId.current });
    trackGoogleAdsLead(eventId.current);
    const workEmail = !isFreeEmail(f.email);
    if (config.qualifies?.(market, a, workEmail)) ev("QualifiedLead", { email_type: "work" });

    // status "partial" is the step at which /api/lead sends the CAPI Lead.
    const payload = {
      name: f.name.trim(),
      email: f.email.trim(),
      email_type: isFreeEmail(f.email) ? "free" : "work",
      phone,
      company: f.company.trim() || undefined,
      funnel: `quiz_${config.kind}`,
      ...config.lead,
      ...a,
      ...config.extraLead?.(market, a),
      market,
      country: market === "us" ? "US" : "GB",
      status: "partial",
      captured_step: contactStep,
      source: config.lead.location,
      note: `Quiz (${config.kind}, ${market.toUpperCase()}): ${answers}`,
      page: location.href,
      submitted_at: new Date().toISOString(),
      event_id: eventId.current,
      hero_variant: `quiz|${config.kind}|${market}`,
      ...readAttribution(),
    };
    leadPayload.current = payload;
    await sendLead(payload);
    setSubmitting(false);
    if (config.finalQuestion) {
      setStep(finalStep);
      return;
    }
    setDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // The final question updates the same lead (same email) with one more field.
  const pickFinal = (value: string) => {
    if (!config.finalQuestion) return;
    const fq = config.finalQuestion;
    ev("BudgetAnswered", { step: evStep(finalStep), question: fq.key, answer: value });
    setA((prev) => ({ ...prev, [fq.key]: value }));
    void sendLead({
      ...leadPayload.current,
      [fq.key]: value,
      status: "complete",
      captured_step: finalStep,
      note: `${String(leadPayload.current.note ?? "")}; ${fq.q} ${value}`,
    });
    setDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const chip =
    "flex w-full items-center justify-between rounded-2xl border border-[var(--border-default)] bg-white px-5 py-3.5 text-left sm:py-4 text-[16px] font-medium text-navy-900 transition hover:border-sky-500 hover:bg-ice-100/60 active:scale-[.99]";
  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--border-default)] bg-ice-100/40 px-4 py-3 text-[16px] text-navy-900 outline-none transition placeholder:text-[var(--text-faint)] focus:border-sky-500 focus:bg-white focus:shadow-glow";
  const arrow = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-steel-400">
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  if (done) {
    const first = f.name.trim().split(/\s+/)[0] ?? "";
    const r = config.result(market, first, a);
    const calendarUrl = bookingSrc({
      name: f.name.trim(),
      email: f.email.trim(),
      notes: `${config.bookingNote} (${market.toUpperCase()}). ${config.questions.map((q) => a[q.key]).filter(Boolean).join(" · ")}`,
    });
    return (
      <div>
        <p className="eyebrow text-[11px] text-sky-600">Your result</p>
        <h2 className="mt-2 font-display text-[clamp(1.6rem,4.4vw,2.3rem)] font-semibold leading-tight text-navy-900">
          {r.title}
        </h2>
        {r.sub && <p className="mt-3 text-[16px] leading-relaxed text-steel-700">{r.sub}</p>}
        {r.breakdown && (
          <p className="mt-4 rounded-2xl bg-ice-100/70 px-4 py-3 font-mono text-[13.5px] leading-relaxed text-navy-900">{r.breakdown}</p>
        )}
        <ul className="mt-5 space-y-2.5">
          {r.points.map((p) => (
            <li key={p} className="flex gap-2.5 text-[15.5px] text-steel-700">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className="mt-1 shrink-0 text-good">
                <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {p}
            </li>
          ))}
        </ul>
        {r.footnote && <p className="mt-4 text-[12.5px] leading-relaxed text-steel-500">{r.footnote}</p>}
        <p className="mt-7 font-display text-[18px] font-semibold text-navy-900">
          Last step: pick a time with Connor{first ? `, ${first}` : ""}.
        </p>
        <p className="mt-1 text-[14.5px] text-steel-600">A short video call. No obligation.</p>
        <div className="mt-4">
          <BookingFrame eventId={eventId.current} src={calendarUrl} />
        </div>
        {/* The embedded calendar can fail in a browser signed in to Leadey
            (a sign-in redirect loop inside the frame), so always offer the
            same calendar in its own tab. */}
        <p className="mt-3 text-center text-[13.5px] text-steel-600">
          Calendar not loading?{" "}
          <a href={calendarUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-navy-900 underline underline-offset-4">
            Open it in a new tab
          </a>
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Progress */}
      <div className="flex items-center gap-3">
        {step > 0 && step !== finalStep && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="text-[14px] font-medium text-steel-600 hover:text-navy-900"
            aria-label="Back"
          >
            ← Back
          </button>
        )}
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ice-100">
          <div className="h-full rounded-full bg-sky-500 transition-all duration-300" style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
        <span className="text-[12.5px] tabular-nums text-steel-500">
          {step < qCount ? `${qCount - step} quick tap${qCount - step === 1 ? "" : "s"} left` : `${step + 1}/${total}`}
        </span>
      </div>

      {step < qCount && (
        <div className="mt-5" key={step}>
          <h2 className="font-display text-[21px] font-semibold leading-snug text-navy-900 sm:text-[22px]">{config.questions[step].q}</h2>
          {config.questions[step].input ? (
            <NumberStep
              key={config.questions[step].key}
              spec={config.questions[step].input!}
              market={market}
              initial={a[config.questions[step].key] ?? ""}
              onNext={(v) => pick(config.questions[step].key, v)}
            />
          ) : (
            <div className="mt-4 space-y-2.5 sm:space-y-3">
              {optionsFor(config.questions[step], market).map((o) => (
                <button key={o} type="button" className={chip} onClick={() => pick(config.questions[step].key, o)}>
                  <span>{o}</span>
                  {arrow}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {config.offer && step === offerStep && (() => {
        const o = config.offer!(market, a);
        return (
          <div className="mt-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-good/15 text-good" aria-hidden>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h2 className="mt-4 font-display text-[clamp(1.45rem,5vw,1.9rem)] font-semibold leading-tight text-navy-900">{o.title}</h2>
            <p className="mx-auto mt-3 max-w-[26rem] text-[15.5px] leading-relaxed text-steel-700">{o.line}</p>
            <button
              type="button"
              onClick={() => {
                ev("OfferClick", { step: evStep(offerStep) });
                setStep(contactStep);
              }}
              className="mt-6 w-full rounded-2xl bg-navy-900 px-6 py-4 font-display text-[17px] font-medium text-white shadow-cta transition hover:bg-navy-800"
            >
              {o.button}
            </button>
          </div>
        );
      })()}

      {step === contactStep && (
        <div className="mt-6">
          <h2 className="font-display text-[22px] font-semibold text-navy-900">{config.gateway?.heading ?? "Where should Connor send your result?"}</h2>
          <div className="mt-4 space-y-3" onFocus={() => ev("ContactStart", { step: evStep(contactStep) })}>
            <label className="block text-[14px] font-medium text-steel-700">
              Name
              <input className={inputCls} autoComplete="name" value={f.name} onChange={(e) => { setError(""); setF({ ...f, name: e.target.value }); }} />
            </label>
            <label className="block text-[14px] font-medium text-steel-700">
              Work email
              <input className={inputCls} type="email" autoComplete="email" inputMode="email" value={f.email} onChange={(e) => { setError(""); setF({ ...f, email: e.target.value }); }} />
              {freeEmail && <span className="mt-1 block text-[12.5px] text-steel-500">A work email gets you a faster reply.</span>}
            </label>
            <label className="block text-[14px] font-medium text-steel-700">
              Phone number
              <div className="mt-1 flex gap-2">
                <select
                  aria-label="Country dialling code"
                  value={f.dialCc}
                  onChange={(e) => { setError(""); setF({ ...f, dialCc: e.target.value }); }}
                  className="w-[6.5rem] shrink-0 rounded-xl border border-[var(--border-default)] bg-ice-100/40 px-2 py-3 text-[15px] text-navy-900"
                >
                  {PRIORITY_ISO2.map((iso) => {
                    const c = DIAL_CODES.find((d) => d.iso2 === iso);
                    return c ? <option key={`pri-${c.iso2}`} value={c.iso2}>{c.flag} {c.dial}</option> : null;
                  })}
                  <option disabled>──────</option>
                  {DIAL_CODES.map((c) => (
                    <option key={c.iso2} value={c.iso2}>{c.flag} {c.dial} {c.name}</option>
                  ))}
                </select>
                <input className={inputCls.replace("mt-1 w-full", "min-w-0 flex-1")} type="tel" autoComplete="tel-national" inputMode="tel" value={f.phone} onChange={(e) => { setError(""); setF({ ...f, phone: e.target.value }); }} />
              </div>
            </label>
            <label className="block text-[14px] font-medium text-steel-700">
              Company name
              <input className={inputCls} autoComplete="organization" value={f.company} onChange={(e) => { setError(""); setF({ ...f, company: e.target.value }); }} />
            </label>
            {error && <ErrorLine>{error}</ErrorLine>}
            <button
              type="button"
              disabled={submitting}
              onClick={submit}
              className="w-full rounded-2xl bg-navy-900 px-6 py-4 font-display text-[17px] font-medium text-white shadow-cta transition hover:bg-navy-800 disabled:opacity-60"
            >
              {submitting ? "Sending…" : (config.gateway?.button ?? "See my result")}
            </button>
            <p className="text-center text-[12.5px] text-steel-500">
              No spam. By continuing you agree to our{" "}
              <a href="https://www.octoglehire.com/privacy" className="underline underline-offset-2">privacy policy</a>.
            </p>
          </div>
        </div>
      )}

      {config.finalQuestion && step === finalStep && (
        <div className="mt-6">
          <p className="eyebrow text-[11px] text-sky-600">Thanks{f.name.trim() ? `, ${f.name.trim().split(/\s+/)[0]}` : ""}. One last question</p>
          <h2 className="mt-2 font-display text-[22px] font-semibold text-navy-900">{config.finalQuestion.q}</h2>
          <div className="mt-4 space-y-3">
            {config.finalQuestion.options(market).map((o) => (
              <button key={o} type="button" className={chip} onClick={() => pickFinal(o)}>
                <span>{o}</span>
                {arrow}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// A typed number step (deal value, close rate). Digits only; Next is enabled
// once there is a number in range.
function NumberStep({
  spec,
  market,
  initial,
  onNext,
}: {
  spec: NonNullable<QuizConfig["questions"][number]["input"]>;
  market: Market;
  initial: string;
  onNext: (value: string) => void;
}) {
  const [v, setV] = useState(initial);
  const n = Number(v);
  const ok = v !== "" && Number.isFinite(n) && n > 0 && (!spec.max || n <= spec.max);
  const prefix = spec.prefix?.(market);
  return (
    <form
      className="mt-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onNext(String(n));
      }}
    >
      <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-default)] bg-ice-100/40 px-4 focus-within:border-sky-500 focus-within:bg-white focus-within:shadow-glow">
        {prefix && <span className="font-display text-[20px] font-semibold text-steel-500">{prefix}</span>}
        <input
          autoFocus
          inputMode="decimal"
          value={v}
          onChange={(e) => setV(e.target.value.replace(/[^\d.]/g, ""))}
          placeholder={spec.placeholder}
          className="min-w-0 flex-1 bg-transparent py-4 font-display text-[22px] font-semibold text-navy-900 outline-none placeholder:text-[var(--text-faint)]"
        />
        {spec.suffix && <span className="font-display text-[20px] font-semibold text-steel-500">{spec.suffix}</span>}
      </div>
      {spec.help && <p className="mt-2 text-[13px] text-steel-500">{spec.help}</p>}
      <button
        type="submit"
        disabled={!ok}
        className="mt-4 w-full rounded-2xl bg-navy-900 px-6 py-4 font-display text-[17px] font-medium text-white shadow-cta transition hover:bg-navy-800 disabled:opacity-40"
      >
        Next
      </button>
    </form>
  );
}
