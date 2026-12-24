import { FILE_MIME, MAX_FILE_BYTES, type FileKind } from "@/lib/submission";
import { prisma } from "@/lib/db";
import type { Body } from "./request";
import { Invalid } from "./validate";

/** Largest request a form with one attached file may send (base64 adds a third). */
export const MAX_UPLOAD_BODY = Math.ceil((MAX_FILE_BYTES * 4) / 3) + 128 * 1024;

// All attachments together. Stops a flood of uploads from filling the server.
const MAX_STORED_BYTES = 2 * 1024 ** 3;

export type Upload = { name: string; mime: string; size: number; data: Uint8Array<ArrayBuffer> };

/** The real type, read from the file's own bytes: names and browser types can lie. */
function kindOf(b: Buffer): FileKind | null {
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return "pdf";
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))) return "doc";
  if (b.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])) && b.includes("word/document.xml")) return "docx";
  return null;
}

/** Optional attached file. */
export function optFile(body: Body, field: string, allowed: readonly FileKind[]): Upload | null {
  const raw = body[field];
  if (raw === undefined || raw === null) return null;
  const { name, data } = raw as { name?: unknown; data?: unknown };
  if (typeof name !== "string" || typeof data !== "string" || !data || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new Invalid(field);
  const bytes = Buffer.from(data, "base64");
  if (bytes.length > MAX_FILE_BYTES) throw new Invalid("fileSize");
  const kind = kindOf(bytes);
  if (!kind || !allowed.includes(kind)) throw new Invalid("fileType");
  // Keep the sender's file name for the office, minus anything unsafe, and
  // always end it with the type we actually found.
  const stem = name.replace(/\.[^.]*$/, "").replace(/[\p{C}\\/:*?"<>|]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 100);
  return { name: `${stem || "file"}.${kind}`, mime: FILE_MIME[kind], size: bytes.length, data: new Uint8Array(bytes) };
}

/** Refuses the file once stored attachments have reached their limit. */
export async function assertRoomFor(file: Upload | null) {
  if (!file) return;
  const { _sum } = await prisma.attachment.aggregate({ _sum: { size: true } });
  if ((_sum.size ?? 0) + file.size > MAX_STORED_BYTES) throw new Invalid("fileStorage");
}
