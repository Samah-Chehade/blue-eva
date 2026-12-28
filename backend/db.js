// db.js - one MySQL connection pool shared by all routes.
// A pool is like the doctor's createConnection, but it reconnects by itself
// if MySQL drops the connection (important when the backend is hosted online).
const mysql = require('mysql2');
require('dotenv').config({ quiet: true });

const db = mysql.createPool({
    allowPublicKeyRetrieval: true,   // needed for MySQL 8/9 on localhost (caching_sha2_password)
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

// Test the connection once when the server starts
db.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection failed:', err.message);
        return;
    }
    console.log('Connected to MySQL database!');
    connection.release();
});

module.exports = db;
