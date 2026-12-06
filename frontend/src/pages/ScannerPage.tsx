import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  FileText,
  Image as ImageIcon,
  Link2,
  Mail,
  MessageSquareWarning,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import { AnalysisReportView } from "../components/AnalysisReportView";
import { ScanLoadingSteps } from "../components/ScanLoadingSteps";
import {
  analyzeEmail,
  analyzeImage,
  analyzeText,
  analyzeUrl,
} from "../services/api";
import type { AnalysisReport, ScanType } from "../types/scamguard";
import type { QuickScanPayload } from "./HomePage";

interface ScannerPageProps {
  initialPayload: QuickScanPayload | null;
  onConsumePayload: () => void;
}

export const ScannerPage: React.FC<ScannerPageProps> = ({
  initialPayload,
  onConsumePayload,
}) => {
  const [activeTab, setActiveTab] = useState<ScanType>("text");

  // Text state
  const [textContent, setTextContent] = useState("");
  const [textCategory, setTextCategory] = useState("auto");

  // URL state
  const [urlInput, setUrlInput] = useState("");
  const [urlContext, setUrlContext] = useState("");

  // Image state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Email state
  const [emailSender, setEmailSender] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [emailAttachments, setEmailAttachments] = useState("");

  // Execution state
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");
  const [report, setReport] = useState<AnalysisReport | null>(null);

  const stepTimerRef = useRef<number | null>(null);

  const startLoadingSteps = () => {
    setLoading(true);
    setLoadingStep(0);
    setError("");
    setReport(null);
    let current = 0;
    if (stepTimerRef.current) window.clearInterval(stepTimerRef.current);
    stepTimerRef.current = window.setInterval(() => {
      current = Math.min(3, current + 1);
      setLoadingStep(current);
    }, 420);
  };

  const stopLoadingSteps = () => {
    if (stepTimerRef.current) {
      window.clearInterval(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    setLoading(false);
  };

  useEffect(() => {
    return () => {
      if (stepTimerRef.current) window.clearInterval(stepTimerRef.current);
    };
  }, []);

  // Handle incoming Quick Scan or Demo Scenario payload
  useEffect(() => {
    if (!initialPayload) return;
    const p = initialPayload;
    onConsumePayload();

    setActiveTab(p.scanType);
    if (p.scanType === "text" && p.text) {
      setTextContent(p.text);
      if (p.category) setTextCategory(p.category);
      if (p.autoRun) {
        void executeTextScan(p.text, p.category || "auto");
      }
    } else if (p.scanType === "url" && p.url) {
      setUrlInput(p.url);
      if (p.autoRun) {
        void executeUrlScan(p.url, "");
      }
    } else if (p.scanType === "image" && p.file) {
      handleSelectImage(p.file);
      if (p.autoRun) {
        void executeImageScan(p.file);
      }
    } else if (p.scanType === "email" && p.emailBody) {
      setEmailBody(p.emailBody);
      if (p.autoRun) {
        void executeEmailScan("", "", p.emailBody, "");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPayload]);

  const handleSelectImage = (file: File | null) => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : null);
    setError("");
  };

  const executeTextScan = async (content: string, cat: string) => {
    if (!content.trim()) {
      setError("Please enter text to analyze.");
      return;
    }
    startLoadingSteps();
    try {
      const res = await analyzeText(content, cat);
      setReport(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze text.");
    } finally {
      stopLoadingSteps();
    }
  };

  const executeUrlScan = async (url: string, context: string) => {
    if (!url.trim()) {
      setError("Please enter a URL to inspect.");
      return;
    }
    startLoadingSteps();
    try {
      const res = await analyzeUrl(url, context);
      setReport(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze URL.");
    } finally {
      stopLoadingSteps();
    }
  };

  const executeImageScan = async (file: File | null) => {
    if (!file) {
      setError("Please upload a PNG, JPG, or JPEG screenshot.");
      return;
    }
    startLoadingSteps();
    try {
      const res = await analyzeImage(file);
      setReport(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze screenshot.");
    } finally {
      stopLoadingSteps();
    }
  };

  const executeEmailScan = async (
    sender: string,
    subject: string,
    body: string,
    attachments: string
  ) => {
    if (!body.trim()) {
      setError("Please paste email body content to analyze.");
      return;
    }
    startLoadingSteps();
    try {
      const res = await analyzeEmail({
        sender,
        subject,
        body,
        mentioned_attachments: attachments,
      });
      setReport(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze email.");
    } finally {
      stopLoadingSteps();
    }
  };

  const handleEmailFileLoad = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const txt = await file.text();
    setEmailBody(txt.slice(0, 14000));
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Universal Scam Scanner</h1>
        <p className="text-sm text-slate-400 mt-1">
          Inspect suspicious messages, URLs, screenshots, or emails. Content is
          treated strictly as untrusted data.
        </p>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {(
          [
            { id: "text", label: "Text Scanner", icon: MessageSquareWarning },
            { id: "url", label: "URL Scanner", icon: Link2 },
            { id: "image", label: "Screenshot Scanner", icon: ImageIcon },
            { id: "email", label: "Email Scanner", icon: Mail },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => {
              setActiveTab(id);
              setError("");
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeTab === id
                ? "bg-blue-500/15 text-blue-300 border border-blue-500/35"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Scanner Input Card */}
      <div className="glass-card rounded-2xl p-6">
        {activeTab === "text" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-medium text-slate-200">
                Paste SMS, WhatsApp, or suspicious message
              </label>
              <select
                value={textCategory}
                onChange={(e) => setTextCategory(e.target.value)}
                className="bg-navy-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200"
              >
                <option value="auto">Category: Auto-detect</option>
                <option value="sms">SMS</option>
                <option value="whatsapp">WhatsApp / Telegram</option>
                <option value="upi">UPI / Payment</option>
                <option value="job">Job Offer</option>
                <option value="investment">Investment</option>
              </select>
            </div>
            <textarea
              rows={6}
              maxLength={12000}
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Paste the suspicious text here (do not include your personal OTPs or passwords)..."
              className="w-full rounded-xl bg-navy-950 border border-slate-800 p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {textContent.length} / 12,000 characters
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTextContent("");
                    setReport(null);
                    setError("");
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 text-xs text-slate-300 hover:bg-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => executeTextScan(textContent, textCategory)}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 text-white text-sm font-semibold"
                >
                  Analyze Text
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "url" && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">
                Suspicious Website URL
              </label>
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example-kyc-update.xyz/verify"
                className="w-full rounded-xl bg-navy-950 border border-slate-800 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Optional context (where did you receive this link?)
              </label>
              <input
                type="text"
                value={urlContext}
                onChange={(e) => setUrlContext(e.target.value)}
                placeholder="e.g. Received via SMS claiming to be my bank"
                className="w-full rounded-xl bg-navy-950 border border-slate-800 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
                ScamGuard inspects URL structure statically and never opens the link.
              </span>
              <button
                type="button"
                disabled={loading}
                onClick={() => executeUrlScan(urlInput, urlContext)}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 text-white text-sm font-semibold"
              >
                Analyze URL
              </button>
            </div>
          </div>
        )}

        {activeTab === "image" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-dashed border-slate-700 bg-navy-950/60 p-6 text-center">
              <Upload className="w-7 h-7 text-blue-400 mx-auto mb-2" />
              <p className="text-sm text-slate-300 mb-3">
                Upload a screenshot (PNG, JPG, JPEG, max 5 MB) for OCR text extraction
              </p>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                onChange={(e) => handleSelectImage(e.target.files?.[0] || null)}
                className="block mx-auto text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-500/20 file:text-blue-300 hover:file:bg-blue-500/30"
              />
            </div>

            {imagePreview && imageFile && (
              <div className="flex flex-col sm:flex-row items-start gap-4 bg-navy-950/80 p-4 rounded-xl border border-slate-800">
                <img
                  src={imagePreview}
                  alt="Uploaded screenshot preview"
                  className="w-40 h-28 object-cover rounded-lg border border-slate-700"
                />
                <div className="flex-1 space-y-2">
                  <div className="text-sm font-medium text-slate-200">
                    {imageFile.name}
                  </div>
                  <div className="text-xs text-slate-400">
                    {(imageFile.size / 1024).toFixed(1)} KB
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectImage(null)}
                    className="inline-flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove screenshot
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={loading || !imageFile}
                onClick={() => executeImageScan(imageFile)}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 text-white text-sm font-semibold"
              >
                Extract & Analyze Screenshot
              </button>
            </div>
          </div>
        )}

        {activeTab === "email" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-200">
                Email Content Inspector
              </span>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-950 border border-slate-700 text-xs text-slate-300 cursor-pointer hover:border-blue-500/40">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                Import .txt / .eml
                <input
                  type="file"
                  accept=".txt,.eml"
                  onChange={handleEmailFileLoad}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={emailSender}
                onChange={(e) => setEmailSender(e.target.value)}
                placeholder="Sender (e.g. support@bank-kyc-alert.top)"
                className="rounded-xl bg-navy-950 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Subject line"
                className="rounded-xl bg-navy-950 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <textarea
              rows={5}
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              placeholder="Paste the email body text here..."
              className="w-full rounded-xl bg-navy-950 border border-slate-800 p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />

            <input
              type="text"
              value={emailAttachments}
              onChange={(e) => setEmailAttachments(e.target.value)}
              placeholder="Mentioned attachment names, if any (e.g. invoice.apk, form.html) — text only"
              className="w-full rounded-xl bg-navy-950 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Note: We analyze email text and mentioned filenames only; actual attachments are never opened.
              </span>
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  executeEmailScan(
                    emailSender,
                    emailSubject,
                    emailBody,
                    emailAttachments
                  )
                }
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 text-white text-sm font-semibold"
              >
                Analyze Email
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-3 text-sm text-red-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading State */}
      {loading && <ScanLoadingSteps activeStep={loadingStep} />}

      {/* Report Output */}
      {!loading && report && <AnalysisReportView report={report} />}
    </div>
  );
};
