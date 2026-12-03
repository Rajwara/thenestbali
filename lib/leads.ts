/* Send a lead to /api/leads (fire-and-forget). An "areacode" field is merged into "phone". */
export function postLead(data: HTMLFormElement | Record<string, string>) {
  try {
    const fd = data instanceof HTMLFormElement ? new FormData(data) : null;
    const entries: Record<string, string> = fd
      ? Object.fromEntries(Array.from(fd.entries()).map(([k, v]) => [k, v.toString()]))
      : { ...data };
    const code = (entries.areacode || "").trim();
    if (code) entries.phone = `${code} ${(entries.phone || "").trim()}`.trim();
    delete entries.areacode;
    fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(entries).toString(),
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}

/* Open the availability quiz from anywhere, optionally with a villa preselected */
export const BOOK_EVENT = "nest:book";
export function openBooking(villa?: string) {
  window.dispatchEvent(new CustomEvent(BOOK_EVENT, { detail: { villa } }));
}
