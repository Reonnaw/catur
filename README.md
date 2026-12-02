# Umur Emas Pecatur Putri — Web Interaktif

Web pendamping Projek Akhir (UAS) Sains Komputasi: pemodelan usia puncak rating Elo FIDE
pecatur putri (data September 2025) dengan regresi polinomial, interpolasi, dan 11 metode optimasi.

- **Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Recharts.
- **Tanpa backend, tanpa database, tanpa API route.** Semua perhitungan berjalan di browser
  (`"use client"`), memakai `lib/numerik.ts` yang algoritmanya sama dengan kode GNU Octave.
- Angka web diuji terhadap hasil Octave (`data/octave_ref.json`): 67 besaran, selisih relatif maksimum ~1e-12.

## Struktur

```
app/page.tsx                 halaman utama (satu halaman, 8 section)
app/layout.tsx, globals.css  tata letak & tema
components/                  DataChart, ModelPanel, InterpolasiPanel, GoldenSectionStepper,
                             ComparisonTable, KompleksitasSection, PutriPutra, UjiKecocokan, ui
lib/numerik.ts               least square (persamaan normal), polyval, polyder, Newton, Lagrange,
                             barisentrik, spline natural (Thomas), Golden Section, fminbnd (port
                             Octave), Fibonacci, ternary, parabolik, biseksi, regula falsi,
                             titik tetap, Newton-Raphson, secant, grid search, RMSE
lib/identitas.ts             GANTI nama & NIM di sini
data/putri.json, putra.json  data agregat (hasil konversi CSV)
data/octave_ref.json         hasil acuan dari main_projek.m (GNU Octave)
data/uji_kecocokan.json      hasil `npm run uji`
scripts/uji_kecocokan.ts     uji kecocokan angka web vs Octave
```

## Menjalankan di laptop

Butuh Node.js ≥ 20.

```bash
npm install
npm run dev          # buka http://localhost:3000
npm run build        # harus lolos tanpa error sebelum deploy
npm run uji          # (opsional) cetak tabel kecocokan web vs Octave
```

Jika kamu menjalankan ulang `main_projek.m` di Octave, salin `octave/output/putri.json`,
`putra.json`, dan `octave_ref.json` ke folder `data/`, lalu jalankan `npm run uji`.

## Deploy ke Vercel (tanpa konfigurasi tambahan)

1. Ganti identitas di `lib/identitas.ts`.
2. Buat repositori baru di GitHub, lalu dari folder ini:
   ```bash
   git init
   git add .
   git commit -m "Web interaktif UAS Sains Komputasi"
   git branch -M main
   git remote add origin https://github.com/<username>/umur-emas-catur.git
   git push -u origin main
   ```
3. Buka https://vercel.com/new → **Import** repositori tersebut → biarkan pengaturan default
   (Framework: Next.js terdeteksi otomatis) → **Deploy**.
4. Salin link `https://<nama-proyek>.vercel.app`, buat QR code-nya, lalu tempel di slide presentasi
   dan di Lampiran laporan.

## Sumber data

FIDE rating list September 2025 (https://ratings.fide.com) melalui TidyTuesday 2025-09-23
(https://github.com/rfordatascience/tidytuesday/tree/main/data/2025/2025-09-23).
