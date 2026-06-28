import { ConversationMemory } from "./ConversationMemory.js";
import { InMemoryConversationRepository } from "./InMemoryConversationRepository.js";

export * from "./ConversationMemory.js";
export * from "./ConversationRepository.js";
export * from "./ConversationStage.js";
export * from "./InMemoryConversationRepository.js";
export * from "./types.js";

const conversationRepository = new InMemoryConversationRepository(20);

export const conversationMemory = new ConversationMemory(conversationRepository);
