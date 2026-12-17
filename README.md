# Dentacare, demo booking klinik gigi

Next.js tanpa backend. Semua data tersimpan di browser (localStorage, kunci `dentacare-demo`).

```
npm install
npm run dev      # http://localhost:3000, panel staf di /admin
npm test         # aturan slot dan booking
npm run build
```

- `src/data`: klinik, dokter, layanan, harga, dan pembuat data contoh
- `src/lib/booking`: hitungan slot dan aturan, tanpa React
- `src/lib/api`: pengganti server. Ganti isi fungsinya dengan panggilan API sungguhan saat backend siap; halaman tidak perlu diubah.
- `src/app/globals.css`: semua warna, sudut, ukuran judul, dan gerakan. Ubah di sini, seluruh halaman ikut.
- `src/components/efek.tsx`: pegas, angka bergulir (`Gulir`), dan elemen yang berpindah antarhalaman (`Berbagi`)
- `src/components/situs/hero.tsx`: peta gigi di beranda beserta daftar keluhan dan layanannya

Pesan WhatsApp hanya simulasi dan panel staf belum punya login. Kembalikan data contoh lewat "Atur ulang demo" di panel.
