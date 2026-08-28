"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import AppShell from "@/components/AppShell";
import VisualRenderer from "@/components/VisualRenderer";

function MessageSegments({ content }: { content: string }) {
  const re = /```visual\s*\n([\s\S]*?)```/g;
  const parts: Array<{ kind: "md" | "visual"; text: string }> = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content))) {
    if (m.index > last) parts.push({ kind: "md", text: content.slice(last, m.index) });
    parts.push({ kind: "visual", text: m[1] });
    last = m.index + m[0].length;
  }
  if (last < content.length) parts.push({ kind: "md", text: content.slice(last) });
  return (
    <>
      {parts.map((seg, j) => {
        if (seg.kind === "md") return <ReactMarkdown key={j}>{seg.text}</ReactMarkdown>;
        try {
          const payload = JSON.parse(seg.text);
          return <VisualRenderer key={j} payload={payload} />;
        } catch {
          return null;
        }
      })}
    </>
  );
}

interface Msg {
  id?: string;
  role: "user" | "assistant";
  content: string;
  meta?: { steps?: string[]; sources?: string[]; suggestions?: string[]; images?: Array<{ src: string; caption: string }>; fromMemory?: boolean };
}

interface Conversation { id: string; title: string; count: number }

interface PendingFile { name: string; base64?: string; text?: string; kind: string }

export default function AssistantPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [webOn, setWebOn] = useState(true);
  const [voiceReply, setVoiceReply] = useState(false);
  const [listening, setListening] = useState(false);
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [ocrBusy, setOcrBusy] = useState<string | null>(null);
  const [showTrace, setShowTrace] = useState<Record<number, boolean>>({});
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [searchQ, setSearchQ] = useState("");
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  /* ---------- conversations ---------- */
  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations ?? []);
      }
    } catch { /* offline */ }
  }, []);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  const loadMessages = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/messages?conversationId=${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setMessages((data.messages ?? []).map((m: { id: string; role: string; content: string; meta: unknown }) => ({
        id: m.id, role: m.role as Msg["role"], content: m.content, meta: (m.meta as Msg["meta"]) ?? undefined,
      })));
    } catch { /* noop */ }
  }, []);

  useEffect(() => {
    // handoff from other pages (cases, library, study)
    try {
      const handoff = localStorage.getItem("ptm-handoff");
      if (handoff) {
        const h = JSON.parse(handoff) as { text?: string };
        if (h.text) setInput(h.text);
        localStorage.removeItem("ptm-handoff");
      }
    } catch { /* noop */ }
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);

  function newChat() {
    setActiveId(null);
    setMessages([]);
    setInput("");
    setPending([]);
  }

  async function copyConversation(id: string) {
    try {
      const res = await fetch(`/api/messages?conversationId=${id}`);
      const data = await res.json();
      const text = (data.messages ?? [])
        .map((m: { role: string; content: string }) => `${m.role === "user" ? "👤 Me" : "🤖 Assistant"}:\n${m.content}`)
        .join("\n\n────────────────\n\n");
      await navigator.clipboard.writeText(text);
      alert("✅ المحادثة اتنسخت كاملة — الصقها في أي حتة.");
    } catch {
      alert("معرفتش أنسخ — جرب تاني.");
    }
  }

  async function deleteConversation(id: string) {
    try {
      const res = await fetch(`/api/conversations?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.preserved) {
        alert("✅ Chat deleted — its experience & knowledge were saved to permanent memory (see Assistant Memory page).");
      }
    } catch { /* noop */ }
    if (activeId === id) newChat();
    loadConversations();
  }

  async function deleteMessage(id: string) {
    await fetch(`/api/messages?id=${id}`, { method: "DELETE" });
    setMessages((m) => m.filter((x) => x.id !== id));
  }

  /* ---------- sending ---------- */
  async function send(text?: string) {
    const message = (text ?? input).trim();
    if ((!message && pending.length === 0) || busy) return;
    setInput("");
    const userMsg: Msg = { role: "user", content: message || `📎 ${pending.map((p) => p.name).join(", ")}` };
    setMessages((m) => [...m, userMsg]);
    setBusy(true);
    const sentPending = [...pending];
    setPending([]);
    abortRef.current = new AbortController();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          conversationId: activeId,
          message: message || "Analyze the attached file.",
          attachments: sentPending.map((p) => ({ name: p.name, base64: p.base64, text: p.text })),
          webEnabled: webOn,
        }),
      });
      if (res.status === 401) { window.location.href = "/login"; return; }
      const data = await res.json();
      if (data.conversationId && data.conversationId !== activeId) {
        setActiveId(data.conversationId);
        loadConversations();
      }
      const reply: Msg = {
        id: data.messageId,
        role: "assistant",
        content: data.markdown ?? "Something went wrong — try again.",
        meta: { steps: data.steps, sources: data.sources, suggestions: data.suggestions, images: data.images },
      };
      setMessages((m) => [...m, reply]);
      if (voiceReply) speak(data.markdown ?? "");
      if (listening) startListening(); // continuous voice conversation
    } catch (e) {
      const aborted = e instanceof Error && e.name === "AbortError";
      setMessages((m) => [...m, { role: "assistant", content: aborted
        ? "⏹️ وقفت التوليد. ابعت السؤال تاني وقت ما تحب."
        : /[\u0600-\u06FF]/.test(message)
          ? "⚠️ الشبكة اتقطعت لحظة والرسالة ما وصلتنيش — متقلقش، ابعتها تاني وأنا هنا. لو بتتكرر، جمل أقصر بتساعد."
          : "⚠️ The connection dropped for a moment and your message didn't reach me — send it again, I'm right here. If it repeats, shorter messages help." }]);
    } finally {
      abortRef.current = null;
      setBusy(false);
    }
  }

  /* ---------- voice ---------- */
  function speak(text: string) {
    try {
      const clean = text.replace(/[#*_>`|\[\]()]/g, " ").slice(0, 1400);
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = /[\u0600-\u06FF]/.test(clean) ? "ar-EG" : "en-US";
      u.rate = 1.05;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch { /* unsupported */ }
  }

  function startListening() {
    const W = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) { alert("Speech recognition needs Chrome/Edge."); return; }
    try { recognitionRef.current?.stop(); } catch { /* noop */ }
    const rec = new Ctor();
    rec.lang = /[\u0600-\u06FF]/.test(input) ? "ar-EG" : "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e: SpeechRecEvent) => {
      const transcript = Array.from(e.results).map((r) => r[0].transcript).join("");
      setInput(transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  }

  /* ---------- files ---------- */
  async function handleFiles(files: FileList | null) {
    if (!files) return;
    for (const f of Array.from(files).slice(0, 3)) {
      if (f.size > 6 * 1024 * 1024) { alert(`${f.name} is larger than 6MB — compress it first.`); continue; }
      const base64 = await readAsBase64(f);
      setPending((p) => [...p, { name: f.name, base64, kind: f.type || "file" }]);
    }
  }

  async function runOcr(file: PendingFile) {
    if (!file.base64) return;
    setOcrBusy(file.name);
    try {
      const mod = await import("tesseract.js");
      const Tesseract = mod.default ?? mod;
      const blob = await (await fetch(`data:application/octet-stream;base64,${file.base64}`)).blob();
      const { data } = await Tesseract.recognize(blob, "eng");
      const text = data?.text?.trim();
      if (text && text.length > 5) {
        setPending((p) => p.map((x) => (x.name === file.name ? { ...x, text } : x)));
        alert(`✅ Extracted ${text.length} characters — the assistant will read them with your question.`);
      } else {
        alert("Couldn't read clear text from this image.");
      }
    } catch {
      alert("OCR engine couldn't load (offline?). The image will still be attached.");
    } finally {
      setOcrBusy(null);
    }
  }

  /* ---------- camera ---------- */
  async function openCamera() {
    setCameraOpen(true);
    setTimeout(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      } catch {
        alert("Camera unavailable — check browser permissions.");
        setCameraOpen(false);
      }
    }, 120);
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    const base64 = dataUrl.split(",")[1];
    setPending((p) => [...p, { name: `camera-${Date.now()}.jpg`, base64, kind: "image/jpeg" }]);
    closeCamera();
  }

  function closeCamera() {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    stream?.getTracks().forEach((t) => t.stop());
    setCameraOpen(false);
  }

  /* ---------- render ---------- */
  return (
    <AppShell>
      <div className="flex h-[calc(100vh-57px)] lg:h-screen">
        {/* Conversation rail */}
        <aside className="hidden md:flex w-64 shrink-0 border-r border-line flex-col">
          <div className="p-3 border-b border-line space-y-2">
            <button onClick={newChat} className="btn btn-primary w-full">＋ New session</button>
            <input className="input !py-1.5 text-xs" placeholder="🔍 ابحث في محادثاتك…" value={searchQ} onChange={(e) => setSearchQ(e.target.value)} />
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {conversations.filter((c) => !searchQ || c.title.toLowerCase().includes(searchQ.toLowerCase())).map((c) => (
              <div key={c.id} className={`group flex items-center gap-1 rounded-lg px-2 py-2 cursor-pointer border ${activeId === c.id ? "bg-panel2 border-line2" : "border-transparent hover:bg-panel2"}`}>
                <button className="flex-1 text-left min-w-0" onClick={() => { setActiveId(c.id); loadMessages(c.id); }}>
                  <span className="block text-sm font-semibold truncate">{c.title}</span>
                  <span className="block text-[11px] text-mute">{c.count} messages</span>
                </button>
                <button onClick={() => copyConversation(c.id)} className="opacity-0 group-hover:opacity-100 text-mute hover:text-teal text-xs px-1" title="نسخ المحادثة كاملة">⧉</button>
                <button onClick={() => deleteConversation(c.id)} className="opacity-0 group-hover:opacity-100 text-danger text-xs px-1" title="حذف الشات — الخبرة والمعرفة هتتحفظ تلقائياً في الذاكرة الدائمة">✕</button>
              </div>
            ))}
            {conversations.length === 0 && <p className="text-mute text-xs p-3">No sessions yet — everything you chat is saved here automatically.</p>}
            {conversations.length > 0 && conversations.filter((c) => !searchQ || c.title.toLowerCase().includes(searchQ.toLowerCase())).length === 0 && (
              <p className="text-mute text-xs p-3">مفيش محادثة بالاسم ده.</p>
            )}
          </div>
        </aside>

        {/* Chat column */}
        <section className="flex-1 min-w-0 flex flex-col">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-b border-line bg-panel/60">
            <span className="font-display font-bold text-sm mr-auto">✦ Assistant — reasoning engine</span>
            <span className={`chip !cursor-default ${webOn ? "!border-teal/40 !text-teal" : "!border-amber/40 !text-amber"}`} title={webOn ? "بحث الويب + المكتبة + الذاكرة" : "وضع الخزنة: البحث في المكتبة والذاكرة فقط"}>
              {webOn ? "🌐 ويب + خزنة" : "🔒 وضع الخزنة فقط"}
            </span>
            {activeId && (
              <button
                onClick={() => { if (confirm("هتحذف الشات ده — الخبرة والمعرفة هتتحفظ في الذاكرة الدائمة. متأكد؟")) deleteConversation(activeId); }}
                className="chip !text-danger/80 hover:!text-danger"
                title="حذف الشات الحالي — الخبرة والمعرفة بتتحفظ تلقائياً في الذاكرة"
              >
                🗑️ حذف الشات (الخبرة محفوظة)
              </button>
            )}
            <button onClick={() => setWebOn(!webOn)} className={`chip ${webOn ? "!border-teal/50 !text-teal" : ""}`}>🌐 Web research {webOn ? "ON" : "OFF"}</button>
            <button onClick={() => setVoiceReply(!voiceReply)} className={`chip ${voiceReply ? "!border-teal/50 !text-teal" : ""}`}>🔊 Voice replies {voiceReply ? "ON" : "OFF"}</button>
            <button onClick={listening ? () => recognitionRef.current?.stop() : startListening} className={`chip ${listening ? "!border-danger/60 !text-danger rec-pulse" : ""}`}>
              🎙️ {listening ? "Listening…" : "Dictate"}
            </button>
            <button onClick={openCamera} className="chip">📷 Camera</button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-5">
            {messages.length === 0 && !busy && (
              <div className="max-w-2xl mx-auto text-center mt-10 fade-up">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-teal/10 border border-teal/30 grid place-items-center text-3xl mb-4">✦</div>
                <h1 className="font-display text-2xl font-bold">What are we solving today?</h1>
                <p className="text-mute mt-2 text-sm max-w-md mx-auto">
                  Case details, assessment questions, protocols, links, exam screenshots, voice notes — I reason through all of it.
                </p>
                <div className="flex flex-wrap justify-center gap-2 mt-6">
                  {["Patient 52F, knee pain 3 months, BMI 31, pain 6/10", "Full protocol for hemiplegia post-stroke", "ابحث عن أحدث أدلة علاج باركنسون", "خريطة ذهنية عن خشونة الركبة", "اشرحلي low back pain من المراجع", "حلل بعمق: ليه التحميل المبكر أفضل من الراحة؟"].map((s) => (
                    <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={m.id ?? i} className={`fade-up flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[92%] lg:max-w-[80%] ${m.role === "user" ? "bg-tealdeep/25 border border-teal/25" : "card"} rounded-2xl px-4 py-3`}>
                  {m.role === "assistant" ? (
                    <>
                      {((m.meta?.steps?.length ?? 0) > 0 || (m.meta?.sources?.length ?? 0) > 0) && (
                        <div className="mb-2 flex items-center gap-2">
                          {m.meta?.fromMemory && <span className="text-[10px] px-2 py-0.5 rounded-full border border-mint/40 bg-mint/10 text-mint">🧠 Instant memory answer</span>}
                          <button onClick={() => setShowTrace((s) => ({ ...s, [i]: !s[i] }))} className="text-[11px] text-mute/60 hover:text-teal">
                            {showTrace[i] ? "▲ Hide reasoning & sources" : "🧾 Reasoning & sources"}
                          </button>
                        </div>
                      )}
                      {showTrace[i] && (
                        <div className="mb-2 text-[11px] text-mute border border-line rounded-lg p-2.5 bg-panel2 fade-up">
                          {(m.meta?.steps?.length ?? 0) > 0 && (
                            <ul className="space-y-0.5 pl-3 list-disc mb-1.5">
                              {m.meta!.steps!.map((s, j) => <li key={j}>{s}</li>)}
                            </ul>
                          )}
                          {(m.meta?.sources?.length ?? 0) > 0 && (
                            <div className="space-y-0.5">
                              <p className="font-bold uppercase tracking-wider text-[9px] text-mute/70">Sources</p>
                              {m.meta!.sources!.slice(0, 5).map((s, j) => (
                                <p key={j} className="truncate">{s.startsWith("http") ? <a href={s} target="_blank" rel="noreferrer" className="text-teal hover:underline">{s}</a> : s}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      <div className="md"><MessageSegments content={m.content} /></div>
                      {m.meta?.images && m.meta.images.length > 0 && (
                        <div className="mt-3 grid gap-2">
                          {m.meta.images.map((img, j) => (
                            <figure key={j} className="rounded-xl overflow-hidden border border-line">
                              <img src={img.src} alt={img.caption} className="w-full max-h-64 object-cover" />
                              <figcaption className="text-[11px] text-mute px-3 py-1.5 bg-panel2">{img.caption}</figcaption>
                            </figure>
                          ))}
                        </div>
                      )}
                      {m.meta?.suggestions && m.meta.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {m.meta.suggestions.map((s) => (
                            <button key={s} className="chip" onClick={() => send(s)}>↪ {s}</button>
                          ))}
                        </div>
                      )}
                      {m.id && (
                        <div className="mt-2 text-right">
                          <button onClick={() => deleteMessage(m.id!)} className="text-[11px] text-mute/60 hover:text-danger">delete</button>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                  )}
                </div>
              </div>
            ))}

            {busy && (
              <div className="flex justify-start fade-up">
                <div className="card rounded-2xl px-5 py-4 flex items-center gap-2">
                  <span className="thinking-dot w-2 h-2 rounded-full bg-teal inline-block" />
                  <span className="thinking-dot w-2 h-2 rounded-full bg-teal inline-block" />
                  <span className="thinking-dot w-2 h-2 rounded-full bg-teal inline-block" />
                  <span className="text-mute text-xs ml-2">Reasoning{webOn ? " · researching if needed" : ""}…</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Pending files */}
          {pending.length > 0 && (
            <div className="px-4 lg:px-8 pb-2 flex flex-wrap gap-2">
              {pending.map((p) => (
                <span key={p.name} className="chip !text-ink">
                  📎 {p.name.slice(0, 24)}
                  {p.text && <span className="text-mint">✓ OCR {p.text.length}ch</span>}
                  {!p.text && /^image|\.(png|jpg|jpeg)$/i.test(p.name + p.kind) && (
                    <button onClick={() => runOcr(p)} className="text-teal hover:underline">
                      {ocrBusy === p.name ? "reading…" : "🔍 OCR"}
                    </button>
                  )}
                  <button onClick={() => setPending((x) => x.filter((y) => y.name !== p.name))} className="text-danger">✕</button>
                </span>
              ))}
            </div>
          )}

          {/* Creator quick actions */}
          <div className="px-4 lg:px-8 pt-2 flex flex-wrap gap-2">
            <button className="chip" onClick={() => send("اكتب آخر موضوع بخط اليد في مذكرة")}>🖊️ مذكرة بخط اليد</button>
            <button className="chip" onClick={() => send("اعمل خريطة ذهنية عن آخر موضوع")}>🧠 خريطة ذهنية</button>
            <button className="chip" onClick={() => send("اعمل ستيكي نوتس عن آخر موضوع")}>🗒️ Sticky Notes</button>
            <button className="chip" onClick={() => send("ارسملي مخطط سير البروتوكول لآخر موضوع")}>🔀 مخطط المراحل</button>
          </div>

          {/* Composer */}
          <div className="border-t border-line bg-panel/80 p-3 lg:p-4">
            <div className="max-w-4xl mx-auto flex items-end gap-2">
              <input ref={fileInputRef} type="file" hidden multiple accept=".pdf,.docx,.doc,.txt,.md,.csv,.mp3,.wav,.m4a,image/*" onChange={(e) => handleFiles(e.target.files)} />
              <button onClick={() => fileInputRef.current?.click()} className="btn btn-ghost px-3" title="Attach exam / file">📎</button>
              <textarea
                className="input resize-none max-h-40 min-h-[46px]"
                rows={1}
                placeholder="Describe a case, ask about an assessment, paste a link… (AR/EN)"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              />
              {busy ? (
                <button onClick={() => abortRef.current?.abort()} className="btn btn-danger px-5">⏹ Stop</button>
              ) : (
                <button onClick={() => send()} className="btn btn-primary px-5">Send ➤</button>
              )}
            </div>
            <p className="text-center text-[10px] text-mute/60 mt-2">
              Voice dictation, camera capture &amp; file OCR are processed on-device where possible · all messages persist in your private database
            </p>
          </div>
        </section>
      </div>

      {/* Camera modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 grid place-items-center p-4">
          <div className="card p-4 w-full max-w-lg">
            <video ref={videoRef} className="w-full rounded-lg bg-black" muted playsInline />
            <div className="flex gap-2 mt-3">
              <button onClick={capturePhoto} className="btn btn-primary flex-1">📸 Capture</button>
              <button onClick={closeCamera} className="btn btn-ghost">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

/* minimal speech-recognition types */
interface SpeechRecResult { [index: number]: { transcript: string }; length: number }
interface SpeechRecEvent { results: SpeechRecResult[] & { length: number } }
interface SpeechRec {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: SpeechRecEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void; stop: () => void;
}

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}
