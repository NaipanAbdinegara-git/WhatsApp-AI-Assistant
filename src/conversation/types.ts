export type ConversationRole = "user" | "assistant";

export type ConversationMessage = {
  role: ConversationRole;
  content: string;
  timestamp: Date;
};

export interface ConversationRepository {
  append(userId: string, message: ConversationMessage): Promise<void>;
  getRecent(userId: string): Promise<ConversationMessage[]>;
}
