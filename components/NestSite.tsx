"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { VILLAS } from "@/lib/villas";
import { createLenis, listeners, magneticButtons, scrollToTarget, sharedReveals, useAnchorScroll } from "@/lib/motion";
import { SplitLines, Words } from "@/components/Text";
import { EMAIL, SiteFooter, SiteHeader } from "@/components/SiteChrome";

type Kind = "stay" | "invest";

const CLUBHOUSE = VILLAS.findIndex((v) => v.clubhouse);
const HOMES = VILLAS.map((v, i) => ({ v, i })).filter(({ v }) => !v.clubhouse);
const plural = (n: number) => (n > 1 ? "s" : "");
const pad2 = (n: number) => String(n).padStart(2, "0");

const AMENITIES = [
  { title: "Clubhouse", desc: "A refined social hub for relaxing, meeting and unwinding", img: "/img/clubhouse-g5.jpg" },
  { title: "Infinity Pool", desc: "A communal edge pool overlooking the landscape", img: "/img/clubhouse-g4.jpg" },
  { title: "Fitness Centre", desc: "Fully equipped gym with natural ventilation", img: "/img/clubhouse-g3.jpg" },
  { title: "Yoga Shala", desc: "An open-air pavilion for morning practice", img: "/img/amen-pavilion.jpg" },
  { title: "Restaurant", desc: "Farm-to-table dining within the development", img: "/img/clubhouse-g2.jpg" },
  { title: "Tropical Gardens", desc: "Landscaped gardens and shaded walking paths", img: "/img/clubhouse.jpg" },
];

const DISTANCES = [
  { n: 15, u: "min", place: "Canggu" },
  { n: 20, u: "min", place: "Tanah Lot" },
  { n: 25, u: "min", place: "Seminyak" },
  { n: 1, u: "hr", place: "Airport" },
];

/* Send a lead to /api/leads (fire-and-forget) */
function postLead(form: HTMLFormElement) {
  try {
    const fd = new FormData(form);
    const code = (fd.get("areacode") || "").toString().trim();
    if (code) {
      fd.set("phone", `${code} ${(fd.get("phone") || "").toString().trim()}`.trim());
      fd.delete("areacode");
    }
    fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(fd as unknown as Record<string, string>).toString(),
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}

/* Name, email, phone, interest - shared by the waitlist section and the modal */
function LeadFields({ source, interest, onInterest }: { source: string; interest?: string; onInterest?: (v: string) => void }) {
  return (
    <>
      <input type="hidden" name="source" value={source} />
      <div className="hp" aria-hidden="true">
        <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="text" name="name" placeholder="Full name" required />
      <input type="email" name="email" placeholder="Email address" required />
      <input className="cta__code" type="tel" name="areacode" placeholder="+44" required />
      <input className="cta__phone" type="tel" name="phone" placeholder="Phone number" required />
      {onInterest ? (
        <select name="interest" value={interest} onChange={(e) => onInterest(e.target.value)}>
          <option value="stay">I&apos;d like to stay at The Nest</option>
          <option value="invest">I&apos;d like to invest in a villa</option>
          <option value="both">Both - staying and investing</option>
        </select>
      ) : (
        <select name="interest" defaultValue="" required>
          <option value="" disabled>
            Interest
          </option>
          <option value="stay">Staying at The Nest</option>
          <option value="invest">Investing in a villa</option>
          <option value="both">Both</option>
        </select>
      )}
    </>
  );
}

export default function NestSite() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [wlSent, setWlSent] = useState(false);

  const [wOpen, setWOpen] = useState(false);
  const [wKind, setWKind] = useState<Kind>("stay");
  const [wInterest, setWInterest] = useState("stay");
  const [wDone, setWDone] = useState(false);

  const [vOpen, setVOpen] = useState(false);
  const [vIndex, setVIndex] = useState(0);
  const [gIdx, setGIdx] = useState(0);

  const villa = VILLAS[vIndex];
  const gallery = villa.gallery && villa.gallery.length ? villa.gallery : [villa.img];
  const isClub = !!villa.clubhouse;

  const openVilla = (i: number) => {
    const v = VILLAS[i];
    (v.gallery || []).forEach((src) => {
      const im = new Image();
      im.src = src;
    });
    setVIndex(i);
    setGIdx(0);
    setVOpen(true);
  };
  const openWaitlist = (kind: Kind) => {
    setWKind(kind);
    setWInterest(kind);
    setWDone(false);
    setWOpen(true);
  };
  /* ---------- body + scroll lock ---------- */
  useEffect(() => {
    const locked = wOpen || vOpen;
    document.body.style.overflow = locked ? "hidden" : "";
    const l = lenisRef.current;
    if (l) {
      if (locked) l.stop();
      else l.start();
    }
  }, [wOpen, vOpen]);

  /* ---------- keyboard ---------- */
  const keys = useRef({ vOpen, len: gallery.length });
  keys.current = { vOpen, len: gallery.length };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setWOpen(false);
        setVOpen(false);
      }
      const k = keys.current;
      if (k.vOpen && k.len > 1) {
        if (e.key === "ArrowRight") setGIdx((g) => (g + 1) % k.len);
        if (e.key === "ArrowLeft") setGIdx((g) => (g - 1 + k.len) % k.len);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useAnchorScroll(lenisRef);

  /* ---------- animations (GSAP + ScrollTrigger + Lenis) ---------- */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const canHover = window.matchMedia("(hover: hover)").matches;
    const { on, off } = listeners();
    const stopLenis = createLenis(lenisRef);
    const lenis = lenisRef.current;
    lenis?.stop();

    /* Arriving from another page with a #section in the URL */
    const hash = window.location.hash;
    if (hash) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
    }
    document.body.classList.add("is-loading");

    const ctx = gsap.context(() => {
      const q = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);

      /* Hero: pin, grow card to full screen, reveal overlay */
      gsap
        .timeline({
          scrollTrigger: { trigger: ".hero", pin: ".hero__pin", start: "top top", end: "+=180%", scrub: 1.2, anticipatePin: 1 },
        })
        .to(".hero__title", { yPercent: -60, opacity: 0, ease: "power1.in", duration: 0.9 }, 0)
        .to(".hero__eyebrow", { opacity: 0, duration: 0.4 }, 0)
        .to(".hero__card", { width: "100vw", height: "100vh", ease: "power2.inOut", duration: 1.6 }, 0)
        .to(".hero__img", { scale: 1, ease: "none", duration: 1.6 }, 0)
        .to(".hero__pin", { paddingBottom: 0, ease: "power2.inOut", duration: 1.6 }, 0)
        .to(".hero__shade", { opacity: 1, duration: 0.8 }, 0.9)
        .to(".hero__overlay", { autoAlpha: 1, duration: 0.6 }, 1.2)
        .from(".hero__overlay > *", { y: 40, opacity: 0, stagger: 0.15, duration: 0.6 }, 1.2)
        .to({}, { duration: 0.6 });

      sharedReveals();

      /* Amenity rows slide in */
      gsap.from(".service", { y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".services__list", start: "top 85%" } });

      /* Amenities: floating image follows cursor */
      const float = q(".services__float");
      const floatImg = float?.querySelector("img");
      if (float && floatImg && canHover) {
        const xTo = gsap.quickTo(float, "x", { duration: 0.6, ease: "power3" });
        const yTo = gsap.quickTo(float, "y", { duration: 0.6, ease: "power3" });
        document.querySelectorAll<HTMLElement>(".service").forEach((row) => {
          on(row, "mouseenter", () => {
            floatImg.src = row.dataset.img || "";
            gsap.to(float, { opacity: 1, scale: 1, rotate: gsap.utils.random(-6, 6), duration: 0.5, ease: "power3.out" });
          });
          on(row, "mouseleave", () => gsap.to(float, { opacity: 0, scale: 0.6, duration: 0.4, ease: "power3.in" }));
          on(row, "mousemove", (e) => {
            xTo(e.clientX - 150);
            yTo(e.clientY - 190);
          });
        });
      }

      /* Villas: pinned horizontal gallery (desktop) */
      const mm = gsap.matchMedia();
      mm.add("(min-width: 961px)", () => {
        const track = q(".projects__track")!;
        const current = q(".projects__current")!;
        const items = track.querySelectorAll<HTMLElement>(".project");
        const head = q(".projects__head")!;
        const dist = () => track.scrollWidth - window.innerWidth + head.offsetWidth;
        const tween = gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: ".projects",
            pin: ".projects__pin",
            start: "top top",
            end: () => "+=" + dist(),
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const i = Math.min(items.length, Math.floor(self.progress * items.length) + 1);
              current.textContent = pad2(i);
            },
          },
        });
        items.forEach((p) => {
          gsap.fromTo(
            p.querySelector("img"),
            { xPercent: -8 },
            { xPercent: 8, ease: "none", scrollTrigger: { trigger: p, containerAnimation: tween, start: "left right", end: "right left", scrub: true } }
          );
        });
      });

      /* Feature frame expands to full screen */
      gsap
        .timeline({ scrollTrigger: { trigger: ".feature", start: "top 80%", end: "center center", scrub: 1 } })
        .fromTo(".feature__frame", { clipPath: "inset(12% 14% 12% 14%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" })
        .to(".feature__img", { scale: 1, ease: "none" }, 0);

      /* Marquee, faster with scroll velocity */
      const loop = gsap.to(".marquee__track", { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
      ScrollTrigger.create({
        trigger: ".marquee",
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300);
          gsap.to(loop, { timeScale: 1 + Math.abs(v), duration: 0.2, overwrite: true });
          gsap.to(loop, { timeScale: 1, duration: 1, delay: 0.2 });
        },
      });

      /* "View" cursor on villa cards */
      if (canHover) {
        const c = q(".cursor")!;
        const cx = gsap.quickTo(c, "x", { duration: 0.4, ease: "power3" });
        const cy = gsap.quickTo(c, "y", { duration: 0.4, ease: "power3" });
        on(window, "mousemove", (e) => {
          cx(e.clientX);
          cy(e.clientY);
        });
        document.querySelectorAll<HTMLElement>("[data-cursor]").forEach((el) => {
          on(el, "mouseenter", () => gsap.to(c, { scale: 1, duration: 0.4, ease: "power3.out" }));
          on(el, "mouseleave", () => gsap.to(c, { scale: 0, duration: 0.3 }));
          on(el, "click", () => gsap.to(c, { scale: 0, duration: 0.2 }));
        });

      }
      magneticButtons(on);

      /* Page-load intro */
      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => {
            document.body.classList.remove("is-loading");
            if (lenis) lenis.start();
            ScrollTrigger.refresh();
            if (hash && document.querySelector(hash)) scrollToTarget(lenis, hash, true);
          },
        })
        .from(".header", { opacity: 0, y: -16, duration: 1, clearProps: "transform,opacity" }, 0.2)
        .to(".hero__card", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" }, 0.3)
        .to(".hero__img", { scale: 1.08, duration: 2.2, ease: "expo.out" }, 0.6)
        .from(".hero__title .line > span", { yPercent: 110, duration: 1.4, stagger: 0.12, ease: "expo.out" }, 1.0)
        .from(".hero__eyebrow", { opacity: 0, y: 12, duration: 1 }, 1.3);
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      off();
      ctx.revert();
      stopLenis();
      document.body.classList.remove("is-loading");
    };
  }, []);

  const wlSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    postLead(e.currentTarget);
    setWlSent(true);
  };
  const mSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    postLead(e.currentTarget);
    setWDone(true);
  };

  return (
    <div ref={root}>
      {/* ========== CURSOR ========== */}
      <div className="cursor" aria-hidden="true">
        <span className="cursor__label">View</span>
      </div>

      <SiteHeader home onBook={() => openWaitlist("stay")} />

      <main id="top">
        {/* ========== HERO ========== */}
        <section className="hero">
          <div className="hero__pin">
            <div className="hero__text">
              <p className="eyebrow hero__eyebrow">Opening 2027 · Buwit, Tabanan, Bali</p>
              <h1 className="hero__title">
                <span className="line">
                  <span>
                    A return to <em>what matters</em>
                  </span>
                </span>
              </h1>
            </div>
            <div className="hero__card">
              <img src="/img/hero-jungle.jpg" alt="Aerial view of rice terraces and jungle in Buwit, Tabanan" className="hero__img" />
              <div className="hero__shade"></div>
              <div className="hero__overlay">
                <p className="hero__tag">
                  Opening 2027
                  <br />
                  Reservations are not yet open
                </p>
                <p className="hero__lede">A private villa sanctuary for slow, intentional living - Buwit · Tabanan · Bali.</p>
                <a href="#about" className="hero__scroll">
                  <span>Discover The Nest</span>
                  <i></i>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ========== INTRO STATEMENT ========== */}
        <section className="intro" id="about">
          <h2 className="intro__statement" data-words>
            <Words text="The Nest is more than a collection of homes. It is a philosophy of living - one that prioritises calm over chaos, space over density, and connection to nature over disconnection from it." />
          </h2>
        </section>

        {/* ========== ABOUT ========== */}
        <section className="about">
          <div className="about__col about__col--a">
            <div className="img-reveal">
              <video autoPlay muted loop playsInline preload="metadata" poster="/img/welcome-feature.jpg" data-parallax="-12">
                <source src="/img/welcome-reel.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
          <div className="about__col about__col--b">
            <div className="about__copy" data-fade>
              <p>
                Set within Buwit&apos;s serene pocket of rice fields and river jungle, each villa offers seamless indoor-outdoor
                flow, thoughtful architecture, and the kind of privacy and tranquillity increasingly rare in Bali.
              </p>
              <ul className="about__list">
                <li>Seamless indoor-outdoor living</li>
                <li>Low-density layouts prioritising privacy</li>
                <li>Nature-integrated architecture</li>
                <li>Thoughtful, timeless design</li>
              </ul>
              <a href="#villas" className="link-arrow">
                Explore the villas <span>→</span>
              </a>
            </div>
            <div className="img-reveal about__small">
              <img src="/img/villa-garden.jpg" alt="The Garden villas wrapped in tropical planting" data-parallax="-8" />
            </div>
          </div>
        </section>

        {/* ========== STATS ========== */}
        <section className="stats">
          <div className="stat">
            <span className="stat__num"><span data-counter="11">11</span></span>
            <span className="stat__label">Villa designs</span>
          </div>
          <div className="stat">
            <span className="stat__num"><span data-counter="60">60</span></span>
            <span className="stat__label">Private residences</span>
          </div>
          <div className="stat">
            <span className="stat__num"><span data-counter="15">15</span><small>min</small></span>
            <span className="stat__label">To Canggu</span>
          </div>
          <div className="stat">
            <span className="stat__num"><span data-counter="20">20</span><small>min</small></span>
            <span className="stat__label">To Tanah Lot</span>
          </div>
        </section>

        {/* ========== VILLAS (pinned horizontal gallery) ========== */}
        <section className="projects" id="villas">
          <div className="projects__pin">
            <div className="projects__head">
              <h2 className="section-title">
                The
                <br />
                <em>villas</em>
              </h2>
              <p className="projects__lede">
                Eleven distinct designs, from hillside lofts to riverside sanctuaries - each with its own character, each made
                for slower days.
              </p>
              <a href="/villas" className="link-arrow projects__all">
                Browse &amp; filter all villas <span>→</span>
              </a>
              <p className="projects__progress">
                <span className="projects__current">01</span> / {pad2(HOMES.length)}
              </p>
            </div>
            <div className="projects__track">
              {HOMES.map(({ v, i }) => (
                <article
                  className="project"
                  data-cursor
                  key={v.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${v.name}`}
                  onClick={() => openVilla(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openVilla(i);
                    }
                  }}
                >
                  <div className="project__img">
                    <span className="project__tag">
                      {v.beds} bedroom{plural(v.beds)}
                    </span>
                    <img src={v.img} alt={v.name} loading="lazy" />
                  </div>
                  <div className="project__meta">
                    <h3>{v.name}</h3>
                    <span>{v.sqm} sqm</span>
                  </div>
                  <div className="project__sub">
                    <span>{v.feat}</span>
                    <b>From {v.price}</b>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ========== FEATURE ========== */}
        <section className="feature">
          <div className="feature__frame">
            <img src="/img/hero-mist.jpg" alt="Mist over the hills and palms of Tabanan" className="feature__img" />
            <div className="feature__overlay">
              <p className="eyebrow eyebrow--light">Not built for speed or spectacle</p>
              <h2 className="feature__title" data-split>
                <SplitLines lines={["A private retreat", <em key="e">within nature</em>]} />
              </h2>
            </div>
          </div>
        </section>

        {/* ========== AMENITIES (hover image reveal) ========== */}
        <section className="services" id="amenities">
          <div className="section-head">
            <h2 className="section-title" data-split>
              <SplitLines lines={["Resort-grade", <em key="e">amenities</em>]} />
            </h2>
            <p className="services__intro" data-fade>
              Thoughtfully designed communal spaces that elevate daily life - shared by residents and guests alike.
            </p>
          </div>
          <ul className="services__list">
            {AMENITIES.map((a, k) => (
              <li className="service" data-img={a.img} key={a.title} onClick={() => openVilla(CLUBHOUSE)}>
                <span className="service__num">{pad2(k + 1)}</span>
                <h3 className="service__title">{a.title}</h3>
                <p className="service__desc">{a.desc}</p>
                <span className="service__arrow">→</span>
              </li>
            ))}
          </ul>
          <div className="services__more">
            <button type="button" className="link-arrow" onClick={() => openVilla(CLUBHOUSE)}>
              Step inside the Clubhouse <span>→</span>
            </button>
          </div>
          <div className="services__float" aria-hidden="true">
            <img src={AMENITIES[0].img} alt="" />
          </div>
        </section>

        {/* ========== SURROUNDS ========== */}
        <section className="surrounds" id="surrounds">
          <div className="section-head">
            <h2 className="section-title" data-split>
              <SplitLines lines={["Buwit,", <em key="e">Tabanan</em>]} />
            </h2>
            <p className="surrounds__lede" data-fade>
              A quiet, emerging pocket near Canggu and Pererenan, Buwit offers what much of Bali can no longer provide - space,
              greenery and calm - while staying connected to beaches, golf, surf and the island&apos;s living culture.
            </p>
          </div>
          <div className="surrounds__imgs">
            <figure>
              <div className="img-reveal">
                <img src="/img/loc-sunset.jpg" alt="Sunset surf at Kedungu beach" data-parallax="-10" />
              </div>
              <figcaption>Kedungu &amp; the west-coast breaks</figcaption>
            </figure>
            <figure>
              <div className="img-reveal">
                <img src="/img/loc-temple.jpg" alt="Balinese temple at dusk" data-parallax="-10" />
              </div>
              <figcaption>Tanah Lot &amp; sacred Bali</figcaption>
            </figure>
          </div>
          <div className="process__grid" data-stagger-group>
            {DISTANCES.map((d) => (
              <div className="step" data-stagger key={d.place}>
                <span className="step__num">
                  {d.n}
                  <small>{d.u}</small>
                </span>
                <h3>{d.place}</h3>
              </div>
            ))}
          </div>
        </section>

        {/* ========== MARQUEE ========== */}
        <section className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {[0, 1].map((r) => (
              <Fragment key={r}>
                <span>Calm</span>
                <i>✦</i>
                <span>Space</span>
                <i>✦</i>
                <span>Greenery</span>
                <i>✦</i>
                <span>Slow living</span>
                <i>✦</i>
              </Fragment>
            ))}
          </div>
        </section>

        {/* ========== INVEST ========== */}
        <section className="invest" id="invest">
          <div className="invest__bg">
            <img src="/img/villa-signature.jpg" alt="" data-parallax="-12" />
          </div>
          <div className="invest__inner">
            <div className="invest__grid">
              <h2 className="section-title" data-split>
                <SplitLines lines={["Own your place", <em key="e">in the jungle</em>]} />
              </h2>
              <p className="invest__copy" data-fade>
                A rare chance to acquire premium Bali real estate inside a design-led growth corridor - before full market
                maturity. Villas are released for ownership ahead of opening, with flexible payment schedules through
                construction.
              </p>
            </div>
            <div className="invest__stats">
              <div className="istat">
                <span className="istat__num">12-17%</span>
                <span className="istat__label">Projected annual ROI</span>
              </div>
              <div className="istat">
                <span className="istat__num">$93.5k</span>
                <span className="istat__label">Villas from</span>
              </div>
              <div className="istat">
                <span className="istat__num"><span data-counter="25">25</span><small>yrs</small></span>
                <span className="istat__label">Lease term</span>
              </div>
              <div className="istat">
                <span className="istat__num"><span data-counter="30">30</span>%</span>
                <span className="istat__label">Down payment</span>
              </div>
            </div>
            <div className="invest__actions" data-fade>
              <button type="button" className="btn btn--light" onClick={() => openWaitlist("invest")}>
                Request the investment brochure
              </button>
              <a href={`mailto:${EMAIL}`} className="link-line">
                Speak to the team
              </a>
            </div>
            <small className="invest__note">
              Projected returns are based on sensitivity modelling at approximately 40% expenses. All pricing and terms are
              indicative.
            </small>
          </div>
        </section>

        {/* ========== WAITLIST ========== */}
        <section className="cta" id="waitlist">
          <div className="cta__bg">
            <img src="/img/clubhouse-g2.jpg" alt="" data-parallax="-15" />
          </div>
          <div className="cta__content">
            <h2 className="cta__title" data-split>
              <SplitLines lines={["Be first", <em key="e">to nest</em>]} />
            </h2>
            <p className="cta__lede" data-fade>
              We are putting the finishing touches on our villas. Leave your details and you will be the first to know when
              reservations open - and the first to choose your dates.
            </p>
            <form className={`cta__form${wlSent ? " is-sent" : ""}`} data-fade onSubmit={wlSubmit}>
              <LeadFields source="waitlist-section" />
              <button type="submit" className="btn btn--light">
                Join the waitlist
              </button>
              <p className="cta__thanks">Thank you - you&apos;re on the list. We&apos;ll be in touch the moment The Nest opens.</p>
            </form>
            <p className="cta__note">
              Prefer to talk? Write to us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>
        </section>
      </main>

      <SiteFooter home />

      {/* ========== VILLA MODAL ========== */}
      <div className={`modal${vOpen ? " is-open" : ""}`} aria-hidden={!vOpen} data-lenis-prevent>
        <div className="modal__scrim" onClick={() => setVOpen(false)}></div>
        <div className="vmodal__card" role="dialog" aria-modal="true" aria-label={villa.name}>
          <button className="modal__close" aria-label="Close" onClick={() => setVOpen(false)}>
            ×
          </button>
          <div className="vm__media">
            <img key={gallery[gIdx]} src={gallery[gIdx]} alt={villa.name} />
            <span className="vm__tag">
              {isClub
                ? "For owners & guests"
                : `${villa.beds} bedroom${plural(villa.beds)} · ${villa.units === 1 ? "one-of-one" : `${villa.units} residences`}`}
            </span>
            {gallery.length > 1 && (
              <>
                <span className="vm__count">
                  {pad2(gIdx + 1)} / {pad2(gallery.length)}
                </span>
                <div className="vm__nav">
                  <button aria-label="Previous image" onClick={() => setGIdx((g) => (g - 1 + gallery.length) % gallery.length)}>
                    ←
                  </button>
                  <button aria-label="Next image" onClick={() => setGIdx((g) => (g + 1) % gallery.length)}>
                    →
                  </button>
                </div>
              </>
            )}
          </div>
          <div className="vm__body">
            <p className="eyebrow">{isClub ? "Shared spaces" : "The villas"}</p>
            <h3>{villa.name}</h3>
            <p className="vm__desc">{villa.desc}</p>
            {!isClub && (
              <div className="vm__specs">
                <div className="vm__spec">
                  <div className="n">{villa.beds}</div>
                  <div className="l">Bedroom{plural(villa.beds)}</div>
                </div>
                <div className="vm__spec">
                  <div className="n">{villa.baths}</div>
                  <div className="l">Bathrooms</div>
                </div>
                <div className="vm__spec">
                  <div className="n">{villa.sqm}</div>
                  <div className="l">Sqm</div>
                </div>
                <div className="vm__spec">
                  <div className="n">{villa.sqft?.toLocaleString("en-US")}</div>
                  <div className="l">Sq ft</div>
                </div>
              </div>
            )}
            <div className="vm__feats">
              {villa.feats.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>
            {!isClub && (
              <div className="vm__own">
                <div>
                  <div className="t">Private ownership</div>
                  <div className="p">From {villa.price}</div>
                  <div className="s">{villa.units === 1 ? "A one-of-one residence" : `Limited to ${villa.units} residences`}</div>
                </div>
                <a href="#invest" className="link-arrow" onClick={() => setVOpen(false)}>
                  Enquire to own <span>→</span>
                </a>
              </div>
            )}
            <button
              type="button"
              className="btn"
              onClick={() => {
                setVOpen(false);
                openWaitlist("stay");
              }}
            >
              {isClub ? "Join the waitlist" : "Book your stay - coming soon"}
            </button>
          </div>
        </div>
      </div>

      {/* ========== WAITLIST / BROCHURE MODAL ========== */}
      <div className={`modal${wOpen ? " is-open" : ""}`} aria-hidden={!wOpen} data-lenis-prevent>
        <div className="modal__scrim" onClick={() => setWOpen(false)}></div>
        <div className="wmodal__card" role="dialog" aria-modal="true" aria-label="Join the waitlist">
          <button className="modal__close" aria-label="Close" onClick={() => setWOpen(false)}>
            ×
          </button>
          {!wDone ? (
            <div>
              <p className="eyebrow eyebrow--light">{wKind === "invest" ? "Investment brochure" : "Reservations opening 2027"}</p>
              <h3>{wKind === "invest" ? "Invest in The Nest" : "The Nest is coming"}</h3>
              <p>
                {wKind === "invest"
                  ? "Request the investment brochure - full specifications, unit schedule, projected returns and payment structure."
                  : "Reservations are not yet open - we are putting the finishing touches on our villas. Join the waitlist and be the first to book when we open."}
              </p>
              <form className="cta__form" onSubmit={mSubmit}>
                <LeadFields source={wKind === "invest" ? "brochure-modal" : "modal"} interest={wInterest} onInterest={setWInterest} />
                <button type="submit" className="btn btn--light">
                  {wKind === "invest" ? "Request the brochure" : "Join the waitlist"}
                </button>
              </form>
            </div>
          ) : (
            <div className="wmodal__done">
              <div className="h">Thank you - you&apos;re on the list.</div>
              <p>We&apos;ll be in touch the moment The Nest opens.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
