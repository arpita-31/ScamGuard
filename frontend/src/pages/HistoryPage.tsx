import React, { useEffect, useState } from "react";
import {
  Eye,
  Lock,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AnalysisReportView } from "../components/AnalysisReportView";
import {
  clearAllHistory,
  deleteHistoryItem,
  fetchHistory,
  fetchHistoryDetail,
} from "../services/api";
import type { AnalysisReport, HistoryItemSummary } from "../types/scamguard";

function riskBadgeClass(level: string) {
  switch (level) {
    case "Low Risk":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "Moderate Risk":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "High Risk":
      return "bg-orange-500/15 text-orange-300 border-orange-500/30";
    default:
      return "bg-red-500/15 text-red-300 border-red-500/30";
  }
}

export const HistoryPage: React.FC = () => {
  const [items, setItems] = useState<HistoryItemSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState<AnalysisReport | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchHistory({
        search,
        risk_level: riskFilter,
        scan_type: typeFilter,
      });
      setItems(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load scan history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riskFilter, typeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void loadHistory();
  };

  const handleViewDetail = async (id: string) => {
    try {
      const detail = await fetchHistoryDetail(id);
      setSelectedReport(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load report.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteHistoryItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete record.");
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllHistory();
      setItems([]);
      setTotal(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to clear history.");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Scan History</h1>
          <p className="text-sm text-slate-400 mt-1">
            Review past threat assessments ({total} total).
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-medium text-red-300 hover:bg-red-500/20"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All History
          </button>
        )}
      </div>

      {/* Privacy Notice */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900/60 p-4 flex items-start gap-3 text-xs text-slate-400">
        <Lock className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
        <span>
          <strong className="text-slate-200">Privacy Notice:</strong> ScamGuard AI
          stores redacted previews and structured risk reports rather than full
          sensitive raw inputs. You can delete any individual record or clear
          your entire history at any time.
        </span>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleSearchSubmit}
        className="glass-card rounded-2xl p-4 grid sm:grid-cols-4 gap-3"
      >
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by keyword, category, or verdict..."
            className="w-full rounded-xl bg-navy-950 border border-slate-800 pl-9 pr-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="rounded-xl bg-navy-950 border border-slate-800 px-3 py-2 text-sm text-slate-200"
        >
          <option value="all">All Risk Levels</option>
          <option value="Low Risk">Low Risk</option>
          <option value="Moderate Risk">Moderate Risk</option>
          <option value="High Risk">High Risk</option>
          <option value="Critical Risk">Critical Risk</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl bg-navy-950 border border-slate-800 px-3 py-2 text-sm text-slate-200"
        >
          <option value="all">All Scan Types</option>
          <option value="text">Text</option>
          <option value="url">URL</option>
          <option value="image">Screenshot</option>
          <option value="email">Email</option>
        </select>
      </form>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {loading ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
          Loading scan history...
        </div>
      ) : items.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-300">
            No scan records found.
          </p>
          <p className="text-xs text-slate-500">
            Run a scan in the Universal Scam Scanner to see your history here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {item.scan_type}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${riskBadgeClass(
                      item.risk_level
                    )}`}
                  >
                    {item.risk_score}/100 · {item.risk_level}
                  </span>
                  <span className="text-xs font-medium text-slate-300">
                    {item.scam_category}
                  </span>
                </div>
                <p className="text-sm text-slate-200 truncate">
                  {item.redacted_preview}
                </p>
                <p className="text-[11px] text-slate-500">
                  {new Date(item.created_at).toLocaleString()} · Verdict:{" "}
                  {item.verdict}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => handleViewDetail(item.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy-800 hover:bg-blue-600/20 border border-slate-700 text-xs font-medium text-slate-200"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Report
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  aria-label="Delete scan record"
                  className="p-2 rounded-xl border border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-navy-950 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white">
                Saved Threat Report
              </h2>
              <button
                onClick={() => setSelectedReport(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <AnalysisReportView report={selectedReport} />
          </div>
        </div>
      )}
    </div>
  );
};
