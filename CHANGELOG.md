# Changelog & Catatan Agent — PixelForm Chibi

File ini mencatat setiap perubahan pada proyek agar agent/developer berikutnya langsung memahami konteks, arsitektur, dan riwayat perbaikan.

## Panduan Singkat untuk Agent Berikutnya

- **Arsitektur**: Single-file offline HTML (`index.html`) hasil bundle `esbuild` lewat `build.cjs`. Tidak menggunakan WebGL/Three.js; seluruh proyeksi 3D, mesh prosedural, Z-buffer, shading, dan outline berjalan di software rasterizer Canvas 2D (`polygon.js`, `render.js`).
- **Build ulang wajib setelah edit**: Jalankan `node build.cjs` untuk memperbarui `index.html`.
- **Pengujian**: Jalankan `node test-head.cjs` (memakai `playwright-core` dengan Microsoft Edge; set `BROWSER_CHANNEL=chrome` untuk Chrome). Hapus file screenshot `*.png` sementara di root jika perlu (sudah di-ignore di `.gitignore`).
- **Catatan Windows PowerShell**: Jika `npm` terblokir execution policy, gunakan `npm.cmd`.
- **Catatan non-bug**: `style.css` memiliki beberapa aturan selector yang menumpuk secara bertahap (hasil iterasi). Jangan refactor massal tanpa verifikasi visual layout.
- **Aturan pencatatan**: Tambahkan entri baru di bagian paling atas **Riwayat Update** setiap kali mengubah kode, termasuk file terdampak, alasan perubahan, dan hasil verifikasi.

---

## Backlog / Mode Mencatat (Belum Dieksekusi)

*(Kosong — seluruh 16 poin backlog telah selesai dieksekusi pada Update 4.)*

---

## Riwayat Update

### 2026-12-24 (Update 11) — Perspektif Ekspor, Jarak Antar Objek & Auto-Fit Preview Sheet

**Perubahan:**
1. **`app.jsx`**
   - Menambahkan dropdown **Perspektif Ekspor** (`Ikuti kamera aktif`, `Flat`, `Isometrik`, `Top-Down 3/4`, `Bird-Eye`, `Low-Angle`, `Atas`, `Bawah`) di panel `Ekspor & Sprite Sheet` beserta terjemahan EN.
   - Menambahkan slider **Jarak antar objek** (`sheetGap`, `-20%` s/d `+40%`) untuk merapatkan atau memberi jarak antar sprite pada `composeSpriteSheet` (termasuk garis grid pemisah otomatis berada di tengah celah).
   - Menyimpan `exportPersp` & `sheetGap` pada Preset (`serializeState`).
2. **`style.css`**
   - Menambahkan garis tepi putus-putus halus pada `.viewport.sheet-mode canvas` agar area batas sprite sheet yang di-auto-fit ke canvas terlihat jelas.
3. **`index.html`**
   - Dibangun ulang via `node build.cjs`.

**Verifikasi:**
- `node build.cjs` & `node test-head.cjs` — lulus penuh.
- Tes Playwright — pilih `Perspektif Ekspor = Isometrik (30°)` + `Jarak antar objek = 15%` + `Preview sprite sheet` auto-fit penuh di canvas, 0 `pageerror`.

---

### 2026-12-24 (Update 10) — Perbaikan Auto-Fit Preview Sprite Sheet di Canvas

**Perubahan:**
1. **`style.css`**
   - Mengubah `.viewport.sheet-mode` menjadi flex-centered dengan ruang aman untuk badge/hint (`padding: 42px 14px 38px`) dan `.viewport.sheet-mode canvas` ke `width: 100%; height: 100%; object-fit: contain` agar sprite sheet berbagai rasio (3×3 persegi, 8×1 lebar, 1×8 tinggi, maupun pixel-art kecil) selalu tampil penuh utuh tanpa terpotong.
2. **`index.html`**
   - Dibangun ulang via `node build.cjs`.

**Verifikasi:**
- `node build.cjs` & `node test-head.cjs` — lulus penuh.
- Audit visual Playwright `1920×1080` pada mode Preview Sprite Sheet `8 arah` (`1:1`, auto `3×3`) — seluruh 8 sprite tampil penuh utuh di dalam canvas tanpa terpotong atas/bawah.

---

### 2026-12-24 (Update 9) — Dukungan Bahasa Inggris (Toggle 1-Klik ID / EN)

**Perubahan:**
1. **`app.jsx`**
   - Menambahkan kamus terjemahan `EN` dan helper `t()` untuk seluruh label UI (topbar, sendi, kamera, latar, gerakan, profil tubuh, proporsi, preset tersimpan, dan ekspor sprite sheet).
   - Menambahkan tombol ganti bahasa 1-klik (`ID` / `EN` dengan ikon globe SVG) di topbar yang menyimpan preferensi ke `localStorage` (`pixelform_lang_v1`) dan memperbarui `document.documentElement.lang`.
2. **`index.html`**
   - Dibangun ulang via `node build.cjs`.

**Verifikasi:**
- `node build.cjs` & `node test-head.cjs` — lulus penuh.
- Tes Playwright — klik tombol bahasa di topbar beralih instan ke English (`Joints`, `Motion & Templates`, `Body scale`, `Export & Sprite Sheet`) dan kembali ke Bahasa Indonesia (`Sendi`) dengan 0 `pageerror`.

---

### 2026-12-24 (Update 8) — Perbaikan Scroll Panel Samping Terkunci

**Perubahan:**
1. **`style.css`**
   - Menaikkan spesifisitas `.panel.col-scroll` (`overflow-y: auto; overflow-x: hidden`) dan menambahkan `.workbench > * { min-height: 0 }` pada breakpoint `>= 1400px` agar tidak tertimpa oleh `.panel { overflow: hidden }`, sehingga seluruh panel samping (`Sendi`, `Gerakan & Template`, `Model`) bisa di-scroll mulus hingga slider terbawah (`Lebar pinggul`, `Ekspor`, dsb.).
2. **`index.html`**
   - Dibangun ulang via `node build.cjs`.

**Verifikasi:**
- `node build.cjs` & `node test-head.cjs` — lulus penuh.
- Tes Playwright `1920×1080` — tab `Badan` → scroll panel `.inspector` ke bawah → slider `Lebar pinggul` berhasil dijangkau dan diubah nilainya, `overflowY === 'auto'`.

---

### 2026-12-24 (Update 7) — Perbaikan Clipping Kepala, Volume 3D Telapak Kaki & Sendi Lari/Sprint

**Perubahan:**
1. **`polygon.js`**
   - Memperbaiki tanda vektor `footDrop` dari `az - drop * sf` menjadi `az + drop * sf` agar selalu ortogonal (90°) terhadap bidang ring telapak kaki (`(-cos a, +sin a) · (+sin a, +cos a) = 0`), sehingga telapak kaki tetap bervolume 3D penuh dan tidak gepeng tipis saat miring.
   - Membatasi sudut `footPitch` (`[-0.85, 0.42] rad`) dan menambahkan `blendTilt()` bertahap di engsel siku, lutut, dan pergelangan agar transisi sendi saat `Lari`/`Sprint` halus tanpa patah/zigzag.
2. **`render.js`**
   - Memperhitungkan proyeksi ekstra `leanReach` dari `torsoPitch`/`torsoRoll` pada perhitungan `fit` dan pusat `motion.travel` agar kepala tidak terpotong di tepi canvas saat `Sprint` atau `Hurt`.
3. **`motion.js`**
   - Menyeimbangkan sudut condong & ayunan lengan `Sprint` (`torsoPitch = 0.36`, `arm = s * 0.78`, `elbow = 1.02`) agar natural untuk proporsi kepala chibi.
4. **`index.html`**
   - Dibangun ulang via `node build.cjs`.

**Verifikasi:**
- `node build.cjs` & `node test-head.cjs` — lulus penuh.
- Audit visual Playwright (`Sprint` Poligonal 3/4, `Sprint` Komik samping, `Lari` Komik samping) — kepala utuh di tengah canvas tanpa terpotong, telapak kaki bervolume 3D penuh mengikuti tungkai, dan pose tangan/kaki lari natural.

---

### 2026-12-24 (Update 6) — Perhalus Kurva Dada & Bokong Torso (Anti-Runcing)

**Perubahan:**
1. **`render.js`**
   - Mendistribusikan proyeksi **Dada depan (`m.depth`)** secara merata melintasi ring bahu (`y=6.2`), dada utama (`y=4.25`), ring penunjang dada bawah (`y=2.7`), rusuk (`y=1.25`), hingga perut (`y=0`) sehingga lengkung dada bulat halus dan menyatu dengan perut bawah tanpa sudut runcing.
   - Mendistribusikan lengkung **Bokong (`m.seat`)** menyatu mulus dari punggung tengah (`y=1.25`), pinggang belakang (`y=0`), punggung bawah (`y=-1.9`), `upper` glute, puncak pelvis (`y=-4/-4.5`), hingga ring `lowerGlute` menuju paha belakang.
2. **`index.html`**
   - Dibangun ulang via `node build.cjs`.

**Verifikasi:**
- `node build.cjs` & `node test-head.cjs` — lulus penuh.
- Audit visual Playwright profil samping `Cewe` (`Pose T`, `90°`) — dada dan bokong membulat alami menyatu dengan punggung dan perut bawah tanpa puncak runcing.

---

### 2026-12-24 (Update 5) — Profil Cewe/Cowo, Live Preview Sprite Sheet & Ekspor Fleksibel

**Perubahan:**
1. **`app.jsx` & `style.css`**
   - **Profil Tubuh (`PROFIL TUBUH`: `Netral`, `Cewe`, `Cowo`)**: Preset satu-klik di bagian `Preset Chibi` (Cewe: dada depan besar, bokong besar, pinggang & pinggul ramping, lengan kecil; Cowo: bahu lebar, dada & punggung bidang, pinggang kokoh, lengan & tungkai berisi).
   - **Mode Live Preview Sprite Sheet di Canvas**: Tombol `Sheet` di pojok kanan atas viewport dan toggle `Preview sprite sheet di canvas` di panel Ekspor — menampilkan susunan sprite sheet WYSIWYG langsung di canvas.
   - **Pengaturan Ekspor & Sprite Sheet Fleksibel (`composeSpriteSheet`)**:
     - Pilihan isi sheet: `Arah dipilih`, `Animasi aktif` (atur jumlah frame `2`–`24`), atau `Arah × Animasi`.
     - Pengaturan susunan manual **Kolom** (`0 = auto`, `1–16`) & **Baris** (`0 = auto`, `1–16`).
     - Orientasi frame: `Persegi (1:1)`, `Portrait (3:4)`, `Portrait (9:16)`, `Landscape (4:3)`, `Landscape (16:9)`.
     - Pemilih arah kustom: tombol cepat `8 Arah`, `5 Arah`, `Depan` + 8 chip sudut (`0°`–`315°`) yang bisa dipilih bebas.
     - Toggle `Sertakan background` (mendukung warna flat, checkerboard, & titik-titik), `Grid pemisah sprite sheet`, dan `Lock anchor (kunci posisi kaki)`.
     - Semua opsi ekspor ikut tersimpan di Preset (`serializeState`).
2. **`render.js`**
   - Menambahkan dukungan `state.lockAnchor` agar `room = 0` dan `motion.travel = 0` sehingga anchor kaki tetap terkunci konsisten antar frame.
3. **`index.html`**
   - Dibangun ulang via `node build.cjs`.

**Verifikasi:**
- `node build.cjs` & `node test-head.cjs` — lulus penuh.
- Tes Playwright — profil `Cewe` & `Cowo`, live preview sprite sheet `4×2` Portrait `3:4` dengan background + grid, dan unduhan `manekin-sheet-4x2.png` lulus dengan 0 `pageerror` dan audit visual rapi.

---

### 2026-12-24 (Update 4) — Revisi Besar 16 Fitur (Studio 16:9, 6 Motion Baru, Chibi "Good", Ekspor 4K, Logo & Shortcut)

**Perubahan:**
1. **Logo, Favicon & Shortcut Desktop** (`logo.png`, `logo.ico`, `.gitignore`, `build.cjs`, `app.jsx`)
   - Menyalin logo resmi ke `logo.png` & membuat `logo.ico` (dikecualikan `!logo.png` di `.gitignore`).
   - Memasang logo pada topbar aplikasi (`app.jsx`) dan favicon inline base64 pada `build.cjs` → `index.html`.
   - Membuat shortcut Desktop lokal (opsional) berikon `logo.ico`.
2. **Engine 3D & Animasi** (`motion.js`, `polygon.js`, `render.js`)
   - **6 Motion baru akurat**: `Guard`, `Punch`, `Hurt kepala`, `Hurt perut`, `Sprint`, `Lari panik` (total 12 gerakan) dengan dukungan gerak lengan/kaki asimetris, rotasi torso (`torsoPitch`, `torsoRoll`, `torsoYaw`), dan gerak kepala otomatis.
   - **Perbaikan telapak kaki ikut tungkai**: Ring telapak kaki (mode standar & `evenLegs`) kini berputar di sekitar engsel pergelangan mengikuti sudut betis (`shin`) saat Jalan, Lari, Sprint, dan Lompat.
   - **Anatomi Kepala Mode Chibi ("Good")**: Profil hidung & dagu menyatu tanpa cekungan patah, sudut dagu + garis rahang bawah datar rapi ke leher, cranium belakang bulat proporsional, dan telinga tepat di garis tengah vertikal (`z = -0.02 * H0`).
   - **Kontrol arah jempol** (`thumbAngle`, `-180°..180°`): Memutar basis lokal `(inward, forward)` di sekitar lengan bawah untuk `Jempol` dan `Jempol U`.
   - **Kustomisasi warna manekin** (`skinColor`, `edgeColor`) berlaku di Poligonal, Flat, dan Pixel.
   - **Mode Komik**: Mengaktifkan **Gelapkan bagian belakang** & **Bayangan lekukan flat 1-tone solid tanpa gradasi**.
   - **Penanda mata & zoom**: `isEye()` menginversi rotasi torso agar mata tetap menempel saat `Sprint`/`Hurt`; dukungan `zoom` (`50%–250%`) dan `outSize` hingga 4K (`4096 px`).
3. **UI 16:9, Kamera, Latar, Preset & Ekspor 4K** (`app.jsx`, `style.css`)
   - **Layout 16:9 full 4-kolom (`100vh` app shell ≥1400px)** dengan viewport canvas terkunci (pinned) di tengah dan panel samping scroll mandiri (`position: sticky` di layar sempit).
   - **Box kotak tegas** + grid simetris untuk semua tombol (`Pengaturan Model`, `Gerakan`, `Pose Cepat`) dan perbaikan `:nth-child` → `:nth-of-type` di `SlidingGroup`.
   - **Dropdown Latar Viewport** (8 pilihan: Titik gelap, Titik putih, Checkerboard dark/light, Putih flat, Magenta, Hijau, Biru).
   - **Dropdown Kamera Multi-Perspektif** (7 perspektif × 8 arah).
   - **Zoom `Alt + Scroll Mouse`** pada viewport + pill reset `100%`.
   - **Ukuran badan (`40%–200%`)** berdampingan langsung dengan **Ukuran kepala (`40%–180%`)** di tab `Dasar`.
   - **Preset Tersimpan**: Simpan/muat/hapus di `localStorage`, toggle **Otomatis muat saat buka**, plus Ekspor/Impor `.json`.
   - **Ekspor hingga 4K**: Resolusi `512`–`4096 px` (atau skala Pixel `1×–8×`), format `PNG`/`WebP`/`JPG`, opsi **Sprite sheet 8 sudut**, dan auto-grid bila lebar `>16384 px`.
4. **`index.html`**
   - Dibangun ulang via `node build.cjs`.

**Verifikasi:**
- `node build.cjs` — sukses.
- `node test-head.cjs` — lulus penuh (`manekin-pose.png`, `manekin-5.png`).
- Audit Playwright 1920×1080 — nol `pageerror`, nol scroll luar (`1920×1080` pas), ekspor 4K `4096 px` sukses terunduh.
- Audit visual screenshot — layout 4-kolom 16:9, tombol berkotak, profil kepala Chibi ("Good"), Komik flat shadow + Punch, dan kaki + mata saat Sprint terverifikasi rapi.

---

### 2026-12-24 (Update 3) — Micro-Interactions & Smooth Motion UI

**Perubahan:**
1. **`app.jsx`**
   - Menambahkan komponen `SlidingGroup` (mengukur posisi/ukuran tombol aktif dengan `useLayoutEffect` + `ResizeObserver`) untuk menggerakkan `.seg-pill` secara halus berbasis GPU (`translate3d` + `width`/`height`) pada `mode-rail` dan seluruh segmented tab (`tabs`).
   - Mengubah `PanelSection` agar merender wrapper CSS Grid (`sec-wrap` / `sec-inner`) dengan `aria-hidden` sehingga buka-tutup accordion berjalan mulus tanpa patah.
   - Menambahkan key transisi (`tab-pane`) pada pergantian tab pengaturan model.
2. **`style.css`**
   - Menambahkan token kurva animasi `--ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) dan `--ease-spring` (`cubic-bezier(0.34, 1.56, 0.64, 1)`) beserta durasi `--t-fast`/`--t-med`/`--t-slow`.
   - Menambahkan animasi hover/active pada tactile slider (glow border, thumb spring scale + focus halo, highlight badge nilai), toggle switch (spring slide + squash-stretch saat ditekan), tombol (micro-lift hover + press `scale(0.97)`), color swatch zoom, kartu template (hover lift + image scale), serta `@keyframes panelIn` untuk konten dinamis.
3. **`index.html`**
   - Dibangun ulang via `node build.cjs`.

**Verifikasi:**
- `node build.cjs` — sukses.
- `node test-head.cjs` — lulus penuh (`manekin-pose.png`, `manekin-5.png`).
- Tes Playwright motion — `.mode-rail .seg-pill` berpindah presisi (`4px → 194px`, `109px → 90px`), accordion `aria-expanded` toggle benar (`false → true`), nol `pageerror`.

---

### 2026-12-24 (Update 2) — Redesign UI Modern Studio Panel (`ui-ux-pro-max`)

**Perubahan:**
1. **`app.jsx`**
   - Merombak struktur menjadi workbench studio 3-kolom modern: Topbar (`brand`, pill rail mode render `Poligonal/Flat/Komik/Pixel`, tombol ekspor cepat), panel kiri **Sendi** (collapsible sections: `Kontrol Sendi`, `Pose Cepat`, `Detail Manekin`), panggung tengah (**Viewport** + bar 12 sudut kamera + kontrol render + dock **Gerakan**), panel kanan **Model** (collapsible sections: `Preset Chibi`, `Pengaturan Model`, `Ekspor`), dan panel bawah **Template Model** (8 kartu).
   - Menambahkan komponen UI modular: `Icon` (ikon SVG monokrom stroke `1.75px`, mengganti seluruh emoji/simbol teks seperti `⛓`, `◈`, `↓`), `PanelSection` (section lipat/buka dengan `aria-expanded`), dan `ColorRow` (baris pemilih warna dengan kode hex monospace + swatch kotak membulat).
   - Menjaga seluruh selector E2E (`test-head.cjs`) dan label aksesibilitas tetap kompatibel.
2. **`style.css`**
   - Ditulis ulang bersih berbasis CSS custom properties (`:root` dark obsidian `#09090b`, surface `#111114`, border `#24242c`, aksen monokrom `#f4f4f5`, indikator status `#4ade80`) — menghapus seluruh tumpukan selector duplikat sebelumnya.
   - Menambahkan styling tactile fat slider (`26px` track dengan progress fill `--p` dan thumb rounded-rect putih), toggle switch pill, segmented control rail, dan responsif penuh (`1440px`, `1180px`, `860px`, `520px`) plus `prefers-reduced-motion`.
3. **`index.html`**
   - Dibangun ulang via `node build.cjs`.

**Catatan CSS untuk Agent Berikutnya:**
- `style.css` kini sudah bersih dan berbasis token `:root` (catatan lama soal selector menumpuk tidak lagi berlaku).

**Verifikasi:**
- `node build.cjs` — sukses membangun ulang `index.html`.
- `node test-head.cjs` — lulus penuh (`manekin-pose.png`, `manekin-5.png`).
- Audit Playwright & screenshot visual — nol `pageerror`, nol horizontal overflow pada `1440×900`, `1024×768`, dan `390×844`; tampilan mode `Poligonal`, `Komik`, timeline `Jalan`, dan penanda mata terverifikasi rapi.

---

### 2026-12-24 — Perbaikan Bug Awal & Pembersihan Dependensi

**Perubahan:**
1. **`app.jsx`**
   - Menambahkan `rig:{}` pada state `initial` agar properti `rig` selalu terdefinisi.
   - Memperbaiki crash `TypeError` pada checkbox **Pose melangkah** (`tab === 'Pose'`) dengan mengubah `rig:{head:s.rig.head}` menjadi `rig:s.rig?.head?{head:s.rig.head}:{}`.
2. **`render.js`**
   - Menambahkan pengecekan batas koordinat (`x >= 0 && x < n && y >= 0 && y < n`) pada fungsi `stroke()` di mode **Komik** agar outline di tepi canvas tidak wrap/bocor ke sisi berlawanan atau menulis out-of-bounds.
   - Meningkatkan kapasitas buffer face dari `Uint16Array` / `Uint8Array(65536)` menjadi `parts = new Uint32Array(n*n)` dan `regions = new Uint8Array(262144)` untuk mencegah overflow face ID saat mesh bersubdivisi tinggi.
3. **`package.json` & `package-lock.json`**
   - Menghapus dependensi `three` (`^0.188.0`) yang tidak pernah digunakan di kode sumber.
   - Memindahkan `esbuild` dan `playwright-core` ke `devDependencies`.
4. **`index.html`**
   - Dibangun ulang via `node build.cjs` agar memuat semua perbaikan di atas.

**Verifikasi:**
- `npm.cmd install --no-audit --no-fund` — sukses, `package-lock.json` tersinkronisasi.
- `node build.cjs` — sukses membangun ulang `index.html`.
- `node test-head.cjs` — lulus penuh (uji bentuk kepala, slider, rotasi, ekspor `manekin-pose.png` & `manekin-5.png`).
- Tes regresi Playwright — klik tab **Pose** → centang **Pose melangkah** pada state awal, dan uji mode **Komik** dengan tebal outline maksimum (`9 px`), nol `pageerror`.
