const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// GET /api/notifications - Get all notifications for current user
router.get('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const result = await db.query(
            'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC',
            [userId]
        );
        res.json({ success: true, notifications: result.rows });
    } catch (err) {
        console.error('Error fetching notifications:', err);
        res.status(500).json({ success: false, message: 'Gagal mengambil notifikasi.' });
    }
});

// PUT /api/notifications/read - Mark all notifications as read
router.put('/read', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        await db.query(
            'UPDATE notifications SET read = TRUE WHERE user_id = $1',
            [userId]
        );
        res.json({ success: true, message: 'Semua notifikasi ditandai sebagai dibaca.' });
    } catch (err) {
        console.error('Error marking all notifications as read:', err);
        res.status(500).json({ success: false, message: 'Gagal menandai notifikasi.' });
    }
});

// PUT /api/notifications/:id/read - Mark single notification as read
router.put('/:id/read', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const notifId = req.params.id;

        const result = await db.query(
            'UPDATE notifications SET read = TRUE WHERE id = $1 AND user_id = $2 RETURNING *',
            [notifId, userId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, message: 'Notifikasi tidak ditemukan.' });
        }

        res.json({ success: true, notification: result.rows[0] });
    } catch (err) {
        console.error('Error marking notification as read:', err);
        res.status(500).json({ success: false, message: 'Gagal menandai notifikasi.' });
    }
});

// DELETE /api/notifications/:id - Delete single notification
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const notifId = req.params.id;

        const result = await db.query(
            'DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING *',
            [notifId, userId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, message: 'Notifikasi tidak ditemukan.' });
        }

        res.json({ success: true, message: 'Notifikasi berhasil dihapus.' });
    } catch (err) {
        console.error('Error deleting notification:', err);
        res.status(500).json({ success: false, message: 'Gagal menghapus notifikasi.' });
    }
});

// DELETE /api/notifications - Clear all notifications
router.delete('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        await db.query('DELETE FROM notifications WHERE user_id = $1', [userId]);
        res.json({ success: true, message: 'Semua notifikasi berhasil dibersihkan.' });
    } catch (err) {
        console.error('Error clearing notifications:', err);
        res.status(500).json({ success: false, message: 'Gagal membersihkan notifikasi.' });
    }
});

// Helper function to insert a notification (to be exported/used in other routes)
async function createNotification(userId, titleEn, messageEn, titleZh = '', messageZh = '') {
    try {
        const titleObj = {
            en: titleEn,
            'zh-TW': titleZh || titleEn
        };
        const messageObj = {
            en: messageEn,
            'zh-TW': messageZh || messageEn
        };
        await db.query(
            'INSERT INTO notifications (user_id, title, message) VALUES ($1, $2, $3)',
            [userId, JSON.stringify(titleObj), JSON.stringify(messageObj)]
        );
        return true;
    } catch (err) {
        console.error('Error creating notification helper:', err);
        return false;
    }
}

router.createNotification = createNotification;

module.exports = router;
