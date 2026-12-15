const mysql = require("mysql2/promise");

const connection = mysql.createPool({
  host: "localhost",
  user: "root", //sesuaikan dengan user database anda
  password: "", //sesuaikan dengan password database anda
  database: "perpustakaan_db", //sesuaikan dengan nama database anda
});

module.exports = connection;
