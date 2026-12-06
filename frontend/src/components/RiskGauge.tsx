import React from "react";
import type { ConfidenceType, RiskLevelType } from "../types/scamguard";

interface RiskGaugeProps {
  score: number;
  riskLevel: RiskLevelType;
  confidence: ConfidenceType;
  indicatorCount: number;
  scamCategory: string;
}

function getRiskPalette(level: RiskLevelType) {
  switch (level) {
    case "Low Risk":
      return {
        stroke: "#10b981",
        text: "text-emerald-400",
        badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
      };
    case "Moderate Risk":
      return {
        stroke: "#f59e0b",
        text: "text-amber-400",
        badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      };
    case "High Risk":
      return {
        stroke: "#f97316",
        text: "text-orange-400",
        badge: "bg-orange-500/15 text-orange-300 border-orange-500/30",
      };
    case "Critical Risk":
      return {
        stroke: "#ef4444",
        text: "text-red-400",
        badge: "bg-red-500/15 text-red-300 border-red-500/30",
      };
  }
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({
  score,
  riskLevel,
  confidence,
  indicatorCount,
  scamCategory,
}) => {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;
  const palette = getRiskPalette(riskLevel);

  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-36 h-36 flex-shrink-0 flex items-center justify-center">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.14)"
            strokeWidth="10"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-bold tracking-tight ${palette.text}`}>
            {clamped}
          </span>
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            / 100 Risk
          </span>
        </div>
      </div>

      <div className="flex-1 w-full grid grid-cols-2 gap-3 text-sm">
        <div className="col-span-2 flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${palette.badge}`}
          >
            {riskLevel}
          </span>
          <span className="text-xs text-slate-400">
            0–24 Low · 25–49 Moderate · 50–74 High · 75–100 Critical
          </span>
        </div>

        <div className="bg-navy-900/70 rounded-xl p-3 border border-slate-800/80">
          <div className="text-xs text-slate-400">Evidence Confidence</div>
          <div className="font-semibold text-slate-100 mt-0.5">{confidence}</div>
        </div>

        <div className="bg-navy-900/70 rounded-xl p-3 border border-slate-800/80">
          <div className="text-xs text-slate-400">Suspicious Indicators</div>
          <div className="font-semibold text-slate-100 mt-0.5">
            {indicatorCount} detected
          </div>
        </div>

        <div className="col-span-2 bg-navy-900/70 rounded-xl p-3 border border-slate-800/80">
          <div className="text-xs text-slate-400">Detected Scam Category</div>
          <div className="font-semibold text-slate-100 mt-0.5">{scamCategory}</div>
        </div>
      </div>
    </div>
  );
};
