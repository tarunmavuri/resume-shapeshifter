# ◈ Resume Shapeshifter

> AI-powered resume tailoring with truthfulness guardrails. Paste your resume and a job description — get a match score, AI rewrites, gap analysis, and polished PDF export in under a minute.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Match Scoring** | See how well your resume matches a JD — before _and_ after tailoring (0–100 with sub-scores) |
| **AI Bullet Rewrites** | Every experience bullet is rewritten to align with JD keywords, with confidence scores |
| **Truthfulness Guardrails** | Risk flags on overstatements, mandatory review before export, printed disclaimer on PDFs |
| **Gap Analysis** | Identifies missing skills with actionable suggestions (add if true, address in interview, etc.) |
| **PDF Export** | ATS-friendly tailored resume PDF + side-by-side comparison report + Markdown export |
| **File Upload** | Drag-and-drop PDF, DOCX, or TXT — text extraction is automatic |
| **Demo Mode** | One-click demo with sample data — no setup needed |

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, TypeScript) |
| Styling | Tailwind CSS v4 · Classic Black & White theme |
| LLM | [Groq API](https://console.groq.com) — `llama-3.3-70b-versatile` |
| Schema Validation | [Zod](https://zod.dev) — runtime validation of every LLM response |
| PDF Generation | [@react-pdf/renderer](https://react-pdf.org) — server-side JSX → PDF |
| Document Parsing | `pdf-parse` (PDF) · `mammoth` (DOCX) |
| Storage | SQLite via `better-sqlite3` (local) · graceful fallback on serverless |
| State Management | [Zustand](https://zustand-demo.pmnd.rs) with `localStorage` persistence |
| Deployment | [Vercel](https://vercel.com) (recommended) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- A **Groq API key** — get one free at [console.groq.com/keys](https://console.groq.com/keys)

### Local Development

```bash
# 1. Clone the repo
git clone https://github.com/your-username/resume-shapeshifter.git
cd resume-shapeshifter

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your GROQ_API_KEY

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the app is ready to use.

### Quick Demo

Navigate to [http://localhost:3000/input?demo=true](http://localhost:3000/input?demo=true) to auto-load sample resume and JD data.

---

## 🌐 Deploy to Vercel

The fastest way to deploy:

1. Push your code to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo
3. Set the **Root Directory** to `resume-shapeshifter`
4. Add the environment variable:
   - `GROQ_API_KEY` = your Groq API key
5. Deploy!

> **Note:** SQLite persistence (`better-sqlite3`) is not available on Vercel's serverless functions. The app gracefully falls back to in-memory mode — all features work perfectly, but tailoring run history is not persisted across requests.

---

## 📁 Project Structure

```
resume-shapeshifter/
├── app/                          # Next.js App Router pages
│   ├── page.tsx                  # Landing page
│   ├── input/page.tsx            # Step 1: Resume + JD input
│   ├── analysis/page.tsx         # Step 2: Analysis dashboard
│   ├── editor/page.tsx           # Step 3: Review & edit rewrites
│   ├── export/page.tsx           # Step 4: Export page
│   └── api/                      # API Routes
│       ├── parse/route.ts        # Parse resume + JD → match score
│       ├── tailor/route.ts       # Generate tailored resume
│       ├── export/route.ts       # Generate PDF/ZIP downloads
│       └── extract-text/route.ts # PDF/DOCX text extraction
├── components/                   # React UI components
├── lib/
│   ├── schemas.ts                # Zod schemas (source of truth)
│   ├── store.ts                  # Zustand state management
│   ├── services/                 # Business logic layer
│   ├── llm/                      # Groq client + typed LLM wrapper
│   ├── prompts/                  # All 6 LLM prompt builders
│   ├── pdf/                      # @react-pdf/renderer templates
│   ├── export/                   # Markdown export utility
│   └── db/                       # SQLite persistence (optional)
└── public/sample/                # Demo resume + JD text files
```

---

## 🔒 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | ✅ | Your Groq API key for LLM inference |
| `DATABASE_URL` | ❌ | SQLite file path (default: `./dev.db`). Not used on Vercel. |

---

## 📄 Architecture

See [docs/architecture.md](../docs/architecture.md) for the full system architecture including:
- Data models & Zod schemas
- LLM prompt strategy with truthfulness guardrails
- Service layer design
- PDF generation strategy
- Phased implementation roadmap

---

## ⚠️ Disclaimer

This tool generates AI-suggested resume rewrites. **All output must be reviewed by the user before submission.** The AI is explicitly instructed never to fabricate experience, but it can overstate — which is why every rewrite includes confidence scores and risk flags. Resume Shapeshifter and its authors accept no liability for inaccurate representations.

---

## 📝 License

MIT

---

Built with Next.js 16 · Groq `llama-3.3-70b-versatile` · Zod · @react-pdf/renderer
