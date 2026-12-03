"use client";

import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export type LegalSection = { id: string; title: string; body: ReactNode };

/* Shared layout for the Privacy Policy and Terms pages */
export default function LegalPage({ title, intro, updated, sections }: { title: string; intro: ReactNode; updated: string; sections: LegalSection[] }) {
  return (
    <>
      <SiteHeader />
      <main className="legal" id="top">
        <header className="legal__head">
          <p className="legal__updated">Last updated {updated}</p>
          <h1>{title}</h1>
          <div className="legal__intro">{intro}</div>
        </header>
        <div className="legal__grid">
          <nav className="legal__toc" aria-label="On this page">
            <p>On this page</p>
            <ol>
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.title}</a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="legal__body">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id}>
                <h2>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                {s.body}
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
