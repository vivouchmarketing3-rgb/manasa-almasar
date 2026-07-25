import { createClient } from "@/lib/supabase/server";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function getChatHistory(profileId: string, limit = 20): Promise<ChatMessage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ai_chat_history")
    .select("role, content, created_at")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: true })
    .limit(limit)
    .returns<{ role: "user" | "assistant"; content: string; created_at: string }[]>();

  if (error) throw error;
  return (data ?? []).map((m) => ({ role: m.role, content: m.content }));
}

export async function appendChatMessage(profileId: string, role: "user" | "assistant", content: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("ai_chat_history").insert({ profile_id: profileId, role, content } as never);
  if (error) throw error;
}

export async function clearChatHistory(profileId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("ai_chat_history").delete().eq("profile_id", profileId);
  if (error) throw error;
}
