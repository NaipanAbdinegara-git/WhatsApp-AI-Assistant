import { ToolRegistry } from "./ToolRegistry.js";

export * from "./Tool.js";
export * from "./ToolRegistry.js";
export * from "./ToolRegistryStage.js";
export * from "./types.js";

export const toolRegistry = new ToolRegistry([
  {
    name: "memory",
    description: "Menyimpan dan membaca memory pengguna.",
    input: "teks memory atau query memory",
    output: "hasil operasi memory"
  },
  {
    name: "obsidian",
    description: "Mengakses catatan markdown di Obsidian Vault.",
    input: "path atau isi catatan",
    output: "konten markdown atau status penulisan"
  },
  {
    name: "calculator",
    description: "Melakukan perhitungan matematika sederhana.",
    input: "ekspresi matematika",
    output: "hasil perhitungan"
  },
  {
    name: "time",
    description: "Mengambil waktu saat ini.",
    input: "timezone opsional",
    output: "waktu saat ini"
  }
]);
