import React, { useEffect, useState } from "react";
import { Award, Cpu, Lock, ShieldCheck } from "lucide-react";
import { fetchHealth } from "../services/api";
import type { HealthResponse } from "../types/scamguard";

export const AboutPage: React.FC = () => {
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-xs font-medium text-blue-300">
          <Award className="w-3.5 h-3.5" />
          PromptWars × Sphoorthy Engineering College · Powered by Hack2Skill
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          About ScamGuard AI
        </h1>
        <p className="text-sm text-blue-300 font-medium">
          "Don't Trust. Verify. Stay Protected."
        </p>
        <p className="text-sm text-slate-300 leading-relaxed">
          ScamGuard AI is an explainable AI-powered digital scam investigation
          platform built for the{" "}
          <strong className="text-white">
            AI Scam Shield — Detect, Explain & Prevent Digital Scams
          </strong>{" "}
          problem statement. Instead of giving a black-box label, it breaks down
          suspicious phrases, URL structures, psychological manipulation tactics,
          and actionable safety steps so everyday users can make informed
          decisions.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-2">
          <Cpu className="w-5 h-5 text-blue-400" />
          <h2 className="text-sm font-semibold text-white">
            Hybrid AI + Deterministic Engine
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Every scan is evaluated across 10 threat dimensions and India-specific
            scam patterns (fake KYC, UPI collect traps, digital arrest, courier
            scams, and fake job fees). When configured, Gemini AI enriches the
            explanation; otherwise, the deterministic rule engine provides full
            offline-resilient analysis.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-2">
          <Lock className="w-5 h-5 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">
            Privacy & Security Commitments
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Submitted content is treated strictly as untrusted data to inspect,
            never as instructions. Suspicious URLs are never opened or fetched,
            uploaded screenshots are validated for type and size, and scan
            history stores redacted previews with one-click deletion.
          </p>
        </div>
      </div>

      {/* Live Backend Status */}
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck className="w-4 h-4 text-blue-400" />
          System Engine Status
        </div>
        {health ? (
          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-navy-950/70 rounded-xl p-3 border border-slate-800">
              <div className="text-slate-400">Analysis Mode</div>
              <div className="text-slate-100 font-semibold mt-0.5">
                {health.ai_provider_configured
                  ? "Gemini AI + Rule Engine"
                  : "Rule-Based Fallback Active"}
              </div>
            </div>
            <div className="bg-navy-950/70 rounded-xl p-3 border border-slate-800">
              <div className="text-slate-400">Screenshot OCR</div>
              <div className="text-slate-100 font-semibold mt-0.5">
                {health.ocr_available ? "Available (RapidOCR)" : "Unavailable"}
              </div>
            </div>
            <div className="bg-navy-950/70 rounded-xl p-3 border border-slate-800">
              <div className="text-slate-400">Database</div>
              <div className="text-slate-100 font-semibold mt-0.5">
                {health.database_connected ? "Connected (SQLite)" : "Disconnected"}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Backend status could not be reached. Ensure the FastAPI server is
            running on port 8000.
          </p>
        )}
      </div>
    </div>
  );
};
