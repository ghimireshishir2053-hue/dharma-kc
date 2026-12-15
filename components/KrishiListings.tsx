"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { STR, useLang } from "@/lib/i18n";
import { MUNICIPALITIES } from "@/content/municipalities";
import { PRODUCE_TYPES } from "@/content/produceTypes";
import { adToBs, bsDateLabel } from "@/lib/bsCalendar";
import type { KrishiListing } from "@/lib/types";
import Icon from "./Icon";

type Role = "farmer" | "buyer";

function listedOn(createdAt: string, en: boolean) {
  const d = new Date(createdAt);
  const timeZone = "Asia/Kathmandu";
  if (en) return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone });
  return bsDateLabel(adToBs(d.toLocaleDateString("en-CA", { timeZone })), "ne");
}

/** Public list of sellers and buyers. A new `refreshKey` reloads it on the `show` tab. */
export default function KrishiListings({ show, refreshKey, onAdd }: { show: Role; refreshKey: number; onAdd: (role: Role) => void }) {
  const { lang, t } = useLang();
  const en = lang === "en";
  const [role, setRole] = useState<Role>("farmer");
  const [produce, setProduce] = useState("");
  const [rows, setRows] = useState<KrishiListing[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const latest = useRef(0);

  const load = useCallback(async (r: Role, p: string, before: string | null) => {
    const call = ++latest.current;
    setState("loading");
    if (!before) setRows([]);
    try {
      const q = new URLSearchParams({ role: r });
      if (p) q.set("produce", p);
      if (before) q.set("before", before);
      const res = await fetch(`/api/krishi-bank?${q}`);
      if (!res.ok) throw new Error(String(res.status));
      const data: { listings: KrishiListing[]; next: string | null } = await res.json();
      if (call !== latest.current) return; // a newer tab or filter was chosen meanwhile
      setRows((prev) => (before ? [...prev, ...data.listings] : data.listings));
      setNext(data.next);
      setState("ready");
    } catch {
      if (call === latest.current) setState("error");
    }
  }, []);

  useEffect(() => { load(role, produce, null); }, [role, produce, refreshKey, load]);

  // After someone submits the form, show the tab their entry is on.
  useEffect(() => {
    if (!refreshKey) return;
    setRole(show);
    setProduce("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const color = role === "farmer" ? "var(--evergreen)" : "var(--river)";

  return (
    <div id="listings" style={{ marginBottom: 40, scrollMarginTop: 90 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 16 }}>
        {(["farmer", "buyer"] as const).map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={role === r}
            onClick={() => setRole(r)}
            className="btn"
            style={{
              padding: "10px 18px", fontWeight: 600, borderRadius: 999,
              border: `1px solid ${role === r ? color : "var(--line)"}`,
              background: role === r ? color : "var(--surface)",
              color: role === r ? "#fff" : "var(--ink)",
            }}
          >
            {r === "farmer" ? "🧑‍🌾" : "🏪"} {t(r === "farmer" ? STR.kbListSellers : STR.kbListBuyers)}
          </button>
        ))}
        <select
          aria-label={t(STR.kbFilter)}
          value={produce}
          onChange={(e) => setProduce(e.target.value)}
          style={{ width: "auto", minWidth: 170, padding: "10px 14px" }}
        >
          <option value="">{t(STR.kbFilterAll)}</option>
          {PRODUCE_TYPES.map((p) => <option key={p.id} value={p.id}>{p.emoji} {en ? p.en : p.ne}</option>)}
        </select>
        <button type="button" onClick={() => onAdd(role)} className="btn btn-ghost" style={{ padding: "10px 18px" }}>
          + {t(role === "farmer" ? STR.kbAddSeller : STR.kbAddBuyer)}
        </button>
      </div>

      {state === "ready" && rows.length === 0 && (
        <div className="card" style={{ padding: "36px 20px", textAlign: "center", color: "var(--ink-muted)" }}>
          {t(role === "farmer" ? STR.kbNoSellers : STR.kbNoBuyers)}
        </div>
      )}

      {/* data-nosnippet keeps phone numbers out of search-result previews */}
      <ul data-nosnippet="" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 290px), 1fr))" }}>
        {rows.map((x) => {
          const p = PRODUCE_TYPES.find((y) => y.id === x.produce);
          const m = MUNICIPALITIES.find((y) => y.id === x.palika);
          const place = m ? `${en ? m.en : m.ne}-${en ? x.ward : (x.ward ?? 0).toLocaleString("ne-NP")}` : x.city;
          return (
            <li key={x.id} className="card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 26, lineHeight: 1 }}>{p?.emoji}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 16, overflowWrap: "anywhere" }}>{x.otherProduce ?? (en ? p?.en : p?.ne)}</div>
                  <div style={{ fontSize: 14, color: "var(--ink-dim)", overflowWrap: "anywhere" }}>{x.qty}{x.price ? ` · ${x.price}` : ""}</div>
                </div>
              </div>
              <div style={{ fontSize: 14, color: "var(--ink-dim)", lineHeight: 1.5, overflowWrap: "anywhere" }}>
                <div style={{ fontWeight: 600, color: "var(--ink)" }}>{x.name}</div>
                <div>{place}</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>
                  {t(STR.kbListedOn)} {listedOn(x.createdAt, en)}
                </div>
              </div>
              <a
                href={`tel:+977${x.phone}`}
                className="btn"
                style={{ marginTop: "auto", justifyContent: "center", background: color, color: "#fff", fontWeight: 600 }}
              >
                📞 {t(STR.kbCall)} {x.phone}
              </a>
            </li>
          );
        })}
      </ul>

      {state === "loading" && <div role="status" style={{ padding: 20, textAlign: "center", color: "var(--ink-muted)" }}>{t(STR.kbLoading)}</div>}
      {state === "error" && (
        <div role="alert" className="card" style={{ padding: 20, textAlign: "center", color: "var(--ink-dim)" }}>
          {t(STR.kbListError)}{" "}
          <button type="button" onClick={() => load(role, produce, null)} style={{ color: "var(--accent)", textDecoration: "underline" }}>{t(STR.kbRetry)}</button>
        </div>
      )}
      {state === "ready" && next && (
        <div style={{ textAlign: "center", marginTop: 18 }}>
          <button type="button" className="btn btn-ghost" onClick={() => load(role, produce, next)}>{t(STR.kbMore)} <Icon name="arrow-right" size={14} /></button>
        </div>
      )}
    </div>
  );
}
