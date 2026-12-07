# Galeri Virtual 3D — Ruang Diorama

Galeri virtual 3D bergaya diorama isometrik yang dibangun dengan **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, serta **React Three Fiber** dan **Drei** di atas **Three.js**.

Seluruh exhibit digerakkan dari satu berkas data (`src/data/projects.ts`), dengan kontrol orbit terbatas, panel detail responsif (overlay sisi kanan di desktop dan lembar bawah di mobile), jalur navigasi teks yang aksesibel, serta fallback penuh untuk kondisi *loading*, *error*, dan peramban tanpa WebGL.

## Cara Menjalankan

Prasyarat: Node.js 20+ dan npm.

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan server pengembangan (http://localhost:3000)
npm run dev

# 3. Verifikasi linter dan tipe TypeScript
npm run lint
npx tsc --noEmit

# 4. Build produksi dan jalankan
npm run build
npm run start
```

## Cara Menambah Proyek Baru

Menambah exhibit baru tidak memerlukan komponen 3D baru:

1. **Siapkan berkas model `.glb`** (disarankan ukuran di bawah **5 MB** agar cepat dimuat di web) lalu salin ke folder `public/models/`.
   - Jika suatu saat berkas `.glb` diperbarui, gunakan nama berkas berversi baru (contoh: `kuro-mascot-v3.glb`) dan perbarui path-nya di data proyek, karena `next.config.ts` menetapkan header cache `immutable` berumur panjang untuk `/models/*`.
2. **Tambahkan entri proyek di `src/data/projects.ts`**:
   - Isi `id` dan `slug` unik, `title`, `shortDescription`, `longDescription`, `tags`, dan opsional `externalLinks`.
   - Atur `model.path` ke `"/models/nama-file.glb"` (atau `"none"` untuk menampilkan exhibit prosedural sederhana), lalu sesuaikan `model.position` (`x`, `z`) agar tidak bertabrakan dengan podium lain serta `model.scale`.
3. **Verifikasi lokal** dengan `npm run lint`, `npx tsc --noEmit`, dan `npm run build`.

## Cara Deploy ke Vercel

1. Dorong (push) repositori ini ke GitHub/GitLab/Bitbucket.
2. Buka [Vercel](https://vercel.com/new), impor repositori, dan gunakan konfigurasi default Next.js:
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next` (otomatis terdeteksi)
3. Klik **Deploy**. Tidak diperlukan variabel lingkungan, database, atau backend tambahan.
4. Header `Cache-Control: public, max-age=31536000, immutable` dan `Content-Type: model/gltf-binary` untuk `/models/*` sudah dikonfigurasi di `next.config.ts` dan otomatis diterapkan oleh Vercel.

## Atribusi & Lisensi Aset 3D

- **Ai Hayasaka Chibi (`ai-hayasaka-chibi.glb`)** dan **Kuro Mascot v2 (`kuro-mascot-v2.glb`)**: Aset milik pemilik proyek.
- **Fox (`Fox.glb`)**: Diambil dari [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets), berlisensi **CC-BY 4.0** — atribusi kepada **tomkranis / AsoboStudio**.
- **Furnitur Ruangan (9 model Kenney Furniture Kit 2.0)**: Dari [Kenney.nl](https://kenney.nl/assets/furniture-kit), berlisensi **CC0 1.0 (Public Domain)**.
