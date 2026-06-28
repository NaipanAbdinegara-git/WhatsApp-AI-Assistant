import type { ConversationMessage, ConversationRepository } from "./types.js";

export class InMemoryConversationRepository implements ConversationRepository {
  private readonly conversations = new Map<string, ConversationMessage[]>();

  constructor(private readonly maxMessages: number = 20) {}

  async append(userId: string, message: ConversationMessage): Promise<void> {
    const current = this.conversations.get(userId) ?? [];
    const next = [...current, message].slice(-this.maxMessages);
    this.conversations.set(userId, next);
  }

  async getRecent(userId: string): Promise<ConversationMessage[]> {
    return [...(this.conversations.get(userId) ?? [])];
  }
}
