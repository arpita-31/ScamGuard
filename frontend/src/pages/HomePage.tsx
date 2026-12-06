import React, { useState } from "react";
import {
  ArrowRight,
  Cpu,
  FileText,
  Image as ImageIcon,
  Link2,
  Lock,
  Mail,
  MessageSquareWarning,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DEMO_SCENARIOS, EXAMPLE_PROMPTS } from "../data/demoScenarios";
import type { NavPage, ScanType } from "../types/scamguard";

export interface QuickScanPayload {
  scanType: ScanType;
  text?: string;
  url?: string;
  file?: File;
  emailBody?: string;
  category?: string;
  autoRun?: boolean;
}

interface HomePageProps {
  onNavigate: (page: NavPage) => void;
  onQuickScan: (payload: QuickScanPayload) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onQuickScan,
}) => {
  const [mode, setMode] = useState<ScanType>("text");
  const [textInput, setTextInput] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [category, setCategory] = useState("auto");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [emailFileText, setEmailFileText] = useState("");
  const [error, setError] = useState("");

  const handleAnalyzeNow = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (mode === "text") {
      if (!textInput.trim()) {
        setError("Please paste a suspicious message or choose an example prompt.");
        return;
      }
      onQuickScan({
        scanType: "text",
        text: textInput.trim(),
        category,
        autoRun: true,
      });
    } else if (mode === "url") {
      if (!urlInput.trim()) {
        setError("Please enter a website URL to inspect.");
        return;
      }
      onQuickScan({
        scanType: "url",
        url: urlInput.trim(),
        category: "url",
        autoRun: true,
      });
    } else if (mode === "image") {
      if (!selectedFile) {
        setError("Please upload a PNG, JPG, or JPEG screenshot.");
        return;
      }
      onQuickScan({
        scanType: "image",
        file: selectedFile,
        category: "screenshot",
        autoRun: true,
      });
    } else if (mode === "email") {
      if (!emailFileText.trim()) {
        setError("Please upload an email .txt/.eml file or paste email text.");
        return;
      }
      onQuickScan({
        scanType: "email",
        emailBody: emailFileText.trim(),
        category: "email",
        autoRun: true,
      });
    }
  };

  const handleEmailFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    setEmailFileText(content.slice(0, 14000));
    setError("");
  };

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="relative rounded-3xl border border-slate-800/80 bg-navy-900/50 hero-glow p-6 sm:p-10 overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 text-xs font-medium text-blue-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              ScamGuard AI · Don't Trust. Verify. Stay Protected.
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
              Think Before You Click.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              Your AI-powered digital safety companion. Detect scams, understand
              threats, and protect yourself before it's too late.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => onNavigate("scanner")}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-sm font-semibold transition-all shadow-sm"
              >
                <ScanSearch className="w-4 h-4" />
                Scan Something Suspicious
              </button>
              <button
                onClick={() => onNavigate("awareness")}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-navy-800 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium transition-colors"
              >
                Explore Protection
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Cybersecurity Illustration */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm rounded-2xl glass-card p-5 border border-blue-500/20">
              <svg
                viewBox="0 0 320 220"
                className="w-full h-auto"
                role="img"
                aria-label="Illustration of ScamGuard AI analyzing a suspicious digital message"
              >
                <defs>
                  <linearGradient id="sgGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
                {/* Message card */}
                <rect
                  x="16"
                  y="24"
                  width="196"
                  height="112"
                  rx="14"
                  fill="#0b1328"
                  stroke="#1e293b"
                  strokeWidth="1.5"
                />
                <rect x="30" y="42" width="90" height="8" rx="4" fill="#334155" />
                <rect x="30" y="60" width="160" height="8" rx="4" fill="#ef4444" fillOpacity="0.45" />
                <rect x="30" y="76" width="136" height="8" rx="4" fill="#f59e0b" fillOpacity="0.45" />
                <rect x="30" y="92" width="110" height="8" rx="4" fill="#334155" />
                <rect x="30" y="110" width="66" height="14" rx="7" fill="#ef4444" fillOpacity="0.25" stroke="#ef4444" strokeOpacity="0.5" />
                <text x="41" y="120" fill="#fca5a5" fontSize="8" fontFamily="Inter, sans-serif" fontWeight="600">
                  HIGH RISK
                </text>

                {/* AI Shield Node */}
                <circle cx="250" cy="110" r="46" fill="url(#sgGrad)" fillOpacity="0.16" stroke="url(#sgGrad)" strokeWidth="1.5" />
                <path
                  d="M250 78 L274 88 V108 C274 125 263 137 250 142 C237 137 226 125 226 108 V88 Z"
                  fill="#0f172a"
                  stroke="url(#sgGrad)"
                  strokeWidth="2"
                />
                <path
                  d="M241 110 L247 116 L260 103"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Connecting Signal Lines */}
                <path
                  d="M212 82 C224 82, 224 96, 232 98"
                  fill="none"
                  stroke="#60a5fa"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <rect
                  x="32"
                  y="156"
                  width="180"
                  height="42"
                  rx="10"
                  fill="#0b1328"
                  stroke="#1e293b"
                />
                <text x="46" y="174" fill="#94a3b8" fontSize="8.5" fontFamily="Inter, sans-serif">
                  Detected Tactic:
                </text>
                <text x="46" y="188" fill="#e2e8f0" fontSize="9.5" fontFamily="Inter, sans-serif" fontWeight="600">
                  Urgency + Fake KYC Link
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Scan Interface */}
      <section className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold text-white">Quick Scam Scan</h2>
            <p className="text-sm text-slate-400">
              Paste a message, check a URL, or upload a screenshot or email file.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="quick-cat" className="text-xs text-slate-400">
              Category:
            </label>
            <select
              id="quick-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-navy-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="auto">Auto-detect</option>
              <option value="sms">SMS / Text</option>
              <option value="whatsapp">WhatsApp / Telegram</option>
              <option value="upi">UPI / Payment</option>
              <option value="job">Job Offer</option>
              <option value="investment">Investment</option>
            </select>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-2 mb-4">
          {(
            [
              { id: "text", label: "Paste Message", icon: MessageSquareWarning },
              { id: "url", label: "Check URL", icon: Link2 },
              { id: "image", label: "Upload Screenshot", icon: ImageIcon },
              { id: "email", label: "Email Text File", icon: Mail },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id);
                setError("");
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                mode === id
                  ? "bg-blue-500/20 text-blue-300 border border-blue-500/40"
                  : "bg-navy-950/70 text-slate-400 border border-slate-800 hover:text-slate-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleAnalyzeNow} className="space-y-4">
          {mode === "text" && (
            <div className="space-y-3">
              <textarea
                rows={4}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Paste a suspicious SMS, WhatsApp message, job offer, or advertisement here..."
                className="w-full rounded-2xl bg-navy-950/90 border border-slate-800 p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400">Try an example:</span>
                {EXAMPLE_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      setTextInput(prompt);
                      setError("");
                    }}
                    className="text-xs px-3 py-1.5 rounded-lg bg-navy-900 border border-slate-800 hover:border-blue-500/40 text-slate-300 transition-colors text-left"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === "url" && (
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="e.g. http://sbi-kyc-update.xyz/verify or https://bit.ly/..."
              className="w-full rounded-2xl bg-navy-950/90 border border-slate-800 px-4 py-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          )}

          {mode === "image" && (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-navy-950/60 p-6 text-center">
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                onChange={(e) => {
                  setSelectedFile(e.target.files?.[0] || null);
                  setError("");
                }}
                className="block w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-500/20 file:text-blue-300 hover:file:bg-blue-500/30"
              />
              {selectedFile && (
                <p className="text-xs text-emerald-300 mt-2">
                  Selected: {selectedFile.name}
                </p>
              )}
            </div>
          )}

          {mode === "email" && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-900 border border-slate-700 text-xs text-slate-200 cursor-pointer hover:border-blue-500/50">
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                  Upload .txt or .eml file
                  <input
                    type="file"
                    accept=".txt,.eml"
                    onChange={handleEmailFileUpload}
                    className="hidden"
                  />
                </label>
                <span className="text-xs text-slate-500">
                  or paste email text below
                </span>
              </div>
              <textarea
                rows={4}
                value={emailFileText}
                onChange={(e) => setEmailFileText(e.target.value)}
                placeholder="Paste suspicious email content here..."
                className="w-full rounded-2xl bg-navy-950/90 border border-slate-800 p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {error && <p className="text-xs text-red-400">{error}</p>}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              Content is analyzed securely. Do not include passwords, OTPs, UPI PINs, or sensitive financial details.
            </p>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-sm font-semibold transition-all"
            >
              Analyze Now
            </button>
          </div>
        </form>
      </section>

      {/* Trust Indicators (concise, honest feature highlights) */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: Sparkles,
            title: "AI-Powered Threat Analysis",
            desc: "Inspects urgency, impersonation, and social engineering cues with rule-based fallback.",
          },
          {
            icon: Cpu,
            title: "Explainable Risk Assessment",
            desc: "Highlights exact suspicious phrases and calculates a weighted 0–100 risk score.",
          },
          {
            icon: ShieldCheck,
            title: "India-Focused Scam Detection",
            desc: "Recognizes fake KYC, UPI collect-request traps, digital arrest, and job fee scams.",
          },
          {
            icon: Lock,
            title: "Safe Static URL Inspection",
            desc: "Examines link structure without ever opening or visiting suspicious websites.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="glass-card rounded-2xl p-5 space-y-2">
            <Icon className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-semibold text-white">{title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      {/* Fictional Demonstration Scenarios */}
      <section className="space-y-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-violet-400 font-semibold">
            Demonstration Mode · Fictional Examples
          </div>
          <h2 className="text-xl font-bold text-white mt-1">
            Try Realistic Fictional Scam Scenarios
          </h2>
          <p className="text-sm text-slate-400">
            Select any fictional scenario below to populate the scanner and run
            it through ScamGuard AI's live analysis pipeline.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DEMO_SCENARIOS.map((scenario) => (
            <div
              key={scenario.id}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 mb-2">
                  Fictional Demo · {scenario.badge}
                </span>
                <h3 className="text-sm font-semibold text-white">
                  {scenario.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {scenario.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onQuickScan({
                    scanType: scenario.scanType,
                    text: scenario.content,
                    category: scenario.category,
                    autoRun: true,
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-navy-800 hover:bg-blue-600/20 border border-slate-700 hover:border-blue-500/40 text-xs font-medium text-slate-200 transition-colors"
              >
                Load & Analyze Scenario
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
