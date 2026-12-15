"use client";

import { useEffect } from "react";

/**
 * Opens the page at the section named in the address (/#lamjung). The browser's
 * own jump is lost while the page starts up, and lists that load afterwards
 * push sections down, so hold the position until things settle or the visitor
 * scrolls.
 */
export default function HashScroll() {
  useEffect(() => {
    const [nav] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const el = nav?.type === "back_forward" ? null : document.getElementById(window.location.hash.slice(1));
    if (!el) return;
    const align = () => el.scrollIntoView({ behavior: "instant", block: "start" });
    const watch = new ResizeObserver(align);
    const stop = () => {
      watch.disconnect();
      clearTimeout(timer);
      for (const e of EVENTS) window.removeEventListener(e, stop);
    };
    const timer = setTimeout(stop, 3000);
    for (const e of EVENTS) window.addEventListener(e, stop, { passive: true });
    align();
    watch.observe(document.body);
    return stop;
  }, []);
  return null;
}

const EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
