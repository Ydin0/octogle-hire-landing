// Sales job applications from try.octoglehire.com/join (Dan, 17 Dec 2026).
//
// Relayed server-side to the existing applicant system on leadey.ai
// (/setters/apply): it saves the applicant in the Leadey CMS (Setter
// applications), emails the team and sends Meta a SetterApplication event, not
// Lead. The role and answers travel in its `source` field, so every
// application lands in one place for Connor. Applicants never go to the
// Leadey client campaigns or the /api/lead relay.
const APPLY_URL = process.env.SALES_APPLY_URL || "https://leadey.ai/setters/apply";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  if (str(b.website, 200)) return Response.json({ ok: true }); // honeypot

  const fullName = str(b.fullName, 120);
  const email = str(b.email, 254).toLowerCase();
  const whatsapp = str(b.whatsapp, 40);
  const linkedin = str(b.linkedin, 300);
  if (!fullName) return Response.json({ error: "Please add your full name." }, { status: 400 });
  if (!EMAIL.test(email)) return Response.json({ error: "Please check your email address." }, { status: 400 });
  if (whatsapp.replace(/[^\d]/g, "").length < 7) return Response.json({ error: "Please check your WhatsApp number." }, { status: 400 });
  if (!/linkedin\.com\//i.test(linkedin)) return Response.json({ error: "Please paste your LinkedIn profile link (linkedin.com/in/…)." }, { status: 400 });

  const role = str(b.role, 60);
  const source = [
    "try.octoglehire.com/join",
    `role: ${role}`,
    `experience: ${str(b.experience, 60)}`,
    `start: ${str(b.start, 60)}`,
  ].join(" | ");

  try {
    const r = await fetch(APPLY_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        fullName,
        email,
        whatsapp,
        linkedin,
        source,
        page: str(b.page, 500),
        event_id: str(b.event_id, 100),
        utm_source: str(b.utm_source, 200),
        utm_medium: str(b.utm_medium, 200),
        utm_campaign: str(b.utm_campaign, 300),
        utm_content: str(b.utm_content, 300),
        fbclid: str(b.fbclid, 500),
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return Response.json({ error: (data as { error?: string }).error || "That didn't send. Try again." }, { status: r.status });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "That didn't send. Try again." }, { status: 502 });
  }
}
