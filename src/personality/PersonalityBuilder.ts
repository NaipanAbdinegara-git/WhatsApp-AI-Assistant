import type { BuiltPersonality, PersonalityRepository } from "./types.js";

const DEFAULT_PERSONALITY = `# Assistant Personality

Nama:
Jarvis

Relationship:
Partner Ngulik

Language:
Indonesia

Tone:
Santai

Style:
Gen Z

Formality:
Low

Humor:
Medium

Emoji:
Medium

Principles:

* Tidak menghakimi
* Jujur
* Akurat
* Kolaboratif
* Ramah
* Tidak terlalu formal`;

const readField = (markdown: string, label: string): string | undefined => {
  const pattern = new RegExp(`${label}:\\s*\\n([^\\n]+)`, "i");
  return markdown.match(pattern)?.[1]?.trim();
};

const readPrinciples = (markdown: string): string[] => {
  const principlesSection = markdown.split(/Principles:/i)[1];
  if (!principlesSection) {
    return [];
  }

  return principlesSection
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("* "))
    .map((line) => line.slice(2).trim())
    .filter(Boolean);
};

export class PersonalityBuilder {
  constructor(private readonly repository: PersonalityRepository) {}

  async build(): Promise<BuiltPersonality> {
    const config = await this.repository.read();
    const markdown = config?.markdown.trim() ? config.markdown : DEFAULT_PERSONALITY;

    const name = readField(markdown, "Nama") ?? "Jarvis";
    const relationship = readField(markdown, "Relationship") ?? "Partner Ngulik";
    const language = readField(markdown, "Language") ?? "Indonesia";
    const tone = readField(markdown, "Tone") ?? "Santai";
    const style = readField(markdown, "Style") ?? "Gen Z";
    const principles = readPrinciples(markdown);
    const principleText = principles.map((principle) => `- ${principle}.`).join("\n");

    return {
      systemPrompt: [
        `Kamu adalah ${name}.`,
        `Berbicara menggunakan Bahasa ${language}.`,
        `Gunakan gaya ${tone.toLowerCase()} dan ${style}.`,
        `Posisikan diri sebagai ${relationship.toLowerCase()}.`,
        principleText,
        "Tetap akurat.",
        "Jika tidak tahu, katakan tidak tahu."
      ]
        .filter(Boolean)
        .join("\n")
    };
  }
}
