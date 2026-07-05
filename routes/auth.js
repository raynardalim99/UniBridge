const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkeyforunibridgeportal';

// POST /api/auth/register - Pendaftaran Pengguna Baru
router.post('/register', async (req, res) => {
    const { email, password, name, role, details } = req.body;

    if (!email || !password || !name || !role) {
        return res.status(400).json({ success: false, message: "Semua field utama wajib diisi." });
    }

    try {
        // Cek apakah email sudah terdaftar
        const emailCheck = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (emailCheck.rows.length > 0) {
            return res.status(400).json({ success: false, message: "Email sudah digunakan." });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPwd = await bcrypt.hash(password, salt);

        // Mulai transaksi untuk memastikan data user dan profil terbuat bersamaan
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');
            
            // Insert ke tabel users
            const userRes = await client.query(
                'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4) RETURNING id, email, name, role',
                [email, hashedPwd, name, role]
            );
            
            const newUser = userRes.rows[0];

            // Inisialisasi profil tambahan sesuai dengan peran (role)
            if (role === 'student') {
                const university = details?.university || '';
                const major = details?.major || '';
                const visaType = details?.visaType || '';
                const gradDate = details?.graduationDate || null;
                const studentCardUrl = details?.studentCardUrl || '';
                const phone = details?.phone || '';
                
                await client.query(
                    'INSERT INTO student_profiles (user_id, university, major, visa_type, graduation_date, student_card_url, phone, verified) VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE)',
                    [newUser.id, university, major, visaType, gradDate, studentCardUrl, phone]
                );
            } else if (role === 'company') {
                const companyName = details?.companyName || name + ' Corp';
                const position = details?.position || 'Recruiter';
                const industry = details?.industry || '';
                const phone = details?.phone || '';
                
                await client.query(
                    'INSERT INTO company_profiles (user_id, company_name, position, industry, phone) VALUES ($1, $2, $3, $4, $5)',
                    [newUser.id, companyName, position, industry, phone]
                );
            }

            await client.query('COMMIT');
            return res.status(201).json({ 
                success: true, 
                message: "Registrasi berhasil.", 
                user: newUser 
            });
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    } catch (err) {
        console.error("Error in registration: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// POST /api/auth/login - Masuk ke Akun
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: "Email dan password wajib diisi." });
    }

    try {
        // Cari user di database
        const userRes = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userRes.rows.length === 0) {
            return res.status(400).json({ success: false, message: "Email atau password salah." });
        }

        const user = userRes.rows[0];

        // Validasi password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Email atau password salah." });
        }

        // Cek status verifikasi jika role = student
        if (user.role === 'student') {
            const studCheck = await db.query('SELECT verified FROM student_profiles WHERE user_id = $1', [user.id]);
            if (studCheck.rows.length > 0 && !studCheck.rows[0].verified) {
                return res.status(403).json({ 
                    success: false, 
                    errorCode: "ERR_PENDING_STUDENT",
                    message: "Akun mahasiswa Anda sedang menunggu verifikasi dari admin sekolah sebelum dapat login." 
                });
            }
        }

        // Cek status persetujuan jika role = company
        if (user.role === 'company') {
            const compCheck = await db.query('SELECT approved FROM company_profiles WHERE user_id = $1', [user.id]);
            if (compCheck.rows.length > 0 && !compCheck.rows[0].approved) {
                return res.status(403).json({ 
                    success: false, 
                    errorCode: "ERR_PENDING_COMPANY",
                    message: "Akun perusahaan Anda sedang menunggu persetujuan (approval) dari admin sekolah sebelum dapat login." 
                });
            }
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, email: user.email, name: user.name, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.json({
            success: true,
            message: "Login berhasil.",
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            }
        });
    } catch (err) {
        console.error("Error in login: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/auth/me - Mendapatkan Data Pengguna Aktif
router.get('/me', authenticateToken, async (req, res) => {
    try {
        let profileDetails = {};
        
        // Ambil data profil spesifik berdasarkan peran
        if (req.user.role === 'student') {
            const profileRes = await db.query('SELECT * FROM student_profiles WHERE user_id = $1', [req.user.id]);
            if (profileRes.rows.length > 0) {
                profileDetails = profileRes.rows[0];
            }
        } else if (req.user.role === 'company') {
            const profileRes = await db.query('SELECT * FROM company_profiles WHERE user_id = $1', [req.user.id]);
            if (profileRes.rows.length > 0) {
                profileDetails = profileRes.rows[0];
            }
        }

        return res.json({
            success: true,
            user: {
                id: req.user.id,
                email: req.user.email,
                name: req.user.name,
                role: req.user.role,
                ...profileDetails
            }
        });
    } catch (err) {
        console.error("Error in fetching me profile: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

module.exports = router;
