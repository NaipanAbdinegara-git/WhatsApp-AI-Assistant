export type PersonalityConfig = {
  markdown: string;
};

export type BuiltPersonality = {
  systemPrompt: string;
};

export interface PersonalityRepository {
  read(): Promise<PersonalityConfig | undefined>;
}
