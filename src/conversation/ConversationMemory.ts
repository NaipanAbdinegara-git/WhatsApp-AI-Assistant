import type { ConversationMessage, ConversationRepository, ConversationRole } from "./types.js";

const DEFAULT_USER_ID = "default";

const formatHistory = (messages: ConversationMessage[]): string => {
  if (messages.length === 0) {
    return "";
  }

  const lines = messages.map((message) => {
    const label = message.role === "user" ? "User" : "Assistant";
    return `- ${label}: ${message.content}`;
  });

  return `Recent Conversation:\n${lines.join("\n")}`;
};

export class ConversationMemory {
  constructor(private readonly repository: ConversationRepository) {}

  getUserId(sender?: string): string {
    return sender?.trim() || DEFAULT_USER_ID;
  }

  async getContext(userId: string): Promise<string> {
    return formatHistory(await this.repository.getRecent(userId));
  }

  async remember(userId: string, role: ConversationRole, content: string): Promise<void> {
    const trimmed = content.trim();
    if (!trimmed) {
      return;
    }

    await this.repository.append(userId, {
      role,
      content: trimmed,
      timestamp: new Date()
    });
  }
}
