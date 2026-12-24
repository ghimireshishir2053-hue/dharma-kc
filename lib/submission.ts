// Limits for the citizen forms, shared by the pages and the server.

export const MAX_WORDS = 500;
export const MAX_FILE_MB = 10;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

export const countWords = (v: string) => v.split(/\s+/).filter(Boolean).length;

export type FileKind = "pdf" | "doc" | "docx" | "jpg" | "png";

export const FILE_MIME: Record<FileKind, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  jpg: "image/jpeg",
  png: "image/png",
};

export const CV_KINDS: FileKind[] = ["pdf", "doc", "docx"];
export const LETTER_KINDS: FileKind[] = ["pdf", "doc", "docx", "jpg", "png"];

/** What a form sends for an attached file. */
export type FilePayload = { name: string; data: string };
