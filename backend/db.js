// db.js - one MySQL connection pool shared by all routes.
// A pool is like the doctor's createConnection, but it reconnects by itself
// if MySQL drops the connection (important when the backend is hosted online).
const mysql = require('mysql2');
require('dotenv').config({ quiet: true });

const db = mysql.createPool({
    allowPublicKeyRetrieval: true,   // needed for MySQL 8/9 on localhost (caching_sha2_password)
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    // some hosts (Wasmer) call this variable DB_USERNAME
    user: process.env.DB_USER || process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // Online MySQL services require an encrypted (TLS) connection on some hosts.
    // Set DB_SSL=true in the hosting variables; locally leave it empty.
    ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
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