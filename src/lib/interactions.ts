export async function sendProfileAction(
  targetUserId: string,
  action: "LIKE" | "PASS"
): Promise<{ ok: boolean; matched?: boolean; error?: string }> {
  try {
    const res = await fetch("/api/likes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId, action }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || "Action failed" };
    }
    return { ok: true, matched: !!data.matched };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}

export async function startConversation(
  targetUserId: string
): Promise<{ ok: boolean; conversationId?: string; error?: string }> {
  try {
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || "Could not start conversation" };
    }
    return { ok: true, conversationId: data.conversationId };
  } catch {
    return { ok: false, error: "Network error. Please try again." };
  }
}
