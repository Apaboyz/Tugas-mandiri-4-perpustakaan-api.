# Perpustakaan API (Tugas Mandiri 4 - Pengembangan Aplikasi Web)

Backend REST API sederhana untuk manajemen buku perpustakaan menggunakan Express.js, MySQL (`mysql2`), dan autentikasi JWT.

## Cara Menjalankan

1. Install dependency:
   ```bash
   npm install
   ```
2. Jalankan SQL pada `database.sql` ke MySQL server Anda.
3. Sesuaikan konfigurasi koneksi MySQL (`host`, `user`, `password`, `database`) pada `src/config/db.js`.
4. Jalankan server:
   - Mode development (dengan nodemon): `npm run dev`
   - Mode normal: `npm start`
5. Server berjalan di `http://localhost:3000`.
