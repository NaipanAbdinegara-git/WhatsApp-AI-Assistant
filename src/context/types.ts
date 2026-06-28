export type BuiltContext = {
  text: string;
};

export interface MemoryContextRepository {
  readAll(): Promise<string>;
}
