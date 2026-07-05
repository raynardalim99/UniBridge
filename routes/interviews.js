const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { createNotification } = require('./notifications');

// POST /api/interviews - Schedule a new interview (Company only)
router.post('/', authenticateToken, authorizeRoles('company'), async (req, res) => {
    const { applicationId, scheduledAt, location, notes } = req.body;

    if (!applicationId || !scheduledAt || !location) {
        return res.status(400).json({ success: false, message: "Application ID, date/time, and location are required." });
    }

    try {
        // Verify company owns the job associated with this application
        const appQuery = await db.query(`
            SELECT a.id, a.student_id, j.company_id, j.title as job_title, cp.company_name
            FROM applications a 
            JOIN jobs j ON a.job_id = j.id 
            JOIN company_profiles cp ON j.company_id = cp.user_id
            WHERE a.id = $1
        `, [applicationId]);

        if (appQuery.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Application not found." });
        }

        if (appQuery.rows[0].company_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "You do not have permission to schedule interviews for this application." });
        }

        const { student_id, job_title, company_name } = appQuery.rows[0];

        // Check if an interview is already scheduled for this application
        const existingCheck = await db.query(`
            SELECT id FROM interviews WHERE application_id = $1
        `, [applicationId]);

        let resultQuery;
        let isReschedule = false;
        if (existingCheck.rows.length > 0) {
            isReschedule = true;
            // Update existing interview
            resultQuery = await db.query(`
                UPDATE interviews 
                SET scheduled_at = $1, location = $2, notes = $3, status = 'Pending', suggested_at = NULL, student_notes = ''
                WHERE application_id = $4
                RETURNING *
            `, [scheduledAt, location, notes || '', applicationId]);
        } else {
            // Insert new interview
            resultQuery = await db.query(`
                INSERT INTO interviews (application_id, scheduled_at, location, notes)
                VALUES ($1, $2, $3, $4)
                RETURNING *
            `, [applicationId, scheduledAt, location, notes || '']);
        }

        // Send notification to the student
        const dateFormatted = new Date(scheduledAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        const titleEn = isReschedule ? 'Interview Rescheduled' : 'New Interview Invitation';
        const msgEn = isReschedule 
            ? `Company **${company_name}** has rescheduled the interview for the position **${job_title}** to **${dateFormatted}**.`
            : `Company **${company_name}** invites you for an interview for the position **${job_title}** on **${dateFormatted}**.`;

        const titleZh = isReschedule ? '面試時間重排通知' : '新面試邀請通知';
        const msgZh = isReschedule 
            ? `企業 **${company_name}** 已將 **${job_title}** 職缺的面試時間重排為 **${dateFormatted}**。`
            : `企業 **${company_name}** 邀請您於 **${dateFormatted}** 進行 **${job_title}** 職缺的面試。`;

        await createNotification(student_id, titleEn, msgEn, titleZh, msgZh);

        return res.status(201).json({
            success: true,
            message: "Interview scheduled successfully.",
            interview: resultQuery.rows[0]
        });
    } catch (err) {
        console.error("Error scheduling interview: ", err.message);
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
});

// GET /api/interviews/my - Get interviews for the logged in user (both student and company)
router.get('/my', authenticateToken, async (req, res) => {
    try {
        let result;
        if (req.user.role === 'student') {
            result = await db.query(`
                SELECT i.*, j.title as job_title, cp.company_name, cp.logo_url
                FROM interviews i
                JOIN applications a ON i.application_id = a.id
                JOIN jobs j ON a.job_id = j.id
                JOIN company_profiles cp ON j.company_id = cp.user_id
                WHERE a.student_id = $1
                ORDER BY i.scheduled_at ASC
            `, [req.user.id]);
        } else if (req.user.role === 'company') {
            result = await db.query(`
                SELECT i.*, j.title as job_title, u.name as student_name, u.email as student_email
                FROM interviews i
                JOIN applications a ON i.application_id = a.id
                JOIN jobs j ON a.job_id = j.id
                JOIN users u ON a.student_id = u.id
                WHERE j.company_id = $1
                ORDER BY i.scheduled_at ASC
            `, [req.user.id]);
        } else {
            return res.status(403).json({ success: false, message: "Access denied." });
        }

        return res.json({ success: true, interviews: result.rows });
    } catch (err) {
        console.error("Error fetching interviews: ", err.message);
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
});

// PUT /api/interviews/:id/status - Student responds to interview invite
router.put('/:id/status', authenticateToken, authorizeRoles('student'), async (req, res) => {
    const { status, suggestedAt, studentNotes } = req.body;
    const interviewId = req.params.id;

    if (!status || !['Accepted', 'Declined'].includes(status)) {
        return res.status(400).json({ success: false, message: "Status must be either 'Accepted' or 'Declined'." });
    }

    try {
        // Verify student owns the application linked to this interview
        const interviewCheck = await db.query(`
            SELECT i.id, a.student_id 
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            WHERE i.id = $1
        `, [interviewId]);

        if (interviewCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Interview not found." });
        }

        if (interviewCheck.rows[0].student_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "You do not have permission to respond to this interview." });
        }

        const updateRes = await db.query(`
            UPDATE interviews 
            SET status = $1,
                suggested_at = $2,
                student_notes = $3
            WHERE id = $4 
            RETURNING *
        `, [status, suggestedAt || null, studentNotes || '', interviewId]);

        // Kirim notifikasi ke perusahaan
        const infoQuery = await db.query(`
            SELECT j.company_id, j.title as job_title
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            JOIN jobs j ON a.job_id = j.id
            WHERE i.id = $1
        `, [interviewId]);
        if (infoQuery.rows.length > 0) {
            const { company_id, job_title } = infoQuery.rows[0];
            const studentName = req.user.name;
            const titleEn = status === 'Accepted' ? 'Interview Invitation Accepted' : 'Interview Invitation Declined';
            const actionStrEn = status === 'Accepted' ? 'accepted' : 'declined';
            const suggestStrEn = (status === 'Declined' && suggestedAt) ? ' and proposed a new interview time' : '';
            const msgEn = `Student **${studentName}** has ${actionStrEn} the interview for the position **${job_title}**${suggestStrEn}.`;

            const titleZh = status === 'Accepted' ? '面試邀請已接受' : '面試邀請已拒絕';
            const actionStrZh = status === 'Accepted' ? '已接受' : '已拒絕';
            const suggestStrZh = (status === 'Declined' && suggestedAt) ? '並提出新的時間建議' : '';
            const msgZh = `學生 **${studentName}** ${actionStrZh}了 **${job_title}** 職缺的面試邀請${suggestStrZh}。`;

            await createNotification(company_id, titleEn, msgEn, titleZh, msgZh);
        }

        return res.json({
            success: true,
            message: `Interview ${status.toLowerCase()} successfully.`,
            interview: updateRes.rows[0]
        });
    } catch (err) {
        console.error("Error updating interview status: ", err.message);
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
});

// PUT /api/interviews/:id/respond-reschedule - Company responds to student's reschedule request
router.put('/:id/respond-reschedule', authenticateToken, authorizeRoles('company'), async (req, res) => {
    const { action } = req.body;
    const interviewId = req.params.id;

    if (!action || !['Accept', 'Decline'].includes(action)) {
        return res.status(400).json({ success: false, message: "Action must be either 'Accept' or 'Decline'." });
    }

    try {
        // Verify company owns the job associated with this interview
        const interviewCheck = await db.query(`
            SELECT i.id, i.suggested_at, i.location, i.notes, j.company_id 
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            JOIN jobs j ON a.job_id = j.id
            WHERE i.id = $1
        `, [interviewId]);

        if (interviewCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Interview not found." });
        }

        const interview = interviewCheck.rows[0];
        if (interview.company_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "You do not have permission to respond to this reschedule request." });
        }

        if (!interview.suggested_at) {
            return res.status(400).json({ success: false, message: "No active reschedule suggestion found for this interview." });
        }

        let updateQuery;
        if (action === 'Accept') {
            // Update scheduled_at to suggested_at, set status to 'Accepted'
            updateQuery = await db.query(`
                UPDATE interviews 
                SET scheduled_at = suggested_at,
                    status = 'Accepted',
                    suggested_at = NULL,
                    student_notes = ''
                WHERE id = $1
                RETURNING *
            `, [interviewId]);
        } else {
            // Keep status as 'Declined', clear suggested_at
            updateQuery = await db.query(`
                UPDATE interviews 
                SET suggested_at = NULL,
                    student_notes = ''
                WHERE id = $1
                RETURNING *
            `, [interviewId]);
        }

        // Kirim notifikasi ke mahasiswa
        const detailsQuery = await db.query(`
            SELECT a.student_id, j.title as job_title, cp.company_name
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            JOIN jobs j ON a.job_id = j.id
            JOIN company_profiles cp ON j.company_id = cp.user_id
            WHERE i.id = $1
        `, [interviewId]);
        if (detailsQuery.rows.length > 0) {
            const { student_id, job_title, company_name } = detailsQuery.rows[0];
            const titleEn = action === 'Accept' 
                ? 'Interview Reschedule Approved' 
                : 'Interview Reschedule Declined';
            const msgEn = action === 'Accept'
                ? `Company **${company_name}** has approved your suggested interview time for the position **${job_title}**.`
                : `Company **${company_name}** has declined your suggested interview time for the position **${job_title}**. Please coordinate another time.`;

            const titleZh = action === 'Accept' 
                ? '面試重排申請已通過' 
                : '面試重排申請已拒絕';
            const msgZh = action === 'Accept'
                ? `企業 **${company_name}** 已同意您對 **${job_title}** 職缺面試提出的新時間建議。`
                : `企業 **${company_name}** 已拒絕您對 **${job_title}** 職缺面試提出的新時間建議。請聯絡企業以協調其他時間。`;
            
            await createNotification(student_id, titleEn, msgEn, titleZh, msgZh);
        }

        return res.json({
            success: true,
            message: `Reschedule request ${action === 'Accept' ? 'accepted' : 'declined'} successfully.`,
            interview: updateQuery.rows[0]
        });
    } catch (err) {
        console.error("Error responding to reschedule request: ", err.message);
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
});

// PUT /api/interviews/:id - Reschedule/edit interview details (Company only)
router.put('/:id', authenticateToken, authorizeRoles('company'), async (req, res) => {
    const interviewId = req.params.id;
    const { scheduledAt, location, notes } = req.body;

    if (!scheduledAt || !location) {
        return res.status(400).json({ success: false, message: "Date/time and location are required." });
    }

    try {
        // Verify company owns the job associated with the application
        const interviewCheck = await db.query(`
            SELECT i.id, a.student_id, j.company_id, j.title as job_title, cp.company_name
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            JOIN jobs j ON a.job_id = j.id
            JOIN company_profiles cp ON j.company_id = cp.user_id
            WHERE i.id = $1
        `, [interviewId]);

        if (interviewCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Interview not found." });
        }

        if (interviewCheck.rows[0].company_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "You do not have permission to edit this interview." });
        }

        const { student_id, job_title, company_name } = interviewCheck.rows[0];

        const updateRes = await db.query(`
            UPDATE interviews 
            SET scheduled_at = $1, location = $2, notes = $3, status = 'Pending', suggested_at = NULL, student_notes = ''
            WHERE id = $4
            RETURNING *
        `, [scheduledAt, location, notes || '', interviewId]);

        // Kirim notifikasi ke mahasiswa
        const dateFormatted = new Date(scheduledAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        await createNotification(
            student_id,
            'Interview Rescheduled',
            `Company **${company_name}** has rescheduled the interview for the position **${job_title}** to **${dateFormatted}**.`,
            '面試時間重排通知',
            `企業 **${company_name}** 已將 **${job_title}** 職缺的面試時間重排為 **${dateFormatted}**。`
        );

        return res.json({
            success: true,
            message: "Interview rescheduled successfully.",
            interview: updateRes.rows[0]
        });
    } catch (err) {
        console.error("Error editing interview: ", err.message);
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
});

// DELETE /api/interviews/:id - Cancel interview (Company only)
router.delete('/:id', authenticateToken, authorizeRoles('company'), async (req, res) => {
    const interviewId = req.params.id;

    try {
        // Verify company ownership
        const interviewCheck = await db.query(`
            SELECT i.id, a.student_id, j.company_id, j.title as job_title, cp.company_name
            FROM interviews i
            JOIN applications a ON i.application_id = a.id
            JOIN jobs j ON a.job_id = j.id
            JOIN company_profiles cp ON j.company_id = cp.user_id
            WHERE i.id = $1
        `, [interviewId]);

        if (interviewCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: "Interview not found." });
        }

        if (interviewCheck.rows[0].company_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "You do not have permission to cancel this interview." });
        }

        const { student_id, job_title, company_name } = interviewCheck.rows[0];

        await db.query('DELETE FROM interviews WHERE id = $1', [interviewId]);

        // Kirim notifikasi ke mahasiswa
        await createNotification(
            student_id,
            'Interview Cancelled',
            `Your scheduled interview for the position **${job_title}** with **${company_name}** has been cancelled by the company.`,
            '面試取消通知',
            `您與 **${company_name}** 約定的 **${job_title}** 職缺面試已被企業取消。`
        );

        return res.json({
            success: true,
            message: "Interview cancelled successfully."
        });
    } catch (err) {
        console.error("Error deleting interview: ", err.message);
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
});

module.exports = router;
