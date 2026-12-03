import { Fragment } from "react";
import type { ReactNode } from "react";

/* Heading split into masked lines (animated by [data-split]) */
export function SplitLines({ lines }: { lines: ReactNode[] }) {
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
export function Words({ text }: { text: string }) {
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
