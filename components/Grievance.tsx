"use client";

import { useState } from "react";
import { BiString, STR, useLang, lt } from "@/lib/i18n";
import { MUNICIPALITIES } from "@/content/municipalities";
import { CATEGORIES } from "@/content/categories";
import FormError from "./FormError";
import { BringIntoView, Field, WardInput } from "./FormField";
import Icon from "./Icon";
import { EmailField, FileField, filePayload, WordsArea } from "./SubmissionFields";
import SectionHead from "./SectionHead";
import { LETTER_KINDS } from "@/lib/submission";
import type { Grievance as GrievanceEntry } from "@/lib/types";

type TrackProblem = "notFound" | "busy" | "failed";
type TrackResult = GrievanceEntry | { problem: TrackProblem } | null;

const TRACK_TEXT: Record<TrackProblem, BiString> = {
  notFound: { en: "No record found for this reference ID.", ne: "यो सन्दर्भ नम्बरको कुनै रेकर्ड फेला परेन।" },
  busy: { en: "Too many lookups from your connection. Please try again in a few minutes.", ne: "धेरै पटक खोजियो। कृपया केही मिनेटपछि फेरि प्रयास गर्नुहोस्।" },
  failed: { en: "We couldn't check this right now. Please try again in a moment.", ne: "अहिले जाँच गर्न सकिएन। कृपया केही समयपछि फेरि प्रयास गर्नुहोस्।" },
};

export default function Grievance() {
  const { lang, t } = useLang();
  const [form, setForm] = useState({ name: "", phone: "", email: "", palika: "", ward: "", cat: "", msg: "" });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [trackId, setTrackId] = useState("");
  const [trackResult, setTrackResult] = useState<TrackResult>(null);
  const [tracking, setTracking] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/grievance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, file: await filePayload(file) }),
      });
      if (res.ok) {
        const data: { id: string } = await res.json();
        setSubmitted(data.id);
        setForm({ name: "", phone: "", email: "", palika: "", ward: "", cat: "", msg: "" });
        setFile(null);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "server_error");
      }
    } catch {
      setError("network_error");
    } finally {
      setSubmitting(false);
    }
  };

  const track = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = trackId.trim();
    if (!id) return;
    setTracking(true);
    try {
      const res = await fetch(`/api/grievance?id=${encodeURIComponent(id)}`);
      if (res.ok) {
        setTrackResult(await res.json());
      } else {
        setTrackResult({ problem: res.status === 404 || res.status === 400 ? "notFound" : res.status === 429 ? "busy" : "failed" });
      }
    } catch {
      setTrackResult({ problem: "failed" });
    } finally {
      setTracking(false);
    }
  };

  return (
    <section
      id="grievance"
      className="section"
      style={{
        background: "var(--bg-soft)",
        borderTop: "1px solid var(--line)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div className="container-x">
        <SectionHead
          num="06"
          kicker={t(STR.grKicker)}
          title={t(STR.grTitle)}
        />

        <div className="r-grid-13">
          <div className="card" style={{ padding: 32, position: "relative" }}>
            {submitted ? (
              <div style={{ padding: "40px 20px", textAlign: "center" }}>
                <BringIntoView />
                <div
                  style={{
                    width: 56, height: 56, borderRadius: "50%",
                    background: "rgba(95,186,137,0.15)", color: "#5FBA89",
                    display: "inline-flex", alignItems: "center",
                    justifyContent: "center", marginBottom: 20,
                  }}
                >
                  <Icon name="check" size={26} />
                </div>
                <h3 style={{ fontSize: 22, marginBottom: 10 }}>{t(STR.grSuccessTitle)}</h3>
                <div style={{ color: "var(--ink-dim)", marginBottom: 8 }}>{t(STR.grSuccessSub)}</div>
                <div
                  className="mono"
                  style={{ fontSize: 22, color: "var(--accent)", marginBottom: 16, letterSpacing: "0.04em" }}
                >
                  {submitted}
                </div>
                <div style={{ color: "var(--ink-muted)", fontSize: 13 }}>{t(STR.grSuccessNote)}</div>
              </div>
            ) : (
              <form onSubmit={submit}>
                <div
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "10px 14px", marginBottom: 20, borderRadius: 8,
                    background: "rgba(95,186,137,0.10)",
                    border: "1px solid rgba(95,186,137,0.30)",
                    color: "var(--ink-dim)", fontSize: 13, lineHeight: 1.4,
                  }}
                >
                  <span style={{ color: "#5FBA89", flexShrink: 0, display: "flex" }}>
                    <Icon name="shield" size={18} />
                  </span>
                  {t(STR.grConfidential)}
                </div>
                <div className="r-grid-fields-2">
                  <Field label={t(STR.grName)}>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </Field>
                  <Field label={t(STR.grPhone)}>
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+977"
                    />
                  </Field>
                  <Field label={t(STR.grPalika)}>
                    <select
                      required
                      value={form.palika}
                      onChange={(e) => setForm({ ...form, palika: e.target.value })}
                    >
                      <option value="">{lang === "en" ? "Select palika" : "पालिका छान्नुहोस्"}</option>
                      {MUNICIPALITIES.map((m) => (
                        <option key={m.id} value={m.id}>
                          {lang === "en" ? m.en : m.ne}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t(STR.grWard)}>
                    <WardInput palika={form.palika} value={form.ward} onChange={(ward) => setForm({ ...form, ward })} />
                  </Field>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <EmailField value={form.email} onChange={(email) => setForm({ ...form, email })} />
                  </div>
                </div>
                <Field group label={t(STR.grCategory)} style={{ marginTop: 16, marginBottom: 16 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {CATEGORIES.map((c) => {
                      const active = form.cat === c.id;
                      return (
                        <button
                          type="button"
                          key={c.id}
                          onClick={() => setForm({ ...form, cat: c.id })}
                          className={`chip ${active ? "on" : ""}`}
                          style={{
                            background: active ? c.hue : "var(--surface-2)",
                            borderColor: active ? c.hue : "var(--line)",
                            color: active ? "#0B0F14" : "var(--ink-dim)",
                          }}
                        >
                          <Icon name={c.icon} size={13} />
                          {lang === "en" ? c.en : c.ne}
                        </button>
                      );
                    })}
                  </div>
                </Field>
                <Field label={t(STR.grMessage)} style={{ marginBottom: 20 }}>
                  <WordsArea
                    required
                    value={form.msg}
                    onChange={(msg) => setForm({ ...form, msg })}
                    placeholder={
                      lang === "en"
                        ? "Describe your issue, location, urgency..."
                        : "तपाईंको समस्या, स्थान र प्राथमिकता लेख्नुहोस्..."
                    }
                  />
                </Field>
                <FileField label={t(STR.grAttach)} hint={STR.grAttachHint} kinds={LETTER_KINDS} file={file} onChange={setFile} onError={setError} />
                <FormError code={error} />
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {t(STR.grSubmit)} <Icon name="arrow-right" size={14} />
                </button>
              </form>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card" style={{ padding: 24 }}>
              <div className="eyebrow" style={{ marginBottom: 14 }}>
                {t(STR.grTrack)}
              </div>
              <form onSubmit={track} style={{ display: "flex", gap: 8 }}>
                <input
                  aria-label={t(STR.grTrack)}
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  placeholder={t(STR.grTrackPlaceholder)}
                  style={{ fontFamily: "var(--f-mono)" }}
                />
                <button type="submit" disabled={tracking} aria-label={t(STR.grTrack)} className="btn btn-primary" style={{ flexShrink: 0 }}>
                  <Icon name="search" size={14} />
                </button>
              </form>
              {trackResult && (
                <div
                  style={{
                    marginTop: 14, padding: 14, background: "var(--bg-soft)",
                    borderRadius: 8, fontSize: 13,
                  }}
                >
                  {"problem" in trackResult ? (
                    <span role="status" style={{ color: "var(--ink-muted)" }}>{t(TRACK_TEXT[trackResult.problem])}</span>
                  ) : (
                    <>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <span className="mono" style={{ color: "var(--accent)" }}>
                          {trackResult.id}
                        </span>
                        <span className={`badge ${trackResult.kind}`}>
                          {lt(trackResult, "status", lang)}
                        </span>
                      </div>
                      <div>{lt(trackResult, "kind", lang)}</div>
                      <div style={{ color: "var(--ink-muted)", marginTop: 4 }}>
                        {lang === "en" ? `Submitted ${trackResult.days} day(s) ago` : `${trackResult.days} दिन अघि दर्ता भएको`}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
