"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { VILLAS } from "@/lib/villas";
import { lockScroll } from "@/lib/motion";
import { BOOK_EVENT, postLead } from "@/lib/leads";

/* ---------- Quiz content ---------- */
const HOMES = VILLAS.filter((v) => !v.clubhouse);
const sleeps = (beds: number) => beds * 2;

const OCCASIONS = [
  { id: "holiday", label: "A slow holiday", note: "Pool days and long lunches" },
  { id: "romance", label: "Honeymoon or romance", note: "Just the two of us" },
  { id: "family", label: "Family time", note: "Space for everyone" },
  { id: "celebration", label: "A celebration", note: "Birthday, anniversary, milestone" },
  { id: "wellness", label: "Wellness retreat", note: "Yoga, spa and quiet" },
  { id: "work", label: "Work from paradise", note: "A longer, focused stay" },
];

const EXTRAS = ["Airport transfer", "Private chef", "In-villa spa", "Daily breakfast", "Surf lessons", "Yoga sessions", "Car and driver", "Celebration set-up"];

const STEPS = [
  { key: "dates", q: "When would you like to stay?", hint: "Reservations open in 2027. Pick your dates, or tell us you're flexible." },
  { key: "guests", q: "Who's coming along?", hint: "We'll suggest villas that sleep your whole group." },
  { key: "villa", q: "Which villa catches your eye?", hint: "Choose one, or let us recommend the right fit." },
  { key: "occasion", q: "What brings you to The Nest?", hint: "So we can prepare the villa for you." },
  { key: "extras", q: "Anything to make it special?", hint: "Optional - select as many as you like." },
  { key: "contact", q: "Where should we send your availability?", hint: "Our reservations team replies within 24 hours." },
] as const;

const ASIDE_IMG = ["/img/clubhouse-g4.jpg", "/img/villa-lakeside.jpg", "", "/img/loc-sunset.jpg", "/img/clubhouse-g2.jpg", "/img/villa-signature.jpg"];
const LETTERS = "ABCDEFGHIJKL";

type Answers = {
  checkin: string;
  checkout: string;
  flexible: boolean;
  adults: number;
  children: number;
  villa: string; // villa id, or "recommend"
  occasion: string;
  extras: string[];
  notes: string;
};

const EMPTY: Answers = { checkin: "", checkout: "", flexible: false, adults: 2, children: 0, villa: "", occasion: "", extras: [], notes: "" };

const fmt = (iso: string) => (iso ? new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");
const nights = (a: string, b: string) => (a && b ? Math.round((+new Date(b) - +new Date(a)) / 864e5) : 0);
const todayISO = () => new Date().toISOString().slice(0, 10);
const addDay = (iso: string) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
};

export default function BookingQuiz() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [a, setA] = useState<Answers>(EMPTY);
  const [done, setDone] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const advanceTimer = useRef<number | undefined>(undefined);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((p) => ({ ...p, [k]: v }));
  const guests = a.adults + a.children;
  const villa = HOMES.find((v) => v.id === a.villa);
  const n = nights(a.checkin, a.checkout);

  const valid = [
    a.flexible || (!!a.checkin && !!a.checkout && n > 0),
    a.adults > 0,
    !!a.villa,
    !!a.occasion,
    true,
    true, // the form's own required fields handle the last step
  ];

  const go = useCallback((to: number) => {
    window.clearTimeout(advanceTimer.current);
    setDir(to > step ? 1 : -1);
    setStep(Math.max(0, Math.min(STEPS.length - 1, to)));
  }, [step]);
  const next = () => valid[step] && go(step + 1);
  /* single-choice answers move on by themselves after a beat, like a quiz */
  const pickAndAdvance = (fn: () => void) => {
    fn();
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      setDir(1);
      setStep((s) => Math.min(STEPS.length - 1, s + 1));
    }, 380);
  };

  /* ---------- open / close ---------- */
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<{ villa?: string }>).detail?.villa;
      setA((p) => ({ ...(done ? EMPTY : p), villa: id && HOMES.some((v) => v.id === id) ? id : done ? "" : p.villa }));
      setDone(false);
      setDir(1);
      setStep(0);
      setOpen(true);
    };
    window.addEventListener(BOOK_EVENT, onOpen);
    return () => window.removeEventListener(BOOK_EVENT, onOpen);
  }, [done]);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  /* focus the first control of each step; scroll the panel back to the top */
  useEffect(() => {
    if (!open) return;
    body.current?.scrollTo({ top: 0 });
    const t = window.setTimeout(() => {
      body.current?.querySelector<HTMLElement>("[data-autofocus], input:not([type=hidden]), button.bq-opt")?.focus({ preventScroll: true });
    }, 420);
    return () => window.clearTimeout(t);
  }, [step, open, done]);

  /* letter keys pick options on the single-choice steps, Enter continues */
  useEffect(() => {
    if (!open || done) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = STEPS[step].key;
      if (e.key === "Enter" && key !== "contact" && valid[step]) {
        e.preventDefault();
        go(step + 1);
        return;
      }
      const i = LETTERS.indexOf(e.key.toUpperCase());
      if (i < 0 || e.key.length !== 1) return;
      if (key === "villa" && i <= HOMES.length) pickAndAdvance(() => set("villa", i === HOMES.length ? "recommend" : HOMES[i].id));
      if (key === "occasion" && i < OCCASIONS.length) pickAndAdvance(() => set("occasion", OCCASIONS[i].id));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const contact = Object.fromEntries(Array.from(fd.entries()).map(([k, v]) => [k, v.toString()]));
    postLead({
      ...contact,
      source: "availability-quiz",
      interest: "stay",
      dates: a.flexible ? "Flexible" : `${a.checkin} to ${a.checkout} (${n} nights)`,
      adults: String(a.adults),
      children: String(a.children),
      villa: villa ? villa.name : "Recommend one",
      occasion: OCCASIONS.find((o) => o.id === a.occasion)?.label || "",
      extras: a.extras.join(", "),
      notes: a.notes,
    });
    setDone(true);
  };

  /* ---------- summary shown beside the questions ---------- */
  const summary = [
    { l: "Dates", v: a.flexible ? "Flexible" : a.checkin && a.checkout && n > 0 ? `${fmt(a.checkin)} - ${fmt(a.checkout)}` : "", s: 0 },
    { l: "Guests", v: step > 1 || done ? `${a.adults} adult${a.adults > 1 ? "s" : ""}${a.children ? `, ${a.children} child${a.children > 1 ? "ren" : ""}` : ""}` : "", s: 1 },
    { l: "Villa", v: villa ? villa.name : a.villa === "recommend" ? "Recommend one" : "", s: 2 },
    { l: "Occasion", v: OCCASIONS.find((o) => o.id === a.occasion)?.label || "", s: 3 },
    { l: "Extras", v: a.extras.length ? a.extras.join(", ") : step > 4 || done ? "None" : "", s: 4 },
  ];
  const asideImg = villa ? villa.img : ASIDE_IMG[step] || "/img/villa-hobbit.jpg";

  const s = STEPS[step];
  const progress = done ? 100 : ((step + (valid[step] && step < STEPS.length - 1 ? 0.5 : 0)) / STEPS.length) * 100;

  return (
    <div className={`modal bq${open ? " is-open" : ""}`} aria-hidden={!open} data-lenis-prevent>
      <div className="modal__scrim" onClick={() => setOpen(false)}></div>
      <div className="bq__card" role="dialog" aria-modal="true" aria-label="Check availability">
        <button type="button" className="modal__close" aria-label="Close" onClick={() => setOpen(false)}>
          ×
        </button>

        {/* ---------- left: image + your answers ---------- */}
        <aside className="bq__aside">
          <img key={asideImg} src={asideImg} alt="" />
          <div className="bq__aside-in">
            <img className="bq__logo" src="/img/logo-cream.png" alt="The Nest" />
            <div>
              <p className="bq__aside-t">Your stay</p>
              <dl className="bq__sum">
                {summary.map((r) => (
                  <div key={r.l} className={r.v ? "is-set" : ""}>
                    <dt>{r.l}</dt>
                    <dd>
                      {r.v ? (
                        <button type="button" onClick={() => !done && go(r.s)} disabled={done} title={done ? undefined : `Change ${r.l.toLowerCase()}`}>
                          {r.v}
                        </button>
                      ) : (
                        <span>-</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </aside>

        {/* ---------- right: one question at a time ---------- */}
        <div className="bq__main" ref={body} data-lenis-prevent>
          <div className="bq__top">
            <span className="bq__count">
              {done ? "Request sent" : (
                <>
                  <b>{String(step + 1).padStart(2, "0")}</b> / {String(STEPS.length).padStart(2, "0")}
                </>
              )}
            </span>
            <div className="bq__bar" aria-hidden="true">
              <i style={{ width: `${progress}%` }}></i>
            </div>
          </div>

          {!done ? (
            <div className={`bq__step bq__step--${dir > 0 ? "fwd" : "back"}`} key={step}>
              <h3 className="bq__q">{s.q}</h3>
              <p className="bq__hint">{s.hint}</p>

              {/* 1. dates */}
              {s.key === "dates" && (
                <div className="bq__dates">
                  <div className={`bq__daterow${a.flexible ? " is-off" : ""}`}>
                    <label className="bq__field">
                      <span>Check-in</span>
                      <input
                        type="date"
                        min={todayISO()}
                        value={a.checkin}
                        disabled={a.flexible}
                        onChange={(e) => {
                          const v = e.target.value;
                          setA((p) => ({ ...p, checkin: v, checkout: p.checkout && p.checkout > v ? p.checkout : "" }));
                        }}
                      />
                    </label>
                    <label className="bq__field">
                      <span>Check-out</span>
                      <input
                        type="date"
                        min={a.checkin ? addDay(a.checkin) : todayISO()}
                        value={a.checkout}
                        disabled={a.flexible}
                        onChange={(e) => set("checkout", e.target.value)}
                      />
                    </label>
                  </div>
                  <p className="bq__nights">{!a.flexible && n > 0 ? `${n} night${n > 1 ? "s" : ""}` : " "}</p>
                  <button type="button" className={`bq-opt bq-opt--row${a.flexible ? " is-on" : ""}`} aria-pressed={a.flexible} onClick={() => set("flexible", !a.flexible)}>
                    <span className="bq-opt__check" aria-hidden="true"></span>
                    <span className="bq-opt__t">My dates are flexible</span>
                  </button>
                </div>
              )}

              {/* 2. guests */}
              {s.key === "guests" && (
                <div className="bq__guests">
                  {([
                    ["adults", "Adults", "Ages 13 and over", 1, 12],
                    ["children", "Children", "Ages 0 to 12", 0, 8],
                  ] as const).map(([k, label, note, min, max]) => (
                    <div className="bq__stepper" key={k}>
                      <div>
                        <div className="bq__stepper-t">{label}</div>
                        <div className="bq__stepper-n">{note}</div>
                      </div>
                      <div className="bq__stepper-c">
                        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={a[k] <= min} onClick={() => set(k, a[k] - 1)}>
                          −
                        </button>
                        <output aria-live="polite">{a[k]}</output>
                        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={a[k] >= max} onClick={() => set(k, a[k] + 1)}>
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                  <p className="bq__note">
                    {HOMES.filter((v) => sleeps(v.beds) >= guests).length} of {HOMES.length} villas sleep {guests} guest{guests > 1 ? "s" : ""}.
                  </p>
                </div>
              )}

              {/* 3. villa */}
              {s.key === "villa" && (
                <div className="bq__villas">
                  {HOMES.map((v, i) => {
                    const fits = sleeps(v.beds) >= guests;
                    return (
                      <button
                        type="button"
                        key={v.id}
                        className={`bq-villa${a.villa === v.id ? " is-on" : ""}${fits ? "" : " is-small"}`}
                        aria-pressed={a.villa === v.id}
                        onClick={() => pickAndAdvance(() => set("villa", v.id))}
                      >
                        <span className="bq-villa__img">
                          <img src={v.img} alt="" loading="lazy" />
                          <kbd>{LETTERS[i]}</kbd>
                        </span>
                        <span className="bq-villa__t">{v.name}</span>
                        <span className="bq-villa__s">
                          {v.beds} bed - sleeps {sleeps(v.beds)}
                          {!fits && " - too small"}
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className={`bq-villa bq-villa--rec${a.villa === "recommend" ? " is-on" : ""}`}
                    aria-pressed={a.villa === "recommend"}
                    onClick={() => pickAndAdvance(() => set("villa", "recommend"))}
                  >
                    <span className="bq-villa__img">
                      <em>?</em>
                      <kbd>{LETTERS[HOMES.length]}</kbd>
                    </span>
                    <span className="bq-villa__t">Not sure yet</span>
                    <span className="bq-villa__s">Recommend the right fit</span>
                  </button>
                </div>
              )}

              {/* 4. occasion */}
              {s.key === "occasion" && (
                <div className="bq__opts">
                  {OCCASIONS.map((o, i) => (
                    <button
                      type="button"
                      key={o.id}
                      className={`bq-opt${a.occasion === o.id ? " is-on" : ""}`}
                      aria-pressed={a.occasion === o.id}
                      onClick={() => pickAndAdvance(() => set("occasion", o.id))}
                    >
                      <kbd>{LETTERS[i]}</kbd>
                      <span>
                        <span className="bq-opt__t">{o.label}</span>
                        <span className="bq-opt__n">{o.note}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* 5. extras */}
              {s.key === "extras" && (
                <div>
                  <div className="bq__chips">
                    {EXTRAS.map((x) => {
                      const on = a.extras.includes(x);
                      return (
                        <button
                          type="button"
                          key={x}
                          className={`bq-chip${on ? " is-on" : ""}`}
                          aria-pressed={on}
                          onClick={() => set("extras", on ? a.extras.filter((y) => y !== x) : [...a.extras, x])}
                        >
                          {on ? "✓ " : "+ "}
                          {x}
                        </button>
                      );
                    })}
                  </div>
                  <label className="bq__field bq__field--area">
                    <span>Anything else we should know?</span>
                    <textarea rows={3} value={a.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Dietary needs, arrival time, special requests..." />
                  </label>
                </div>
              )}

              {/* 6. contact */}
              {s.key === "contact" && (
                <form className="bq__form" id="bq-form" onSubmit={submit}>
                  <div className="hp" aria-hidden="true">
                    <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" />
                  </div>
                  <label className="bq__field">
                    <span>Full name</span>
                    <input type="text" name="name" autoComplete="name" required data-autofocus />
                  </label>
                  <label className="bq__field">
                    <span>Email address</span>
                    <input type="email" name="email" autoComplete="email" required />
                  </label>
                  <div className="bq__phone">
                    <label className="bq__field">
                      <span>Code</span>
                      <input type="tel" name="areacode" placeholder="+44" autoComplete="tel-country-code" required />
                    </label>
                    <label className="bq__field">
                      <span>Phone number</span>
                      <input type="tel" name="phone" autoComplete="tel-national" required />
                    </label>
                  </div>
                </form>
              )}

              {/* ---------- nav ---------- */}
              <div className="bq__nav">
                {step > 0 ? (
                  <button type="button" className="bq__back" onClick={() => go(step - 1)}>
                    ← Back
                  </button>
                ) : (
                  <span></span>
                )}
                {s.key === "contact" ? (
                  <button type="submit" form="bq-form" className="btn">
                    Check availability
                  </button>
                ) : (
                  <button type="button" className="btn" disabled={!valid[step]} onClick={next}>
                    {s.key === "extras" && !a.extras.length && !a.notes ? "Skip" : "Continue"}
                  </button>
                )}
              </div>
              {s.key !== "contact" && s.key !== "guests" && s.key !== "dates" && s.key !== "extras" && (
                <p className="bq__tip">
                  Tip: press a letter to choose{valid[step] ? ", Enter to continue" : ""}
                </p>
              )}
            </div>
          ) : (
            <div className="bq__step bq__step--fwd bq__done">
              <div className="bq__tick" aria-hidden="true">✓</div>
              <h3 className="bq__q">Thank you - we&apos;re checking availability.</h3>
              <p className="bq__hint">
                Our reservations team will email you within 24 hours
                {villa ? ` about ${villa.name}` : " with the villas that suit you best"}. As reservations open in 2027, you&apos;ll also be
                first in line when booking goes live.
              </p>
              <button type="button" className="btn" onClick={() => setOpen(false)}>
                Back to The Nest
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
