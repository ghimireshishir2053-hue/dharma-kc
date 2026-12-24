"use client";

import { useEffect, useRef, type ReactNode, type TextareaHTMLAttributes } from "react";
import { STR, useLang, type BiString } from "@/lib/i18n";
import { countWords, FILE_MIME, MAX_FILE_BYTES, MAX_WORDS, type FileKind, type FilePayload } from "@/lib/submission";
import { Field } from "./FormField";
import Icon from "./Icon";

const devanagari = (n: number) => String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)]);

/** Optional email address. */
export function EmailField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useLang();
  return (
    <Field label={t(STR.formEmail)} optional>
      <input type="email" inputMode="email" autoComplete="email" maxLength={200} placeholder="name@example.com" value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

type WordsProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & { value: string; onChange: (v: string) => void };

/** Text box with a live word count. The form can't be sent while it is over the limit. */
export function WordsArea({ value, onChange, ...rest }: WordsProps) {
  const { lang } = useLang();
  const ref = useRef<HTMLTextAreaElement>(null);
  const words = countWords(value);
  const over = words > MAX_WORDS;
  const en = lang === "en";
  const num = (n: number) => (en ? String(n) : devanagari(n));
  const overMsg = en ? `Please keep this to ${MAX_WORDS} words. You are ${words - MAX_WORDS} over.` : `कृपया ${num(MAX_WORDS)} शब्दभित्र लेख्नुहोस्। ${num(words - MAX_WORDS)} शब्द बढी भयो।`;

  useEffect(() => ref.current?.setCustomValidity(over ? overMsg : ""), [over, overMsg]);

  return (
    <>
      <textarea ref={ref} rows={4} {...rest} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={over || undefined} />
      <div style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.4, textAlign: "right", color: over ? "#B23A3A" : "var(--ink-muted)", fontWeight: over ? 600 : 400 }}>
        {over ? overMsg : en ? `${words} / ${MAX_WORDS} words` : `${num(words)} / ${num(MAX_WORDS)} शब्द`}
      </div>
    </>
  );
}

type FileProps = { label: ReactNode; hint: BiString; kinds: FileKind[]; file: File | null; onChange: (f: File | null) => void; onError: (code: string | null) => void };

/** Optional attachment: one file, checked for size and type before it is sent. */
export function FileField({ label, hint, kinds, file, onChange, onError }: FileProps) {
  const { t } = useLang();
  const input = useRef<HTMLInputElement>(null);

  const pick = (f: File | undefined) => {
    if (input.current) input.current.value = ""; // so the same file can be chosen again
    if (!f) return;
    const ext = f.name.split(".").pop()?.toLowerCase().replace("jpeg", "jpg") ?? "";
    const problem = f.size > MAX_FILE_BYTES ? "invalid_value:fileSize" : !kinds.includes(ext as FileKind) ? "invalid_value:fileType" : null;
    onError(problem);
    if (!problem) onChange(f);
  };

  return (
    <Field group label={label} optional style={{ marginBottom: 20 }}>
      <input
        ref={input}
        type="file"
        hidden
        accept={kinds.map((k) => `.${k},${FILE_MIME[k]}`).join(",")}
        onChange={(e) => pick(e.target.files?.[0])}
      />
      {file ? (
        <div className="file-row">
          <Icon name="doc" size={16} />
          <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</span>
          <span style={{ color: "var(--ink-muted)", fontSize: 12.5, flexShrink: 0 }}>{file.size < 1048576 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1048576).toFixed(1)} MB`}</span>
          <button type="button" onClick={() => onChange(null)} style={{ color: "#B23A3A", fontSize: 13, padding: "6px 4px", flexShrink: 0 }}>
            {t(STR.grAttachRemove)}
          </button>
        </div>
      ) : (
        <button type="button" className="file-row file-pick" onClick={() => input.current?.click()}>
          <Icon name="upload" size={16} /> {t(STR.formChooseFile)}
        </button>
      )}
      <div style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.4, color: "var(--ink-muted)" }}>{t(hint)}</div>
    </Field>
  );
}

/** Reads a chosen file into the form's JSON. */
export async function filePayload(file: File | null): Promise<FilePayload | undefined> {
  if (!file) return undefined;
  const url = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
  return { name: file.name, data: url.slice(url.indexOf(",") + 1) };
}
