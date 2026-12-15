const express = require('express');
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');

const app = express();

// Mengaktifkan parser JSON untuk membaca request body
app.use(express.json());

// Menangani error jika format JSON pada request body tidak valid
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Format JSON pada request body tidak valid.',
      data: null,
    });
  }
  next(err);
});

// Route dasar untuk mengecek status API
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API Manajemen Buku Perpustakaan berjalan.',
    data: null,
  });
});

// Daftarkan route autentikasi dan manajemen buku
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);

// Menangani endpoint yang tidak terdaftar (404 Not Found)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan.',
    data: null,
  });
});

// Penanganan error server secara global (500 Internal Server Error)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server.',
    data: null,
  });
});

const PORT = 3000;

// Menjalankan server Express
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});

module.exports = app;
