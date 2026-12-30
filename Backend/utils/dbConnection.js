const mysql = require('mysql2');

// Database Connection
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
});


db.getConnection((err, connection) => {
    if (err) {
        console.log("Database Connection Failed!", err);
    } else {
        console.log("MySQL Database Connected Successfully!");

        connection.release();
    }
});

module.exports = db;