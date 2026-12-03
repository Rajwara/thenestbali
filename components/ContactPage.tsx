"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { VILLAS } from "@/lib/villas";
import { DISTANCES } from "@/lib/site";
import { createLenis, listeners, magneticButtons, sharedReveals, useAnchorScroll } from "@/lib/motion";
import { SplitLines } from "@/components/Text";
import { EMAIL, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import Select from "@/components/Select";
import { openBooking, postLead } from "@/lib/leads";

const TOPICS = [
  { value: "stay", label: "Staying at The Nest" },
  { value: "invest", label: "Owning a villa" },
  { value: "both", label: "Both - staying and owning" },
  { value: "partnership", label: "Press or partnerships" },
  { value: "other", label: "Something else" },
];

const VILLA_OPTIONS = [
  { value: "", label: "No particular villa" },
  ...VILLAS.filter((v) => !v.clubhouse).map((v) => ({ value: v.name, label: v.name })),
];

const MAPS = "https://www.google.com/maps/search/?api=1&query=Buwit%2C%20Tabanan%2C%20Bali";

export default function ContactPage() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [sent, setSent] = useState(false);
  const [topic, setTopic] = useState("");
  useAnchorScroll(lenisRef);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const { on, off } = listeners();
    const stopLenis = createLenis(lenisRef);
    const ctx = gsap.context(() => {
      sharedReveals();
      gsap.from("[data-in]", { y: 40, opacity: 0, duration: 1.3, ease: "power3.out", stagger: 0.1, delay: 0.15 });
    }, root);
    magneticButtons(on);
    return () => {
      off();
      ctx.revert();
      stopLenis();
    };
  }, []);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    postLead(e.currentTarget);
    setSent(true);
  };

  return (
    <div ref={root}>
      <SiteHeader current="contact" />

      <main id="top" className="ct">
        {/* ========== HEADER + FORM ========== */}
        <section className="ct-top">
          <div className="ct-intro">
            <h1 className="ct-title" data-in>
              Let&apos;s <em>talk</em>
            </h1>
            <p className="ct-lede" data-in>
              Whether you&apos;re planning a stay, thinking about owning a villa, or simply curious about The Nest, our team would love to
              hear from you. We reply to every message within 24 hours.
            </p>

            <div className="ct-cards" data-in>
              <a href={`mailto:${EMAIL}`} className="ct-card">
                <span className="ct-card__l">Email</span>
                <span className="ct-card__v ct-card__v--sm">{EMAIL}</span>
                <span className="ct-card__a">Write to us →</span>
              </a>
              <button type="button" className="ct-card" onClick={() => openBooking()}>
                <span className="ct-card__l">Stays</span>
                <span className="ct-card__v">Check availability</span>
                <span className="ct-card__a">Plan your stay →</span>
              </button>
              <a href={MAPS} target="_blank" rel="noopener" className="ct-card">
                <span className="ct-card__l">Visit</span>
                <span className="ct-card__v">Buwit, Tabanan Regency, Bali 82121</span>
                <span className="ct-card__a">Open in Google Maps →</span>
              </a>
              <a href="https://www.instagram.com/thenestbali_/" target="_blank" rel="noopener" className="ct-card">
                <span className="ct-card__l">Follow</span>
                <span className="ct-card__v">@thenestbali_</span>
                <span className="ct-card__a">See us on Instagram →</span>
              </a>
            </div>
          </div>

          <div className="ct-formwrap" data-in>
            <img src="/img/villa-lakeside.jpg" alt="" className="ct-formwrap__bg" />
            <div className="ct-formwrap__in">
              {!sent ? (
                <>
                  <h2>Send us a message</h2>
                  <p>Tell us a little about what you&apos;re looking for and the right person will get back to you.</p>
                  <form className="cta__form ct-form" onSubmit={submit}>
                    <input type="hidden" name="source" value="contact-page" />
                    <div className="hp" aria-hidden="true">
                      <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" />
                    </div>
                    <input type="text" name="name" placeholder="Full name" autoComplete="name" required />
                    <input type="email" name="email" placeholder="Email address" autoComplete="email" required />
                    <input className="cta__code" type="tel" name="areacode" placeholder="+44" autoComplete="tel-country-code" />
                    <input className="cta__phone" type="tel" name="phone" placeholder="Phone (optional)" autoComplete="tel-national" />
                    <Select theme="glass" name="interest" aria-label="What's it about?" placeholder="What's it about?" required options={TOPICS} value={topic} onChange={setTopic} />
                    {(topic === "stay" || topic === "invest" || topic === "both") && (
                      <Select theme="glass" name="villa" aria-label="Villa you're interested in" placeholder="Any villa in mind?" options={VILLA_OPTIONS} />
                    )}
                    <textarea name="message" rows={5} placeholder="Your message" required />
                    <p className="ct-consent">
                      By sending this message you agree to our <a href="/privacy">Privacy Policy</a>.
                    </p>
                    <button type="submit" className="btn btn--light">
                      Send message
                    </button>
                  </form>
                </>
              ) : (
                <div className="ct-done">
                  <div className="bq__tick" aria-hidden="true">✓</div>
                  <h2>Thank you - message received.</h2>
                  <p>We&apos;ll be in touch within 24 hours. In the meantime, take a look around the villas.</p>
                  <a href="/villas" className="btn btn--light">
                    Explore the villas
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ========== FIND US ========== */}
        <section className="ct-find">
          <div className="ct-find__img img-reveal">
            <img src="/img/loc-temple.jpg" alt="Balinese temple near Tanah Lot, close to The Nest" data-parallax="-10" />
          </div>
          <div className="ct-find__copy">
            <h2 className="section-title" data-split>
              <SplitLines lines={["Finding", <em key="e">The Nest</em>]} />
            </h2>
            <p data-fade>
              The Nest sits in Buwit, a quiet pocket of rice fields and river jungle in Tabanan, west of Canggu and Pererenan - close to the
              coast, the surf and Bali&apos;s living culture, but far from the crowds.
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
            <a href={MAPS} target="_blank" rel="noopener" className="link-arrow" data-fade>
              Get directions <span>→</span>
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
