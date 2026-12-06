import type {
  AnalysisReport,
  AssistantChatResponse,
  ChatMessage,
  HealthResponse,
  HistoryListResponse,
} from "../types/scamguard";

function resolveApiBase(): string {
  const raw = (import.meta.env.VITE_API_URL || "").trim();
  if (!raw) {
    return "/api";
  }
  const normalized = raw.replace(/\/+$/, "").replace(/\/api$/i, "");
  return `${normalized}/api`;
}

const API_BASE = resolveApiBase();

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) {
        detail = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail);
      }
    } catch {
      // ignore parse error
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/health`);
  return handleResponse<HealthResponse>(res);
}

export async function analyzeText(
  content: string,
  contentCategory = "auto"
): Promise<AnalysisReport> {
  const res = await fetch(`${API_BASE}/analyze/text`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, content_category: contentCategory }),
  });
  return handleResponse<AnalysisReport>(res);
}

export async function analyzeUrl(
  url: string,
  context = ""
): Promise<AnalysisReport> {
  const res = await fetch(`${API_BASE}/analyze/url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, context, content_category: "url" }),
  });
  return handleResponse<AnalysisReport>(res);
}

export async function analyzeImage(file: File): Promise<AnalysisReport> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("content_category", "screenshot");
  const res = await fetch(`${API_BASE}/analyze/image`, {
    method: "POST",
    body: formData,
  });
  return handleResponse<AnalysisReport>(res);
}

export async function analyzeEmail(payload: {
  sender: string;
  subject: string;
  body: string;
  mentioned_attachments: string;
}): Promise<AnalysisReport> {
  const res = await fetch(`${API_BASE}/analyze/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, content_category: "email" }),
  });
  return handleResponse<AnalysisReport>(res);
}

export async function fetchHistory(params: {
  search?: string;
  risk_level?: string;
  scan_type?: string;
}): Promise<HistoryListResponse> {
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.risk_level && params.risk_level !== "all")
    qs.set("risk_level", params.risk_level);
  if (params.scan_type && params.scan_type !== "all")
    qs.set("scan_type", params.scan_type);
  const res = await fetch(`${API_BASE}/history?${qs.toString()}`);
  return handleResponse<HistoryListResponse>(res);
}

export async function fetchHistoryDetail(id: string): Promise<AnalysisReport> {
  const res = await fetch(`${API_BASE}/history/${encodeURIComponent(id)}`);
  return handleResponse<AnalysisReport>(res);
}

export async function deleteHistoryItem(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/history/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  await handleResponse<{ deleted: boolean }>(res);
}

export async function clearAllHistory(): Promise<void> {
  const res = await fetch(`${API_BASE}/history`, {
    method: "DELETE",
  });
  await handleResponse<{ cleared: boolean }>(res);
}

export async function sendAssistantChat(
  message: string,
  history: ChatMessage[]
): Promise<AssistantChatResponse> {
  const res = await fetch(`${API_BASE}/assistant/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      history: history.map((m) => ({ role: m.role, content: m.content })),
    }),
  });
  return handleResponse<AssistantChatResponse>(res);
}
