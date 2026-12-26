<div align="center">

<img src="./public/favicon.svg" alt="Kronos Logo" width="76" height="76" />

# Kronos — Timer & Stopwatch

**Suite waktu modern yang bersih, ergonomis, responsif, dan bisa dikustomisasi penuh untuk fokus harian hingga layar panggung event & lomba.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://github.com/mixudev-labs/Timer-Stopwatch#deploy-ke-vercel)
[![GitHub](https://img.shields.io/badge/Repository-mixudev--labs-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mixudev-labs/Timer-Stopwatch)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-Animated-FF0080?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)

</div>

---

## Live Website

> **Website:** `https://YOUR-DOMAIN.vercel.app` *(ganti dengan URL Vercel kamu setelah deploy)*  
> **Repository:** [github.com/mixudev-labs/Timer-Stopwatch](https://github.com/mixudev-labs/Timer-Stopwatch)

---

## Fitur Utama

| Fitur | Deskripsi |
| :--- | :--- |
| **Timer (Countdown)** | Preset cepat (`1m`–`1 jam`), edit durasi langsung via modal stepper, tombol `+1m`/`+5m`, beep 5 detik terakhir, indikator merah di 10 detik terakhir. |
| **Stopwatch** | Presisi tinggi (`performance.now`), catat lap tanpa batas, highlight lap tercepat & terlama, salin daftar lap. |
| **Pomodoro** | Siklus **Fokus / Istirahat / Istirahat Panjang**, durasi custom, indikator putaran, auto-start sesi berikutnya. |
| **Interval (HIIT / Lomba)** | Fase Persiapan, Kerja, Istirahat, jumlah putaran + preset `Tabata`, `HIIT`, `Debat 3/1`, dan `EMOM`. |
| **Alarm** | Multi-alarm, pengulangan hari, pilihan nada sintesis Web Audio, **antrean alert anti-bentrok**, snooze 5 menit. |
| **Pengingat Aktivitas** | Mode berulang (interval menit) atau jam tetap, ikon custom, hitung mundur berikutnya, notifikasi browser. |
| **Jam Dunia** | Jam utama live + kartu zona waktu kota pilihan dengan format `12`/`24` jam. |
| **Fullscreen / Stage Mode** | Tampilan bersih **hanya menampilkan waktu** untuk acara, seminar, ujian, dan lomba. Dilengkapi **Wake Lock API** agar layar tidak mati. |
| **Background Persisten** | Berbasis timestamp (`endAt` / `startedAt`) + `localStorage` — waktu **tidak reset** saat pindah tab, minimize, atau refresh halaman. |

---

## Studio Kustomisasi

- **22 Preset Tema** dalam 4 kategori: `Gelap`, `Event / Panggung`, `Estetik`, dan `Terang` + tombol **Acak** gaya harmonis.
- **9 Font Waktu**: `JetBrains Mono`, `DM Mono`, `Inter`, `Plus Jakarta Sans`, `Space Grotesk`, `Chakra Petch (Sport)`, `Bebas Neue (Event)`, `Orbitron (LED)`, `Instrument Serif` — semua memakai **slot lebar digit tetap** agar milidetik tidak pernah geter.
- **7 Gaya Digit**: `Minimal`, `Kartu`, `Flip`, `Kaca`, `Pill`, `Glow`, `Outline`.
- **8 Animasi Digit**: `Statis`, `Slide`, `Fade`, `Flip 3D`, `Pop (Spring)`, `Blur`, `Zoom`, `Pulse`.
- **9 Mode Latar**: `Solid`, `Gradien (12 preset)`, `Aurora`, `Mesh`, `Partikel (Canvas)`, `Grid`, `Ombak`, `Sorot (Spotlight)`, dan `Foto Custom` (upload/URL + blur & redup).
- **Progres Bar & Ring Presisi**: diameter ring menyesuaikan ukuran viewport dan fullscreen agar angka tidak pernah keluar garis.
- **Web Audio Synthesizer**: 5 nada dering (`Chime`, `Bell`, `Digital`, `Radar`, `Gong`) tanpa file audio eksternal.

---

## Pintasan Keyboard

| Tombol | Aksi |
| :--- | :--- |
| `Space` | Mulai / Jeda timer aktif (atau tutup alert saat berbunyi) |
| `R` | Reset timer / stopwatch |
| `L` | Catat Lap (di tab Stopwatch) |
| `F` | Masuk / Keluar Fullscreen (Stage Mode) |
| `+` | Tambah 1 menit (di tab Timer) |
| `Esc` | Tutup modal / panel tema / keluar fullscreen |

---

## Menjalankan Secara Lokal

```bash
# 1. Clone repository
git clone https://github.com/mixudev-labs/Timer-Stopwatch.git
cd Timer-Stopwatch

# 2. Install dependency
npm install

# 3. Jalankan dev server
npm run dev

# 4. Typecheck & build produksi
npm run typecheck && npm run build
```

---

## Deploy ke Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmixudev-labs%2FTimer-Stopwatch)

Atau secara manual:
1. Push repository ini ke GitHub.
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repo `Timer-Stopwatch`.
3. Vercel otomatis mendeteksi **Vite** (`npm run build`, output `dist/`). File `vercel.json` sudah dikonfigurasi untuk SPA routing.
4. Klik **Deploy**.

---

## Struktur Proyek

```text
src/
├── components/
│   ├── AlertOverlay.tsx         # Modal alert antrean anti-bentrok
│   ├── BackgroundLayer.tsx      # 9 mode/animasi latar belakang
│   ├── ClockDisplay.tsx         # Display waktu anti-geter & ring presisi
│   ├── CustomizationDrawer.tsx  # Studio Tampilan (Tema, Waktu, Latar, Suara)
│   ├── Modal.tsx                # Komponen modal reusable (Framer Motion)
│   ├── Navigation.tsx           # Nav desktop & bottom bar HP + indikator aktif
│   ├── CountdownView.tsx
│   ├── StopwatchView.tsx
│   ├── PomodoroView.tsx
│   ├── IntervalView.tsx
│   ├── AlarmView.tsx
│   ├── ReminderView.tsx
│   └── WorldClockView.tsx
├── hooks/
│   ├── useFullscreen.ts         # Fullscreen API + fallback stage mode mobile
│   ├── useTimersEngine.ts       # Engine timestamp persisten lintas tab & reload
│   └── useWakeLock.ts           # Cegah layar mati saat timer berjalan
└── lib/
    ├── audio.ts                 # Sintesis Web Audio API
    ├── presets.ts               # 22 tema, 9 font, gradien, & kalibrasi digit
    ├── storage.ts               # Wrapper localStorage aman
    └── time.ts                  # Utilitas format waktu & notifikasi
```

---

<div align="center">

Dibuat dengan ☕ menggunakan **React + Vite + Tailwind CSS + Framer Motion**

</div>
