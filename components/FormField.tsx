"use client";

import { CSSProperties, ReactNode, useEffect, useRef } from "react";
import { STR, useLang } from "@/lib/i18n";
import { MUNICIPALITIES } from "@/content/municipalities";

type FieldProps = { label: ReactNode; children: ReactNode; style?: CSSProperties; optional?: boolean; group?: boolean };

/**
 * `group` is for a set of buttons. A <label> there would press the first
 * button whenever someone tapped the heading or the gap between buttons.
 */
export function Field({ label, children, style, optional, group }: FieldProps) {
  const { t } = useLang();
  const Tag = group ? "div" : "label";
  return (
    <Tag style={{ display: "block", ...style }} {...(group ? { role: "group", "aria-label": String(label) } : {})}>
      <div
        className="mono"
        style={{
          fontSize: 13, color: "var(--ink-muted)",
          letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6,
          display: "flex", alignItems: "baseline", gap: 8,
        }}
      >
        <span>{label}</span>
        {optional && (
          <span
            style={{
              textTransform: "none", letterSpacing: 0, fontSize: 11,
              fontStyle: "italic", fontWeight: 400, color: "var(--ink-faint)",
            }}
          >
            {t(STR.optional)}
          </span>
        )}
      </div>
      {children}
    </Tag>
  );
}

const MOST_WARDS = Math.max(...MUNICIPALITIES.map((m) => m.wards));

/** Ward number, limited to the wards the chosen palika really has. */
export function WardInput({ palika, value, onChange }: { palika: string; value: string; onChange: (v: string) => void }) {
  const max = MUNICIPALITIES.find((m) => m.id === palika)?.wards ?? MOST_WARDS;
  return (
    <input
      required
      type="number"
      inputMode="numeric"
      min="1"
      max={max}
      placeholder={`1–${max}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/**
 * Put inside a confirmation. The form it replaces is much taller, so without
 * this the page ends up at the footer and the reference number is off screen.
 */
export function BringIntoView() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => ref.current?.parentElement?.scrollIntoView({ block: "center", behavior: "instant" }), []);
  return <span ref={ref} />;
}
