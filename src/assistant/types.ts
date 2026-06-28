export interface AssistantMessageInput {
  text: string;
  sender?: string;
  timestamp?: number;
  attachments?: unknown[];
  [key: string]: any;
}

export interface AssistantMessageOutput {
  reply: string;
}
