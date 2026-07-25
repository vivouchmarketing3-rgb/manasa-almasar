"use server";

import { requireRole } from "@/lib/auth/guards";
import { getChatHistory, appendChatMessage, clearChatHistory, type ChatMessage } from "@/lib/data/ai-queries";

const SYSTEM_PROMPT =
  "أنت مساعد تعليمي ودود لمنصة 'منصة المسار' بتساعد طلاب المرحلة الابتدائية في " +
  "الرياضيات والعلوم. اشرح بأسلوب بسيط ومناسب لعمر الطالب، بالعربية الفصحى المبسطة، " +
  "وشجّع الطالب دايمًا. متجاوبش على أي حاجة برة المنهج الدراسي.";

export async function loadChatHistory(): Promise<ChatMessage[]> {
  const session = await requireRole("student");
  return getChatHistory(session.userId);
}

export async function sendMessageAction(message: string): Promise<{ reply: string } | { error: string }> {
  const session = await requireRole("student");

  if (!message.trim()) return { error: "اكتب سؤالك الأول" };
  if (!process.env.ANTHROPIC_API_KEY) {
    return { error: "المساعد الذكي مش مفعّل — محتاج ANTHROPIC_API_KEY في إعدادات السيرفر" };
  }

  await appendChatMessage(session.userId, "user", message.trim());
  const history = await getChatHistory(session.userId, 20);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 500,
        system: SYSTEM_PROMPT,
        messages: history.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!response.ok) {
      return { error: "تعذر الوصول للمساعد الذكي، جرّب تاني" };
    }

    const data = await response.json();
    const textBlock = (data.content ?? []).find((block: { type: string }) => block.type === "text");
    const reply = textBlock?.text ?? "معلش، متفهمتش السؤال — ممكن تعيد صياغته؟";

    await appendChatMessage(session.userId, "assistant", reply);
    return { reply };
  } catch {
    return { error: "تعذر الوصول للمساعد الذكي، جرّب تاني" };
  }
}

export async function clearChatAction() {
  const session = await requireRole("student");
  await clearChatHistory(session.userId);
}
