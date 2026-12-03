"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { VILLAS } from "@/lib/villas";
import type { Villa } from "@/lib/villas";
import { createLenis, listeners, magneticButtons, sharedReveals, useAnchorScroll } from "@/lib/motion";
import { SplitLines } from "@/components/Text";
import { EMAIL, SiteFooter, SiteHeader } from "@/components/SiteChrome";

/* ---------------------------------------------------------
   Data
   --------------------------------------------------------- */
type Home = Villa & { priceN: number; order: number };

const HOMES: Home[] = VILLAS.filter((v) => !v.clubhouse).map((v, order) => ({
  ...v,
  priceN: Number(v.price.replace(/[^0-9]/g, "")),
  order,
}));

const PRICE_MIN = 90_000;
const PRICE_MAX = 1_100_000;
const PRICE_STEP = 10_000;
const PER_PAGE = 6;

const fmtMoney = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M` : `$${(n / 1000).toFixed(n % 1000 ? 1 : 0)}k`;
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* ---------------------------------------------------------
   Filters
   --------------------------------------------------------- */
type Mode = "own" | "stay";
type Setting = "any" | "riverside" | "garden";
type Size = "any" | "s" | "m" | "l";
type Sort = "featured" | "price-asc" | "price-desc" | "size-desc";

type Filters = {
  q: string;
  mode: Mode;
  min: number;
  max: number;
  beds: number[];
  baths: number; // 0 = any, otherwise minimum
  setting: Setting;
  size: Size;
  one: boolean; // one-of-one residences only
  sort: Sort;
};

const DEFAULTS: Filters = {
  q: "",
  mode: "own",
  min: PRICE_MIN,
  max: PRICE_MAX,
  beds: [],
  baths: 0,
  setting: "any",
  size: "any",
  one: false,
  sort: "featured",
};

const SIZES: { id: Size; label: string; test: (sqm: number) => boolean }[] = [
  { id: "any", label: "Any", test: () => true },
  { id: "s", label: "Under 100 m²", test: (m) => m < 100 },
  { id: "m", label: "100–250 m²", test: (m) => m >= 100 && m <= 250 },
  { id: "l", label: "250 m² +", test: (m) => m > 250 },
];

const PRICE_PRESETS = [
  { id: "any", label: "Any price", min: PRICE_MIN, max: PRICE_MAX },
  { id: "150", label: "Under $150k", min: PRICE_MIN, max: 150_000 },
  { id: "300", label: "$150k – $300k", min: 150_000, max: 300_000 },
  { id: "600", label: "$300k – $600k", min: 300_000, max: 600_000 },
  { id: "600+", label: "$600k +", min: 600_000, max: PRICE_MAX },
];

const SORTS: { id: Sort; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "size-desc", label: "Largest first" },
];

function applyFilters(f: Filters): Home[] {
  const q = f.q.trim().toLowerCase();
  const size = SIZES.find((s) => s.id === f.size)!;
  const list = HOMES.filter((v) => {
    if (q && !`${v.name} ${v.feat} ${v.feats.join(" ")}`.toLowerCase().includes(q)) return false;
    if (f.mode === "own" && (v.priceN < f.min || v.priceN > f.max)) return false;
    if (f.beds.length && !f.beds.includes(v.beds)) return false;
    if (f.baths && v.baths < f.baths) return false;
    if (f.setting !== "any" && v.setting !== f.setting) return false;
    if (!size.test(Number(v.sqm))) return false;
    if (f.one && v.units !== 1) return false;
    return true;
  });
  const by: Record<Sort, (a: Home, b: Home) => number> = {
    featured: (a, b) => a.order - b.order,
    "price-asc": (a, b) => a.priceN - b.priceN,
    "price-desc": (a, b) => b.priceN - a.priceN,
    "size-desc": (a, b) => Number(b.sqm) - Number(a.sqm),
  };
  return [...list].sort(by[f.sort]);
}

function activeCount(f: Filters) {
  let n = 0;
  if (f.q.trim()) n++;
  if (f.mode === "own" && (f.min !== PRICE_MIN || f.max !== PRICE_MAX)) n++;
  if (f.beds.length) n++;
  if (f.baths) n++;
  if (f.setting !== "any") n++;
  if (f.size !== "any") n++;
  if (f.one) n++;
  return n;
}

/* Filters <-> URL (?beds=2,3&max=300000 ...) so a filtered view can be shared */
function toQuery(f: Filters) {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.mode !== "own") p.set("mode", f.mode);
  if (f.min !== PRICE_MIN) p.set("min", String(f.min));
  if (f.max !== PRICE_MAX) p.set("max", String(f.max));
  if (f.beds.length) p.set("beds", f.beds.join(","));
  if (f.baths) p.set("baths", String(f.baths));
  if (f.setting !== "any") p.set("setting", f.setting);
  if (f.size !== "any") p.set("size", f.size);
  if (f.one) p.set("one", "1");
  if (f.sort !== "featured") p.set("sort", f.sort);
  const s = p.toString();
  return s ? `?${s}` : "";
}

function fromQuery(search: string): Filters {
  const p = new URLSearchParams(search);
  const num = (k: string, d: number, lo: number, hi: number) => {
    const v = Number(p.get(k));
    return p.has(k) && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
  };
  const pick = <T extends string>(k: string, allowed: readonly T[], d: T): T => {
    const v = p.get(k) as T | null;
    return v && allowed.includes(v) ? v : d;
  };
  const min = num("min", PRICE_MIN, PRICE_MIN, PRICE_MAX);
  return {
    q: p.get("q") || "",
    mode: pick("mode", ["own", "stay"] as const, "own"),
    min,
    max: num("max", PRICE_MAX, min, PRICE_MAX),
    beds: (p.get("beds") || "")
      .split(",")
      .map(Number)
      .filter((n) => [1, 2, 3, 4].includes(n)),
    baths: [3, 4, 5].includes(Number(p.get("baths"))) ? Number(p.get("baths")) : 0,
    setting: pick("setting", ["any", "riverside", "garden"] as const, "any"),
    size: pick("size", ["any", "s", "m", "l"] as const, "any"),
    one: p.get("one") === "1",
    sort: pick("sort", ["featured", "price-asc", "price-desc", "size-desc"] as const, "featured"),
  };
}

/* ---------------------------------------------------------
   Small pieces
   --------------------------------------------------------- */
function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="vl-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.id)}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          className={value === o.id ? "is-on" : ""}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" className={`vl-chip${on ? " is-on" : ""}`} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

/* ---------------------------------------------------------
   Page
   --------------------------------------------------------- */
export default function VillasPage() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const featuredRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  useAnchorScroll(lenisRef);

  const [f, setF] = useState<Filters>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const [featuredId, setFeaturedId] = useState(HOMES[0].id);
  const [shot, setShot] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [drawer, setDrawer] = useState(false);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => {
    setF((prev) => ({ ...prev, [k]: v }));
    setPage(1);
  };
  const reset = () => {
    setF((prev) => ({ ...DEFAULTS, mode: prev.mode, sort: prev.sort }));
    setPage(1);
  };

  /* read filters from the URL once, then keep the URL in step */
  useEffect(() => {
    setF(fromQuery(window.location.search));
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    window.history.replaceState(null, "", `${window.location.pathname}${toQuery(f)}${window.location.hash}`);
  }, [f, ready]);

  const results = useMemo(() => applyFilters(f), [f]);
  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const shown = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const featured = results.find((v) => v.id === featuredId) || results[0];
  const gallery = featured ? (featured.gallery && featured.gallery.length ? featured.gallery : [featured.img]) : [];
  const nActive = activeCount(f);
  const stay = f.mode === "stay";

  useEffect(() => setShot(0), [featured?.id]);

  /* derived values for the top search bar */
  const pricePreset = PRICE_PRESETS.find((p) => p.min === f.min && p.max === f.max)?.id ?? "custom";
  const bedsValue = f.beds.length === 0 ? "any" : f.beds.length === 1 ? String(f.beds[0]) : "custom";

  /* lock scroll while the lightbox or mobile drawer is open */
  useEffect(() => {
    const locked = lightbox || drawer;
    document.body.style.overflow = locked ? "hidden" : "";
    const l = lenisRef.current;
    if (l) {
      if (locked) l.stop();
      else l.start();
    }
  }, [lightbox, drawer]);

  const keys = useRef({ lightbox, len: gallery.length });
  keys.current = { lightbox, len: gallery.length };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(false);
        setDrawer(false);
      }
      const k = keys.current;
      if (k.lightbox && k.len > 1) {
        if (e.key === "ArrowRight") setShot((s) => (s + 1) % k.len);
        if (e.key === "ArrowLeft") setShot((s) => (s - 1 + k.len) % k.len);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const scrollTo = (el: HTMLElement | null) => {
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -100 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 100, behavior: "smooth" });
  };

  const pickVilla = (id: string) => {
    setFeaturedId(id);
    scrollTo(featuredRef.current);
  };

  /* layout height changes when results change - keep ScrollTrigger positions right */
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => clearTimeout(t);
  }, [results.length, page, view]);

  /* animations */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const { on, off } = listeners();
    const stopLenis = createLenis(lenisRef);
    const ctx = gsap.context(() => {
      sharedReveals();
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".header", { opacity: 0, y: -16, duration: 1, clearProps: "transform,opacity" }, 0.1)
        .from(".vl-hero__title .split-line > span", { yPercent: 110, duration: 1.3, stagger: 0.1, ease: "expo.out" }, 0.2)
        .from(".vl-hero [data-in]", { y: 40, opacity: 0, duration: 1.1, stagger: 0.1 }, 0.5);
    }, root);
    magneticButtons(on);
    return () => {
      off();
      ctx.revert();
      stopLenis();
    };
  }, []);

  /* ---------- filter panel (sidebar on desktop, drawer on mobile) ---------- */
  const lo = Math.min(f.min, f.max);
  const hi = Math.max(f.min, f.max);
  const pct = (n: number) => ((n - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

  const panel = (
    <div className="vl-panel">
      <div className="vl-panel__top">
        <span>
          <strong>{results.length}</strong> {results.length === 1 ? "villa" : "villas"}
        </span>
        {nActive > 0 && (
          <button type="button" className="vl-clear" onClick={reset}>
            Clear all ({nActive})
          </button>
        )}
      </div>

      <Segmented
        label="I want to"
        value={f.mode}
        options={[
          { id: "own", label: "Own" },
          { id: "stay", label: "Stay" },
        ]}
        onChange={(v) => set("mode", v)}
      />

      <fieldset className={`vl-group${stay ? " is-disabled" : ""}`} disabled={stay}>
        <legend>Price range</legend>
        <div className="vl-range" style={{ ["--lo" as string]: `${pct(lo)}%`, ["--hi" as string]: `${pct(hi)}%` }}>
          <input
            type="range"
            aria-label="Minimum price"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={PRICE_STEP}
            value={f.min}
            onChange={(e) => set("min", Math.min(Number(e.target.value), f.max - PRICE_STEP))}
          />
          <input
            type="range"
            aria-label="Maximum price"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={PRICE_STEP}
            value={f.max}
            onChange={(e) => set("max", Math.max(Number(e.target.value), f.min + PRICE_STEP))}
          />
        </div>
        <div className="vl-range__vals">
          <span>{fmtMoney(f.min)}</span>
          <i>to</i>
          <span>{f.max >= PRICE_MAX ? `${fmtMoney(PRICE_MAX)}+` : fmtMoney(f.max)}</span>
        </div>
        {stay && <p className="vl-note">Nightly rates are announced when reservations open in 2027.</p>}
      </fieldset>

      <fieldset className="vl-group">
        <legend>Bedrooms</legend>
        <div className="vl-checks">
          {[1, 2, 3, 4].map((n) => (
            <label key={n} className="vl-check">
              <input
                type="checkbox"
                checked={f.beds.includes(n)}
                onChange={(e) => set("beds", e.target.checked ? [...f.beds, n].sort() : f.beds.filter((b) => b !== n))}
              />
              <span>{n}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="vl-group">
        <legend>Bathrooms</legend>
        <Segmented
          label="Bathrooms"
          value={f.baths}
          options={[
            { id: 0, label: "Any" },
            { id: 3, label: "3+" },
            { id: 4, label: "4+" },
            { id: 5, label: "5" },
          ]}
          onChange={(v) => set("baths", v)}
        />
      </fieldset>

      <fieldset className="vl-group">
        <legend>Setting</legend>
        <div className="vl-chips">
          <Chip on={f.setting === "any"} onClick={() => set("setting", "any")}>Any</Chip>
          <Chip on={f.setting === "riverside"} onClick={() => set("setting", "riverside")}>Riverside</Chip>
          <Chip on={f.setting === "garden"} onClick={() => set("setting", "garden")}>Garden &amp; jungle</Chip>
        </div>
      </fieldset>

      <fieldset className="vl-group">
        <legend>Living space</legend>
        <div className="vl-chips">
          {SIZES.map((s) => (
            <Chip key={s.id} on={f.size === s.id} onClick={() => set("size", s.id)}>
              {s.label}
            </Chip>
          ))}
        </div>
      </fieldset>

      <label className="vl-toggle">
        <span>One-of-one residences only</span>
        <input type="checkbox" checked={f.one} onChange={(e) => set("one", e.target.checked)} />
        <i aria-hidden="true"></i>
      </label>
    </div>
  );

  return (
    <div ref={root}>
      <SiteHeader current="villas" />

      <main id="top" className="vl">
        {/* ========== HERO ========== */}
        <section className="vl-hero">
          <div className="vl-hero__left">
            <h1 className="vl-hero__title">
              <SplitLines
                lines={[
                  <>
                    Discover <img className="vl-pill" src="/img/villa-hobbit.jpg" alt="" /> the
                  </>,
                  <>villas of</>,
                  <>
                    <em>The Nest</em> <img className="vl-pill vl-pill--round" src="/img/loc-sunset.jpg" alt="" />
                  </>,
                ]}
              />
            </h1>
            <p className="vl-hero__lede" data-in>
              Eleven distinct designs, from hillside lofts to riverside sanctuaries - each with its own character, each made for
              slower days.
            </p>
            <div className="vl-hero__row" data-in>
              <div className="vl-hero__small">
                <img src="/img/villa-jungle-loft.jpg" alt="The Jungle Loft at dusk" />
              </div>
              <div className="vl-contact">
                <a href={`mailto:${EMAIL}`} className="btn btn--small">
                  Speak to the team
                </a>
                <a href={`mailto:${EMAIL}`} className="vl-contact__mail">
                  {EMAIL}
                </a>
                <div className="vl-contact__who">
                  <strong>ROAM International</strong>
                  <span>Sales &amp; enquiries</span>
                </div>
              </div>
            </div>
          </div>
          <div className="vl-hero__right" data-in>
            <div className="vl-hero__main">
              <img src="/img/villa-riverside-lux.jpg" alt="Riverside Lux with its private pool" />
              <span className="vl-badge">
                <b>11</b> designs · <b>60</b> residences
              </span>
            </div>
            <div className="vl-hero__thumbs">
              {["villa-lakeside", "villa-denaya", "villa-aura"].map((s) => (
                <img key={s} src={`/img/${s}.jpg`} alt="" />
              ))}
            </div>
          </div>
        </section>

        {/* ========== SEARCH BAR ========== */}
        <section className="vl-search" data-fade aria-label="Search villas">
          <div className="vl-search__fields">
            <label className="vl-field">
              <span>Looking for</span>
              <input type="search" placeholder="Villa name or feature" value={f.q} onChange={(e) => set("q", e.target.value)} />
            </label>
            <label className="vl-field">
              <span>Bedrooms</span>
              <select value={bedsValue} onChange={(e) => e.target.value !== "custom" && set("beds", e.target.value === "any" ? [] : [Number(e.target.value)])}>
                <option value="any">Any bedrooms</option>
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {plural(n, "bedroom")}
                  </option>
                ))}
                {bedsValue === "custom" && <option value="custom">{f.beds.join(", ")} bedrooms</option>}
              </select>
            </label>
            <label className="vl-field">
              <span>Price</span>
              <select
                value={pricePreset}
                disabled={stay}
                onChange={(e) => {
                  const p = PRICE_PRESETS.find((x) => x.id === e.target.value);
                  if (!p) return;
                  setF((prev) => ({ ...prev, min: p.min, max: p.max }));
                  setPage(1);
                }}
              >
                {PRICE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
                {pricePreset === "custom" && (
                  <option value="custom">
                    {fmtMoney(f.min)} – {fmtMoney(f.max)}
                  </option>
                )}
              </select>
            </label>
            <label className="vl-field">
              <span>Setting</span>
              <select value={f.setting} onChange={(e) => set("setting", e.target.value as Setting)}>
                <option value="any">Any setting</option>
                <option value="riverside">Riverside</option>
                <option value="garden">Garden &amp; jungle</option>
              </select>
            </label>
          </div>
          <div className="vl-search__bottom">
            <Segmented
              label="I want to"
              value={f.mode}
              options={[
                { id: "own", label: "Own" },
                { id: "stay", label: "Stay" },
              ]}
              onChange={(v) => set("mode", v)}
            />
            <div className="vl-chips">
              <Chip on={f.setting === "any" && !f.one} onClick={() => setF((p) => ({ ...p, setting: "any", one: false }))}>All</Chip>
              <Chip on={f.setting === "riverside"} onClick={() => set("setting", f.setting === "riverside" ? "any" : "riverside")}>Riverside</Chip>
              <Chip on={f.setting === "garden"} onClick={() => set("setting", f.setting === "garden" ? "any" : "garden")}>Garden &amp; jungle</Chip>
              <Chip on={f.one} onClick={() => set("one", !f.one)}>One-of-one</Chip>
            </div>
            <button type="button" className="btn vl-find" onClick={() => scrollTo(resultsRef.current)}>
              Find villas · {results.length}
            </button>
          </div>
        </section>

        {/* ========== HEADING ========== */}
        <section className="vl-head">
          <h2 className="section-title" data-split>
            <SplitLines lines={["Find the villa", <em key="e">made for you</em>]} />
          </h2>
          <p data-fade>Filter by bedrooms, setting and budget - villas are released for ownership ahead of opening in 2027.</p>
        </section>

        {/* ========== RESULTS ========== */}
        <section className="vl-body" ref={resultsRef}>
          <aside className="vl-aside">{panel}</aside>

          <div className="vl-main">
            <button type="button" className="vl-filters-btn" onClick={() => setDrawer(true)}>
              Filters{nActive ? ` (${nActive})` : ""} · {plural(results.length, "villa")}
            </button>

            {featured ? (
              <>
                {/* Featured villa */}
                <div className="vl-feat" ref={featuredRef}>
                  <div className="vl-feat__media">
                    <button type="button" className="vl-feat__main" onClick={() => setLightbox(true)} aria-label={`Open ${featured.name} gallery`}>
                      <img key={gallery[shot]} src={gallery[shot]} alt={featured.name} />
                    </button>
                    <div className="vl-feat__thumbs">
                      {gallery.slice(1, 4).map((g, k) => (
                        <button type="button" key={g} className={shot === k + 1 ? "is-on" : ""} onClick={() => setShot(k + 1)} aria-label={`Show image ${k + 2}`}>
                          <img src={g} alt="" loading="lazy" />
                          {k === 2 && gallery.length > 4 && (
                            <span
                              className="vl-feat__all"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLightbox(true);
                              }}
                            >
                              View all {gallery.length}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="vl-feat__info">
                    <div className="vl-feat__price">
                      {stay ? (
                        <>
                          <span className="vl-feat__big">Opening 2027</span>
                          <span className="vl-feat__sub">Reservations are not yet open</span>
                        </>
                      ) : (
                        <>
                          <span className="vl-feat__big">{featured.price}</span>
                          <span className="vl-feat__sub">
                            {featured.units === 1 ? "A one-of-one residence" : `Limited to ${featured.units} residences`}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="vl-feat__specs">
                      <span><b>{featured.sqm}</b> m²</span>
                      <span><b>{featured.beds}</b> {featured.beds === 1 ? "bed" : "beds"}</span>
                      <span><b>{featured.baths}</b> baths</span>
                      <span><b>{featured.sqft?.toLocaleString("en-US")}</b> sq ft</span>
                    </div>
                    <div className="vl-feat__cta">
                      {stay ? (
                        <a href="/#waitlist" className="btn">Join the waitlist</a>
                      ) : (
                        <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`Enquiry: ${featured.name}`)}`} className="btn">
                          Enquire to own
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="vl-feat__about">
                    <div className="vl-feat__name">
                      <h3>{featured.name}</h3>
                      <span className="vl-tag">{featured.setting === "riverside" ? "Riverside" : "Garden & jungle"}</span>
                    </div>
                    <p>{featured.desc}</p>
                    <ul className="vl-feat__list">
                      {featured.feats.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Toolbar */}
                <div className="vl-toolbar">
                  <label className="vl-sort">
                    <span>Sort by</span>
                    <select value={f.sort} onChange={(e) => set("sort", e.target.value as Sort)}>
                      {SORTS.filter((s) => !(stay && s.id.startsWith("price"))).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="vl-views" role="radiogroup" aria-label="Layout">
                    <button type="button" role="radio" aria-checked={view === "grid"} className={view === "grid" ? "is-on" : ""} onClick={() => setView("grid")} aria-label="Grid view">
                      <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="6" height="6" rx="1.5" /><rect x="9" y="1" width="6" height="6" rx="1.5" /><rect x="1" y="9" width="6" height="6" rx="1.5" /><rect x="9" y="9" width="6" height="6" rx="1.5" /></svg>
                    </button>
                    <button type="button" role="radio" aria-checked={view === "list"} className={view === "list" ? "is-on" : ""} onClick={() => setView("list")} aria-label="List view">
                      <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="2" width="14" height="2.5" rx="1" /><rect x="1" y="6.75" width="14" height="2.5" rx="1" /><rect x="1" y="11.5" width="14" height="2.5" rx="1" /></svg>
                    </button>
                  </div>
                  {pages > 1 && (
                    <div className="vl-pages" aria-label="Pages">
                      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                        <button type="button" key={n} className={page === n ? "is-on" : ""} aria-current={page === n ? "page" : undefined} onClick={() => setPage(n)}>
                          {n}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Cards */}
                <div className={`vl-grid vl-grid--${view}`} key={`${toQuery(f)}|${page}|${view}`}>
                  {shown.map((v, i) => (
                    <article
                      key={v.id}
                      className={`vl-card${v.id === featured.id ? " is-current" : ""}`}
                      style={{ animationDelay: `${i * 0.06}s` }}
                      onClick={() => pickVilla(v.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          pickVilla(v.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Show ${v.name}`}
                    >
                      <div className="vl-card__img">
                        <img src={v.img} alt={v.name} loading="lazy" />
                        <span className="vl-tag">{plural(v.beds, "bedroom")}</span>
                        {v.units === 1 && <span className="vl-tag vl-tag--gold">One-of-one</span>}
                      </div>
                      <div className="vl-card__body">
                        <div className="vl-card__price">{stay ? "Opening 2027" : `From ${v.price}`}</div>
                        <h3>{v.name}</h3>
                        <p>{v.feat}</p>
                        <div className="vl-card__specs">
                          <span>{v.sqm} m²</span>
                          <span>{v.beds} bd</span>
                          <span>{v.baths} ba</span>
                          <span>{v.setting === "riverside" ? "Riverside" : "Garden"}</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {pages > 1 && (
                  <div className="vl-pages vl-pages--bottom">
                    {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                      <button
                        type="button"
                        key={n}
                        className={page === n ? "is-on" : ""}
                        onClick={() => {
                          setPage(n);
                          scrollTo(resultsRef.current);
                        }}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="vl-empty">
                <h3>No villas match those filters</h3>
                <p>Try widening the price range or choosing more bedroom options.</p>
                <button type="button" className="btn" onClick={reset}>
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ========== CTA ========== */}
        <section className="cta">
          <div className="cta__bg">
            <img src="/img/clubhouse-g2.jpg" alt="" data-parallax="-15" />
          </div>
          <div className="cta__content">
            <h2 className="cta__title" data-split>
              <SplitLines lines={["Own your place", <em key="e">in the jungle</em>]} />
            </h2>
            <p className="cta__lede" data-fade>
              Request the investment brochure - full specifications, unit schedule, projected returns and payment structure.
            </p>
            <div className="story-cta__actions" data-fade>
              <a href="/#invest" className="btn btn--light">
                Investment details
              </a>
              <a href={`mailto:${EMAIL}`} className="link-line">
                {EMAIL}
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* ========== MOBILE FILTER DRAWER ========== */}
      <div className={`vl-drawer${drawer ? " is-open" : ""}`} aria-hidden={!drawer} data-lenis-prevent>
        <div className="vl-drawer__scrim" onClick={() => setDrawer(false)}></div>
        <div className="vl-drawer__card" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="vl-drawer__head">
            <h3>Filters</h3>
            <button type="button" className="modal__close" aria-label="Close filters" onClick={() => setDrawer(false)}>
              ×
            </button>
          </div>
          {panel}
          <button
            type="button"
            className="btn vl-drawer__go"
            onClick={() => {
              setDrawer(false);
              setTimeout(() => scrollTo(resultsRef.current), 50);
            }}
          >
            Show {plural(results.length, "villa")}
          </button>
        </div>
      </div>

      {/* ========== GALLERY LIGHTBOX ========== */}
      {featured && (
        <div className={`modal vl-lightbox${lightbox ? " is-open" : ""}`} aria-hidden={!lightbox} data-lenis-prevent>
          <div className="modal__scrim" onClick={() => setLightbox(false)}></div>
          <div className="vl-lightbox__card" role="dialog" aria-modal="true" aria-label={`${featured.name} gallery`}>
            <button type="button" className="modal__close" aria-label="Close" onClick={() => setLightbox(false)}>
              ×
            </button>
            <img key={gallery[shot]} src={gallery[shot]} alt={featured.name} />
            <div className="vl-lightbox__bar">
              <span>
                {featured.name} · {shot + 1} / {gallery.length}
              </span>
              {gallery.length > 1 && (
                <div className="vm__nav">
                  <button aria-label="Previous image" onClick={() => setShot((s) => (s - 1 + gallery.length) % gallery.length)}>←</button>
                  <button aria-label="Next image" onClick={() => setShot((s) => (s + 1) % gallery.length)}>→</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
