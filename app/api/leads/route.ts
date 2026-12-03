import { NextResponse } from "next/server";

/* Receives waitlist / brochure leads from both forms.
   Set LEADS_WEBHOOK_URL in Vercel (Project > Settings > Environment Variables)
   to forward each lead to your own handler - e.g. a Google Apps Script web app,
   Formspree, Make or Zapier webhook. Without it, leads are only written to the
   Vercel function logs. */
export async function POST(req: Request) {
  const body = await req.text();
  const lead = Object.fromEntries(new URLSearchParams(body));

  // Honeypot: bots fill the hidden field, people don't.
  if (lead["bot-field"]) return NextResponse.json({ ok: true });

  const target = process.env.LEADS_WEBHOOK_URL;
  if (target) {
    try {
      await fetch(target, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ ...lead, site: "the-nest" }).toString(),
      });
    } catch (err) {
      console.error("Lead forward failed", err);
      return NextResponse.json({ ok: false }, { status: 502 });
    }
  } else {
    console.log("New lead (set LEADS_WEBHOOK_URL to forward it):", lead);
  }
  return NextResponse.json({ ok: true });
}
