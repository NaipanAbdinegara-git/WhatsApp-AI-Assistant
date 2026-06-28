# Naipan Assistant

Naipan Assistant adalah proyek open-source **Personal AI Assistant berbasis WhatsApp** yang dirancang modular agar mudah dikembangkan bertahap.

## Visi

Membangun asisten personal yang:
- menerima interaksi lewat WhatsApp,
- terhubung ke provider AI yang fleksibel,
- memiliki long-term memory berbasis Obsidian,
- mendukung RAG, tool calling, dan automation.

Pada fase saat ini (**Phase 3.5 - AI Gateway**), proyek berfokus pada:
- abstraksi provider AI yang dapat diganti tanpa mengubah caller,
- implementasi provider OpenRouter,
- implementasi provider NVIDIA NIM,
- kontrak tunggal pemanggilan service: `await ai.chat(...)`,
- resilience layer (retry, fallback, timeout, friendly error) di AI Gateway.

## Arsitektur (Clean Architecture Sederhana)

Struktur `src` dipisah berdasarkan batas domain/adapter agar scalable tetapi tetap ringan:
- `src/ai` untuk AI Service (aktif di phase ini),
- `src/whatsapp` untuk adapter WhatsApp (phase terpisah),
- `src/obsidian` untuk akses vault memory (nanti),
- `src/tools` untuk tool calling (nanti),
- `src/config` untuk konfigurasi aplikasi,
- `src/utils` untuk utilitas lintas modul,
- `src/types` untuk tipe global lintas modul.

`vault/` disiapkan sebagai lokasi long-term memory Obsidian pada fase berikutnya.

## Menjalankan Project (Phase 3.5)

```bash
npm install
npm run build
npm run start
```

Sebelum menjalankan, salin `.env.example` menjadi `.env`, lalu isi:
- `AI_PROVIDER=openrouter`
- `AI_FALLBACK_PROVIDER=nvidia`
- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL`
- `NVIDIA_API_KEY`
- `NVIDIA_MODEL`
- `NVIDIA_BASE_URL=https://integrate.api.nvidia.com`
- `MAX_RETRIES=2`
- `REQUEST_TIMEOUT=30`

Menjalankan skenario test AI Gateway:

```bash
npm run test:gateway
```

## Roadmap

Lihat detail checklist di [`ROADMAP.md`](./ROADMAP.md).
