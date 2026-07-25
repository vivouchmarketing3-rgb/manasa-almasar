"use client";

import { useEffect, useRef, useState } from "react";
import { loadChatHistory, sendMessageAction, clearChatAction } from "@/features/ai/actions";
import type { ChatMessage } from "@/lib/data/ai-queries";

export function AiTutorWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      loadChatHistory().then(setMessages);
    }
  }, [open, messages.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  async function handleSend() {
    const text = input.trim();
    if (!text || isSending) return;

    setError(null);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setIsSending(true);

    const result = await sendMessageAction(text);
    setIsSending(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }
    setMessages((prev) => [...prev, { role: "assistant", content: result.reply }]);
  }

  async function handleClear() {
    await clearChatAction();
    setMessages([]);
  }

  return (
    <div dir="rtl" className="fixed bottom-4 left-4 z-20">
      {open && (
        <div className="mb-3 flex h-96 w-80 flex-col rounded-xl2 border border-brand-blue-light bg-white shadow-xl">
          <div className="flex items-center justify-between rounded-t-xl2 bg-brand-purple px-4 py-2 text-white">
            <span className="font-bold">🤖 المساعد الذكي</span>
            <button onClick={handleClear} className="text-xs underline">
              مسح المحادثة
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto p-3">
            {messages.length === 0 && (
              <p className="text-center text-sm text-brand-navy/50">اسألني في أي حاجة عن الدرس!</p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  "max-w-[85%] rounded-lg p-2 text-sm " +
                  (m.role === "user"
                    ? "mr-auto bg-brand-blue text-white"
                    : "ml-auto bg-brand-blue-lighter text-brand-navy")
                }
              >
                {m.content}
              </div>
            ))}
            {isSending && <p className="text-xs text-brand-navy/50">المساعد بيكتب...</p>}
          </div>

          {error && <p className="px-3 pb-1 text-xs text-brand-red">{error}</p>}

          <div className="flex gap-2 border-t border-brand-blue-light p-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="اكتب سؤالك..."
              className="flex-1 rounded-lg border border-brand-blue-light px-2 py-1 text-sm"
            />
            <button
              onClick={handleSend}
              disabled={isSending}
              className="rounded-lg bg-brand-purple px-3 py-1 text-sm text-white disabled:opacity-60"
            >
              إرسال
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-purple text-2xl text-white shadow-lg"
        aria-label="المساعد الذكي"
      >
        🤖
      </button>
    </div>
  );
}
