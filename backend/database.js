const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Determine database location
const dbPath = process.env.DB_PATH || path.join(__dirname, 'tasks.db');

// Create directory if it does not exist
const dbDirectory = path.dirname(dbPath);
fs.mkdirSync(dbDirectory, { recursive: true });

// Create or connect to SQLite database
const db = new Database(dbPath);

// Create tasks table if it doesn't exist
db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Pending',
        priority TEXT NOT NULL DEFAULT 'Medium'
    )
`);

console.log('SQLite database connected successfully!');

module.exports = db;