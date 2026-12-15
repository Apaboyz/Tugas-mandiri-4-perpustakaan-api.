const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// Konfigurasi secret dan masa berlaku token JWT
const JWT_SECRET = 'rahasia_jwt_perpustakaan';
const JWT_EXPIRES_IN = '1h';

// Helper untuk memastikan teks wajib tidak kosong
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

// Helper untuk memeriksa format email sederhana
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// POST /api/auth/register - Mendaftarkan petugas perpustakaan baru
const register = async (req, res) => {
  try {
    const { nama, email, password } = req.body || {};

    // Validasi input wajib diisi
    if (!isNonEmptyString(nama) || !isNonEmptyString(email) || !isNonEmptyString(password)) {
      return res.status(400).json({
        success: false,
        message: 'Field nama, email, dan password wajib diisi.',
        data: null,
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Validasi format email
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid.',
        data: null,
      });
    }

    // Cek apakah email sudah terdaftar
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [normalizedEmail]
    );
    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah terdaftar.',
        data: null,
      });
    }

    // Hash password sebelum disimpan ke database
    const hashedPassword = await bcrypt.hash(password, 10);

    // Simpan user baru dengan query berparameter
    const [result] = await pool.execute(
      'INSERT INTO users (nama, email, password) VALUES (?, ?, ?)',
      [nama.trim(), normalizedEmail, hashedPassword]
    );

    // Kembalikan respons 201 tanpa menyertakan password
    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil.',
      data: {
        id: result.insertId,
        nama: nama.trim(),
        email: normalizedEmail,
      },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Email sudah terdaftar.',
        data: null,
      });
    }

    console.error('Error register:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      data: null,
    });
  }
};

// POST /api/auth/login - Autentikasi user dan menghasilkan token JWT
const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // Validasi input wajib diisi
    if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
      return res.status(400).json({
        success: false,
        message: 'Field email dan password wajib diisi.',
        data: null,
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Validasi format email
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid.',
        data: null,
      });
    }

    // Cari user berdasarkan email
    const [rows] = await pool.execute(
      'SELECT id, nama, email, password FROM users WHERE email = ?',
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
        data: null,
      });
    }

    const user = rows[0];

    // Bandingkan password input dengan hash di database
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
        data: null,
      });
    }

    // Buat token JWT berlaku 1 jam dengan payload id dan email
    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Kembalikan token dan profil user tanpa password
    return res.status(200).json({
      success: true,
      message: 'Login berhasil.',
      data: {
        token,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
        },
      },
    });
  } catch (error) {
    console.error('Error login:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      data: null,
    });
  }
};

module.exports = {
  register,
  login,
  JWT_SECRET,
  JWT_EXPIRES_IN,
};
