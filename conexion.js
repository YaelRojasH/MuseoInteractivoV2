const mysql = require('mysql2/promise');
const fs = require('fs');
require('dotenv').config();

const configuracion = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

if (process.env.DB_SSL === 'true') {
    configuracion.ssl = {
        ca: fs.readFileSync(process.env.DB_CA),
        rejectUnauthorized: true
    };
}

const conexion = mysql.createPool(configuracion);

module.exports = conexion;