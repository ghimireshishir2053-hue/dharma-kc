"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { STR, useLang, lt } from "@/lib/i18n";
import { EVENT_KINDS } from "@/content/eventKinds";
import {
  WEEKDAYS_NE, WEEKDAYS_EN,
  todayBs, adToBs, daysInBsMonth, firstWeekdayOfBsMonth,
  bsMonthLabel, bsDateLabel, bsKey, bsOrder, hasBsYear,
  type BsYMD,
} from "@/lib/bsCalendar";
import type { EventItem } from "@/lib/types";
import Icon from "./Icon";
import SectionHead from "./SectionHead";

const PAST_STEP = 6;
// Bright amber with dark text: stands out from the blue "today" outline.
const EVENT_COLOR = "#FFB300";
const EVENT_INK = "#14181D";

function EventList({ title, events, onPick }: { title: string; events: EventItem[]; onPick: (day: BsYMD) => void }) {
  const { lang } = useLang();
  return (
    <div style={{ marginTop: 36 }}>
      <h2 style={{ fontSize: 21, fontWeight: 600, marginBottom: 14, fontFamily: lang === "en" ? "var(--f-serif)" : "var(--f-deva-serif)" }}>{title}</h2>
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))" }}>
        {events.map((ev) => {
          const day = adToBs(ev.date);
          const details = lt(ev, "details", lang);
          return (
            <button key={ev.id} type="button" onClick={() => onPick(day)} className="card" style={{ padding: 16, textAlign: "left", minWidth: 0 }}>
              <div style={{ fontSize: 13, color: "var(--accent)", fontWeight: 600, marginBottom: 6 }}>{bsDateLabel(day, lang)}</div>
              <div style={{ fontWeight: 600, overflowWrap: "anywhere" }}>{lt(ev, "title", lang)}</div>
              {details && (
                <div style={{ marginTop: 6, fontSize: 14, color: "var(--ink-dim)", lineHeight: 1.5, overflowWrap: "anywhere", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {details}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const noSubscription = () => () => {};

/**
 * The page is cached, so "today" in the server's copy can be days old. Draw the
 * calendar only in the visitor's browser.
 */
export default function BsCalendar() {
  const inBrowser = useSyncExternalStore(noSubscription, () => true, () => false);
  return inBrowser ? <Calendar /> : <div style={{ minHeight: "100vh" }} aria-busy="true" />;
}

function Calendar() {
  const { lang, t } = useLang();
  const today = useMemo(todayBs, []);
  const [view, setView] = useState<{ year: number; month: number }>({ year: today.year, month: today.month });
  const [selected, setSelected] = useState<BsYMD>(today);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [pastShown, setPastShown] = useState(PAST_STEP);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/events")
      .then((res) => res.json())
      .then((data) => setEvents(Array.isArray(data) ? data : []))
      .catch(() => setEvents([]));
  }, []);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const ev of events) {
      const key = bsKey(adToBs(ev.date));
      const list = map.get(key) ?? [];
      list.push(ev);
      map.set(key, list);
    }
    return map;
  }, [events]);

  const daysInMonth = daysInBsMonth(view.year, view.month);
  const leadingBlanks = firstWeekdayOfBsMonth(view.year, view.month);
  const weekdayLabels = lang === "ne" ? WEEKDAYS_NE : WEEKDAYS_EN;

  const goMonth = (delta: number) => {
    let { year, month } = view;
    month += delta;
    if (month < 0) { month = 11; year -= 1; }
    if (month > 11) { month = 0; year += 1; }
    if (hasBsYear(year)) setView({ year, month });
  };

  const { upcoming, past } = useMemo(() => {
    const now = bsOrder(today);
    const isPast = (ev: EventItem) => bsOrder(adToBs(ev.date)) < now;
    // The API sends events oldest first; past ones read better newest first.
    return { upcoming: events.filter((ev) => !isPast(ev)), past: events.filter(isPast).reverse() };
  }, [events, today]);

  const openDay = (day: BsYMD) => {
    setSelected(day);
    setView({ year: day.year, month: day.month });
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const selectedEvents = eventsByDay.get(bsKey(selected)) ?? [];
  const isToday = (y: BsYMD) => y.year === today.year && y.month === today.month && y.date === today.date;

  return (
    <section id="calendar" className="section">
      <div className="container-x">
        <SectionHead
          kicker={lang === "ne" ? "तालिका" : "Schedule"}
          title={t(STR.calTitle)}
          sub={t(STR.calSubtitle)}
        />

        <div ref={cardRef} className="card" style={{ padding: 0, overflow: "hidden", scrollMarginTop: 90 }}>
          <div className="cal-split">
            <div className="cal-split-grid" style={{ padding: 28 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                <button
                  aria-label="Previous month"
                  onClick={() => goMonth(-1)}
                  style={{ width: 32, height: 32, borderRadius: 8, border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink-dim)" }}
                >
                  <Icon name="chevron-left" size={16} />
                </button>
                <div
                  className={lang === "en" ? "en" : "ne"}
                  style={{ fontFamily: lang === "en" ? "var(--f-serif)" : "var(--f-deva-serif)", fontSize: 20, fontWeight: 600 }}
                >
                  {bsMonthLabel(view.year, view.month, lang)}
                </div>
                <button
                  aria-label="Next month"
                  onClick={() => goMonth(1)}
                  style={{ width: 32, height: 32, borderRadius: 8, border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink-dim)" }}
                >
                  <Icon name="chevron-right" size={16} />
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 8 }}>
                {weekdayLabels.map((w) => (
                  <div key={w} className="mono" style={{ textAlign: "center", fontSize: 11, color: "var(--ink-muted)", padding: "6px 0", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    {w}
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
                {Array.from({ length: leadingBlanks }).map((_, i) => (
                  <div key={`b${i}`} />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const date = i + 1;
                  const cell: BsYMD = { year: view.year, month: view.month, date };
                  const selectedCell = cell.date === selected.date && cell.month === selected.month && cell.year === selected.year;
                  const hasEvents = eventsByDay.has(bsKey(cell));
                  return (
                    <button
                      key={date}
                      onClick={() => setSelected(cell)}
                      aria-pressed={selectedCell}
                      aria-label={hasEvents ? `${date}, ${t(STR.calHasEvent)}` : undefined}
                      style={{
                        position: "relative",
                        aspectRatio: "1",
                        borderRadius: 8,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 14,
                        fontFamily: "var(--f-mono)",
                        fontWeight: hasEvents ? 700 : 400,
                        background: hasEvents ? EVENT_COLOR : selectedCell ? "var(--ink)" : isToday(cell) ? "#0094da1f" : "transparent",
                        color: hasEvents ? EVENT_INK : selectedCell ? "var(--bg)" : "var(--ink)",
                        border: `2px solid ${selectedCell ? "var(--ink)" : isToday(cell) ? "var(--accent)" : "transparent"}`,
                        transition: "all .15s",
                      }}
                    >
                      {date}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 18, fontSize: 13, color: "var(--ink-dim)" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 16, height: 16, borderRadius: 4, background: EVENT_COLOR }} />
                  {t(STR.calHasEvent)}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 16, height: 16, borderRadius: 4, border: "2px solid var(--accent)", background: "#0094da1f" }} />
                  {t(STR.calToday)}
                </span>
              </div>
            </div>

            <div style={{ padding: 28 }}>
              <div className="mono" style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {isToday(selected) ? t(STR.calToday) : t(STR.calEventsOn)}
              </div>
              <div
                className={lang === "en" ? "en" : "ne"}
                style={{ fontFamily: lang === "en" ? "var(--f-serif)" : "var(--f-deva-serif)", fontSize: 19, fontWeight: 600, marginBottom: 20 }}
              >
                {bsDateLabel(selected, lang)}
              </div>

              {selectedEvents.length === 0 ? (
                <div style={{ color: "var(--ink-muted)", fontSize: 14 }}>{t(STR.calNoEvents)}</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {selectedEvents.map((ev) => {
                    const kind = EVENT_KINDS.find((k) => k.id === ev.kind);
                    return (
                      <div key={ev.id} style={{ padding: 16, borderRadius: 10, background: "var(--surface-2)", border: "1px solid var(--line)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                          <span className="badge new">{kind ? (lang === "en" ? kind.en : kind.ne) : ev.kind}</span>
                          <span className="mono" style={{ fontSize: 12, color: "var(--ink-muted)" }}>{lt(ev, "time", lang)}</span>
                        </div>
                        <div style={{ fontWeight: 600, marginBottom: 6, overflowWrap: "anywhere" }}>{lt(ev, "title", lang)}</div>
                        {lt(ev, "loc", lang) && (
                          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--ink-dim)" }}>
                            <Icon name="pin" size={14} />
                            {lt(ev, "loc", lang)}
                          </div>
                        )}
                        {lt(ev, "details", lang) && (
                          <div style={{ marginTop: 10, fontSize: 14.5, lineHeight: 1.6, color: "var(--ink-dim)", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                            {lt(ev, "details", lang)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {upcoming.length > 0 && <EventList title={t(STR.calUpcoming)} events={upcoming} onPick={openDay} />}
        {past.length > 0 && <EventList title={t(STR.calPast)} events={past.slice(0, pastShown)} onPick={openDay} />}
        {past.length > pastShown && (
          <div style={{ textAlign: "center", marginTop: 18 }}>
            <button type="button" className="btn btn-ghost" onClick={() => setPastShown((n) => n + PAST_STEP)}>{t(STR.calMorePast)}</button>
          </div>
        )}
      </div>
    </section>
  );
}
