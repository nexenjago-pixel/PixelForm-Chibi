# PixelForm Chibi

Editor manekin 3D untuk membuat sprite dan animasi chibi. Buka `index.html` langsung di browser. Semua aset sudah tertanam di dalam HTML sehingga editor bisa dipakai secara offline.

## Cara menggunakan

- Pilih satu dari delapan template di galeri. Gambar galeri menjadi referensi untuk proporsi model.
- Buka **Pengaturan Model → Bentuk kepala**. Pilih Asli, Bulat simetris, atau Chibi. Gunakan **Lihat profil** untuk mengatur hidung dan dagu.
- Seret model untuk memutar kamera. Gunakan panel Sendi untuk mengatur pose. Lepas tautan untuk menggerakkan satu sisi.
- Klik dua kali pada slider untuk reset atau pada angkanya untuk mengetik nilai.
- Pilih mode Poligonal, Flat, Komik, atau Pixel. Ekspor PNG tunggal, lima sudut, atau animasi 8–16 frame.

## Pengembangan

Gunakan Node.js dan npm. Jalankan `npm ci` lalu `node build.cjs` untuk membangun ulang index.html setelah mengubah sumber.

Jalankan `node test-head.cjs` untuk menguji bentuk kepala dan ekspor di Microsoft Edge. Untuk Chrome, setel variabel lingkungan `BROWSER_CHANNEL` ke `chrome`.

- `app.jsx` dan `style.css` mengelola antarmuka React.
- `polygon.js` dan `render.js` membentuk dan menggambar model.
- `rig.js` dan `motion.js` mengatur batas sendi dan gerakan.
- `templates.js` dan `templates/` berisi preset serta gambar referensi.
