import { MarkdownPersonalityRepository } from "./MarkdownPersonalityRepository.js";
import { PersonalityBuilder } from "./PersonalityBuilder.js";

export * from "./MarkdownPersonalityRepository.js";
export * from "./PersonalityBuilder.js";
export * from "./PersonalityStage.js";
export * from "./types.js";

const personalityRepository = new MarkdownPersonalityRepository(
  process.env.OBSIDIAN_VAULT_DIR ?? "vault"
);

export const personalityBuilder = new PersonalityBuilder(personalityRepository);
