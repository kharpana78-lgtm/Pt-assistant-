/**
 * ENGINE LAYER — document intelligence.
 * Extracts readable text from PDF / DOCX / text uploads so the assistant can
 * study exams, lecture notes and protocols the doctor sends.
 */

export const runtime = "nodejs";

export async function parsePdf(buf: Buffer): Promise<string> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: new Uint8Array(buf) });
  try {
    const result = await parser.getText();
    return (result?.text ?? "") as string;
  } finally {
    try { await parser.destroy(); } catch { /* noop */ }
  }
}

async function parseDocx(buf: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer: buf });
  return result.value ?? "";
}

export interface ExtractedFile {
  kind: "pdf" | "docx" | "text" | "audio" | "image" | "other";
  text: string;
}

export function detectKind(name: string): ExtractedFile["kind"] {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return "pdf";
  if (ext === "docx" || ext === "doc") return "docx";
  if (["txt", "md", "csv", "rtf"].includes(ext)) return "text";
  if (["mp3", "wav", "m4a", "ogg", "aac", "webm"].includes(ext)) return "audio";
  if (["png", "jpg", "jpeg", "webp", "gif"].includes(ext)) return "image";
  return "other";
}

export async function extractText(name: string, base64: string): Promise<ExtractedFile> {
  const kind = detectKind(name);
  const buf = Buffer.from(base64, "base64");
  try {
    if (kind === "pdf") return { kind, text: (await parsePdf(buf)).slice(0, 220000) };
    if (kind === "docx") return { kind, text: (await parseDocx(buf)).slice(0, 220000) };
    if (kind === "text") return { kind, text: buf.toString("utf8").slice(0, 220000) };
    if (kind === "audio") {
      return { kind, text: "" };
    }
  } catch {
    return { kind, text: "" };
  }
  return { kind, text: "" };
}

export function fileSizeLabel(bytes: number): string {
  if (bytes > 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
