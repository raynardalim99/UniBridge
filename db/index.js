const { Pool, types } = require('pg');
const fs = require('fs');
const path = require('path');

// Configure pg to parse TIMESTAMP WITHOUT TIME ZONE (OID 1114) as UTC instead of server local time
types.setTypeParser(1114, function(stringValue) {
    return new Date(stringValue.replace(' ', 'T') + 'Z');
});

// Buat pool koneksi menggunakan DATABASE_URL (seperti Supabase) atau parameter individual
const connectionString = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('[your-project-id]')
    ? process.env.DATABASE_URL
    : null;

const pool = connectionString
    ? new Pool({
        connectionString,
        ssl: {
            rejectUnauthorized: false // Diperlukan untuk cloud DB seperti Supabase agar tidak error SSL handshake
        }
      })
    : new Pool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT,
      });

// Helper query function
const query = (text, params) => pool.query(text, params);

// Inisialisasi Database Otomatis jika tabel belum ada
async function initializeDbSchema() {
    try {
        // Cek apakah tabel 'users' sudah ada
        const res = await query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'users'
            );
        `);
        
        const schemaExists = res.rows[0].exists;
        
        if (!schemaExists) {
            console.log("Database tables do not exist. Running schema.sql initialization...");
            const schemaPath = path.join(__dirname, 'schema.sql');
            const schemaSql = fs.readFileSync(schemaPath, 'utf8');
            
            await query(schemaSql);
            console.log("Database schema successfully initialized with seed data!");
        } else {
            console.log("Database tables found. Checking for notifications table...");
            // Cek apakah tabel 'notifications' sudah ada
            const notifRes = await query(`
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = 'public' 
                    AND table_name = 'notifications'
                );
            `);
            const notifExists = notifRes.rows[0].exists;
            if (!notifExists) {
                console.log("Table 'notifications' does not exist. Creating it...");
                await query(`
                    CREATE TABLE notifications (
                        id SERIAL PRIMARY KEY,
                        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                        title VARCHAR(255) NOT NULL,
                        message TEXT NOT NULL,
                        read BOOLEAN DEFAULT FALSE,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    );
                `);
                console.log("Table 'notifications' created successfully!");
            } else {
                console.log("Table 'notifications' already exists.");
            }
        }
    } catch (err) {
        console.error("Error checking or initializing database schema: ", err.message);
        console.log("Please make sure PostgreSQL is running and the database '" + process.env.DB_NAME + "' exists.");
        console.log("You can create the database with: CREATE DATABASE " + process.env.DB_NAME + ";");
    }
}

// Jalankan pemeriksaan inisialisasi
initializeDbSchema();

module.exports = {
    query,
    pool
};
