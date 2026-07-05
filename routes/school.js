const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { createNotification } = require('./notifications');

// GET /api/school/students - Mendapatkan seluruh mahasiswa beserta status verifikasinya
router.get('/students', authenticateToken, authorizeRoles('school'), async (req, res) => {
    try {
        const resQuery = await db.query(
            `SELECT u.id, u.email, u.name, 
                    sp.university, sp.major, sp.visa_type, sp.graduation_date, sp.verified, sp.student_card_url, sp.phone,
                    (
                        SELECT STRING_AGG(j.title || ' (' || cp.company_name || ')', ', ')
                        FROM applications a
                        JOIN jobs j ON a.job_id = j.id
                        JOIN company_profiles cp ON j.company_id = cp.user_id
                        WHERE a.student_id = u.id AND a.status = 'hired'
                    ) as internship_placed
             FROM users u
             JOIN student_profiles sp ON u.id = sp.user_id
             WHERE u.role = 'student'
             ORDER BY u.name ASC`
        );
        return res.json({ success: true, students: resQuery.rows });
    } catch (err) {
        console.error("Error fetching school students: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/school/students/:id/applications - Mendapatkan seluruh lamaran milik mahasiswa tertentu
router.get('/students/:id/applications', authenticateToken, authorizeRoles('school'), async (req, res) => {
    const studentId = req.params.id;
    try {
        const resQuery = await db.query(
            `SELECT a.id, a.status, a.applied_date, a.created_at, a.cover_letter, a.termination_reason,
                    j.title as job_title, cp.company_name, cp.user_id as company_id
             FROM applications a
             JOIN jobs j ON a.job_id = j.id
             JOIN company_profiles cp ON j.company_id = cp.user_id
             WHERE a.student_id = $1
             ORDER BY a.created_at DESC, a.id DESC`,
            [studentId]
        );
        return res.json({ success: true, applications: resQuery.rows });
    } catch (err) {
        console.error("Error fetching student applications for admin: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// PUT /api/school/students/:id/verify - Memperbarui status verifikasi mahasiswa / Hapus jika revoke
router.put('/students/:id/verify', authenticateToken, authorizeRoles('school'), async (req, res) => {
    const studentId = req.params.id;
    const { verified } = req.body;

    if (verified === undefined) {
        return res.status(400).json({ success: false, message: "Status verifikasi wajib ditentukan." });
    }

    try {
        const studentCheck = await db.query('SELECT * FROM student_profiles WHERE user_id = $1', [studentId]);
        if (studentCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Data mahasiswa tidak ditemukan." });
        }

        if (verified === false) {
            // Jika status verifikasi dibatalkan (revoke), hapus user secara permanen
            await db.query('DELETE FROM users WHERE id = $1', [studentId]);
            return res.json({ success: true, message: "Verifikasi dibatalkan dan akun mahasiswa berhasil dihapus." });
        } else {
            // Jika diverifikasi
            await db.query(
                'UPDATE student_profiles SET verified = TRUE WHERE user_id = $1',
                [studentId]
            );

            // Kirim notifikasi ke mahasiswa
            await createNotification(
                studentId,
                'Student Profile Verified',
                'Congratulations! Your student profile has been verified by the School Admin (International Office). You now have full credentials visible to partner companies.',
                '學生檔案驗證通過',
                '恭喜！您的學生檔案已通過學校管理員（國際處）驗證。您現在對合作企業已具備完整的驗證憑證。'
            );

            return res.json({ success: true, message: "Mahasiswa berhasil diverifikasi." });
        }
    } catch (err) {
        console.error("Error verifying student: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// DELETE /api/school/students/:id - Menghapus akun mahasiswa
router.delete('/students/:id', authenticateToken, authorizeRoles('school'), async (req, res) => {
    const studentId = req.params.id;

    try {
        const userCheck = await db.query("SELECT * FROM users WHERE id = $1 AND role = 'student'", [studentId]);
        if (userCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Data mahasiswa tidak ditemukan." });
        }

        // Hapus akun mahasiswa (CASCADE akan menghapus profile dan applications)
        await db.query('DELETE FROM users WHERE id = $1', [studentId]);
        return res.json({ success: true, message: "Akun mahasiswa berhasil dihapus dari platform." });
    } catch (err) {
        console.error("Error deleting student: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/school/companies - Mendapatkan seluruh mitra perusahaan
router.get('/companies', authenticateToken, authorizeRoles('school'), async (req, res) => {
    try {
        const resQuery = await db.query(
            `SELECT u.id, u.email, u.name, 
                    cp.company_name, cp.position, cp.website, cp.phone, cp.approved
             FROM users u
             JOIN company_profiles cp ON u.id = cp.user_id
             WHERE u.role = 'company'
             ORDER BY cp.approved ASC, cp.company_name ASC`
        );
        return res.json({ success: true, companies: resQuery.rows });
    } catch (err) {
        console.error("Error fetching school companies: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// DELETE /api/school/companies/:id - Menghapus/memblokir akun perusahaan
router.delete('/companies/:id', authenticateToken, authorizeRoles('school'), async (req, res) => {
    const companyId = req.params.id;

    try {
        const userCheck = await db.query("SELECT * FROM users WHERE id = $1 AND role = 'company'", [companyId]);
        if (userCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Mitra perusahaan tidak ditemukan." });
        }

        // Hapus akun perusahaan (akan menghapus profil dan jobs karena CASCADE constraint)
        await db.query('DELETE FROM users WHERE id = $1', [companyId]);
        return res.json({ success: true, message: "Akun perusahaan berhasil dihapus/diblokir dari platform." });
    } catch (err) {
        console.error("Error blocking company: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// PUT /api/school/companies/:id/approve - Menyetujui pendaftaran perusahaan
router.put('/companies/:id/approve', authenticateToken, authorizeRoles('school'), async (req, res) => {
    const companyId = req.params.id;
    const { approved } = req.body;

    if (approved === undefined) {
        return res.status(400).json({ success: false, message: "Status persetujuan wajib ditentukan." });
    }

    try {
        const compCheck = await db.query('SELECT * FROM company_profiles WHERE user_id = $1', [companyId]);
        if (compCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Mitra perusahaan tidak ditemukan." });
        }

        await db.query(
            'UPDATE company_profiles SET approved = $1 WHERE user_id = $2',
            [approved, companyId]
        );

        // Kirim notifikasi ke perusahaan
        const titleEn = approved ? 'Partnership Approved' : 'Partnership Revoked';
        const msgEn = approved 
            ? 'Congratulations! Your company partnership account has been approved by the School Admin. You can now post jobs and review applicants.'
            : 'Your company partnership status has been revoked by the School Admin. Please contact the International Office for more details.';

        const titleZh = approved ? '企業合作夥伴審核通過' : '企業合作關係已終止';
        const msgZh = approved 
            ? '恭喜！您的企業合作帳號已通過學校管理員審核。您現在可以自由發布職缺並篩選學生履歷。'
            : '您的企業合作夥伴狀態已被學校管理員終止。詳情請與學校國際處聯繫。';
        
        await createNotification(companyId, titleEn, msgEn, titleZh, msgZh);

        const statusMsg = approved ? "Disetujui" : "Dibatalkan Persetujuan";
        return res.json({ success: true, message: `Status kemitraan perusahaan berhasil diubah menjadi ${statusMsg}.` });
    } catch (err) {
        console.error("Error approving company: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/school/statistics - Mendapatkan data statistik platform
router.get('/statistics', authenticateToken, authorizeRoles('school'), async (req, res) => {
    try {
        const stats = {};

        // 1. Total Students & Verified count
        const studRes = await db.query(`
            SELECT COUNT(*)::int as total, 
                   COUNT(CASE WHEN verified = TRUE THEN 1 END)::int as verified
            FROM student_profiles
        `);
        stats.students = studRes.rows[0];

        // 2. Total Companies (only count approved ones as partners)
        const compRes = await db.query(`SELECT COUNT(*)::int as total FROM company_profiles WHERE approved = TRUE`);
        stats.companies = compRes.rows[0].total;

        // 3. Total Jobs
        const jobsRes = await db.query(`SELECT COUNT(*)::int as total FROM jobs`);
        stats.jobs = jobsRes.rows[0].total;

        // 4. Applications status counts
        const appRes = await db.query(`
            SELECT COUNT(*)::int as total,
                   COUNT(CASE WHEN status = 'pending' THEN 1 END)::int as pending,
                   COUNT(CASE WHEN status = 'shortlisted' THEN 1 END)::int as shortlisted,
                   COUNT(CASE WHEN status = 'hired' THEN 1 END)::int as hired,
                   COUNT(CASE WHEN status = 'rejected' THEN 1 END)::int as rejected,
                   COUNT(CASE WHEN status = 'fired' THEN 1 END)::int as fired
            FROM applications
        `);
        stats.applications = appRes.rows[0];

        // 5. Visa support type distribution
        const visaDist = await db.query(`
            SELECT visa_status as visa, COUNT(*)::int as count 
            FROM jobs 
            GROUP BY visa_status
        `);
        stats.visaDistribution = visaDist.rows;

        return res.json({ success: true, statistics: stats });
    } catch (err) {
        console.error("Error fetching statistics: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/school/recent-registrations - Mendapatkan pendaftaran terbaru (khusus admin)
router.get('/recent-registrations', authenticateToken, authorizeRoles('school'), async (req, res) => {
    try {
        const resQuery = await db.query(
            `SELECT u.id, u.email, u.name, u.role, u.created_at,
                    sp.verified as student_verified,
                    cp.approved as company_approved
             FROM users u
             LEFT JOIN student_profiles sp ON u.id = sp.user_id
             LEFT JOIN company_profiles cp ON u.id = cp.user_id
             ORDER BY u.created_at DESC, u.id DESC
             LIMIT 10`
        );
        return res.json({ success: true, registrations: resQuery.rows });
    } catch (err) {
        console.error("Error fetching recent registrations: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/school/recent-applications - Mendapatkan lamaran terbaru dari seluruh mahasiswa (khusus admin)
router.get('/recent-applications', authenticateToken, authorizeRoles('school'), async (req, res) => {
    try {
        const resQuery = await db.query(
            `SELECT a.id, a.status, a.applied_date, a.created_at, a.termination_reason,
                    u.name as student_name, u.email as student_email,
                    j.title as job_title, cp.company_name
             FROM applications a
             JOIN users u ON a.student_id = u.id
             JOIN jobs j ON a.job_id = j.id
             JOIN company_profiles cp ON j.company_id = cp.user_id
             ORDER BY a.created_at DESC, a.id DESC`
        );
        return res.json({ success: true, applications: resQuery.rows });
    } catch (err) {
        console.error("Error fetching recent applications for school admin: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/school/companies/:id/jobs - Mendapatkan seluruh lowongan kerja milik perusahaan tertentu (khusus sekolah)
router.get('/companies/:id/jobs', authenticateToken, authorizeRoles('school'), async (req, res) => {
    const companyId = req.params.id;
    try {
        const resQuery = await db.query(
            `SELECT j.id, j.title, j.location, j.salary, j.visa_status, j.posted_date, j.job_type, j.language_requirement, j.status,
                    (SELECT COUNT(*)::int FROM applications a WHERE a.job_id = j.id) as applicants_count
             FROM jobs j
             WHERE j.company_id = $1
             ORDER BY j.posted_date DESC`,
            [companyId]
        );
        return res.json({ success: true, jobs: resQuery.rows });
    } catch (err) {
        console.error("Error fetching company jobs for school admin: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

module.exports = router;
