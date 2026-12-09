# TokoKita — Prototipe Aplikasi untuk Praktikum Pengujian Piranti Lunak

Aplikasi belanja daring sederhana yang dipakai sebagai studi kasus tunggal
pada seluruh 14 pertemuan praktikum (lihat dokumen *Soal Praktikum
Pengujian Piranti Lunak — Pertemuan 1 s.d. 14*).

## Cara Menjalankan

Prasyarat: Node.js versi 18 ke atas.

```bash
npm install
npm start
```

Aplikasi berjalan di **http://localhost:3000**

- Halaman web (untuk automation testing Selenium): `http://localhost:3000/login`, `/register`, `/products`, `/cart`, `/checkout`, `/orders`
- API JSON (untuk JMeter): base URL `http://localhost:3000/api/...` (lihat `Lampiran_Pertemuan.docx` untuk detail lengkap tiap endpoint)

Data disimpan **in-memory** (bukan database sungguhan) — data akan kembali
kosong setiap kali server di-restart. Ini disengaja agar mahasiswa tidak
perlu instalasi/konfigurasi database.

## Mode Bug (ENABLE_BUGS)

Aplikasi memiliki 3 bug yang **sengaja ditanam** pada fungsi validasi
registrasi (lihat `src/services/validationService.js`), untuk dipakai pada
latihan Pertemuan 2 (mendesain test case yang menemukan bug ini) dan
Pertemuan 4 (bug reporting).

```bash
# Mode default — bug AKTIF (dipakai Pertemuan 1–12)
npm start

# Mode bug DIPERBAIKI — dipakai Pertemuan 13 (regression testing)
ENABLE_BUGS=false npm start
```

Isi bug tidak dijelaskan di sini agar mahasiswa menemukannya sendiri lewat
pengujian. Kunci jawaban tersedia terpisah untuk asisten/dosen pada file
`Lampiran_Bug_Diketahui_KHUSUS_ASISTEN.docx`.

## Menjalankan Unit Test

```bash
npm test
```

Berisi contoh unit test untuk:
- `discountService.js` (fungsi `hitungDiskon`) — Pertemuan 3 & 5
- `validationService.js` — Pertemuan 5 (dijalankan pada mode bug diperbaiki agar mencerminkan spesifikasi yang benar)
- `checkoutService.js` dengan mocking `PaymentGatewayService` — Pertemuan 6

## Struktur Folder

```
tokokita/
├── src/
│   ├── app.js                  # entry point Express
│   ├── routes/
│   │   ├── web.js              # halaman HTML (untuk Selenium)
│   │   └── api.js              # endpoint JSON (untuk JMeter)
│   ├── services/
│   │   ├── validationService.js   # validasi registrasi (mengandung bug)
│   │   ├── discountService.js     # hitungDiskon (studi kasus white box/unit test)
│   │   ├── paymentGateway.js      # PaymentGatewayService (mock, untuk mocking)
│   │   └── checkoutService.js     # prosesPembayaran
│   ├── data/                   # in-memory store & seed data produk
│   ├── views/                  # template EJS (halaman web)
│   └── public/css/             # styling
├── tests/                      # contoh unit test (Jest)
├── package.json
└── README.md
```
