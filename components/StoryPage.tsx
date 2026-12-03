"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { createLenis, listeners, magneticButtons, prefersReducedMotion, sharedReveals, useAnchorScroll } from "@/lib/motion";
import { SplitLines, Words } from "@/components/Text";
import { EMAIL, SiteFooter, SiteHeader } from "@/components/SiteChrome";

const PRINCIPLES = [
  { n: "I.", title: "Calm over chaos", text: "Thoughtful, timeless design - every home made for slower days." },
  { n: "II.", title: "Space over density", text: "Low-density layouts that put privacy and breathing room first." },
  { n: "III.", title: "Nature, not apart from it", text: "Nature-integrated architecture with seamless indoor-outdoor living." },
];

const HOMES = [
  { id: "hobbit", name: "Hobbit House", feat: "Organic architecture - communal pools", img: "/img/villa-hobbit.jpg" },
  { id: "lakeside", name: "Lakeside", feat: "Three levels - cinema room - two villas only", img: "/img/villa-lakeside.jpg" },
  { id: "signature", name: "Riverside Signature", feat: "Flagship villa - private gym - customisable", img: "/img/villa-signature.jpg" },
];

/* Map progress p within [a, b] to 0..1 */
const seg = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function StoryPage() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const bgVideo = useRef<HTMLVideoElement>(null);
  useAnchorScroll(lenisRef);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const { on, off } = listeners();
    const stopLenis = createLenis(lenisRef);
    const reduce = prefersReducedMotion();
    /* reduced motion: hold the video on its first frame */
    if (reduce && bgVideo.current) {
      bgVideo.current.removeAttribute("autoplay");
      bgVideo.current.pause();
    }

    const ctx = gsap.context(() => {
      /* ---------- Door reveal banner ---------- */
      if (!reduce) {
        const section = document.querySelector<HTMLElement>(".doors")!;
        const left = section.querySelector<HTMLElement>('[data-door="left"]')!;
        const right = section.querySelector<HTMLElement>('[data-door="right"]')!;
        const title = section.querySelector<HTMLElement>("[data-title]")!;
        const bg = section.querySelector<HTMLElement>("[data-bg]")!;
        const fades = section.querySelectorAll<HTMLElement>(".door span, .doors__hint");

        const update = (p: number) => {
          // 1) labels and hint fade + drift
          const lp = seg(p, 0.05, 0.25);
          fades.forEach((l) => {
            l.style.opacity = String(1 - lp);
            l.style.transform = `translateY(${-20 * lp}px)`;
          });
          // 2) doors swing open in 3D and slide out
          const d = easeInOut(seg(p, 0.08, 0.7));
          const angle = 82 * d;
          const slide = 18 * d;
          left.style.transform = `translateX(${-slide}%) rotateY(${angle}deg)`;
          right.style.transform = `translateX(${slide}%) rotateY(${-angle}deg)`;
          const fade = 1 - seg(p, 0.55, 0.78);
          left.style.opacity = right.style.opacity = String(fade);
          left.style.pointerEvents = right.style.pointerEvents = fade < 0.2 ? "none" : "";
          // 3) script title writes in, left to right
          const t = easeOut(seg(p, 0.22, 0.62));
          title.style.clipPath = `inset(0 ${100 - t * 100}% 0 0)`;
          // 4) background slow zoom-out
          bg.style.transform = `scale(${1.18 - 0.18 * easeOut(seg(p, 0.05, 1))})`;
        };

        ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => update(self.progress),
          onRefresh: (self) => update(self.progress),
        });
        update(0);

        gsap.from(".door", { opacity: 0, duration: 1.4, ease: "power2.out", stagger: 0.12, delay: 0.1, clearProps: "opacity" });
      }

      sharedReveals();

      gsap.from(".header", { opacity: 0, y: -16, duration: 1, ease: "power3.out", delay: 0.2, clearProps: "transform,opacity" });
    }, root);

    magneticButtons(on);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      off();
      ctx.revert();
      stopLenis();
    };
  }, []);

  return (
    <div ref={root}>
      <SiteHeader overlay current="story" />

      <main id="top">
        {/* ========== BANNER: door reveal ========== */}
        <section className="doors" aria-label="Our story">
          <div className="doors__stage">
            <div className="doors__bg" data-bg>
              <video ref={bgVideo} autoPlay muted loop playsInline preload="auto" poster="/img/story-bg.jpg" aria-hidden="true">
                <source src="/img/story-bg.mp4" type="video/mp4" />
              </video>
            </div>

            <div className="doors__title">
              <h1 data-title>Our story</h1>
            </div>

            <a className="door door--left" href="#the-land" data-door="left" style={{ backgroundImage: "url('/img/story-left.jpg')" }}>
              <span>The Rooms</span>
            </a>
            <a className="door door--right" href="#the-homes" data-door="right" style={{ backgroundImage: "url('/img/story-right.jpg')" }}>
              <span>The Suites</span>
            </a>

            <p className="doors__hint" aria-hidden="true">
              Scroll to open<i></i>
            </p>
          </div>
        </section>

        {/* ========== STATEMENT ========== */}
        <section className="intro">
          <h2 className="intro__statement" data-words>
            <Words text="Not built for speed or spectacle - The Nest is designed to feel like a private retreat within nature. A return to what matters." />
          </h2>
        </section>

        {/* ========== THE LAND ========== */}
        <section className="story-land" id="the-land">
          <div className="section-head">
            <h2 className="section-title" data-split>
              <SplitLines lines={["The", <em key="e">land</em>]} />
            </h2>
          </div>
          <div className="about">
            <div className="about__col about__col--a">
              <div className="img-reveal">
                <img src="/img/loc-temple.jpg" alt="Balinese temple at dusk near Tanah Lot" data-parallax="-12" />
              </div>
            </div>
            <div className="about__col about__col--b">
              <div className="about__copy" data-fade>
                <p>
                  Set within Buwit&apos;s serene pocket of rice fields and river jungle, The Nest offers the kind of privacy and
                  tranquillity increasingly rare in Bali.
                </p>
                <p>
                  A quiet, emerging pocket near Canggu and Pererenan, Buwit offers what much of Bali can no longer provide - space,
                  greenery and calm - while staying connected to beaches, golf, surf and the island&apos;s living culture.
                </p>
                <a href="/#surrounds" className="link-arrow">
                  Explore the surrounds <span>→</span>
                </a>
              </div>
              <div className="img-reveal about__small">
                <img src="/img/loc-sunset.jpg" alt="Sunset surf at Kedungu beach" data-parallax="-8" />
              </div>
            </div>
          </div>
        </section>

        {/* ========== PHILOSOPHY ========== */}
        <section className="process story-philosophy">
          <div className="section-head">
            <h2 className="section-title" data-split>
              <SplitLines lines={["A philosophy", <em key="e">of living</em>]} />
            </h2>
            <p className="story__lede" data-fade>
              The Nest is more than a collection of homes. It prioritises calm over chaos, space over density, and connection to
              nature over disconnection from it.
            </p>
          </div>
          <div className="process__grid process__grid--3" data-stagger-group>
            {PRINCIPLES.map((s) => (
              <div className="step" data-stagger key={s.title}>
                <span className="step__num">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ========== FEATURE ========== */}
        <section className="feature">
          <div className="feature__frame">
            <img src="/img/clubhouse-g4.jpg" alt="The communal pool at dusk" className="feature__img" />
            <div className="feature__overlay">
              <h2 className="feature__title" data-split>
                <SplitLines lines={["Slow,", <em key="e">intentional</em>, "living"]} />
              </h2>
            </div>
          </div>
        </section>

        {/* ========== THE HOMES ========== */}
        <section className="story-homes" id="the-homes">
          <div className="section-head">
            <h2 className="section-title" data-split>
              <SplitLines lines={["The", <em key="e">homes</em>]} />
            </h2>
            <p className="story__lede" data-fade>
              Eleven distinct designs, from hillside lofts to riverside sanctuaries - each with its own character, and each offering
              seamless indoor-outdoor flow and thoughtful architecture.
            </p>
          </div>
          <div className="story-homes__grid">
            {HOMES.map((h) => (
              <a href={`/villas/${h.id}`} className="story-home" key={h.name}>
                <div className="img-reveal">
                  <img src={h.img} alt={h.name} loading="lazy" />
                </div>
                <h3>{h.name}</h3>
                <p>{h.feat}</p>
              </a>
            ))}
          </div>
          <div className="story-homes__more" data-fade>
            <a href="/villas" className="link-arrow">
              Explore all eleven villas <span>→</span>
            </a>
          </div>
        </section>

        {/* ========== CTA ========== */}
        <section className="cta">
          <div className="cta__bg">
            <img src="/img/villa-lakeside.jpg" alt="" data-parallax="-15" />
          </div>
          <div className="cta__content">
            <h2 className="cta__title" data-split>
              <SplitLines lines={["Be first", <em key="e">to nest</em>]} />
            </h2>
            <p className="cta__lede" data-fade>
              The Nest Bali is created by Roam Resorts, with sales and enquiries by ROAM International. Reservations open in 2027 -
              join the waitlist to be the first to choose your dates.
            </p>
            <div className="story-cta__actions" data-fade>
              <a href="/#waitlist" className="btn btn--light">
                Join the waitlist
              </a>
              <a href={`mailto:${EMAIL}`} className="link-line">
                {EMAIL}
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
