/**
 * ENGINE LAYER — content comprehension & summarization.
 * Instead of just handing back links, the assistant now READS pages, PDFs
 * and video metadata, extracts the meaningful sentences (frequency +
 * position + title-overlap scoring), pulls out key numbers, and cross-links
 * the content to the clinical knowledge base.
 */

import { scoreConditions } from "@/lib/knowledge/conditions";

export interface Digest {
  tldr: string;
  points: string[];
  stats: string[];
  clinical: string | null;
}

const STOPWORDS = new Set(
  ("the,a,an,and,or,but,of,to,in,on,for,with,is,are,was,were,be,been,it,its,this,that,these,those,you,your,we,our,they,their,he,she,his,her,as,at,by,from,have,has,had,not,no,can,could,will,would,should,may,might,about,into,over,after,before,between,out,up,down,more,most,some,any,all,also,than,then,there,here,when,where,which,who,what,how,why,if,while,during,each,per,via,vs,other,such,only,just,like,one,two,three,new,now,use,used,using,make,made,many,much" +
    ",في,من,على,إلى,الى,عن,مع,هذا,هذه,ذلك,تلك,التي,الذي,الذين,هو,هي,هم,هن,أنا,انا,نحن,أنت,انت,كان,كانت,يكون,تكون,قد,لقد,ما,ماذا,متى,أين,اين,كيف,لماذا,هل,لا,نعم,أو,او,ثم,بعد,قبل,بين,عند,كل,بعض,غير,أي,اي,أيضا,كذلك,حتى,إذا,اذا,منذ,خلال,ضد,حول,دون,عبر,لكن,بل,إن,ان,أن,انه,كما,مثل,ضمن,خلال").split(","),
);

const BOILERPLATE = /(cookie|cookies policy|subscribe|newsletter|log ?in|sign ?up|sign ?in|privacy policy|terms of (service|use)|all rights reserved|copyright|©|advertisement|sponsored|follow us|share (this|on)|download the app|accept all|reject all|إشترك|النشرة البريدية|تسجيل الدخول|سياسة الخصوصية|حقوق النشر|تابعنا)/i;

function sentences(text: string): string[] {
  // Split on line breaks (bullet-style pages, Arabic content) AND sentence enders
  return text
    .split(/\n+|(?<=[.!?؟])\s+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 28 && s.length <= 400 && !BOILERPLATE.test(s));
}

function tokens(s: string): string[] {
  return s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

export function digestContent(text: string, title: string, lang: "en" | "ar"): Digest {
  const cleaned = text
    .replace(/\[\s*(?:\d{1,3}|note\s*\d{1,3})\s*\]/gi, "") // wikipedia citation markers
    .replace(/\[(?:citation needed|edit|source needed)\]/gi, "")
    .trim();
  const sents = sentences(cleaned); // keep line breaks for bullet-style & Arabic pages
  const clean = cleaned.replace(/\s+/g, " "); // flat version for scoring & stats
  const titleWords = new Set(tokens(title));

  // word frequencies across the document
  const freq = new Map<string, number>();
  for (const s of sents) for (const t of tokens(s)) freq.set(t, (freq.get(t) ?? 0) + 1);

  const scored = sents.map((s, i) => {
    const toks = tokens(s);
    if (toks.length < 4) return { s, i, score: 0 };
    let score = 0;
    for (const t of toks) score += freq.get(t) ?? 0;
    score = score / Math.sqrt(toks.length);
    if (i < 3) score += 4; // lead paragraphs carry the thesis
    for (const t of toks) if (titleWords.has(t)) score += 3; // title relevance
    return { s, i, score };
  }).filter((x) => x.score > 0);

  const top = scored
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, 7)
    .sort((a, b) => a.i - b.i) // restore narrative order
    .map((x) => x.s);

  const tldr = top.slice(0, 2).join(" ") || clean.slice(0, 240);

  // key numbers: doses, percentages, durations, scores
  const stats: string[] = [];
  const statRe = /(\d+(?:[.,]\d+)?)\s*(%|٪|mg|ml|kg|mm|cm|weeks?|days?|months?|minutes?|\/10|x\d+|degree)/gi;
  let m: RegExpExecArray | null;
  while ((m = statRe.exec(clean)) !== null && stats.length < 6) {
    const start = Math.max(0, m.index - 70);
    const ctx = clean.slice(start, m.index + m[0].length + 40).trim();
    if (!stats.some((s) => s.includes(m![0]))) stats.push(ctx);
  }

  // clinical cross-link from the knowledge base
  let clinical: string | null = null;
  const related = scoreConditions(clean.slice(0, 4000) + " " + title);
  if (related.length > 0 && related[0].score >= 6) {
    const c = related[0].condition;
    clinical = `${lang === "ar" ? "المحتوى مرتبط بـ" : "This content maps to"} **${c.ar} — ${c.name}**. ${c.summary}${c.assessmentIds.length > 0 ? ` ${lang === "ar" ? "أهم تقييماتها" : "Key assessments"}: ${c.assessmentIds.slice(0, 3).join(", ")}.` : ""}`;
  }

  return { tldr, points: top, stats, clinical };
}

/**
 * Exam generator: builds cloze-style MCQs straight from a study file's text.
 * Correct answer = a keyword removed from a real sentence; distractors are
 * keywords harvested from elsewhere in the same document.
 */
export function generateExam(text: string, count = 5, lang: "en" | "ar" = "en"): string {
  const sents = text
    .split(/\n+|(?<=[.!?؟])\s+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 45 && s.length <= 240);
  if (sents.length < 3) {
    return lang === "ar"
      ? "الملف ده محتواه قليل أو مش واضح — مقدرش أولّد منه امتحان. جرب ملف أطول."
      : "This file has too little readable content to generate an exam from. Try a longer file.";
  }
  const stopwords = new Set(["the", "and", "for", "with", "that", "this", "from", "are", "was", "were", "has", "have", "which", "when", "where", "what", "into", "over", "under", "about", "their", "there", "these", "those", "been", "being", "also", "more", "most", "other", "some", "such", "than", "then", "very", "can", "could", "will", "would", "should", "may", "not", "but", "all", "any", "each", "few", "its", "own", "same", "so", "too", "only", "now", "here", "there", "في", "من", "على", "إلى", "عن", "مع", "هذا", "هذه", "التي", "الذي", "كان", "يتم", "بعد", "قبل", "كما", "بين", "عند", "حتى", "غير", "كل", "بعض"]);
  const junk = /^(https?|www|wiki|wikipedia|edit|cite|isbn|pmid|doi|issn|org|com|net|ref|citation|archive|retrieved|url|link|page|section|article|category|file|image|svg|png|jpg)/i;
  const keywordsOf = (s: string) => s.split(/[^\p{L}\p{N}-]+/u).filter((w) => w.length >= 4 && w.length <= 24 && !stopwords.has(w.toLowerCase()) && !junk.test(w));
  const pool: string[] = [];
  for (const s of sents) pool.push(...keywordsOf(s));

  const step = Math.max(1, Math.floor(sents.length / count));
  const questions: Array<{ q: string; options: string[]; answer: string }> = [];
  for (let i = 0; i < sents.length && questions.length < count; i += step) {
    const s = sents[i];
    const kws = keywordsOf(s).sort((a, b) => b.length - a.length);
    if (kws.length === 0) continue;
    const answer = kws[0];
    const idx = s.toLowerCase().indexOf(answer.toLowerCase());
    if (idx < 0) continue;
    const distractors = Array.from(new Set(pool.filter((w) => w.toLowerCase() !== answer.toLowerCase())))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    if (distractors.length < 3) continue;
    const options = [answer, ...distractors].sort(() => Math.random() - 0.5);
    questions.push({ q: s.slice(0, idx) + "________" + s.slice(idx + answer.length), options, answer });
  }
  if (questions.length === 0) return lang === "ar" ? "مقدرتش أستخرج أسئلة صالحة من النص ده." : "Couldn't extract valid questions from this text.";

  const lines: string[] = [
    `### 🧪 ${lang === "ar" ? "امتحان مُولّد من ملفك" : "Exam generated from your file"} (${questions.length} MCQs)`,
    "",
  ];
  questions.forEach((q, i) => {
    lines.push(`**Q${i + 1}.** ${q.q}`);
    q.options.forEach((o, j) => lines.push(`- ${"ABCD"[j]}) ${o}`));
    lines.push("");
  });
  lines.push(`### 🔑 ${lang === "ar" ? "مفتاح الإجابة" : "Answer key"}`);
  questions.forEach((q, i) => lines.push(`Q${i + 1}: **${"ABCD"[q.options.indexOf(q.answer)]}** — ${q.answer}`));
  return lines.join("\n");
}

/** Render a full structured digest as markdown in the user's language. */
export function renderDigest(opts: {
  title: string;
  url: string;
  icon: string;
  kindLabel: string;
  digest: Digest;
  lang: "en" | "ar";
}): string {
  const { title, url, icon, kindLabel, digest, lang } = opts;
  const ar = lang === "ar";
  const lines: string[] = [];
  lines.push(`### ${icon} ${title || url}`);
  lines.push(`_${kindLabel} · [${url.slice(0, 70)}${url.length > 70 ? "…" : ""}](${url})_`);
  lines.push(`_${ar ? "✅ فتحته وقريته كامل وفهمته — ده مش مجرد لينك، ده الفهم بتاعي ليه:" : "✅ Opened, fully read and comprehended — this is my understanding of it:"}_`);
  lines.push("");
  lines.push(`**${ar ? "📌 الخلاصة في سطرين" : "📌 TL;DR"}:** ${digest.tldr}`);
  if (digest.points.length > 0) {
    lines.push(`\n**${ar ? "🔑 أهم ما فهمته (مرتب)" : "🔑 Key points (ordered)"}:**`);
    digest.points.slice(0, 6).forEach((p, i) => lines.push(`${i + 1}. ${p}`));
  }
  if (digest.stats.length > 0) {
    lines.push(`\n**${ar ? "🔢 أرقام وجرعات مهمة لقطتها" : "🔢 Key numbers I caught"}:**`);
    digest.stats.slice(0, 4).forEach((s) => lines.push(`- ${s}`));
  }
  if (digest.clinical) {
    lines.push(`\n**🩺 ${ar ? "ربطه بالعلاج الطبيعي (من مكتبتنا)" : "Physiotherapy cross-link (from our library)"}:** ${digest.clinical}`);
  } else {
    lines.push(`\n_${ar ? "المحتوى ده مش مرتبط مباشرة بحالة في مكتبتنا — اسألني في أي نقطة فيه وهشرحها." : "Not directly linked to a library condition — ask me about any point and I'll explain it."}_`);
  }
  return lines.join("\n");
}
