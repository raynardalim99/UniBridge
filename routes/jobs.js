const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// GET /api/jobs - Mendapatkan semua lowongan kerja dengan opsional pencarian dan filter visa
// GET /api/jobs - Mendapatkan semua lowongan kerja dengan opsional pencarian dan filter visa
router.get('/', authenticateToken, async (req, res) => {
    const { visa, search, industry, jobType, language } = req.query;
    
    let queryText = `
        SELECT j.id, j.title, j.description, j.location, j.salary, j.visa_status, j.posted_date, j.job_type, j.language_requirement, j.status,
               cp.company_name, cp.logo_url, cp.industry as company_industry
        FROM jobs j
        JOIN company_profiles cp ON j.company_id = cp.user_id
    `;
    
    const queryParams = [];
    const conditions = ["j.status = 'active'"];

    // Filter Visa Sponsorship
    if (visa) {
        queryParams.push(`%${visa}%`);
        conditions.push(`j.visa_status ILIKE $${queryParams.length}`);
    }

    // Filter Kata Kunci Pencarian (Judul, Lokasi, Perusahaan)
    if (search) {
        queryParams.push(`%${search}%`);
        const searchIdx = queryParams.length;
        conditions.push(`(j.title ILIKE $${searchIdx} OR j.location ILIKE $${searchIdx} OR cp.company_name ILIKE $${searchIdx})`);
    }

    // Filter Bidang Industri Perusahaan
    if (industry) {
        queryParams.push(industry);
        conditions.push(`cp.industry = $${queryParams.length}`);
    }

    // Filter Tipe Pekerjaan (Full-time, Internship, Part-time)
    if (jobType) {
        queryParams.push(jobType);
        conditions.push(`j.job_type = $${queryParams.length}`);
    }

    // Filter Persyaratan Bahasa (English & Mandarin, English Only, Mandarin Only, No Requirement)
    if (language) {
        queryParams.push(language);
        conditions.push(`j.language_requirement = $${queryParams.length}`);
    }

    if (conditions.length > 0) {
        queryText += ' WHERE ' + conditions.join(' AND ');
    }

    queryText += ' ORDER BY j.posted_date DESC';

    try {
        const resQuery = await db.query(queryText, queryParams);
        return res.json({ success: true, jobs: resQuery.rows });
    } catch (err) {
        console.error("Error fetching jobs: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/jobs/my - Mendapatkan lowongan kerja milik perusahaan yang sedang masuk
router.get('/my', authenticateToken, authorizeRoles('company'), async (req, res) => {
    try {
        const resQuery = await db.query(
            `SELECT j.id, j.title, j.description, j.location, j.salary, j.visa_status, j.posted_date, j.job_type, j.language_requirement, j.status,
                    (SELECT COUNT(*)::int FROM applications a WHERE a.job_id = j.id) as applicants_count
             FROM jobs j
             WHERE j.company_id = $1
             ORDER BY j.posted_date DESC`,
            [req.user.id]
        );
        return res.json({ success: true, jobs: resQuery.rows });
    } catch (err) {
        console.error("Error fetching company jobs: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/jobs/:id - Detail pekerjaan berdasarkan ID
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const jobId = req.params.id;
        const resQuery = await db.query(
            `SELECT j.id, j.title, j.description, j.location, j.salary, j.visa_status, j.posted_date, j.company_id, j.job_type, j.language_requirement,
                    cp.company_name, cp.logo_url, cp.website, cp.bio as company_bio
             FROM jobs j
             JOIN company_profiles cp ON j.company_id = cp.user_id
             WHERE j.id = $1`,
            [jobId]
        );

        if (resQuery.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Lowongan kerja tidak ditemukan." });
        }

        return res.json({ success: true, job: resQuery.rows[0] });
    } catch (err) {
        console.error("Error fetching job details: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// POST /api/jobs - Membuat lowongan pekerjaan baru (khusus perusahaan)
router.post('/', authenticateToken, authorizeRoles('company'), async (req, res) => {
    const { title, description, location, salary, visaStatus, jobType, languageRequirement } = req.body;

    if (!title || !description || !location || !salary || !visaStatus) {
        return res.status(400).json({ success: false, message: "Semua field lowongan kerja wajib diisi." });
    }

    try {
        const resQuery = await db.query(
            `INSERT INTO jobs (company_id, title, description, location, salary, visa_status, job_type, language_requirement)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [req.user.id, title, description, location, salary, visaStatus, jobType || 'Full-time', languageRequirement || 'No Requirement']
        );

        return res.status(201).json({ 
            success: true, 
            message: "Lowongan kerja berhasil dipublikasikan.",
            job: resQuery.rows[0]
        });
    } catch (err) {
        console.error("Error posting job: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// PUT /api/jobs/:id - Memperbarui posting lowongan kerja
router.put('/:id', authenticateToken, authorizeRoles('company'), async (req, res) => {
    const jobId = req.params.id;
    const { title, description, location, salary, visaStatus, jobType, languageRequirement } = req.body;

    try {
        // Cek kepemilikan lowongan
        const jobCheck = await db.query('SELECT * FROM jobs WHERE id = $1', [jobId]);
        if (jobCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Lowongan kerja tidak ditemukan." });
        }

        if (jobCheck.rows[0].company_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "Anda tidak memiliki izin mengedit lowongan ini." });
        }

        const resQuery = await db.query(
            `UPDATE jobs 
             SET title = $1, description = $2, location = $3, salary = $4, visa_status = $5, job_type = $6, language_requirement = $7
             WHERE id = $8 AND company_id = $9
             RETURNING *`,
            [title, description, location, salary, visaStatus, jobType || 'Full-time', languageRequirement || 'No Requirement', jobId, req.user.id]
        );

        return res.json({ 
            success: true, 
            message: "Lowongan kerja berhasil diperbarui.", 
            job: resQuery.rows[0] 
        });
    } catch (err) {
        console.error("Error updating job: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// DELETE /api/jobs/:id - Menghapus lowongan kerja
router.delete('/:id', authenticateToken, authorizeRoles('company'), async (req, res) => {
    const jobId = req.params.id;

    try {
        // Cek kepemilikan
        const jobCheck = await db.query('SELECT * FROM jobs WHERE id = $1', [jobId]);
        if (jobCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Lowongan kerja tidak ditemukan." });
        }

        if (jobCheck.rows[0].company_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "Anda tidak memiliki izin menghapus lowongan ini." });
        }

        await db.query('DELETE FROM jobs WHERE id = $1 AND company_id = $2', [jobId, req.user.id]);
        return res.json({ success: true, message: "Lowongan kerja berhasil dihapus." });
    } catch (err) {
        console.error("Error deleting job: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// PUT /api/jobs/:id/status - Memperbarui status lowongan kerja (active/closed) (khusus perusahaan pemilik)
router.put('/:id/status', authenticateToken, authorizeRoles('company'), async (req, res) => {
    const jobId = req.params.id;
    const { status } = req.body;

    if (!status || !['active', 'closed'].includes(status)) {
        return res.status(400).json({ success: false, message: "Status tidak valid." });
    }

    try {
        // Cek kepemilikan lowongan
        const jobCheck = await db.query('SELECT * FROM jobs WHERE id = $1', [jobId]);
        if (jobCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Lowongan kerja tidak ditemukan." });
        }

        if (jobCheck.rows[0].company_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "Anda tidak memiliki izin memodifikasi status lowongan ini." });
        }

        const resQuery = await db.query(
            `UPDATE jobs 
             SET status = $1
             WHERE id = $2 AND company_id = $3
             RETURNING *`,
            [status, jobId, req.user.id]
        );

        return res.json({ 
            success: true, 
            message: `Status lowongan kerja berhasil diubah menjadi ${status === 'active' ? 'Aktif' : 'Ditutup'}.`, 
            job: resQuery.rows[0] 
        });
    } catch (err) {
        console.error("Error updating job status: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

module.exports = router;
