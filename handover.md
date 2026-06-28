# Handover - Setelah Phase 11 (Conversation Memory + Tool Registry)

## Ringkasan yang sudah selesai
- Menambahkan **Conversation Memory** short-term berbasis in-memory.
- Menambahkan **Tool Registry** berbasis metadata.
- Belum ada tool calling, function calling, scheduler, reminder, embedding, atau semantic search.
- AI sekarang menerima:
  - personality prompt
  - long-term memory context
  - recent conversation context
  - daftar available tools
  - user message

## Pipeline Saat Ini
```text
ValidationStage
      ↓
ContextStage
      ↓
MemoryStage
      ↓
ConversationStage
      ↓
PersonalityStage
      ↓
ToolRegistryStage
      ↓
AIStage
      ↓
AI Gateway
      ↓
Provider
```

## Struktur Baru: Conversation
- `src/conversation/types.ts`
  - Tipe `ConversationMessage`, `ConversationRole`, dan kontrak `ConversationRepository`.
- `src/conversation/ConversationRepository.ts`
  - Re-export kontrak repository agar pola folder konsisten.
- `src/conversation/InMemoryConversationRepository.ts`
  - Penyimpanan percakapan per user dalam `Map`.
  - Menerapkan rolling buffer.
- `src/conversation/ConversationMemory.ts`
  - API domain untuk mengambil recent history dan menyimpan pesan.
- `src/conversation/ConversationStage.ts`
  - Membaca recent history sebelum AI dipanggil.
  - Mendaftarkan callback untuk menyimpan user message dan assistant reply setelah AI selesai.
- `src/conversation/index.ts`
  - Export modul conversation.
  - Membuat singleton `conversationMemory` dengan batas 20 pesan.

## Cara Kerja Conversation Memory
Conversation Memory menyimpan percakapan per user.
User id diambil dari `input.sender`; jika tidak ada, memakai `default`.

Sebelum AI dipanggil, `ConversationStage` mengambil recent history dan menaruhnya ke:
```typescript
context.conversationContext
```

Setelah AI menghasilkan reply, `AIStage` menjalankan callback:
```typescript
context.rememberConversation(response.text)
```

Callback ini menyimpan:
- pesan user saat ini
- reply assistant

## Rolling Buffer
`InMemoryConversationRepository` menyimpan maksimal 20 pesan per user.
Saat pesan baru ditambahkan, array dipotong dengan:
```typescript
slice(-maxMessages)
```

Hasilnya, pesan lama otomatis terhapus dan hanya pesan terbaru yang disimpan.

## Struktur Baru: Tool Registry
- `src/tools/types.ts`
  - Tipe `ToolDefinition`.
- `src/tools/Tool.ts`
  - Re-export tipe tool agar pola folder sederhana.
- `src/tools/ToolRegistry.ts`
  - Menyimpan daftar metadata tool.
  - Membangun system prompt daftar tool.
- `src/tools/ToolRegistryStage.ts`
  - Menambahkan prompt tool registry ke pipeline context.
- `src/tools/index.ts`
  - Export modul tools.
  - Mendaftarkan default tools:
    - `memory`
    - `obsidian`
    - `calculator`
    - `time`

## Cara Tool Registry Bekerja
Registry hanya menyimpan metadata:
- `name`
- `description`
- `input`
- `output`

Belum ada implementasi eksekusi tool.
Prompt juga menegaskan bahwa tool calling belum aktif.

## Cara Tool Registry Dikirim ke AI
`ToolRegistryStage` menaruh daftar tool ke:
```typescript
context.toolRegistryPrompt
```

`AIStage` mengirimnya sebagai `system` message bersama prompt lain.
Urutan message ke AI:
```text
system: personality prompt
system: long-term memory context
system: recent conversation context
system: available tools
user: pesan user
```

## Kenapa Tool Registry Dipisah dari AI Gateway
AI Gateway tetap hanya bertanggung jawab mengirim request ke provider dengan retry, timeout, dan fallback.
Tool Registry adalah metadata aplikasi, bukan responsibility transport AI.
Dengan pemisahan ini, phase tool calling berikutnya bisa dibangun tanpa mengubah AI Gateway.

## Verifikasi
- `npm run build` berhasil.
- `npm run typecheck` berhasil.
- E2E pipeline dengan gateway mock berhasil:
  - Pesan `Halo`, `Apa kabar?`, lalu `Masih ingat tadi aku bilang apa?` membuat recent conversation tersedia untuk AI.
  - AI menerima daftar tool `memory`, `obsidian`, `calculator`, dan `time`.
  - User message tetap menjadi message terakhir.
- Rolling buffer berhasil membuang pesan terlama saat melewati batas.
