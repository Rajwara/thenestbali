"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { VILLAS } from "@/lib/villas";
import type { Villa } from "@/lib/villas";
import { AMENITIES, DISTANCES } from "@/lib/site";
import { createLenis, listeners, magneticButtons, sharedReveals, useAnchorScroll } from "@/lib/motion";
import { SplitLines } from "@/components/Text";
import { EMAIL, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { openBooking } from "@/lib/leads";

const HOMES = VILLAS.filter((v) => !v.clubhouse);
const priceN = (v: Villa) => Number(v.price.replace(/[^0-9]/g, ""));
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
const settingLabel = (v: Villa) => (v.setting === "riverside" ? "Riverside" : "Garden & jungle");
const availability = (v: Villa) => (v.units === 1 ? "A one-of-one residence" : `Limited to ${v.units} residences`);

/* Villas most like this one: same bedrooms, same setting, then closest price */
function similar(v: Villa) {
  return HOMES.filter((h) => h.id !== v.id)
    .map((h) => ({
      h,
      score: (h.beds === v.beds ? 3 : Math.abs(h.beds - v.beds) === 1 ? 1 : 0) + (h.setting === v.setting ? 2 : 0) - Math.abs(priceN(h) - priceN(v)) / 500_000,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.h);
}

export default function VillaDetail({ id }: { id: string }) {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  useAnchorScroll(lenisRef);

  const index = HOMES.findIndex((v) => v.id === id);
  const v = HOMES[index];
  const prev = HOMES[(index - 1 + HOMES.length) % HOMES.length];
  const next = HOMES[(index + 1) % HOMES.length];
  const gallery = v.gallery && v.gallery.length ? v.gallery : [v.img];
  const others = similar(v);
  const enquire = `mailto:${EMAIL}?subject=${encodeURIComponent(`Enquiry: ${v.name} at The Nest`)}`;
  const brochure = `mailto:${EMAIL}?subject=${encodeURIComponent(`Investment brochure: ${v.name}`)}`;

  const [shot, setShot] = useState(0);
  const [open, setOpen] = useState(false);
  const show = (i: number) => {
    setShot(i);
    setOpen(true);
  };

  /* lightbox: lock scroll + keyboard */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const l = lenisRef.current;
    if (l) {
      if (open) l.stop();
      else l.start();
    }
  }, [open]);
  const keys = useRef({ open, len: gallery.length });
  keys.current = { open, len: gallery.length };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = keys.current;
      if (!k.open) return;
      if (e.key === "Escape") setOpen(false);
      if (k.len > 1 && e.key === "ArrowRight") setShot((s) => (s + 1) % k.len);
      if (k.len > 1 && e.key === "ArrowLeft") setShot((s) => (s - 1 + k.len) % k.len);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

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
        .from(".vd-hero__title .split-line > span", { yPercent: 110, duration: 1.3, stagger: 0.1, ease: "expo.out" }, 0.2)
        .from(".vd-hero [data-in]", { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, 0.45)
        .from(".vd-gallery > *", { clipPath: "inset(100% 0 0 0)", duration: 1.3, stagger: 0.08, ease: "expo.inOut" }, 0.5);
    }, root);
    magneticButtons(on);
    return () => {
      off();
      ctx.revert();
      stopLenis();
    };
  }, []);

  return (
    <div ref={root} className="vd">
      <SiteHeader current="villas" />

      <main id="top" className="vl vd">
        {/* ========== HERO ========== */}
        <section className="vd-hero">
          <nav className="vd-crumbs" aria-label="Breadcrumb" data-in>
            <a href="/" className="link-line">Home</a>
            <span>/</span>
            <a href="/villas" className="link-line">Villas</a>
            <span>/</span>
            <span aria-current="page">{v.name}</span>
          </nav>
          <div className="vd-hero__row">
            <div>
              <h1 className="vd-hero__title">
                <SplitLines lines={[v.name]} />
              </h1>
              <div className="vd-hero__tags" data-in>
                <span className="vl-chip is-on">{plural(v.beds, "bedroom")}</span>
                <span className="vl-chip">{settingLabel(v)}</span>
                <span className="vl-chip">{v.units === 1 ? "One-of-one" : `${v.units} residences`}</span>
              </div>
              <p className="vd-hero__feat" data-in>{v.feat}</p>
            </div>
            <div className="vd-hero__price" data-in>
              <span className="vd-hero__from">Private ownership from</span>
              <span className="vd-hero__big">{v.price}</span>
              <div className="vd-hero__actions">
                <a href={enquire} className="btn">Enquire to own</a>
                <button type="button" className="vl-chip" onClick={() => openBooking(v.id)}>Check availability to stay</button>
              </div>
            </div>
          </div>
        </section>

        {/* ========== GALLERY ========== */}
        <section className={`vd-gallery vd-gallery--${Math.min(gallery.length, 5)}`} aria-label={`${v.name} photos`}>
          {gallery.slice(0, 5).map((g, i) => (
            <button type="button" key={g} className="vd-gallery__item" onClick={() => show(i)} aria-label={`Open photo ${i + 1} of ${gallery.length}`}>
              <img src={g} alt={i === 0 ? v.name : ""} loading={i === 0 ? "eager" : "lazy"} />
              {i === Math.min(gallery.length, 5) - 1 && gallery.length > 1 && (
                <span className="vd-gallery__all">View all {gallery.length} photos</span>
              )}
            </button>
          ))}
        </section>
        {gallery.length > 1 && (
          <button type="button" className="vd-gallery__mobile" onClick={() => show(0)}>
            View all {gallery.length} photos
          </button>
        )}

        {/* ========== KEY FACTS ========== */}
        <section className="vd-facts" data-stagger-group>
          {[
            { n: v.beds, l: v.beds === 1 ? "Bedroom" : "Bedrooms" },
            { n: v.baths, l: "Bathrooms" },
            { n: v.sqm, l: "m² living" },
            { n: v.sqft?.toLocaleString("en-US"), l: "sq ft" },
            { n: v.units, l: v.units === 1 ? "Residence" : "Residences" },
          ].map((s) => (
            <div className="vd-fact" data-stagger key={s.l}>
              <span className="vd-fact__n">{s.n}</span>
              <span className="vd-fact__l">{s.l}</span>
            </div>
          ))}
        </section>

        {/* ========== ABOUT + STICKY CARD ========== */}
        <section className="vd-body">
          <div className="vd-main">
            <div className="vd-block">
              <h2 className="vd-h2" data-split>
                <SplitLines lines={["About this", <em key="e">villa</em>]} />
              </h2>
              <p className="vd-desc" data-fade>{v.desc}</p>
              <ul className="vl-feat__list vd-list" data-fade>
                {v.feats.map((x) => (
                  <li key={x}>{x}</li>
                ))}
                <li>Access to all shared amenities</li>
              </ul>
            </div>

            <div className="vd-block" id="ownership">
              <h2 className="vd-h2" data-split>
                <SplitLines lines={["Ownership", <em key="e">at a glance</em>]} />
              </h2>
              <p className="vd-desc" data-fade>
                Villas are released for ownership ahead of opening, with flexible payment schedules through construction.
              </p>
              <div className="vd-own" data-stagger-group>
                <div data-stagger><b>{v.price}</b><span>Price from</span></div>
                <div data-stagger><b>30%</b><span>Down payment</span></div>
                <div data-stagger><b>25 yrs</b><span>Lease term</span></div>
                <div data-stagger><b>12-17%</b><span>Projected annual ROI</span></div>
              </div>
              <small className="vd-small">
                Projected returns are based on sensitivity modelling at approximately 40% expenses. All pricing and terms are indicative.
              </small>
            </div>

            <div className="vd-block">
              <h2 className="vd-h2" data-split>
                <SplitLines lines={["Shared", <em key="e">amenities</em>]} />
              </h2>
              <div className="vd-amen" data-stagger-group>
                {AMENITIES.map((a) => (
                  <div className="vd-amen__item" data-stagger key={a.title}>
                    <img src={a.img} alt="" loading="lazy" />
                    <div>
                      <h3>{a.title}</h3>
                      <p>{a.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="vd-block">
              <h2 className="vd-h2" data-split>
                <SplitLines lines={["Buwit,", <em key="e">Tabanan</em>]} />
              </h2>
              <p className="vd-desc" data-fade>
                A quiet, emerging pocket near Canggu and Pererenan - space, greenery and calm, while staying connected to beaches,
                golf, surf and the island&apos;s living culture.
              </p>
              <div className="vd-dist" data-stagger-group>
                {DISTANCES.map((d) => (
                  <div data-stagger key={d.place}>
                    <b>
                      {d.n}
                      <small>{d.u}</small>
                    </b>
                    <span>{d.place}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="vd-aside">
            <div className="vd-card">
              <span className="vd-card__eyebrow">{v.name}</span>
              <span className="vd-card__price">{v.price}</span>
              <span className="vd-card__sub">{availability(v)}</span>
              <ul className="vd-card__specs">
                <li><span>Bedrooms</span><b>{v.beds}</b></li>
                <li><span>Bathrooms</span><b>{v.baths}</b></li>
                <li><span>Living space</span><b>{v.sqm} m²</b></li>
                <li><span>Setting</span><b>{settingLabel(v)}</b></li>
              </ul>
              <a href={enquire} className="btn vd-card__btn">Enquire to own</a>
              <button type="button" className="btn btn--outline vd-card__btn" onClick={() => openBooking(v.id)}>Check availability to stay</button>
              <a href={brochure} className="vd-card__link">Request the investment brochure</a>
              <p className="vd-card__note">
                Sales &amp; enquiries by ROAM International
                <br />
                <a href={`mailto:${EMAIL}`} className="link-line">{EMAIL}</a>
              </p>
            </div>
          </aside>
        </section>

        {/* ========== MORE VILLAS ========== */}
        <section className="vd-more">
          <div className="vd-more__head">
            <h2 className="section-title" data-split>
              <SplitLines lines={["You may", <em key="e">also like</em>]} />
            </h2>
            <a href="/villas" className="link-arrow" data-fade>
              View all villas <span>→</span>
            </a>
          </div>
          <div className="vl-grid vl-grid--grid vd-more__grid">
            {others.map((o, i) => (
              <a key={o.id} href={`/villas/${o.id}`} className="vl-card" style={{ animationDelay: `${i * 0.06}s` }}>
                <div className="vl-card__img">
                  <img src={o.img} alt={o.name} loading="lazy" />
                  <span className="vl-tag">{plural(o.beds, "bedroom")}</span>
                  {o.units === 1 && <span className="vl-tag vl-tag--gold">One-of-one</span>}
                </div>
                <div className="vl-card__body">
                  <div className="vl-card__price">From {o.price}</div>
                  <h3>{o.name}</h3>
                  <p>{o.feat}</p>
                  <div className="vl-card__specs">
                    <span>{o.sqm} m²</span>
                    <span>{o.beds} bd</span>
                    <span>{o.baths} ba</span>
                    <span>{o.setting === "riverside" ? "Riverside" : "Garden"}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
          <nav className="vd-pn" aria-label="Previous and next villa">
            <a href={`/villas/${prev.id}`} className="vd-pn__link">
              <span>← Previous villa</span>
              <b>{prev.name}</b>
            </a>
            <a href={`/villas/${next.id}`} className="vd-pn__link vd-pn__link--next">
              <span>Next villa →</span>
              <b>{next.name}</b>
            </a>
          </nav>
        </section>

        {/* ========== CTA ========== */}
        <section className="cta">
          <div className="cta__bg">
            <img src={gallery[Math.min(1, gallery.length - 1)]} alt="" data-parallax="-15" />
          </div>
          <div className="cta__content">
            <h2 className="cta__title" data-split>
              <SplitLines lines={["Make it", <em key="e">yours</em>]} />
            </h2>
            <p className="cta__lede" data-fade>
              {availability(v)}. Speak to the team about {v.name}, or join the waitlist to be first to book a stay when The Nest opens
              in 2027.
            </p>
            <div className="story-cta__actions" data-fade>
              <a href={enquire} className="btn btn--light">Enquire to own</a>
              <a href="/#waitlist" className="link-line">Join the waitlist</a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* ========== MOBILE ENQUIRE BAR ========== */}
      <div className="vd-bar">
        <div>
          <b>{v.price}</b>
          <span>{v.name}</span>
        </div>
        <a href={enquire} className="btn btn--small">Enquire</a>
      </div>

      {/* ========== LIGHTBOX ========== */}
      <div className={`modal vl-lightbox${open ? " is-open" : ""}`} aria-hidden={!open} data-lenis-prevent>
        <div className="modal__scrim" onClick={() => setOpen(false)}></div>
        <div className="vl-lightbox__card" role="dialog" aria-modal="true" aria-label={`${v.name} gallery`}>
          <button type="button" className="modal__close" aria-label="Close" onClick={() => setOpen(false)}>
            ×
          </button>
          <img key={gallery[shot]} src={gallery[shot]} alt={v.name} />
          <div className="vl-lightbox__bar">
            <span>
              {v.name} · {shot + 1} / {gallery.length}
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
    </div>
  );
}
