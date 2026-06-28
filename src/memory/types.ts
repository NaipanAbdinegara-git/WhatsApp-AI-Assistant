export type MemoryEntry = {
  content: string;
  createdAt: Date;
};

export type MemorySaveResult = {
  saved: boolean;
  entry?: MemoryEntry;
};

export interface MemoryRepository {
  save(entry: MemoryEntry): Promise<void>;
}
