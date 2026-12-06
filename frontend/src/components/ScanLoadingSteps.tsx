import React from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

const STEPS = [
  "Reading content",
  "Identifying suspicious patterns",
  "Evaluating threat indicators",
  "Generating safety recommendations",
];

interface ScanLoadingStepsProps {
  activeStep: number;
}

export const ScanLoadingSteps: React.FC<ScanLoadingStepsProps> = ({ activeStep }) => {
  return (
    <div className="glass-card rounded-2xl p-6 max-w-xl mx-auto my-6">
      <div className="flex items-center gap-3 mb-4">
        <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
        <h3 className="text-sm font-semibold text-slate-100">
          Analyzing submitted content...
        </h3>
      </div>
      <div className="space-y-3">
        {STEPS.map((label, idx) => {
          const isDone = idx < activeStep;
          const isCurrent = idx === activeStep;
          return (
            <div key={label} className="flex items-center gap-3 text-sm">
              {isDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              ) : isCurrent ? (
                <Loader2 className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />
              ) : (
                <span className="w-4 h-4 rounded-full border border-slate-700 flex-shrink-0" />
              )}
              <span
                className={
                  isDone
                    ? "text-slate-300"
                    : isCurrent
                    ? "text-blue-300 font-medium"
                    : "text-slate-500"
                }
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
