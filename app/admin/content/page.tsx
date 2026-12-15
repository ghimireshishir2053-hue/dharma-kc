"use client";

import { useEffect, useState } from "react";
import { ProtectedAdminLayout } from "@/components/admin/ProtectedLayout";
import { SITE_FIELDS, type SiteField, type SiteValues } from "@/lib/siteContent";

const GROUPS = [...new Set(SITE_FIELDS.map((f) => f.group))];
const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px", border: "1px solid #D1D8DE", borderRadius: "6px",
  fontSize: "14px", boxSizing: "border-box", background: "white", fontFamily: "inherit",
};

function Input({ field, value, onChange }: { field: SiteField; value: string; onChange: (v: string) => void }) {
  if (field.type === "toggle") {
    return (
      <label style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, fontWeight: 600 }}>
        <input type="checkbox" checked={value === "yes"} onChange={(e) => onChange(e.target.checked ? "yes" : "no")} style={{ width: 18, height: 18 }} />
        {field.label}
      </label>
    );
  }
  const long = field.type === "area" || field.type === "lines";
  const props = { value, maxLength: field.max, required: field.required, style: inputStyle };
  return (
    <label style={{ display: "block" }}>
      <span style={{ display: "block", marginBottom: 6, fontSize: 13.5, fontWeight: 600 }}>{field.label}</span>
      {long ? (
        <textarea {...props} rows={field.type === "lines" ? 5 : 3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...props} onChange={(e) => onChange(e.target.value)} />
      )}
      {field.hint && <span style={{ display: "block", marginTop: 5, fontSize: 12.5, color: "#6B7280" }}>{field.hint}</span>}
    </label>
  );
}

function ContentEditor() {
  const [values, setValues] = useState<SiteValues | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/admin/api/content")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setValues)
      .catch(() => setMessage({ ok: false, text: "Could not load the site content." }));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/admin/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (res.ok) {
        setValues(data);
        setMessage({ ok: true, text: "Saved. The public site is updated." });
      } else {
        const field = SITE_FIELDS.find((f) => data.error === `invalid_value:${f.key}`);
        setMessage({ ok: false, text: field ? `Please check “${field.label}”.` : "Could not save. Please try again." });
      }
    } catch {
      setMessage({ ok: false, text: "Could not save. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 900 }}>
      <h1 style={{ fontSize: "26px", margin: "0 0 6px" }}>✏️ Site content</h1>
      <p style={{ color: "#6B7280", fontSize: "13.5px", margin: "0 0 24px" }}>
        Profile, contact details and the call for experts shown on the public site.
      </p>
      {values && (
        <form onSubmit={save}>
          {GROUPS.map((g) => (
            <section key={g} style={{ background: "white", padding: 24, borderRadius: 12, border: "1px solid #E1E7EC", marginBottom: 18 }}>
              <h2 style={{ fontSize: 17, margin: "0 0 18px" }}>{g}</h2>
              <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
                {SITE_FIELDS.filter((f) => f.group === g).map((f) => (
                  <div key={f.key} style={f.type === "toggle" ? { gridColumn: "1 / -1" } : undefined}>
                    <Input field={f} value={values[f.key]} onChange={(v) => setValues({ ...values, [f.key]: v })} />
                  </div>
                ))}
              </div>
            </section>
          ))}
          <button type="submit" disabled={saving} style={{ padding: "12px 26px", background: "#0094DA", color: "white", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>
      )}
      {message && (
        <div role="status" style={{ marginTop: 16, padding: "12px 16px", borderRadius: 8, fontSize: 13.5, background: message.ok ? "#E3F4EA" : "#FDEEEE", color: message.ok ? "#1F8A50" : "#B23A3A" }}>
          {message.text}
        </div>
      )}
    </div>
  );
}

export default function AdminContent() {
  return (
    <ProtectedAdminLayout>
      <ContentEditor />
    </ProtectedAdminLayout>
  );
}
