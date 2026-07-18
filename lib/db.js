import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: 'localhost',
  user: 'root',      // Your MySQL username
  password: '',      // Your MySQL password
  database: 'bill_scanner',
  waitForConnections: true,
  connectionLimit: 10,
});