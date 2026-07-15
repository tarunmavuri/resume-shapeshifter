import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Resume Shapeshifter — AI-Powered Resume Tailoring",
  description:
    "Tailor your resume to any job description in minutes. Get a match score, gap analysis, and truthfulness-checked AI rewrites — instantly. Upload PDF, DOCX, or paste.",
  alternates: { canonical: "https://resume-shapeshifter.vercel.app" },
};

const features = [
  {
    icon: "🎯",
    title: "Match Scoring",
    desc: "See exactly how well your resume matches a job description — before and after tailoring.",
  },
  {
    icon: "✏️",
    title: "AI Rewrites",
    desc: "Bullet-level rewrites tuned to JD keywords, with confidence scores for every change.",
  },
  {
    icon: "⚠️",
    title: "Truthfulness Guardrails",
    desc: "Every rewrite is checked for overstatement. You approve each change before export.",
  },
  {
    icon: "🔍",
    title: "Gap Analysis",
    desc: "Understand exactly what skills and experience are missing — and what you can safely add.",
  },
  {
    icon: "📄",
    title: "PDF + Markdown Export",
    desc: "Download a polished tailored resume PDF, a comparison doc, or a .md file for Notion.",
  },
  {
    icon: "📁",
    title: "PDF & DOCX Upload",
    desc: "Drop your existing resume PDF or Word doc — we extract the text automatically.",
  },
];

const steps = [
  { n: "01", title: "Paste or Upload",  desc: "Your resume (PDF, DOCX, or text) and the job description" },
  { n: "02", title: "AI Analysis",      desc: "We parse, score, rewrite bullets, and identify skill gaps" },
  { n: "03", title: "Review & Edit",    desc: "Inspect every rewrite, approve or revert changes" },
  { n: "04", title: "Export",           desc: "Download a polished PDF, Markdown, or comparison report" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-black flex flex-col">
      {/* Nav */}
      <nav className="border-b border-black px-6 py-4 flex items-center justify-between sticky top-0 bg-white z-10">
        <div className="flex items-center gap-2">
          <span className="text-xl font-black tracking-tighter text-black">◈ Shapeshifter</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/input?demo=true"
            id="nav-demo"
            className="text-sm font-semibold text-gray-600 hover:text-black transition-colors hidden sm:block"
          >
            Try Demo
          </Link>
          <Link
            href="/input"
            id="nav-cta"
            className="text-sm font-semibold bg-black hover:bg-white hover:text-black border border-black text-white px-4 py-2 transition-colors"
          >
            Get Started →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-24 flex-1 relative overflow-hidden">
        {/* Subtle grid background */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(#111 1px, transparent 1px), linear-gradient(90deg, #111 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-black border border-black bg-white px-4 py-1.5 shadow-[2px_2px_0_#000]">
            <span className="step-active" />
            AI-Powered · Truthfulness-First · No Fabrication
          </div>

          <h1 className="text-5xl sm:text-7xl font-black text-black leading-[0.95] tracking-tighter">
            Your resume,<br />
            <span className="underline decoration-black decoration-[5px]">
              shaped for every job
            </span>
          </h1>

          <p className="text-lg text-gray-600 max-w-xl mx-auto leading-relaxed">
            Paste or upload your resume and a job description.
            Get a tailored resume with AI rewrites, a match score,
            gap analysis, and full PDF export — in under a minute.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <Link
              href="/input"
              id="hero-cta-primary"
              className="px-8 py-4 bg-black hover:bg-white hover:text-black text-white font-bold text-base border border-black transition-all shadow-[4px_4px_0_#111]"
            >
              Tailor My Resume →
            </Link>
            <Link
              href="/input?demo=true"
              id="hero-cta-demo"
              className="px-8 py-4 border border-black text-black hover:bg-black hover:text-white font-semibold text-base transition-all"
            >
              Try Demo First
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-black px-6 py-16 max-w-5xl mx-auto w-full">
        <h2 className="text-xs font-bold text-black uppercase tracking-[0.2em] mb-10 text-center">
          How It Works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 border border-black">
          {steps.map((step, i) => (
            <div
              key={step.n}
              className={`p-6 space-y-3 ${i < steps.length - 1 ? "border-b sm:border-b-0 sm:border-r border-black" : ""}`}
            >
              <span className="text-xs font-black text-gray-400 font-mono">{step.n}</span>
              <h3 className="font-bold text-black text-sm uppercase tracking-wider">{step.title}</h3>
              <p className="text-xs text-gray-600 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-16 max-w-6xl mx-auto w-full">
        <h2 className="text-xs font-bold text-black uppercase tracking-[0.2em] mb-10 text-center">
          Everything Included
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="border border-black p-6 space-y-3 bg-white hover:bg-gray-50 hover:-translate-y-0.5 transition-all shadow-[3px_3px_0_#111]"
            >
              <div className="text-2xl">{f.icon}</div>
              <h3 className="font-bold text-black uppercase tracking-wider text-xs">{f.title}</h3>
              <p className="text-xs text-gray-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-black px-6 py-16 text-center space-y-5">
        <h2 className="text-3xl font-black text-black tracking-tight">Ready to tailor your resume?</h2>
        <p className="text-gray-500 text-sm max-w-md mx-auto">
          Takes under a minute. No account needed. No fabrication — ever.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/input"
            id="bottom-cta"
            className="px-8 py-4 bg-black hover:bg-white hover:text-black text-white font-bold border border-black transition-all shadow-[4px_4px_0_#111]"
          >
            Get Started Free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-black px-6 py-6 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <span className="font-black text-black text-sm">◈ Shapeshifter</span>
          <span>Built with Next.js 16 · Groq llama-3.3-70b · Zod · @react-pdf/renderer</span>
        </div>
        <p className="text-[10px] text-gray-400 text-center max-w-2xl mx-auto leading-relaxed">
          ⚠ AI-generated rewrites must be reviewed before submission. This tool never fabricates
          experience but may overstate — every change includes confidence scores and risk flags.
          You are responsible for the accuracy of your submitted resume.
        </p>
      </footer>
    </main>
  );
}
