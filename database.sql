-- Membuat database perpustakaan_db jika belum ada
CREATE DATABASE IF NOT EXISTS perpustakaan_db;
USE perpustakaan_db;

-- Tabel users untuk menyimpan data petugas perpustakaan
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel books sebagai entitas utama CRUD buku perpustakaan
CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(150) NOT NULL,
  penulis VARCHAR(100) NOT NULL,
  penerbit VARCHAR(100) NOT NULL,
  tahun_terbit INT NOT NULL,
  isbn VARCHAR(20) NOT NULL UNIQUE,
  stok INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Data dummy awal minimal 5 buku untuk pengujian
INSERT INTO books (judul, penulis, penerbit, tahun_terbit, isbn, stok) VALUES
  ('Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', 2005, '9789793062792', 12),
  ('Bumi Manusia', 'Pramoedya Ananta Toer', 'Lentera Dipantara', 1980, '9789799731234', 8),
  ('Clean Code', 'Robert C. Martin', 'Prentice Hall', 2008, '9780132350884', 5),
  ('Negeri 5 Menara', 'Ahmad Fuadi', 'Gramedia Pustaka Utama', 2009, '9789792248616', 10),
  ('Filosofi Teras', 'Henry Manampiring', 'Kompas', 2018, '9786024125189', 15);
