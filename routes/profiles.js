const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// GET /api/profiles/student/:id - Mendapatkan profil mahasiswa berdasarkan ID
router.get('/student/:id', authenticateToken, async (req, res) => {
    try {
        const studentId = req.params.id;
        
        // Ambil data user beserta detail profil
        const resQuery = await db.query(
            `SELECT u.id, u.email, u.name, u.role, 
                    sp.university, sp.major, sp.visa_type, sp.graduation_date, sp.skills, sp.bio, sp.cv_url, sp.work_permit_url, sp.student_card_url, sp.phone, sp.verified
             FROM users u
             LEFT JOIN student_profiles sp ON u.id = sp.user_id
             WHERE u.id = $1 AND u.role = 'student'`,
            [studentId]
        );

        if (resQuery.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Profil mahasiswa tidak ditemukan." });
        }

        return res.json({ success: true, profile: resQuery.rows[0] });
    } catch (err) {
        console.error("Error fetching student profile: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// PUT /api/profiles/student - Memperbarui profil mahasiswa aktif
router.put('/student', authenticateToken, authorizeRoles('student'), async (req, res) => {
    const { university, major, visaType, graduationDate, skills, bio, cvUrl, workPermitUrl, name, studentCardUrl, phone } = req.body;
    const userId = req.user.id;

    try {
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');

            // Update nama di tabel users jika dikirimkan
            if (name) {
                await client.query(
                    'UPDATE users SET name = $1 WHERE id = $2',
                    [name, userId]
                );
            }

            // Update data di tabel student_profiles
            await client.query(
                `UPDATE student_profiles 
                 SET university = $1, major = $2, visa_type = $3, graduation_date = $4, skills = $5, bio = $6, cv_url = $7, work_permit_url = $8, student_card_url = $9, phone = $10
                 WHERE user_id = $11`,
                [university, major, visaType, graduationDate || null, skills, bio, cvUrl, workPermitUrl || '', studentCardUrl, phone || '', userId]
            );

            await client.query('COMMIT');
            return res.json({ success: true, message: "Profil mahasiswa berhasil diperbarui." });
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    } catch (err) {
        console.error("Error updating student profile: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/profiles/company/:id - Mendapatkan profil perusahaan berdasarkan ID
router.get('/company/:id', authenticateToken, async (req, res) => {
    try {
        const companyId = req.params.id;

        const resQuery = await db.query(
            `SELECT u.id, u.email, u.name, u.role, 
                    cp.company_name, cp.position, cp.industry, cp.bio, cp.logo_url, cp.website, cp.phone
             FROM users u
             LEFT JOIN company_profiles cp ON u.id = cp.user_id
             WHERE u.id = $1 AND u.role = 'company'`,
            [companyId]
        );

        if (resQuery.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Profil perusahaan tidak ditemukan." });
        }

        return res.json({ success: true, profile: resQuery.rows[0] });
    } catch (err) {
        console.error("Error fetching company profile: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// PUT /api/profiles/company - Memperbarui profil perusahaan aktif
router.put('/company', authenticateToken, authorizeRoles('company'), async (req, res) => {
    const { companyName, position, bio, logoUrl, website, name, industry, phone } = req.body;
    const userId = req.user.id;

    try {
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');

            // Update nama user di tabel users jika dikirimkan
            if (name) {
                await client.query(
                    'UPDATE users SET name = $1 WHERE id = $2',
                    [name, userId]
                );
            }

            // Update data di tabel company_profiles
            await client.query(
                `UPDATE company_profiles 
                 SET company_name = $1, position = $2, bio = $3, logo_url = $4, website = $5, industry = $6, phone = $7
                 WHERE user_id = $8`,
                [companyName, position, bio, logoUrl, website, industry || '', phone || '', userId]
            );

            await client.query('COMMIT');
            return res.json({ success: true, message: "Profil perusahaan berhasil diperbarui." });
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    } catch (err) {
        console.error("Error updating company profile: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

module.exports = router;
