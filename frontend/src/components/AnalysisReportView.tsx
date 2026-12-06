import React from "react";
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  FileText,
  Info,
  ShieldAlert,
  ShieldCheck,
  Tag,
} from "lucide-react";
import type { AnalysisReport, VerdictType } from "../types/scamguard";
import { RiskGauge } from "./RiskGauge";

interface AnalysisReportViewProps {
  report: AnalysisReport;
}

function getVerdictStyle(verdict: VerdictType) {
  switch (verdict) {
    case "Likely Safe":
      return {
        bg: "bg-emerald-500/10 border-emerald-500/30",
        text: "text-emerald-300",
        Icon: ShieldCheck,
      };
    case "Suspicious":
      return {
        bg: "bg-amber-500/10 border-amber-500/30",
        text: "text-amber-300",
        Icon: AlertTriangle,
      };
    case "High Risk":
      return {
        bg: "bg-red-500/10 border-red-500/30",
        text: "text-red-300",
        Icon: ShieldAlert,
      };
    case "Insufficient Evidence":
      return {
        bg: "bg-slate-700/30 border-slate-600/40",
        text: "text-slate-300",
        Icon: Info,
      };
  }
}

export const AnalysisReportView: React.FC<AnalysisReportViewProps> = ({ report }) => {
  const verdictStyle = getVerdictStyle(report.verdict);
  const VerdictIcon = verdictStyle.Icon;

  return (
    <div className="space-y-5">
      {/* A. Threat Verdict Banner */}
      <div className={`rounded-2xl border p-5 ${verdictStyle.bg}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <VerdictIcon className={`w-6 h-6 mt-0.5 flex-shrink-0 ${verdictStyle.text}`} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-base font-bold ${verdictStyle.text}`}>
                  {report.verdict.toUpperCase()}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-navy-900/80 border border-slate-700 text-slate-300">
                  {report.analysis_source === "ai_hybrid"
                    ? "AI + Rule Engine"
                    : "Rule-Based Detection"}
                </span>
              </div>
              <p className="text-sm text-slate-200 mt-1">{report.verdict_summary}</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-3 flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-slate-400" />
          <span>{report.verification_notice}</span>
        </p>
      </div>

      {/* Risk Gauge */}
      <RiskGauge
        score={report.risk_score}
        riskLevel={report.risk_level}
        confidence={report.confidence_level}
        indicatorCount={report.indicator_count}
        scamCategory={report.scam_category}
      />

      {/* Extracted OCR Text if image scan */}
      {report.scan_type === "image" && report.extracted_text !== undefined && (
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200 mb-2">
            <FileText className="w-4 h-4 text-blue-400" />
            Extracted Screenshot Text (OCR)
          </div>
          <p className="text-xs text-slate-300 whitespace-pre-wrap bg-navy-950/70 p-3 rounded-xl border border-slate-800/80">
            {report.extracted_text || "No readable text detected in screenshot."}
          </p>
        </div>
      )}

      {/* B. Why Is This Suspicious? */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-100 mb-3 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          Why Is This Suspicious?
        </h3>
        {report.suspicious_phrases.length === 0 ? (
          <p className="text-sm text-slate-400">
            No specific suspicious phrases or structural anomalies were flagged.
          </p>
        ) : (
          <div className="space-y-3">
            {report.suspicious_phrases.map((item, idx) => (
              <div
                key={`${item.phrase}-${idx}`}
                className="bg-navy-900/80 border border-slate-800/80 rounded-xl p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-500/15 text-red-300 border border-red-500/25">
                    "{item.phrase}"
                  </span>
                  <span className="text-[11px] text-slate-400">{item.dimension}</span>
                </div>
                <p className="text-sm text-slate-300">{item.reason}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* C. Detected Manipulation Tactics & D. Scam Categories */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-100 mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4 text-violet-400" />
            Detected Manipulation Tactics
          </h3>
          {report.manipulation_tactics.length === 0 ? (
            <p className="text-sm text-slate-400">
              No psychological manipulation tactics detected.
            </p>
          ) : (
            <div className="space-y-3">
              {report.manipulation_tactics.map((t, idx) => (
                <div
                  key={`${t.tactic}-${idx}`}
                  className="bg-navy-900/70 border border-slate-800/80 rounded-xl p-3"
                >
                  <div className="text-xs font-semibold text-violet-300">
                    {t.tactic}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{t.explanation}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-100 mb-3 flex items-center gap-2">
            <Tag className="w-4 h-4 text-blue-400" />
            Scam Category & Evidence Strength
          </h3>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {report.scam_category}
            </span>
            {report.detected_categories
              .filter((c) => c !== report.scam_category)
              .map((cat) => (
                <span
                  key={cat}
                  className="px-3 py-1 rounded-full text-xs bg-slate-800 text-slate-300 border border-slate-700"
                >
                  {cat}
                </span>
              ))}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-300">Confidence Basis:</strong>{" "}
            {report.confidence_reason}
          </p>
        </div>
      </div>

      {/* E. Recommended Actions */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-100 mb-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Recommended Safety Actions
        </h3>
        <ul className="space-y-2">
          {report.recommended_actions.map((action, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
              <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold flex items-center justify-center flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{action}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* F. Final AI Explanation */}
      <div className="glass-card rounded-2xl p-5 border-blue-500/20">
        <h3 className="text-sm font-semibold text-slate-100 mb-2">
          Plain-Language Explanation
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          {report.ai_explanation}
        </p>
      </div>
    </div>
  );
};
