import { useEffect } from "react";
import type { MutableRefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/* Shared motion helpers used by every page:
   Lenis smooth scroll, anchor scrolling and the scroll-triggered reveals. */

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* Smooth scroll driven by the GSAP ticker so ScrollTrigger stays in sync */
/* The page's Lenis instance, so popups outside the page component can pause scrolling */
let active: Lenis | null = null;
export function lockScroll(locked: boolean) {
  document.body.style.overflow = locked ? "hidden" : "";
  if (active) {
    if (locked) active.stop();
    else active.start();
  }
}

/* Smooth scroll to the top of the page, with or without Lenis */
export function scrollToTop() {
  if (active) active.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function createLenis(ref: MutableRefObject<Lenis | null>) {
  if (prefersReducedMotion()) return () => {};
  const lenis = new Lenis({ duration: 1.2, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  ref.current = lenis;
  active = lenis;
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    ref.current = null;
    if (active === lenis) active = null;
  };
}

export function scrollToTarget(lenis: Lenis | null, id: string, immediate = false) {
  const el = id === "#top" ? 0 : document.querySelector<HTMLElement>(id);
  if (el === null) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, immediate });
  else window.scrollTo({ top: el === 0 ? 0 : el.getBoundingClientRect().top + window.scrollY, behavior: immediate ? "auto" : "smooth" });
}

/* Same-page "#id" links scroll smoothly instead of jumping */
export function useAnchorScroll(lenisRef: MutableRefObject<Lenis | null>) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href") || "";
      if (id !== "#top" && !document.querySelector(id)) return;
      e.preventDefault();
      scrollToTarget(lenisRef.current, id);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [lenisRef]);
}

/* Collects event listeners so they can be removed on unmount */
export function listeners() {
  const offs: (() => void)[] = [];
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Window, ev: K, fn: (e: HTMLElementEventMap[K]) => void, opts?: AddEventListenerOptions) => {
    el.addEventListener(ev, fn as EventListener, opts);
    offs.push(() => el.removeEventListener(ev, fn as EventListener));
  };
  return { on, off: () => offs.forEach((f) => f()) };
}

type On = ReturnType<typeof listeners>["on"];

/* Reveals shared by all pages. Call inside gsap.context(). */
export function sharedReveals() {
  /* Feature frame expands to full screen (every page with a .feature section) */
  gsap.utils.toArray<HTMLElement>(".feature").forEach((sec) => {
    gsap
      .timeline({ scrollTrigger: { trigger: sec, start: "top 80%", end: "center center", scrub: 1 } })
      .fromTo(sec.querySelector(".feature__frame"), { clipPath: "inset(12% 14% 12% 14%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" })
      .to(sec.querySelector(".feature__img"), { scale: 1, ease: "none" }, 0);
  });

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

  /* Footer big text rise */
  if (document.querySelector(".footer__big")) {
    gsap.from(".footer__big", {
      yPercent: 60,
      opacity: 0,
      ease: "none",
      scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true },
    });
  }
}

/* Buttons that lean toward the cursor (pointer devices only) */
export function magneticButtons(on: On) {
  if (!window.matchMedia("(hover: hover)").matches) return;
  document.querySelectorAll<HTMLElement>(".btn").forEach((b) => {
    on(b, "mousemove", (e) => {
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4 });
    });
    on(b, "mouseleave", () => gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, .4)" }));
  });
}
