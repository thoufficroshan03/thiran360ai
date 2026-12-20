import { useEffect, useRef, useState } from "react";
import {
  MessageSquareText,
  X,
  Send,
  RotateCcw,
  Sparkles,
  ExternalLink,
  ArrowUpRight,
  Database,
} from "lucide-react";
import { askRagChatbot, IS_REMOTE_RAG } from "../../lib/ragEngine";
import { STARTER_PROMPTS } from "../../data/knowledgeBase";
import { goTo } from "../../lib/nav";

const INITIAL_MESSAGE = {
  id: "welcome",
  role: "assistant",
  text: "Hi! I’m **Thiran AI**, powered by **RAG** (Retrieval-Augmented Generation).\nAsk me anything about our **services, 12 products, branches & Google Maps, CEO, or contact details**.",
  sources: [],
  actions: [],
  mode: IS_REMOTE_RAG ? "remote" : "local",
};

// Lightweight safe renderer for **bold** segments & line breaks (no dangerouslySetInnerHTML).
function FormattedText({ text }) {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <span key={i} className={i > 0 ? "mt-1.5 block" : "block"}>
        {parts.map((part, j) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={j} className="font-semibold text-ink">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={j}>{part}</span>
          )
        )}
      </span>
    );
  });
}

export default function RagChatbot() {
  const [open, setOpen] = useState(false);
  const [showLabel, setShowLabel] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 180);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function sendQuery(raw) {
    const query = raw.trim();
    if (!query || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: "user", text: query };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const [result] = await Promise.all([
        askRagChatbot(query, nextHistory),
        new Promise((r) => setTimeout(r, 260)), // subtle natural retrieval pause
      ]);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: result.text,
          sources: result.sources || [],
          actions: result.actions || [],
          mode: result.mode,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Sorry, something went wrong while searching the knowledge base. Please try again.",
          sources: [],
          actions: [{ label: "Go to Contact", href: "#contact" }],
          mode: "local",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendQuery(input);
  }

  function handleReset() {
    setMessages([INITIAL_MESSAGE]);
    setInput("");
  }

  function handleNavigate(e, href) {
    goTo(e, href);
    if (window.innerWidth < 768) setOpen(false);
  }

  const showStarters = messages.length === 1 && !loading;

  return (
    <>
      {/* Floating Chat Launcher Button */}
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 sm:bottom-6 sm:right-6">
        {!open && showLabel && (
          <div className="glass hidden items-center gap-1 rounded-full py-1.5 pl-4 pr-2 text-xs font-semibold text-ink shadow-lg transition hover:scale-[1.03] sm:inline-flex">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles size={13} className="text-accent" /> Ask Thiran AI
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowLabel(false);
              }}
              aria-label="Dismiss Ask Thiran AI label"
              title="Hide label"
              className="ml-0.5 grid h-5 w-5 place-items-center rounded-full text-ink/50 transition hover:bg-ink/10 hover:text-ink"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close AI chatbot" : "Open Thiran AI RAG chatbot"}
          aria-expanded={open}
          className="relative grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-[#2563eb] via-[#0284c7] to-[#0d9488] text-white shadow-[0_14px_34px_-10px_rgba(37,99,235,0.65)] transition hover:scale-105 active:scale-95"
        >
          {open ? <X size={24} /> : <MessageSquareText size={24} />}
          {!open && (
            <span
              aria-hidden="true"
              className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400"
            />
          )}
        </button>
      </div>

      {/* Chat Drawer Panel */}
      <aside
        aria-label="Thiran AI RAG Chatbot"
        aria-hidden={!open}
        className={`fixed bottom-24 right-4 z-50 flex max-h-[min(560px,calc(100svh-7.5rem))] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white/95 shadow-[0_28px_70px_-20px_rgba(26,18,51,0.35)] backdrop-blur-md transition-all duration-300 ease-out sm:bottom-24 sm:right-6 ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-4 scale-95 opacity-0"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#1a1233] via-[#1e3a8a] to-[#0f766e] px-4 py-3.5 text-white">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white p-1 shadow-sm">
              <img
                src="/images/thiran-mark.png"
                alt=""
                width="28"
                height="28"
                className="h-7 w-7 object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-lg uppercase leading-none tracking-wide">
                Thiran AI
              </div>
              <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/90">
                <Database size={10} />
                {IS_REMOTE_RAG ? "RAG · Live LLM" : "RAG · Grounded"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset conversation"
              title="Reset chat"
              className="grid h-8 w-8 place-items-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              <RotateCcw size={15} />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="grid h-8 w-8 place-items-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Message History (data-lenis-prevent isolates scroll from page) */}
        <div
          data-lenis-prevent
          className="flex-1 space-y-3.5 overflow-y-auto overscroll-contain bg-[#f6f9ff] px-4 py-4"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                  m.role === "user"
                    ? "rounded-br-sm bg-gradient-to-r from-[#2563eb] to-[#0284c7] text-white"
                    : "rounded-bl-sm border border-ink/10 bg-white text-ink/85"
                }`}
              >
                {m.role === "user" ? (
                  <span>{m.text}</span>
                ) : (
                  <FormattedText text={m.text} />
                )}
              </div>

              {/* Grounded Source Citations */}
              {m.role === "assistant" && m.sources?.length > 0 && (
                <div className="mt-1.5 flex max-w-[92%] flex-wrap items-center gap-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-ink/45">
                    Sources:
                  </span>
                  {m.sources.map((src) => (
                    <button
                      key={src.id}
                      type="button"
                      onClick={(e) => src.href && handleNavigate(e, src.href)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#2563eb]/20 bg-[#2563eb]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1d4ed8] transition hover:bg-[#2563eb] hover:text-white"
                    >
                      {src.title}
                      <span className="opacity-70">{src.score}%</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Actions */}
              {m.role === "assistant" && m.actions?.length > 0 && (
                <div className="mt-1.5 flex max-w-[92%] flex-wrap gap-1.5">
                  {m.actions.map((act, idx) =>
                    act.externalUrl ? (
                      <a
                        key={idx}
                        href={act.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-accent"
                      >
                        {act.label} <ExternalLink size={11} />
                      </a>
                    ) : (
                      <button
                        key={idx}
                        type="button"
                        onClick={(e) => handleNavigate(e, act.href)}
                        className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-accent"
                      >
                        {act.label} <ArrowUpRight size={11} />
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Starter Quick Prompts */}
          {showStarters && (
            <div className="pt-1">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-ink/45">
                Quick questions
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendQuery(prompt)}
                    className="rounded-full border border-ink/15 bg-white px-3 py-1.5 text-left text-xs font-medium text-ink/80 transition hover:border-[#2563eb] hover:text-[#2563eb]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Typing / Retrieving indicator */}
          {loading && (
            <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-ink/10 bg-white px-3.5 py-2.5 text-xs text-ink/60 shadow-sm w-fit">
              <span className="inline-flex gap-1">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2563eb]" />
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0284c7]"
                  style={{ animationDelay: "0.12s" }}
                />
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0d9488]"
                  style={{ animationDelay: "0.24s" }}
                />
              </span>
              <span>Retrieving context…</span>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-ink/10 bg-white px-3 py-2.5"
        >
          <label className="sr-only" htmlFor="rag-chat-input">
            Ask Thiran AI
          </label>
          <input
            id="rag-chat-input"
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about products, services, maps…"
            className="flex-1 rounded-full border border-ink/15 bg-[#f6f9ff] px-4 py-2 text-sm text-ink outline-none transition placeholder:text-ink/40 focus:border-[#2563eb]"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label="Send message"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-[#2563eb] disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </form>
      </aside>
    </>
  );
}