"use client";

import { useEffect, useState } from "react";
import { ProtectedAdminLayout } from "@/components/admin/ProtectedLayout";

type Activity = { id: string; username: string; action: string; target: string | null; createdAt: string };

const ERRORS: Record<string, string> = {
  invalid_credentials: "Your current password isn't right.",
  weak_password: "Use at least 14 characters for the new password.",
  rate_limited: "Too many attempts. Please wait 15 minutes and try again.",
};
const inputStyle: React.CSSProperties = { width: "100%", padding: "10px", border: "1px solid #D1D8DE", borderRadius: "6px", fontSize: "14px", boxSizing: "border-box" };
const card: React.CSSProperties = { background: "white", padding: 24, borderRadius: 12, border: "1px solid #E1E7EC", marginBottom: 18 };

function Account() {
  const [form, setForm] = useState({ current: "", next: "", again: "" });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [activity, setActivity] = useState<Activity[]>([]);

  useEffect(() => {
    fetch("/admin/api/activity").then((r) => (r.ok ? r.json() : [])).then(setActivity).catch(() => {});
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.next !== form.again) return setMessage({ ok: false, text: "The new passwords don't match." });
    const res = await fetch("/admin/api/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current: form.current, next: form.next }),
    }).catch(() => null);
    if (res?.ok) {
      setForm({ current: "", next: "", again: "" });
      return setMessage({ ok: true, text: "Password changed. Other devices have been signed out." });
    }
    const data = await res?.json().catch(() => ({}));
    setMessage({ ok: false, text: ERRORS[data?.error] ?? "Could not change the password. Please try again." });
  };

  const field = (key: keyof typeof form, label: string, auto: string) => (
    <label style={{ display: "block", marginBottom: 14 }}>
      <span style={{ display: "block", marginBottom: 6, fontSize: 13.5, fontWeight: 600 }}>{label}</span>
      <input type="password" required autoComplete={auto} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} style={inputStyle} />
    </label>
  );

  return (
    <div style={{ maxWidth: 760 }}>
      <h1 style={{ fontSize: "26px", margin: "0 0 20px" }}>🔑 Account &amp; activity</h1>
      <form onSubmit={submit} style={card}>
        <h2 style={{ fontSize: 17, margin: "0 0 16px" }}>Change password</h2>
        {field("current", "Current password", "current-password")}
        {field("next", "New password (at least 14 characters)", "new-password")}
        {field("again", "New password again", "new-password")}
        {message && <div role="status" style={{ marginBottom: 14, fontSize: 13.5, color: message.ok ? "#1F8A50" : "#B23A3A" }}>{message.text}</div>}
        <button type="submit" style={{ padding: "11px 22px", background: "#0094DA", color: "white", border: "none", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>
          Change password
        </button>
      </form>
      <div style={card}>
        <h2 style={{ fontSize: 17, margin: "0 0 4px" }}>Recent activity</h2>
        <p style={{ color: "#6B7280", fontSize: 13, margin: "0 0 14px" }}>Sign-ins and changes made in this portal, newest first.</p>
        {activity.map((a) => (
          <div key={a.id} style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px", padding: "9px 0", borderTop: "1px solid #EEF2F5", fontSize: 13 }}>
            <span style={{ color: "#6B7280" }}>{new Date(a.createdAt).toLocaleString()}</span>
            <strong>{a.username}</strong>
            <span>{a.action}</span>
            {a.target && <span style={{ fontFamily: "ui-monospace,monospace", color: "#6B7280" }}>{a.target}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminAccount() {
  return (
    <ProtectedAdminLayout>
      <Account />
    </ProtectedAdminLayout>
  );
}
