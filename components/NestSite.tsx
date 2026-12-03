"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { VILLAS } from "@/lib/villas";

type Kind = "stay" | "invest";

const CLUBHOUSE = VILLAS.findIndex((v) => v.clubhouse);
const HOMES = VILLAS.map((v, i) => ({ v, i })).filter(({ v }) => !v.clubhouse);
const EMAIL = "info@roaminternational.com";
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

/* Heading split into masked lines (animated by [data-split]) */
function SplitLines({ lines }: { lines: ReactNode[] }) {
  return (
    <>
      {lines.map((l, i) => (
        <span className="split-line" key={i}>
          <span>{l}</span>
        </span>
      ))}
    </>
  );
}

/* Paragraph split into words (highlighted on scroll by [data-words]) */
function Words({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="word">{w}</span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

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

  const [menuOpen, setMenuOpen] = useState(false);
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
  const scrollToId = (id: string) => {
    const el = id === "#top" ? 0 : document.querySelector<HTMLElement>(id);
    if (el === null) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: 0 });
    else window.scrollTo({ top: el === 0 ? 0 : el.offsetTop, behavior: "smooth" });
  };

  /* ---------- body + scroll lock ---------- */
  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
  }, [menuOpen]);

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
        setMenuOpen(false);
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

  /* ---------- in-page anchor links (smooth via Lenis) ---------- */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href") || "";
      if (id !== "#top" && !document.querySelector(id)) return;
      e.preventDefault();
      setMenuOpen(false);
      scrollToId(id);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  /* ---------- animations (GSAP + ScrollTrigger + Lenis) ---------- */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canHover = window.matchMedia("(hover: hover)").matches;
    const cleanups: (() => void)[] = [];
    const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Window, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(ev, fn as EventListener);
      cleanups.push(() => el.removeEventListener(ev, fn as EventListener));
    };

    /* Smooth scroll */
    let lenis: Lenis | null = null;
    let lenisTick: ((t: number) => void) | null = null;
    if (!reduceMotion) {
      lenis = new Lenis({ duration: 1.2, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      lenisTick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(lenisTick);
      gsap.ticker.lagSmoothing(0);
      lenis.stop();
      lenisRef.current = lenis;
    }
    document.body.classList.add("is-loading");

    const ctx = gsap.context(() => {
      const q = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);

      /* Header hide / show */
      const h = q(".header")!;
      let last = 0;
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const y = self.scroll();
          h.classList.toggle("is-scrolled", y > 40);
          h.classList.toggle("is-hidden", y > last && y > 400 && !document.body.classList.contains("menu-open"));
          last = y;
        },
      });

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

      /* Fade up */
      gsap.utils.toArray<HTMLElement>("[data-fade]").forEach((el) => {
        gsap.from(el, { y: 50, opacity: 0, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%" } });
      });

      /* Headings line by line */
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        gsap.from(el.querySelectorAll(".split-line > span"), {
          yPercent: 110,
          duration: 1.2,
          stagger: 0.1,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });

      /* Word-by-word highlight */
      gsap.utils.toArray<HTMLElement>("[data-words]").forEach((el) => {
        gsap.to(el.querySelectorAll(".word"), {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
        });
      });

      /* Image curtain reveal */
      gsap.utils.toArray<HTMLElement>(".img-reveal").forEach((wrap) => {
        const media = wrap.querySelector("img, video");
        const tl = gsap.timeline({ scrollTrigger: { trigger: wrap, start: "top 85%" } });
        tl.to(wrap, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut" });
        if (media) tl.to(media, { scale: 1.05, duration: 1.8, ease: "expo.out" }, 0.2);
      });

      /* Parallax */
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amt = parseFloat(el.dataset.parallax || "") || -10;
        gsap.fromTo(
          el,
          { yPercent: -amt / 2 },
          { yPercent: amt / 2, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }
        );
      });

      /* Staggered cards */
      gsap.utils.toArray<HTMLElement>("[data-stagger-group]").forEach((group) => {
        gsap.from(group.querySelectorAll("[data-stagger]"), {
          y: 60,
          opacity: 0,
          duration: 1.1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: group, start: "top 80%" },
        });
      });

      /* Amenity rows slide in */
      gsap.from(".service", { y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".services__list", start: "top 85%" } });

      /* Counters */
      gsap.utils.toArray<HTMLElement>("[data-counter]").forEach((el) => {
        const end = +(el.dataset.counter || 0);
        const o = { v: 0 };
        el.textContent = "0";
        gsap.to(o, {
          v: end,
          duration: 2,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
          onUpdate: () => {
            el.textContent = String(Math.round(o.v));
          },
        });
      });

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

        /* Magnetic buttons */
        document.querySelectorAll<HTMLElement>(".btn").forEach((b) => {
          on(b, "mousemove", (e) => {
            const r = b.getBoundingClientRect();
            gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4 });
          });
          on(b, "mouseleave", () => gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, .4)" }));
        });
      }

      /* Footer big text rise */
      gsap.from(".footer__big", {
        yPercent: 60,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true },
      });

      /* Page-load intro */
      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => {
            document.body.classList.remove("is-loading");
            if (lenis) lenis.start();
            ScrollTrigger.refresh();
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
      cleanups.forEach((f) => f());
      ctx.revert();
      if (lenisTick) gsap.ticker.remove(lenisTick);
      lenis?.destroy();
      lenisRef.current = null;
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

      {/* ========== HEADER ========== */}
      <header className="header">
        <a href="#top" className="header__logo" aria-label="The Nest - back to top">
          <img src="/img/logo-forest.png" alt="The Nest" />
        </a>
        <nav className="header__nav">
          <a href="#about" className="link-line">The Nest</a>
          <a href="#villas" className="link-line">Villas</a>
          <a href="#amenities" className="link-line">Amenities</a>
          <a href="#surrounds" className="link-line">Surrounds</a>
          <a href="#invest" className="link-line">Invest</a>
        </nav>
        <button type="button" className="btn btn--small" onClick={() => openWaitlist("stay")}>
          Book your stay
        </button>
        <button className="header__burger" aria-label="Open menu" onClick={() => setMenuOpen((o) => !o)}>
          <span></span>
          <span></span>
        </button>
      </header>

      {/* ========== MOBILE MENU ========== */}
      <div className="menu" aria-hidden={!menuOpen}>
        <img className="menu__logo" src="/img/logo-cream.png" alt="" />
        <nav className="menu__nav">
          <a href="#about">The Nest</a>
          <a href="#villas">Villas</a>
          <a href="#amenities">Amenities</a>
          <a href="#surrounds">Surrounds</a>
          <a href="#invest">Invest</a>
          <a href="#waitlist">Waitlist</a>
        </nav>
      </div>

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
          <p className="eyebrow" data-fade>
            ( 01 ) Welcome to The Nest
          </p>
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
              <p className="eyebrow">( 02 ) Stay with us</p>
              <h2 className="section-title">
                The
                <br />
                <em>villas</em>
              </h2>
              <p className="projects__lede">
                Eleven distinct designs, from hillside lofts to riverside sanctuaries - each with its own character, each made
                for slower days.
              </p>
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
            <p className="eyebrow" data-fade>
              ( 03 ) Shared spaces
            </p>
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
            <p className="eyebrow" data-fade>
              ( 04 ) The surrounds
            </p>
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
            <p className="eyebrow" data-fade>
              ( 05 ) Invest in The Nest
            </p>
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
            <p className="eyebrow eyebrow--light" data-fade>
              ( 06 ) Coming soon
            </p>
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

      {/* ========== FOOTER ========== */}
      <footer className="footer">
        <div className="footer__top">
          <a href="#top" className="footer__logo" aria-label="The Nest - back to top">
            <img src="/img/logo-cream.png" alt="The Nest" />
          </a>
          <div className="footer__cols">
            <div>
              <h4>Visit</h4>
              <p>
                Buwit, Tabanan Regency
                <br />
                Bali 82121
              </p>
            </div>
            <div>
              <h4>Contact</h4>
              <p>
                <a href={`mailto:${EMAIL}`} className="link-line">{EMAIL}</a>
                <br />
                <a href="#waitlist" className="link-line">Join the waitlist</a>
              </p>
            </div>
            <div>
              <h4>Follow</h4>
              <p>
                <a href="https://www.instagram.com/thenestbali_/" target="_blank" rel="noopener" className="link-line">
                  Instagram @thenestbali_
                </a>
              </p>
            </div>
          </div>
        </div>
        <div className="footer__big" aria-hidden="true">The Nest Bali</div>
        <div className="footer__bottom">
          <span>© 2026 The Nest Bali by Roam Resorts</span>
          <span>Sales &amp; enquiries by ROAM International</span>
          <a href="#top" className="link-line">Back to top ↑</a>
        </div>
      </footer>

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
