const pool = require('../config/db');

// Helper untuk memvalidasi parameter ID agar berupa bilangan bulat positif
const parsePositiveInt = (value) => {
  if (!/^\d+$/.test(String(value))) return null;
  const num = Number(value);
  return num > 0 ? num : null;
};

// Helper untuk memastikan nilai adalah bilangan bulat yang valid
const isValidInteger = (value) => {
  if (value === undefined || value === null || typeof value === 'boolean') return false;
  if (typeof value === 'string' && value.trim() === '') return false;
  return Number.isInteger(Number(value));
};

// Helper untuk memvalidasi body input buku (dipakai di create dan update)
const validateBookBody = (body) => {
  const { judul, penulis, penerbit, tahun_terbit, isbn, stok } = body || {};

  if (typeof judul !== 'string' || judul.trim().length === 0) {
    return { error: 'Field judul wajib diisi.' };
  }
  if (typeof penulis !== 'string' || penulis.trim().length === 0) {
    return { error: 'Field penulis wajib diisi.' };
  }
  if (typeof penerbit !== 'string' || penerbit.trim().length === 0) {
    return { error: 'Field penerbit wajib diisi.' };
  }
  if (!isValidInteger(tahun_terbit) || Number(tahun_terbit) <= 0) {
    return { error: 'Field tahun_terbit wajib diisi dan harus berupa angka bulat positif.' };
  }
  if (typeof isbn !== 'string' || isbn.trim().length === 0) {
    return { error: 'Field isbn wajib diisi.' };
  }
  if (isbn.trim().length > 20) {
    return { error: 'Field isbn maksimal 20 karakter.' };
  }

  // Jika stok tidak dikirim, gunakan nilai default 0
  const parsedStok = stok === undefined ? 0 : stok;
  if (!isValidInteger(parsedStok) || Number(parsedStok) < 0) {
    return { error: 'Field stok harus berupa angka bulat minimal 0.' };
  }

  return {
    data: {
      judul: judul.trim(),
      penulis: penulis.trim(),
      penerbit: penerbit.trim(),
      tahun_terbit: Number(tahun_terbit),
      isbn: isbn.trim(),
      stok: Number(parsedStok),
    },
  };
};

// GET /api/books - Mengambil semua data buku (publik)
const getAllBooks = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, judul, penulis, penerbit, tahun_terbit, isbn, stok, created_at, updated_at FROM books ORDER BY id DESC'
    );

    return res.status(200).json({
      success: true,
      message: 'Daftar buku berhasil diambil.',
      data: rows,
    });
  } catch (error) {
    console.error('Error getAllBooks:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      data: null,
    });
  }
};

// GET /api/books/:id - Mengambil detail satu buku berdasarkan ID (publik)
const getBookById = async (req, res) => {
  try {
    const bookId = parsePositiveInt(req.params.id);
    if (!bookId) {
      return res.status(400).json({
        success: false,
        message: 'ID buku tidak valid.',
        data: null,
      });
    }

    const [rows] = await pool.execute(
      'SELECT id, judul, penulis, penerbit, tahun_terbit, isbn, stok, created_at, updated_at FROM books WHERE id = ?',
      [bookId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Buku tidak ditemukan.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Detail buku berhasil diambil.',
      data: rows[0],
    });
  } catch (error) {
    console.error('Error getBookById:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      data: null,
    });
  }
};

// POST /api/books - Menambahkan buku baru (terproteksi JWT)
const createBook = async (req, res) => {
  try {
    const { error, data } = validateBookBody(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
        data: null,
      });
    }

    // Cek duplikasi ISBN sebelum insert
    const [existingIsbn] = await pool.execute(
      'SELECT id FROM books WHERE isbn = ?',
      [data.isbn]
    );
    if (existingIsbn.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'ISBN sudah terdaftar.',
        data: null,
      });
    }

    const [result] = await pool.execute(
      'INSERT INTO books (judul, penulis, penerbit, tahun_terbit, isbn, stok) VALUES (?, ?, ?, ?, ?, ?)',
      [data.judul, data.penulis, data.penerbit, data.tahun_terbit, data.isbn, data.stok]
    );

    const [createdRows] = await pool.execute(
      'SELECT id, judul, penulis, penerbit, tahun_terbit, isbn, stok, created_at, updated_at FROM books WHERE id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Buku berhasil ditambahkan.',
      data: createdRows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'ISBN sudah terdaftar.',
        data: null,
      });
    }

    console.error('Error createBook:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      data: null,
    });
  }
};

// PUT /api/books/:id - Mengubah data buku berdasarkan ID (terproteksi JWT)
const updateBook = async (req, res) => {
  try {
    const bookId = parsePositiveInt(req.params.id);
    if (!bookId) {
      return res.status(400).json({
        success: false,
        message: 'ID buku tidak valid.',
        data: null,
      });
    }

    const { error, data } = validateBookBody(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
        data: null,
      });
    }

    // Pastikan buku yang akan diubah ada di database
    const [existingBooks] = await pool.execute(
      'SELECT id FROM books WHERE id = ?',
      [bookId]
    );
    if (existingBooks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Buku tidak ditemukan.',
        data: null,
      });
    }

    // Cek apakah ISBN sudah dipakai buku lain
    const [duplicateIsbn] = await pool.execute(
      'SELECT id FROM books WHERE isbn = ? AND id != ?',
      [data.isbn, bookId]
    );
    if (duplicateIsbn.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'ISBN sudah digunakan oleh buku lain.',
        data: null,
      });
    }

    await pool.execute(
      'UPDATE books SET judul = ?, penulis = ?, penerbit = ?, tahun_terbit = ?, isbn = ?, stok = ? WHERE id = ?',
      [data.judul, data.penulis, data.penerbit, data.tahun_terbit, data.isbn, data.stok, bookId]
    );

    const [updatedRows] = await pool.execute(
      'SELECT id, judul, penulis, penerbit, tahun_terbit, isbn, stok, created_at, updated_at FROM books WHERE id = ?',
      [bookId]
    );

    return res.status(200).json({
      success: true,
      message: 'Buku berhasil diperbarui.',
      data: updatedRows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'ISBN sudah terdaftar.',
        data: null,
      });
    }

    console.error('Error updateBook:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      data: null,
    });
  }
};

// DELETE /api/books/:id - Menghapus buku berdasarkan ID (terproteksi JWT)
const deleteBook = async (req, res) => {
  try {
    const bookId = parsePositiveInt(req.params.id);
    if (!bookId) {
      return res.status(400).json({
        success: false,
        message: 'ID buku tidak valid.',
        data: null,
      });
    }

    const [result] = await pool.execute(
      'DELETE FROM books WHERE id = ?',
      [bookId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Buku tidak ditemukan.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Buku berhasil dihapus.',
      data: null,
    });
  } catch (error) {
    console.error('Error deleteBook:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      data: null,
    });
  }
};

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
};
