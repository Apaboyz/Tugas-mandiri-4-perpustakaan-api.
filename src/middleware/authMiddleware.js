const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../controllers/authController');

// Middleware untuk memverifikasi token JWT pada header Authorization
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Jika header Authorization tidak ada atau tidak memakai format Bearer, respons 401
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token tidak dikirim.',
      data: null,
    });
  }

  // Ambil string token setelah kata "Bearer "
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token tidak dikirim.',
      data: null,
    });
  }

  try {
    // Verifikasi token menggunakan JWT_SECRET dari authController
    const decoded = jwt.verify(token, JWT_SECRET);

    // Simpan payload id dan email ke req.user untuk dipakai controller berikutnya
    req.user = {
      id: decoded.id,
      email: decoded.email,
    };

    next();
  } catch (error) {
    // Jika token palsu, rusak, atau kedaluwarsa, respons 403 Forbidden
    return res.status(403).json({
      success: false,
      message: 'Token tidak valid atau sudah kedaluwarsa.',
      data: null,
    });
  }
};

module.exports = authMiddleware;
