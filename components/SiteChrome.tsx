"use client";

import { useEffect, useRef, useState } from "react";
import BookingQuiz from "@/components/BookingQuiz";
import { openBooking } from "@/lib/leads";
import { scrollToTop } from "@/lib/motion";

export const EMAIL = "info@roaminternational.com";

type HeaderProps = {
  /* true on the homepage: section links stay on the page */
  home?: boolean;
  /* light logo and links while the header sits over a dark banner */
  overlay?: boolean;
  current?: "story" | "villas" | "contact";
};

export function SiteHeader({ home = false, overlay = false, current }: HeaderProps) {
  const base = home ? "" : "/";
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  const links = [
    { href: `${base}#about`, label: "The Nest" },
    { href: "/our-story", label: "Our Story", id: "story" },
    { href: "/villas", label: "Villas", id: "villas" },
    { href: `${base}#amenities`, label: "Amenities" },
    { href: `${base}#surrounds`, label: "Surrounds" },
    { href: `${base}#invest`, label: "Invest" },
    { href: "/contact", label: "Contact", id: "contact" },
  ];

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /* Solid background once scrolled; hide while scrolling down, show on the way up */
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const h = ref.current;
      if (!h) return;
      const y = window.scrollY;
      h.classList.toggle("is-scrolled", y > 40);
      h.classList.toggle("is-hidden", y > last && y > 400 && !document.body.classList.contains("menu-open"));
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header ref={ref} className={`header${overlay ? " header--overlay" : ""}`}>
        <a href={home ? "#top" : "/"} className="header__logo" aria-label="The Nest - home">
          <img className="logo--dark" src="/img/logo-forest.png" alt="The Nest" />
          <img className="logo--light" src="/img/logo-cream.png" alt="" />
        </a>
        <nav className="header__nav">
          {links.map((l) => (
            <a key={l.label} href={l.href} className="link-line" aria-current={l.id && l.id === current ? "page" : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
        <button type="button" className="btn btn--small" onClick={() => openBooking()}>
          Book your stay
        </button>
        <button className="header__burger" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
          <span></span>
          <span></span>
        </button>
      </header>

      <div className="menu" aria-hidden={!open} onClick={() => setOpen(false)}>
        <img className="menu__logo" src="/img/logo-cream.png" alt="" />
        <nav className="menu__nav">
          {links.map((l) => (
            <a key={l.label} href={l.href}>
              {l.label}
            </a>
          ))}
          <a href={`${base}#waitlist`}>Waitlist</a>
          <a
            href="#book"
            onClick={(e) => {
              e.preventDefault();
              openBooking();
            }}
          >
            Book your stay
          </a>
        </nav>
      </div>

      <BookingQuiz />
    </>
  );
}

export function SiteFooter({ home = false }: { home?: boolean }) {
  const base = home ? "" : "/";
  return (
    <footer className="footer">
      <div className="footer__top">
        <a href={home ? "#top" : "/"} className="footer__logo" aria-label="The Nest - home">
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
            <h4>Explore</h4>
            <p>
              <a href="/our-story" className="link-line">Our Story</a>
              <br />
              <a href="/villas" className="link-line">The Villas</a>
            </p>
          </div>
          <div>
            <h4>Contact</h4>
            <p>
              <a href={`mailto:${EMAIL}`} className="link-line">{EMAIL}</a>
              <br />
              <a href="/contact" className="link-line">Contact us</a>
              <br />
              <a href={`${base}#waitlist`} className="link-line">Join the waitlist</a>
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
        <span className="footer__spacer" aria-hidden="true"></span>
        <span className="footer__copy">© 2026 The Nest Bali. All rights reserved.</span>
        <span className="footer__legal">
          <a href="/privacy" className="link-line">Privacy Policy</a>
          <a href="/terms" className="link-line">Terms</a>
        </span>
      </div>
      <BackToTop />
    </footer>
  );
}

/* Floating "back to top" button: appears once you scroll, ring shows how far down the page you are */
function BackToTop() {
  const [show, setShow] = useState(false);
  const ring = useRef<SVGCircleElement>(null);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      setShow(window.scrollY > 600);
      if (ring.current) ring.current.style.strokeDashoffset = String(CIRC * (1 - p));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <button type="button" className={`totop${show ? " is-on" : ""}`} aria-label="Back to top" tabIndex={show ? 0 : -1} onClick={scrollToTop}>
      <svg className="totop__ring" viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r={R} />
        <circle ref={ring} cx="26" cy="26" r={R} style={{ strokeDasharray: CIRC, strokeDashoffset: CIRC }} />
      </svg>
      <svg className="totop__arrow" viewBox="0 0 14 16" aria-hidden="true">
        <path d="M7 15V1M1 7l6-6 6 6" />
      </svg>
    </button>
  );
}
const R = 24;
const CIRC = 2 * Math.PI * R;
