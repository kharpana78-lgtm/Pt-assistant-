# 🩺 DR Mahmoud PT Medical

**Clinical AI copilot for physiotherapy** — case reasoning, imaging co-read, treatment protocols, evidence research, voice, and permanent memory. Built to stay ahead of its time.

## ✨ v2 — the Neural Mesh upgrade

The LLM backbone (`lib/engine/llm.ts`) was rebuilt into an adaptive model mesh:

- **Circuit breakers** — a provider that fails twice is benched for 30s; dead endpoints never waste a request.
- **Adaptive ordering** — providers are live-ranked by success-rate × latency (EMA). The healthiest brain answers first.
- **Race mode** — deep clinical reasoning fires the two healthiest providers in parallel; first valid answer wins, the loser is aborted. Latency = min(A, B).
- **Live telemetry** — every call records latency & uptime; the dashboard shows the mesh in real time and `/api/health/knowledge` exposes it as JSON.
- **Semantic cache kept** — exact + fuzzy matching still answers repeated questions at zero cost.

Zero new dependencies. Zero added weight — speed comes from routing, not bulk.

## Architecture (layered by design)

```
src/
├── lib/
│   ├── knowledge/     # KNOWLEDGE LAYER — the clinical brain data
│   │   ├── topics.ts        # 404-topic encyclopedia (AR+EN)
│   │   ├── conditions.ts    # 29 conditions w/ differential scoring
│   │   ├── protocols.ts     # 29 phased treatment protocols
│   │   ├── assessments.ts   # 30 clinical tests (Arabic procedures)
│   │   ├── exercises.ts     # 45 exercises (how/dose/why/video)
│   │   ├── techniques.ts    # Maitland, Mulligan, McKenzie, Al-Razi…
│   │   ├── drugs.ts         # pharmacology for PTs
│   │   ├── nutrition.ts     # disease-specific nutrition engine
│   │   ├── evidence.ts      # latest evidence snapshots 2024-26
│   │   └── visuals.ts       # stickies / handwritten / mindmap builders
│   ├── engine/        # ENGINE LAYER — reasoning & generation
│   │   ├── assistant.ts     # the multi-stage clinical brain
│   │   ├── llm.ts           # LLM backbone (Gemini/Groq/OpenAI) — optional
│   │   ├── scholar.ts       # CORE + OpenAlex academic search
│   │   ├── web.ts           # web/PEDro/encyclopedia reading
│   │   ├── summarize.ts     # comprehension + exam generation
│   │   ├── stt.ts / tts.ts  # voice in (Whisper) / voice out (Arabic neural)
│   │   └── visualImage.ts   # server-side PNG rendering
│   ├── auth.ts        # SECURITY — HMAC sessions, TOTP 2FA
│   ├── security.ts    # rate limiting + headers
│   └── telegram.ts    # Bot bridge (images, voice, text)
├── app/               # INTERFACE LAYER — pages + APIs
└── db/                # DATA LAYER — PostgreSQL (self-healing schema)
```

## Capability matrix

| Domain | What it does |
|---|---|
| 🤖 Assistant | Cases → differentials → assessments → protocols → nutrition. Understands intent (exercises/protocol/diagnosis/symptoms). Correction-aware re-thinking. |
| 🔬 Research | Parallel sweep: Web + PEDro + CORE + OpenAlex. Academic-first, relevance-gated, auto-saved to memory. |
| 🗄️ Memory | Permanent knowledge store. Instant recall. Knowledge survives chat deletion. |
| 🖼️ Visuals | Handwritten notes, mind maps, sticky notes, flow charts — all downloadable PNGs, in site AND bot. |
| 🎤 Voice | Bot voice notes → Whisper transcription → answer + spoken Egyptian-Arabic reply. |
| 📚 Knowledge | 404 topics · 29 conditions · 29 protocols · 30 assessments · 45 exercises · 13 techniques · 152 abbreviations · 45 dictionary terms. |
| 🔐 Security | Username+password + TOTP 2FA, device audit log, rate limiting, anti-copy, watermark. |

## The LLM upgrade path (one key away)

The platform ships with a **model-provider backbone** (`lib/engine/llm.ts`). Add ANY of these env vars and deep reasoning activates instantly — on top of all local knowledge:

```
GEMINI_API_KEY   # free at aistudio.google.com
GROQ_API_KEY     # free tier available
OPENAI_API_KEY   # any OpenAI-compatible endpoint
```

## Running locally

```bash
npm ci
echo "DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app_db" > .env
npx drizzle-kit push   # schema self-creates on boot anyway
npm run dev
```

## Deployment

Deployed on Railway (Nixpacks, `railway.json`). PostgreSQL service + persistent volume for the Whisper model cache. The service self-pings every 8 minutes to stay awake on free tiers.

## License

Private — © Dr. Mahmoud. All clinical content is decision-support, not a substitute for medical judgment.

## 🚀 v3 — the Keyless Neural Mesh (2026)

Merged rebuild — same links, same login, same bot, radically faster:

- **Zero-key deep brain** — deep clinical reasoning now runs on open-weights
  models (GPT-OSS class) hosted on free third-party servers. NO api key, NO
  signup, NO spend, forever. Any owner keys (Gemini/Groq/OpenAI…) still join
  the mesh as premium upgrades when present.
- **Verified anonymous gateway** — the keyless POST lane is used without
  pinning a model (pinning switches to the paid lane); GET lane kept as
  fallback. Circuit breakers + live health ranking route around any outage.
- **Auto-updating bot** — every boot with a new `APP_VERSION` records itself
  in the DB and pushes the changelog straight to the owner's Telegram line.
  The site updates the bot automatically — zero manual steps per deploy.
- **Hardened bot** — secret-token webhook verification, owner ACL auto-lock,
  per-chat rate limiting, update dedupe, 55s guarded processing window.
- **Lean build** — ffmpeg ships from PATH with guarded fallback instead of a
  bundled static binary, keeping the image small.
