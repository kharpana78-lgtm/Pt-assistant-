"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import AppShell from "@/components/AppShell";

interface StudyFile {
  id: string; name: string; kind: string; size: string; hasText: boolean; createdAt: string;
}

const KIND_ICON: Record<string, string> = { pdf: "📕", docx: "📘", text: "📄", audio: "🎧", image: "🖼️", other: "📦" };

export default function StudyPage() {
  const [files, setFiles] = useState<StudyFile[]>([]);
  const [activeFile, setActiveFile] = useState<StudyFile | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [listening, setListening] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const imageBlobs = useRef<Map<string, File>>(new Map());

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/study");
      if (res.ok) setFiles(((await res.json()).files ?? []) as StudyFile[]);
    } catch { /* noop */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function upload(list: FileList | File[]) {
    setUploading(true);
    for (const f of Array.from(list).slice(0, 4)) {
      if (f.size > 6 * 1024 * 1024) { alert(`${f.name} exceeds 6MB.`); continue; }
      const base64 = await toBase64(f);
      try {
        const res = await fetch("/api/study", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "upload", name: f.name, base64 }),
        });
        const data = await res.json();
        if (data.file?.id && f.type.startsWith("image/")) imageBlobs.current.set(data.file.id, f);
      } catch { alert(`Failed to upload ${f.name}`); }
    }
    setUploading(false);
    load();
  }

  async function ask(text?: string) {
    const q = (text ?? question).trim();
    if (!q || !activeFile || busy) return;
    setBusy(true);
    setAnswer(null);
    setQuestion("");
    try {
      const res = await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ask", fileId: activeFile.id, question: q }),
      });
      const data = await res.json();
      setAnswer(data.answer ?? "No answer.");
    } catch {
      setAnswer("⚠️ Connection error.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    await fetch(`/api/study?id=${id}`, { method: "DELETE" });
    if (activeFile?.id === id) { setActiveFile(null); setAnswer(null); }
    load();
  }

  async function runAction(action: "exam" | "summarize" | "flashcards", count = 6) {
    if (!activeFile || busy) return;
    setBusy(true);
    setAnswer(null);
    try {
      const res = await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, fileId: activeFile.id, count }),
      });
      const data = await res.json();
      setAnswer(data.answer ?? "مقدرتش أعالج الملف ده.");
    } catch {
      setAnswer("⚠️ Connection error.");
    } finally {
      setBusy(false);
    }
  }
  const generateExam = () => runAction("exam", 6);

  async function ocr(file: StudyFile) {
    const blob = imageBlobs.current.get(file.id);
    if (!blob) { alert("Re-upload the image in this session to run OCR, or send it through the Assistant's 📎 button with the OCR chip."); return; }
    setAnswer("🔍 Running OCR on the image…");
    try {
      const mod = await import("tesseract.js");
      const Tesseract = mod.default ?? mod;
      const { data } = await Tesseract.recognize(blob, "eng");
      const text = data?.text?.trim() ?? "";
      if (text.length < 5) { setAnswer("Couldn't extract readable text."); return; }
      await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "patch-text", fileId: file.id, text }),
      });
      setAnswer(`✅ OCR complete — ${text.length} characters attached to the file. Now ask me anything about it.`);
      load();
    } catch {
      setAnswer("OCR engine failed to load (offline?).");
    }
  }

  function dictate() {
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) { alert("Speech recognition needs Chrome/Edge."); return; }
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.onresult = (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      setQuestion(t);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  }

  return (
    <AppShell>
      <div className="p-5 lg:p-8 max-w-6xl mx-auto w-full">
        <header className="mb-5">
          <p className="text-teal text-xs font-bold tracking-[0.18em] uppercase mb-1">Study Room — your Kimi-style workspace</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">Upload it. Understand it. Question it.</h1>
          <p className="text-mute text-sm mt-2 max-w-2xl">
            Exams, lecture PDFs, DOCX notes, text files, images (with OCR) and audio notes — the assistant reads them
            and answers strictly from their content. Use the 🎙️ mic to ask by voice.
          </p>
        </header>

        <div className="grid lg:grid-cols-5 gap-4">
          {/* File manager */}
          <section className="lg:col-span-2 space-y-3">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); upload(e.dataTransfer.files); }}
              onClick={() => inputRef.current?.click()}
              className={`card p-6 text-center cursor-pointer transition ${dragOver ? "border-teal bg-teal/5" : "hover:border-line2"}`}
            >
              <input ref={inputRef} type="file" hidden multiple accept=".pdf,.docx,.doc,.txt,.md,.csv,.mp3,.wav,.m4a,image/*" onChange={(e) => e.target.files && upload(e.target.files)} />
              <p className="text-3xl mb-2">📥</p>
              <p className="font-semibold text-sm">{uploading ? "Uploading & extracting text…" : "Drop files here or click to upload"}</p>
              <p className="text-mute text-xs mt-1">PDF · DOCX · TXT · Images (OCR) · Audio</p>
            </div>

            <div className="card p-2 max-h-[52vh] overflow-y-auto">
              {files.map((f) => (
                <div key={f.id} className={`group flex items-center gap-2 rounded-lg px-3 py-2.5 border mb-1 cursor-pointer ${activeFile?.id === f.id ? "border-teal/50 bg-teal/5" : "border-transparent hover:bg-panel2"}`} onClick={() => { setActiveFile(f); setAnswer(null); }}>
                  <span className="text-lg">{KIND_ICON[f.kind] ?? "📦"}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{f.name}</p>
                    <p className="text-[11px] text-mute">{f.size} · {f.hasText ? "✅ readable" : f.kind === "audio" ? "🎧 audio stored" : "⚠️ needs OCR / scanned"}</p>
                  </div>
                  {f.kind === "image" && <button onClick={(e) => { e.stopPropagation(); ocr(f); }} className="text-[11px] text-teal hover:underline">OCR</button>}
                  <button onClick={(e) => { e.stopPropagation(); remove(f.id); }} className="opacity-0 group-hover:opacity-100 text-danger text-xs">✕</button>
                </div>
              ))}
              {files.length === 0 && <p className="text-mute text-xs p-4">No files yet — your exam bank and lectures will live here.</p>}
            </div>
          </section>

          {/* Q&A panel */}
          <section className="lg:col-span-3 card p-5 flex flex-col min-h-[480px]">
            {!activeFile ? (
              <div className="m-auto text-center text-mute">
                <p className="text-4xl mb-3">🎓</p>
                <p className="text-sm max-w-xs mx-auto">Select a file on the left, then ask anything: “solve question 2”, “summarize”, “explain this protocol”…</p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 pb-3 border-b border-line mb-3">
                  <span className="text-xl">{KIND_ICON[activeFile.kind] ?? "📦"}</span>
                  <p className="font-semibold text-sm truncate flex-1">{activeFile.name}</p>
                  <span className="chip !cursor-default">{activeFile.hasText ? "Context loaded" : "Limited context"}</span>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {busy && (
                    <div className="flex items-center gap-2 text-mute text-sm">
                      <span className="thinking-dot w-2 h-2 rounded-full bg-teal inline-block" />
                      <span className="thinking-dot w-2 h-2 rounded-full bg-teal inline-block" />
                      <span className="thinking-dot w-2 h-2 rounded-full bg-teal inline-block" />
                      <span className="ml-2">Reading the file…</span>
                    </div>
                  )}
                  {answer && <div className="md fade-up"><ReactMarkdown>{answer}</ReactMarkdown></div>}
                </div>
                <div className="pt-3 border-t border-line flex items-end gap-2 mt-3">
                  <button onClick={dictate} className={`btn btn-ghost px-3 ${listening ? "!text-danger rec-pulse" : ""}`} title="Ask by voice">🎙️</button>
                  <textarea className="input resize-none" rows={1} placeholder={`Ask about ${activeFile.name.slice(0, 24)}…`} value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(); } }} />
                  <button onClick={() => ask()} disabled={busy} className="btn btn-primary">Ask</button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  <button className="chip !border-teal/50 !text-teal" onClick={() => runAction("summarize")}>📌 ملخص فوري</button>
                  <button className="chip !border-amber/50 !text-amber" onClick={() => runAction("flashcards")}>🃏 بطاقات مراجعة</button>
                  <button className="chip !border-mint/50 !text-mint" onClick={generateExam}>🧪 امتحان MCQ</button>
                  {["What are the exam-worthy points?", "اشرح المحتوى بالعربي"].map((s) => (
                    <button key={s} className="chip" onClick={() => ask(s)}>{s}</button>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

interface SR { lang: string; interimResults: boolean; onresult: ((e: never) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void }

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}
