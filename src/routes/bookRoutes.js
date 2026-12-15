const express = require('express');
const bookController = require('../controllers/bookController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Endpoint publik untuk melihat semua buku dan detail satu buku
router.get('/', bookController.getAllBooks);
router.get('/:id', bookController.getBookById);

// Endpoint terproteksi JWT untuk menambah, mengubah, dan menghapus buku
router.post('/', authMiddleware, bookController.createBook);
router.put('/:id', authMiddleware, bookController.updateBook);
router.delete('/:id', authMiddleware, bookController.deleteBook);

module.exports = router;
