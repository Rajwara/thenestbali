"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";

export type SelectOption = { value: string; label: string; disabled?: boolean };

type Props = {
  options: SelectOption[];
  /* controlled value; leave out and use defaultValue for an uncontrolled form field */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /* shown while no option is chosen */
  placeholder?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  /* "glass" for dark backgrounds, "light" for light ones */
  theme?: "glass" | "light";
  className?: string;
  "aria-label"?: string;
};

/* A styled replacement for <select>: the list opens in a floating panel that
   matches the site, works with mouse, touch and keyboard, and still submits
   and validates inside a <form>. */
export default function Select({
  options,
  value,
  defaultValue = "",
  onChange,
  placeholder,
  name,
  required,
  disabled,
  theme = "light",
  className = "",
  "aria-label": ariaLabel,
}: Props) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState<{ left: number; width: number; top?: number; bottom?: number; maxH: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ s: "", t: 0 });
  const id = useId();

  const selected = options.find((o) => o.value === current);
  useEffect(() => setMounted(true), []);

  const choose = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
    setOpen(false);
    btn.current?.focus();
  };

  /* place the panel under the button, or above it when there isn't room */
  const place = useCallback(() => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const want = Math.min(320, options.length * 46 + 12);
    const below = window.innerHeight - r.bottom - 12;
    const above = r.top - 12;
    const up = below < want && above > below;
    setPos({
      left: r.left,
      width: Math.max(r.width, 200),
      ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
      maxH: Math.max(140, Math.min(320, up ? above : below)),
    });
  }, [options.length]);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!btn.current?.contains(t) && !list.current?.contains(t)) setOpen(false);
    };
    const onScroll = (e: Event) => {
      if (list.current?.contains(e.target as Node)) return;
      place();
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  /* keep the highlighted option in view */
  useEffect(() => {
    if (open && active >= 0) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  const move = (dir: 1 | -1) => {
    const at = enabled.indexOf(active);
    const nextAt = at < 0 ? (dir > 0 ? 0 : enabled.length - 1) : Math.min(enabled.length - 1, Math.max(0, at + dir));
    setActive(enabled[nextAt]);
  };
  const openList = () => {
    if (disabled) return;
    const i = options.findIndex((o) => o.value === current && !o.disabled);
    setActive(i >= 0 ? i : enabled[0] ?? -1);
    setOpen(true);
  };

  const onKey = (e: ReactKeyboardEvent) => {
    if (disabled) return;
    const k = e.key;
    if (!open) {
      if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (k === "Escape") {
      e.preventDefault();
      e.stopPropagation(); // close the list, not the surrounding popup
      setOpen(false);
    } else if (k === "Tab") {
      setOpen(false);
    } else if (k === "ArrowDown" || k === "ArrowUp") {
      e.preventDefault();
      move(k === "ArrowDown" ? 1 : -1);
    } else if (k === "Home" || k === "End") {
      e.preventDefault();
      setActive(k === "Home" ? enabled[0] : enabled[enabled.length - 1]);
    } else if (k === "Enter" || k === " ") {
      e.preventDefault();
      if (active >= 0) choose(options[active].value);
    } else if (k.length === 1) {
      /* type to jump to an option */
      const now = Date.now();
      typed.current = { s: (now - typed.current.t < 600 ? typed.current.s : "") + k.toLowerCase(), t: now };
      const hit = options.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(typed.current.s));
      if (hit >= 0) setActive(hit);
    }
  };

  return (
    <div className={`sel sel--${theme}${open ? " is-open" : ""}${disabled ? " is-disabled" : ""} ${className}`}>
      <button
        ref={btn}
        type="button"
        className={`sel__btn${selected ? "" : " is-empty"}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={ariaLabel}
        aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKey}
      >
        <span className="sel__val">{selected ? selected.label : placeholder}</span>
        <svg className="sel__chev" viewBox="0 0 12 8" aria-hidden="true">
          <path d="M1 1.5l5 5 5-5" />
        </svg>
      </button>

      {/* carries the value into the form, and lets the browser enforce "required" */}
      {name && (
        <input
          className="sel__native"
          tabIndex={-1}
          aria-hidden="true"
          name={name}
          value={current}
          required={required}
          onChange={() => {}}
          onFocus={() => btn.current?.focus()}
        />
      )}

      {mounted &&
        open &&
        pos &&
        createPortal(
          <ul
            ref={list}
            id={id}
            role="listbox"
            className={`sel-list sel-list--${theme}${pos.bottom !== undefined ? " is-up" : ""}`}
            style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxH }}
            data-lenis-prevent
          >
            {options.map((o, i) => (
              <li
                key={o.value}
                id={`${id}-${i}`}
                role="option"
                aria-selected={o.value === current}
                aria-disabled={o.disabled || undefined}
                className={`${i === active ? "is-active" : ""}${o.value === current ? " is-on" : ""}`}
                onPointerEnter={() => !o.disabled && setActive(i)}
                onClick={() => !o.disabled && choose(o.value)}
              >
                <span>{o.label}</span>
                <svg viewBox="0 0 14 10" aria-hidden="true">
                  <path d="M1 5l4 4 8-8" />
                </svg>
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </div>
  );
}
