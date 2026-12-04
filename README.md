<div align="center">
  <img src="public/nexo-logo.svg" alt="Logo Nexo" width="88" height="88" />
  <h1>Nexo</h1>
  <p><strong>Catatan desktop minimalis untuk hal yang ingin kamu kerjakan berikutnya.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Tauri-v2-0F766E?style=flat-square&logo=tauri&logoColor=white" alt="Tauri v2" />
    <img src="https://img.shields.io/badge/React-19%20%2B%20TypeScript-0D9488?style=flat-square&logo=react&logoColor=white" alt="React 19 + TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind-v4-14B8A6?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind v4" />
    <img src="https://img.shields.io/badge/Local--First-JSON-115E59?style=flat-square" alt="Local-first" />
    <img src="https://img.shields.io/badge/License-MIT-5EEAD4?style=flat-square" alt="MIT License" />
  </p>

  <p><a href="https://hugoagfarizky.github.io/Nexo/"><strong>Coba versi web</strong></a></p>
</div>

---

Nexo sengaja dibuat kecil. Tangkap ide dengan cepat, pecah jadi checklist, beri tag, lalu temukan lagi lewat pencarian. Tidak ada akun, sinkronisasi cloud, atau dashboard. Semua catatan tersimpan di komputermu sendiri.

## Fitur

- **Catatan**: judul dan isi teks polos, tersimpan otomatis saat kamu mengetik.
- **Checklist** di dalam catatan: tambah, centang, dan hapus item, lengkap dengan progres `selesai/total` di kartu catatan.
- **Tag dan pencarian**: satu catatan bisa punya beberapa tag. Sidebar memfilter catatan per tag, dan pencarian ikut membaca judul, isi, serta item checklist.

## Shortcut

| Tombol | Aksi |
| :--- | :--- |
| `Ctrl` + `N` | Catatan baru |
| `Ctrl` + `F` | Cari catatan |
| `Enter` di item checklist | Tambah item di bawahnya |
| `Backspace` di item kosong | Hapus item |
| `Esc` | Tutup editor atau hapus pencarian |

## Penyimpanan data

| Versi | Lokasi |
| :--- | :--- |
| Desktop | `%APPDATA%\Nexo\data.json`, ditulis atomik oleh Rust (file sementara → `sync` → rename). File rusak dicadangkan sebagai `data.corrupt-<waktu>.json`. Lokasi bisa diganti lewat env `NEXO_DATA_PATH`. |
| Web | `localStorage` browser dengan kunci `nexo.data`. |

## Pengembangan

Butuh Node.js 22+ dan toolchain Rust. Untuk build desktop, ikuti juga [prasyarat Tauri](https://tauri.app/start/prerequisites/).

```bash
npm install

npm run dev          # versi web di http://localhost:1420
npm run tauri dev    # aplikasi desktop dengan hot reload

npm run typecheck
npm test             # unit test (vitest)
cd src-tauri && cargo test

npm run tauri build  # installer NSIS di src-tauri/target/release/bundle/nsis
```

Ikon aplikasi dibuat dari `public/nexo-logo.svg`, logo yang sama dengan favicon dan sidebar:

```bash
npx tauri icon public/nexo-logo.svg
```

## Tech stack

- **Desktop**: Tauri 2 (Rust) dengan plugin `single-instance`
- **UI**: React 19, TypeScript strict, Vite 6, Tailwind CSS v4, lucide-react
- **State**: zustand
- **Test**: vitest dan `cargo test`

## Lisensi

[MIT](LICENSE) © 2026 Hugo Agfarizky
