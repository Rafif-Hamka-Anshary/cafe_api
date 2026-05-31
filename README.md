# Cafe Supabase

Situs web sederhana untuk menampilkan data kafe, melakukan CRUD, dan login menggunakan Supabase.

## File

- `index.html` - halaman utama dengan form login dan tampilan CRUD
- `styles.css` - styling tampilan
- `script.js` - koneksi Supabase, auth, dan operasi CRUD

## Konfigurasi Supabase

1. Buka proyek Supabase Anda.
2. Salin <strong>Anon Public API Key</strong> dari bagian `API`.
3. Ganti nilai `SUPABASE_ANON_KEY` di `script.js`.

```js
const SUPABASE_URL = 'https://whpubqzyqpxagejzypaa.supabase.co';
const SUPABASE_ANON_KEY = 'REPLACE_WITH_ANON_KEY';
```

> Jangan gunakan `sb_secret_...` di `script.js`. Kunci rahasia hanya untuk lingkungan backend.

## Tabel Supabase

Pastikan Anda memiliki tabel di database Anda dengan kolom berikut:

- `id` - integer, primary key, auto increment
- `name` - text
- `category` - text
- `price` - numeric
- `description` - text

Jika Anda sudah memiliki tabel lain, cukup ganti nilai `TABLE_NAME` di `script.js` ke nama tabel tersebut.

## Auth & RLS

Agar pengguna yang login dapat membaca dan mengubah data, atur Row Level Security (RLS) untuk tabel `cafes` atau matikan RLS sementara.

Contoh kebijakan sederhana untuk pengguna terautentikasi:

- Allow SELECT
- Allow INSERT
- Allow UPDATE
- Allow DELETE

## Menjalankan

Anda dapat membuka `index.html` langsung dari browser.

Jika ingin menggunakan server lokal, jalankan di folder ini dengan:

- `npx http-server` (jika sudah terpasang)
- atau `python -m http.server 8000` jika Python tersedia

Kemudian buka `http://localhost:8000`.

## Catatan

- Fitur login menggunakan Supabase Auth email/password.
- Setelah login, Anda dapat menambah, mengedit, dan menghapus menu kafe.
