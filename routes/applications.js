const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { createNotification } = require('./notifications');

// POST /api/applications - Mengirimkan lamaran kerja baru (khusus siswa)
router.post('/', authenticateToken, authorizeRoles('student'), async (req, res) => {
    const { jobId, coverLetter, workPermitUrl, cvUrl } = req.body;
    const studentId = req.user.id;

    if (!jobId) {
        return res.status(400).json({ success: false, errorCode: "ERR_MISSING_JOB_ID", message: "ID pekerjaan wajib diisi." });
    }

    try {
        // Cek apakah pekerjaan valid
        const jobCheck = await db.query('SELECT * FROM jobs WHERE id = $1', [jobId]);
        if (jobCheck.rows.length === 0) {
            return res.status(404).json({ success: false, errorCode: "ERR_JOB_NOT_FOUND", message: "Pekerjaan tidak ditemukan." });
        }
        if (jobCheck.rows[0].status === 'closed') {
            return res.status(400).json({ success: false, errorCode: "ERR_JOB_CLOSED", message: "Pekerjaan ini sudah ditutup." });
        }

        // Cek apakah siswa sudah melamar pekerjaan ini sebelumnya
        const dupCheck = await db.query(
            'SELECT * FROM applications WHERE job_id = $1 AND student_id = $2',
            [jobId, studentId]
        );
        if (dupCheck.rows.length > 0) {
            const hasActiveApp = dupCheck.rows.some(app => app.status !== 'rejected' && app.status !== 'fired');
            if (hasActiveApp) {
                return res.status(400).json({ success: false, errorCode: "ERR_DUPLICATE_APPLICATION", message: "Anda sudah melamar pekerjaan ini sebelumnya." });
            }
        }

        // Ambil CV & Work Permit dari profile jika tidak dilampirkan saat melamar
        let finalCvUrl = cvUrl;
        let finalWorkPermitUrl = workPermitUrl;

        if (!finalCvUrl || !finalWorkPermitUrl) {
            const profileQuery = await db.query(
                'SELECT cv_url, work_permit_url FROM student_profiles WHERE user_id = $1',
                [studentId]
            );
            if (profileQuery.rows.length > 0) {
                const profile = profileQuery.rows[0];
                if (!finalCvUrl) finalCvUrl = profile.cv_url;
                if (!finalWorkPermitUrl) finalWorkPermitUrl = profile.work_permit_url;
            }
        }

        if (!finalCvUrl) {
            return res.status(400).json({ success: false, errorCode: "ERR_MISSING_CV", message: "Link/URL dokumen CV/Resume wajib dilampirkan saat melamar atau diunggah di profil." });
        }
        if (!finalWorkPermitUrl) {
            return res.status(400).json({ success: false, errorCode: "ERR_MISSING_WORK_PERMIT", message: "Link/URL dokumen Work Permit wajib dilampirkan saat melamar atau diunggah di profil." });
        }

        // Simpan lamaran baru
        const resQuery = await db.query(
            `INSERT INTO applications (job_id, student_id, cover_letter, work_permit_url, cv_url, status)
             VALUES ($1, $2, $3, $4, $5, 'pending')
             RETURNING *`,
             [jobId, studentId, coverLetter || '', finalWorkPermitUrl, finalCvUrl]
        );

        // Kirim notifikasi ke perusahaan
        const companyId = jobCheck.rows[0].company_id;
        const jobTitle = jobCheck.rows[0].title;
        const studentName = req.user.name;
        await createNotification(
            companyId,
            'New Job Application',
            `Student **${studentName}** has applied for the position **${jobTitle}**.`,
            '新職缺申請通知',
            `學生 **${studentName}** 已成功投遞您發布的 **${jobTitle}** 職缺。`
        );

        return res.status(201).json({
            success: true,
            message: "Lamaran pekerjaan berhasil dikirim.",
            application: resQuery.rows[0]
        });
    } catch (err) {
        console.error("Error submitting application: ", err.message);
        return res.status(500).json({ success: false, errorCode: "ERR_INTERNAL_SERVER", message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/applications/my - Mendapatkan semua lamaran milik siswa aktif
router.get('/my', authenticateToken, authorizeRoles('student'), async (req, res) => {
    try {
        const resQuery = await db.query(
            `SELECT a.id, a.status, a.applied_date, a.created_at, a.cover_letter, a.work_permit_url, a.cv_url, a.termination_reason,
                    j.title as job_title, j.location, j.salary, j.visa_status,
                    cp.company_name,
                    i.id as interview_id, i.status as interview_status
             FROM applications a
             JOIN jobs j ON a.job_id = j.id
             JOIN company_profiles cp ON j.company_id = cp.user_id
             LEFT JOIN interviews i ON a.id = i.application_id
             WHERE a.student_id = $1
             ORDER BY a.created_at DESC, a.id DESC`,
            [req.user.id]
        );
        return res.json({ success: true, applications: resQuery.rows });
    } catch (err) {
        console.error("Error fetching student applications: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/applications/incoming - Mendapatkan semua pelamar masuk (khusus perusahaan)
router.get('/incoming', authenticateToken, authorizeRoles('company'), async (req, res) => {
    try {
        const resQuery = await db.query(
            `SELECT a.id, a.status, a.applied_date, a.created_at, a.cover_letter, a.work_permit_url, a.cv_url,
                    j.title as job_title,
                    u.name as student_name, u.email as student_email,
                    sp.university, sp.major, sp.visa_type, sp.skills, sp.verified as student_verified,
                    i.scheduled_at as interview_date, i.location as interview_location, i.notes as interview_notes, i.status as interview_status, i.id as interview_id, i.suggested_at as interview_suggested_at, i.student_notes as interview_student_notes
             FROM applications a
             JOIN jobs j ON a.job_id = j.id
             JOIN users u ON a.student_id = u.id
             LEFT JOIN student_profiles sp ON u.id = sp.user_id
             LEFT JOIN interviews i ON a.id = i.application_id
             WHERE j.company_id = $1
             ORDER BY a.created_at DESC, a.id DESC`,
            [req.user.id]
        );
        return res.json({ success: true, applications: resQuery.rows });
    } catch (err) {
        console.error("Error fetching incoming applications: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// GET /api/applications/hired - Mendapatkan seluruh karyawan terhire (khusus perusahaan)
router.get('/hired', authenticateToken, authorizeRoles('company'), async (req, res) => {
    try {
        const resQuery = await db.query(
            `SELECT a.id as application_id, a.applied_date, a.cv_url, a.work_permit_url,
                    u.name as student_name, u.email as student_email,
                    sp.university as student_university, sp.major as student_major, sp.visa_type as student_visa,
                    j.title as job_title, j.id as job_id
             FROM applications a
             JOIN jobs j ON a.job_id = j.id
             JOIN users u ON a.student_id = u.id
             JOIN student_profiles sp ON u.id = sp.user_id
             WHERE j.company_id = $1 AND a.status = 'hired'
             ORDER BY a.created_at DESC, a.id DESC`,
            [req.user.id]
        );
        return res.json({ success: true, employees: resQuery.rows });
    } catch (err) {
        console.error("Error fetching hired employees: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

// PUT /api/applications/:id/status - Memperbarui status lamaran (khusus perusahaan pemilik lowongan)
router.put('/:id/status', authenticateToken, authorizeRoles('company'), async (req, res) => {
    const appId = req.params.id;
    const { status } = req.body;

    if (!status || !['pending', 'shortlisted', 'hired', 'rejected', 'fired'].includes(status)) {
        return res.status(400).json({ success: false, message: "Status tidak valid." });
    }

    try {
        // Cari lamaran dan pastikan pekerjaan tersebut milik perusahaan ini
        const appCheck = await db.query(
            `SELECT a.*, j.company_id 
             FROM applications a
             JOIN jobs j ON a.job_id = j.id
             WHERE a.id = $1`,
            [appId]
        );

        if (appCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Lamaran tidak ditemukan." });
        }

        if (appCheck.rows[0].company_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "Anda tidak memiliki izin memodifikasi lamaran ini." });
        }

        const previousStatus = appCheck.rows[0].status;
        const { terminationReason } = req.body;

        let finalTerminationReason = null; // Default to null for active or standard rejected statuses

        if (status === 'fired') {
            if (previousStatus !== 'hired') {
                return res.status(400).json({ success: false, message: "Hanya karyawan aktif yang dapat dipecat." });
            }
            if (!terminationReason || typeof terminationReason !== 'string' || terminationReason.trim() === '') {
                return res.status(400).json({ success: false, message: "Alasan pemecatan (termination reason) wajib diisi." });
            }
            finalTerminationReason = terminationReason.trim();
        }

        // Update status and termination reason
        await db.query(
            'UPDATE applications SET status = $1, termination_reason = $2 WHERE id = $3',
            [status, finalTerminationReason, appId]
        );

        // Kirim notifikasi ke mahasiswa
        const infoQuery = await db.query(
            `SELECT a.student_id, j.title as job_title, cp.company_name
             FROM applications a
             JOIN jobs j ON a.job_id = j.id
             JOIN company_profiles cp ON j.company_id = cp.user_id
             WHERE a.id = $1`,
            [appId]
        );
        if (infoQuery.rows.length > 0) {
            const { student_id, job_title, company_name } = infoQuery.rows[0];
            let titleEn = 'Application Status Update';
            let msgEn = '';
            let titleZh = '申請狀態更新';
            let msgZh = '';
            
            if (status === 'shortlisted') {
                titleEn = 'Application Shortlisted';
                msgEn = `Your application for the position **${job_title}** at **${company_name}** has been shortlisted. The company will contact you soon.`;
                titleZh = '已列入候選名單';
                msgZh = `您在 **${company_name}** 投遞的 **${job_title}** 職缺已被列入候選名單。企業將儘速與您聯繫。`;
            } else if (status === 'hired') {
                titleEn = 'Congratulations! You are Hired!';
                msgEn = `Congratulations! You have been hired for the position **${job_title}** at **${company_name}**. Best of luck with your new job!`;
                titleZh = '恭喜！您已被錄取';
                msgZh = `恭喜！您已被錄取為 **${company_name}** 的 **${job_title}**。祝您在新工作一切順利！`;
            } else if (status === 'rejected') {
                titleEn = 'Application Status Update';
                msgEn = `Thank you for your interest in the position **${job_title}** at **${company_name}**. Unfortunately, the company has decided not to proceed with your application at this time.`;
                titleZh = '申請審查結果通知';
                msgZh = `感謝您對 **${company_name}** 發布的 **${job_title}** 職缺感興趣。很抱歉，企業目前決定暫不考慮您的申請。`;
            } else if (status === 'fired') {
                titleEn = 'Employment Termination Notice';
                msgEn = `Your employment for the position **${job_title}** at **${company_name}** has been terminated. Reason: "${finalTerminationReason}"`;
                titleZh = '合作關係終止通知';
                msgZh = `您在 **${company_name}** 的 **${job_title}** 職缺合作關係已終止。原因："${finalTerminationReason}"`;
            }
            
            if (msgEn) {
                await createNotification(student_id, titleEn, msgEn, titleZh, msgZh);
            }
        }

        return res.json({ success: true, message: `Status lamaran berhasil diubah menjadi ${status}.` });
    } catch (err) {
        console.error("Error updating application status: ", err.message);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
    }
});

module.exports = router;
