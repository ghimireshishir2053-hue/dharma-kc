"use client";

import { STR, useLang, lt, BiString } from "@/lib/i18n";
import { useSite } from "@/lib/site";
import { todayBs } from "@/lib/bsCalendar";
import Icon from "./Icon";
import SocialIcon from "./SocialIcon";

// Sections that live on their own route rather than as a homepage anchor.
const OWN_PAGES: Record<string, string> = {
  grievance: "/grievance",
  calendar: "/calendar",
  "krishi-bank": "/krishi-bank",
  diaspora: "/diaspora",
};

function FooterCol({ title, items }: { title: string; items: [BiString, string][] }) {
  const { t } = useLang();
  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 16 }}>
        {title}
      </div>
      <ul
        style={{
          listStyle: "none", fontSize: 13, color: "var(--ink-dim)",
          display: "flex", flexDirection: "column", gap: 10,
        }}
      >
        {items.map(([s, id], i) => (
          <li key={i}>
            <a
              href={OWN_PAGES[id] ?? "/#" + id}
              onClick={(e) => {
                const el = OWN_PAGES[id] ? null : document.getElementById(id);
                if (!el) return; // it is on another page: follow the link
                e.preventDefault();
                window.scrollTo({ top: el.offsetTop - 70, behavior: "smooth" });
              }}
              style={{ transition: "color .15s" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--ink)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--ink-dim)")}
            >
              {t(s)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { mp: MP_DATA, cv: CV, socials: SOCIALS } = useSite();
  const { lang, t } = useLang();
  return (
    <footer
      style={{ background: "var(--bg-soft)", borderTop: "1px solid var(--line)", padding: "64px 0 32px" }}
    >
      <div className="container-x">
        <div className="r-grid-footer">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
              <div
                style={{
                  width: 40, height: 40, borderRadius: 8,
                  background: "var(--accent)", color: "var(--accent-ink)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "var(--f-deva-serif)", fontWeight: 700, fontSize: 22,
                }}
              >
                ध
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{lt(MP_DATA, "name", lang)}</div>
                <div className="mono" style={{ fontSize: 13, color: "var(--ink-muted)" }}>
                  {lang === "en" ? "MP · Lamjung" : "सांसद · लमजुङ"}
                </div>
              </div>
            </div>
            <p
              style={{
                color: "var(--ink-dim)", fontSize: 14, lineHeight: 1.6,
                marginBottom: 20, maxWidth: 360,
              }}
            >
              {lang === "en"
                ? "Official portal for Hon. Dharma Raj K.C., Member of Parliament, House of Representatives, representing Lamjung in Nepal's Federal Parliament."
                : "माननीय धर्मराज के.सी. — सांसद, प्रतिनिधि सभा, संघीय संसद नेपाल, लमजुङ प्रतिनिधित्व गर्ने आधिकारिक पोर्टल।"}
            </p>
            <div
              style={{
                fontSize: 13, color: "var(--ink-dim)",
                display: "flex", flexDirection: "column", gap: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Icon name="pin" size={14} /> {t(STR.footerAddress)}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Icon name="mail" size={14} /> <a href={`mailto:${MP_DATA.email}`}>{MP_DATA.email}</a>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Icon name="phone" size={14} /> <a href={`tel:${MP_DATA.phone.replace(/[^+\d]/g, "")}`}>{MP_DATA.phone}</a>
              </div>
            </div>

            <div style={{ marginTop: 24 }}>
              <div className="eyebrow" style={{ marginBottom: 12 }}>
                {lang === "en" ? "Find Dharma K.C. on" : "धर्मराज के.सी.लाई यहाँ भेट्नुहोस्"}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                {SOCIALS.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="social-btn"
                    style={{
                      width: 40, height: 40, borderRadius: 10,
                      border: "1px solid var(--line)", background: "var(--surface)",
                      color: "var(--ink-dim)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all .15s",
                    }}
                  >
                    <SocialIcon name={s.id} size={18} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <FooterCol
            title={lang === "en" ? "Work" : "कार्य"}
            items={[
              [STR.navSectors, "sectors"],
              [STR.navVideos, "videos"],
              [STR.navLamjung, "lamjung"],
              [STR.navKrishiBank, "krishi-bank"],
            ]}
          />

          <FooterCol
            title={lang === "en" ? "Citizen" : "नागरिक"}
            items={[
              [STR.navGrievance, "grievance"],
              [STR.navCalendar, "calendar"],
              [STR.navDiaspora, "diaspora"],
            ]}
          />

          <div>
            <div className="eyebrow" style={{ marginBottom: 16 }}>
              {lang === "en" ? "About the MP" : "सांसदबारे"}
            </div>
            <ul
              style={{
                listStyle: "none", fontSize: 13, color: "var(--ink-dim)",
                display: "flex", flexDirection: "column", gap: 8,
              }}
            >
              {(lang === "en" ? CV.accoladesEn : CV.accoladesNe).slice(0, 4).map((a, i) => (
                <li key={i} style={{ display: "flex", gap: 8, lineHeight: 1.5 }}>
                  <span style={{ color: "var(--accent)", flexShrink: 0 }}>→</span>
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          style={{
            borderTop: "1px solid var(--line)", paddingTop: 28,
            display: "flex", justifyContent: "space-between", alignItems: "center",
            fontSize: 13, color: "var(--ink-muted)", fontFamily: "var(--f-mono)",
            flexWrap: "wrap", gap: 12,
          }}
        >
          <span>{t(STR.footerDisclaimer)}</span>
          <span suppressHydrationWarning>© {todayBs().year} · {lt(MP_DATA, "name", lang)}</span>
        </div>
      </div>
    </footer>
  );
}
