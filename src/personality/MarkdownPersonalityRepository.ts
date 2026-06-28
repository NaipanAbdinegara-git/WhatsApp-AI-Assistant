import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { PersonalityConfig, PersonalityRepository } from "./types.js";

const PERSONALITY_PATH = "Assistant/personality.md";

export class MarkdownPersonalityRepository implements PersonalityRepository {
  constructor(private readonly vaultRoot: string = "vault") {}

  async read(): Promise<PersonalityConfig | undefined> {
    try {
      const markdown = await readFile(join(this.vaultRoot, PERSONALITY_PATH), "utf8");
      return { markdown };
    } catch {
      return undefined;
    }
  }
}
