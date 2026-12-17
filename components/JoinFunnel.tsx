"use client";

import { useEffect, useRef, useState } from "react";
import { readAttribution } from "@/components/Funnel";

// try.octoglehire.com/join: the internal sales hiring funnel (Dan, 17 Dec 2026).
// For our ads and posts. No brand logo (Dan). Three roles: appointment setters,
// sales reps (closers) and 360 headhunters (find clients from cold, sign them
// and look after them, for Leadey and Hyrra to start with). No pay on the page
// (Dan, 17 Dec 2026). Applications go through /api/apply to the applicant
// system on leadey.ai; the last step is a voice note to Connor on WhatsApp,
// the same as leadey.ai/setters.
//
// Tracking: custom events only (JoinStart, JoinApply). Never Lead or
// QualifiedLead: those are what the client ad campaigns optimise on.

const WHATSAPP = "447899058440"; // Connor (Dan, 24 Nov 2026), as on leadey.ai/setters

const ROLES = [
  { key: "Appointment setter", line: "Cold call businesses and book meetings for our closers." },
  { key: "Sales rep", line: "Take the booked calls and close the deal." },
  { key: "360 headhunter", line: "Find clients from cold, sign them and look after them." },
];

const QUESTIONS = [
  { key: "experience", q: "How much sales experience do you have?", options: ["None yet, but I want to learn", "Under a year", "1 to 3 years", "3 years or more"] },
  { key: "start", q: "When could you start?", options: ["Right away", "Within 2 weeks", "In a month or more"] },
];

const TEAM = [
  { name: "Dan Bell", role: "CEO", img: "/team/dan.jpg" },
  { name: "Connor Berwick", role: "Runs sales and closing", img: "/team/connor.jpg" },
  { name: "Yaseen Deen", role: "Product and data", img: "/team/yaseen.jpg" },
  { name: "Harry Bell", role: "Product", img: "/team/harry.webp" },
];

const PRODUCTS = [
  { name: "Leadey", line: "Sales platform: dialler, CRM, sequences and lead search." },
  { name: "OctogleHire", line: "AI engineers and SDRs for scaling companies." },
  { name: "Hyrra", line: "Recruitment across the UK and US." },
  { name: "What's next", line: "More software coming to market." },
];

const DIAL = [
  { cc: "44", label: "UK +44" },
  { cc: "1", label: "US +1" },
  { cc: "353", label: "IE +353" },
  { cc: "971", label: "UAE +971" },
  { cc: "27", label: "ZA +27" },
  { cc: "63", label: "PH +63" },
  { cc: "91", label: "IN +91" },
];

type Fn = (...a: unknown[]) => void;
function ev(name: string, params: Record<string, string> = {}, eventID?: string) {
  const w = window as unknown as { fbq?: Fn; gtag?: Fn };
  if (typeof w.fbq === "function") w.fbq("trackCustom", name, params, eventID ? { eventID } : {});
  if (typeof w.gtag === "function") w.gtag("event", name.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase(), params);
}

const chip =
  "flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border-default)] bg-white px-5 py-3.5 text-left text-[16px] font-medium text-navy-900 transition hover:border-sky-500 hover:bg-ice-100/60 active:scale-[.99] sm:py-4";
const inputCls =
  "mt-1 w-full rounded-xl border border-[var(--border-default)] bg-ice-100/40 px-4 py-3 text-[16px] text-navy-900 outline-none transition placeholder:text-[var(--text-faint)] focus:border-sky-500 focus:bg-white focus:shadow-glow";
const cta =
  "w-full rounded-2xl bg-navy-900 px-6 py-4 font-display text-[17px] font-medium text-white shadow-cta transition hover:bg-navy-800 disabled:opacity-60";
const arrow = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-steel-400">
    <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const tick = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className="mt-1 shrink-0 text-good">
    <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function JoinFunnel() {
  // 0 = role, 1..QUESTIONS.length = questions, then form, then done.
  const formStep = QUESTIONS.length + 1;
  const doneStep = formStep + 1;
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Record<string, string>>({});
  const [f, setF] = useState({ name: "", email: "", cc: "44", phone: "", linkedin: "", website: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const eventId = useRef("");
  const started = useRef(false);

  useEffect(() => {
    eventId.current = "join_" + (crypto.randomUUID?.() ?? String(Date.now()));
  }, []);

  function pick(key: string, value: string) {
    if (!started.current) {
      started.current = true;
      ev("JoinStart", { role: value });
    }
    setA((p) => ({ ...p, [key]: value }));
    ev("JoinStep", { step: String(step + 1), question: key, answer: value });
    setStep((s) => s + 1);
  }

  async function submit() {
    const phone = f.phone.replace(/[^\d]/g, "").replace(/^0+/, "");
    if (!f.name.trim()) return setError("Add your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setError("Check your email address.");
    if (phone.length < 7) return setError("Check your WhatsApp number.");
    if (!/linkedin\.com\//i.test(f.linkedin)) return setError("Paste your LinkedIn profile link (linkedin.com/in/…).");
    setSending(true);
    setError("");
    try {
      const r = await fetch("/api/apply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName: f.name.trim(),
          email: f.email.trim(),
          whatsapp: `+${f.cc} ${phone}`,
          linkedin: f.linkedin.trim(),
          website: f.website,
          role: a.role,
          experience: a.experience,
          start: a.start,
          page: window.location.href.split("?")[0],
          event_id: eventId.current,
          ...readAttribution(),
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((data as { error?: string }).error || "That didn't send. Try again.");
      ev("JoinApply", { role: a.role }, eventId.current);
      setStep(doneStep);
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn't send. Try again.");
    } finally {
      setSending(false);
    }
  }

  const first = f.name.trim().split(/\s+/)[0] || "";
  const waText = `Hi Connor, it's ${f.name.trim() || "me"}. I've just applied for the ${a.role || "sales"} role. Sending my voice note now.`;
  const total = doneStep;

  return (
    <div className="min-h-[100dvh] bg-[#f2f9fa] bg-[radial-gradient(70%_45%_at_50%_0%,rgba(102,184,214,.18),transparent_70%)]">
      <main className="mx-auto max-w-[34rem] px-4 pb-14 pt-6 sm:px-6 sm:pt-12">
        <div className="text-center">
          <p className="eyebrow text-[11px] text-sky-600">We&rsquo;re hiring &middot; Sales</p>
          <h1 className="mt-2 font-display text-[clamp(1.7rem,7vw,2.9rem)] font-semibold leading-[1.08] tracking-tight text-navy-900">
            Join the sales team behind Leadey and OctogleHire.
          </h1>
          <p className="mx-auto mt-3 max-w-[30rem] text-[15.5px] leading-relaxed text-steel-700 sm:mt-4 sm:text-[16.5px]">
            We build software and sell it, with the implementation that goes with it. Hiring setters, sales reps and 360 headhunters now.
          </p>
        </div>

        <div className="mt-5 rounded-[28px] border border-[var(--border-default)] bg-white p-5 shadow-card sm:mt-8 sm:p-8">
          {step < doneStep && (
            <div className="flex items-center gap-3">
              {step > 0 && (
                <button type="button" className="text-[14px] font-medium text-steel-600 hover:text-navy-900" onClick={() => { setError(""); setStep((s) => s - 1); }}>
                  &larr; Back
                </button>
              )}
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ice-100">
                <div className="h-full rounded-full bg-sky-500 transition-all duration-300" style={{ width: `${((step + 1) / total) * 100}%` }} />
              </div>
              <span className="text-[12.5px] tabular-nums text-steel-500">
                {step < formStep ? `${formStep - step} quick taps left` : "Last step"}
              </span>
            </div>
          )}

          {step === 0 && (
            <div className="mt-5">
              <h2 className="font-display text-[21px] font-semibold leading-snug text-navy-900 sm:text-[22px]">Which role do you want?</h2>
              <div className="mt-4 space-y-2.5 sm:space-y-3">
                {ROLES.map((r) => (
                  <button key={r.key} type="button" className={chip} onClick={() => pick("role", r.key)}>
                    <span>
                      <span className="block">{r.key}</span>
                      <span className="mt-0.5 block text-[13.5px] font-normal leading-snug text-steel-600">{r.line}</span>
                    </span>
                    {arrow}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step >= 1 && step < formStep && (
            <div className="mt-5" key={step}>
              <h2 className="font-display text-[21px] font-semibold leading-snug text-navy-900 sm:text-[22px]">{QUESTIONS[step - 1].q}</h2>
              <div className="mt-4 space-y-2.5 sm:space-y-3">
                {QUESTIONS[step - 1].options.map((o) => (
                  <button key={o} type="button" className={chip} onClick={() => pick(QUESTIONS[step - 1].key, o)}>
                    {o}
                    {arrow}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === formStep && (
            <div className="mt-6">
              <h2 className="font-display text-[22px] font-semibold text-navy-900">Apply for {a.role ? `the ${a.role.toLowerCase()} role` : "the role"}</h2>
              <div className="mt-4 space-y-3">
                <label className="block text-[14px] font-medium text-steel-700">
                  Full name
                  <input className={inputCls} autoComplete="name" value={f.name} onChange={(e) => { setError(""); setF({ ...f, name: e.target.value }); }} />
                </label>
                <label className="block text-[14px] font-medium text-steel-700">
                  Email
                  <input className={inputCls} type="email" autoComplete="email" inputMode="email" value={f.email} onChange={(e) => { setError(""); setF({ ...f, email: e.target.value }); }} />
                </label>
                <label className="block text-[14px] font-medium text-steel-700">
                  WhatsApp number
                  <div className="mt-1 flex gap-2">
                    <select
                      aria-label="Country code"
                      className="w-[6.5rem] shrink-0 rounded-xl border border-[var(--border-default)] bg-ice-100/40 px-2 py-3 text-[15px] text-navy-900"
                      value={f.cc}
                      onChange={(e) => setF({ ...f, cc: e.target.value })}
                    >
                      {DIAL.map((d) => (
                        <option key={d.cc} value={d.cc}>{d.label}</option>
                      ))}
                    </select>
                    <input className={inputCls.replace("mt-1 w-full", "min-w-0 flex-1")} type="tel" autoComplete="tel-national" inputMode="tel" value={f.phone} onChange={(e) => { setError(""); setF({ ...f, phone: e.target.value }); }} />
                  </div>
                </label>
                <label className="block text-[14px] font-medium text-steel-700">
                  LinkedIn profile
                  <input className={inputCls} type="url" inputMode="url" placeholder="linkedin.com/in/your-name" value={f.linkedin} onChange={(e) => { setError(""); setF({ ...f, linkedin: e.target.value }); }} />
                </label>
                <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
                {error && <p className="text-[14px] font-medium text-[#c2410c]" role="alert">{error}</p>}
                <button type="button" className={cta} disabled={sending} onClick={submit}>
                  {sending ? "Sending…" : "Apply now"}
                </button>
                <p className="text-center text-[12.5px] text-steel-500">
                  Next: a quick voice note to Connor on WhatsApp.{" "}
                  <a href="https://www.octoglehire.com/privacy" className="underline underline-offset-2">Privacy policy</a>.
                </p>
              </div>
            </div>
          )}

          {step === doneStep && (
            <div className="text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-good/15 text-good" aria-hidden>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
              <h2 className="mt-4 font-display text-[clamp(1.45rem,5vw,1.9rem)] font-semibold leading-tight text-navy-900">
                Application in{first ? `, ${first}` : ""}. Now send Connor a voice note.
              </h2>
              <p className="mx-auto mt-3 max-w-[26rem] text-[15.5px] leading-relaxed text-steel-700">
                Under a minute: where you&rsquo;ve worked, what you&rsquo;ve booked or sold, and why you want this role.
              </p>
              <a
                href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => ev("JoinVoiceNote", { role: a.role || "" })}
                className={`${cta} mt-6 block`}
              >
                Send Connor a voice note on WhatsApp
              </a>
              <ol className="mx-auto mt-5 max-w-[22rem] space-y-1.5 text-left text-[14.5px] text-steel-700">
                <li>1. Tap the button to open WhatsApp</li>
                <li>2. Hold the mic and record your voice note</li>
                <li>3. Send it</li>
              </ol>
            </div>
          )}
        </div>

        <section className="mt-10">
          <p className="eyebrow text-center text-[11px] text-sky-600">Who you&rsquo;ll work with</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {TEAM.map((t) => (
              <div key={t.name} className="rounded-2xl border border-[var(--border-default)] bg-white p-3 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.img} alt={t.name} width={160} height={160} loading="lazy" className="mx-auto aspect-square w-full max-w-[7.5rem] rounded-xl object-cover" />
                <p className="mt-2 font-display text-[14.5px] font-semibold text-navy-900">{t.name}</p>
                <p className="text-[12.5px] leading-snug text-steel-600">{t.role}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <p className="eyebrow text-center text-[11px] text-sky-600">What you&rsquo;ll sell</p>
          <ul className="mt-4 space-y-2.5">
            {PRODUCTS.map((p) => (
              <li key={p.name} className="flex gap-2.5 text-[15px] text-steel-700">
                {tick}
                <span>
                  <span className="font-semibold text-navy-900">{p.name}.</span> {p.line}
                </span>
              </li>
            ))}
            <li className="flex gap-2.5 text-[15px] text-steel-700">
              {tick}
              <span>
                <span className="font-semibold text-navy-900">Implementation.</span> Setting customers up and getting them results with the software.
              </span>
            </li>
          </ul>
        </section>

        <p className="mt-12 text-center text-[12.5px] text-steel-500">
          &copy; 2026 &middot; <a href="https://www.octoglehire.com/privacy" className="underline underline-offset-2">Privacy</a>
        </p>
      </main>
    </div>
  );
}
