import React, { useState } from "react";
import { Bot, Send, ShieldAlert, User } from "lucide-react";
import { sendAssistantChat } from "../services/api";
import type { ChatMessage } from "../types/scamguard";

const STARTER_QUESTIONS = [
  "I accidentally clicked a suspicious link. What should I do?",
  "Someone is asking me to share an OTP. Is it safe?",
  "How can I identify fake job offers?",
  "I transferred money to a scammer. What should I do?",
  "How do UPI collect requests work?",
];

export const AssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm ScamGuard Assistant. Ask me anything about suspicious links, OTP requests, UPI safety, fake job offers, or what to do if you think you've been targeted by a scam.",
      immediate_steps: [
        "Never share OTPs, UPI PINs, passwords, or CVV numbers.",
        "For financial cyber fraud in India, call 1930 and report at cybercrime.gov.in.",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { role: "user", content: trimmed };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const res = await sendAssistantChat(trimmed, updated);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.reply,
          immediate_steps: res.immediate_steps,
          follow_up_questions: res.follow_up_questions,
          source: res.source,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assistant request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 pb-12 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-white">ScamGuard Assistant</h1>
        <p className="text-sm text-slate-400 mt-1">
          Practical, step-by-step digital safety guidance. Never share OTPs,
          PINs, passwords, or card details here.
        </p>
      </div>

      {/* Starter Questions */}
      <div className="flex flex-wrap gap-2">
        {STARTER_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="text-xs px-3 py-1.5 rounded-xl bg-navy-900 border border-slate-800 hover:border-blue-500/40 text-slate-300 transition-colors text-left"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <div className="glass-card rounded-3xl p-5 space-y-4 min-h-[380px] max-h-[520px] overflow-y-auto">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Bot className="w-4 h-4 text-blue-300" />
              </div>
            )}

            <div
              className={`max-w-[82%] rounded-2xl p-4 text-sm space-y-3 ${
                msg.role === "user"
                  ? "bg-blue-600/25 border border-blue-500/30 text-slate-100"
                  : "bg-navy-900/90 border border-slate-800 text-slate-200"
              }`}
            >
              <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>

              {msg.immediate_steps && msg.immediate_steps.length > 0 && (
                <div className="bg-navy-950/70 rounded-xl p-3 border border-slate-800/80 space-y-1.5">
                  <div className="text-xs font-semibold text-emerald-300">
                    Immediate Safety Steps
                  </div>
                  <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside">
                    {msg.immediate_steps.map((step, sIdx) => (
                      <li key={sIdx}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}

              {msg.follow_up_questions && msg.follow_up_questions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {msg.follow_up_questions.map((fq, fIdx) => (
                    <button
                      key={fIdx}
                      onClick={() => sendMessage(fq)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-blue-500/20 text-blue-300 border border-slate-700"
                    >
                      {fq}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                <User className="w-4 h-4 text-slate-300" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="text-xs text-slate-400 pl-11">
            ScamGuard Assistant is thinking...
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a cyber safety question..."
          className="flex-1 rounded-2xl bg-navy-900 border border-slate-800 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>

      <div className="text-xs text-slate-500 flex items-center gap-1.5">
        <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
        ScamGuard AI provides safety guidance only—it cannot reverse bank transactions or recover lost funds.
      </div>
    </div>
  );
};
