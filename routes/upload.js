const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Konfigurasi Penyimpanan Multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, '../public/uploads');
        // Pastikan folder folder upload ada
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'file-' + uniqueSuffix + ext);
    }
});

// Filter Jenis File
const fileFilter = (req, file, cb) => {
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('Format file tidak didukung. Harap unggah PDF, Word (DOC/DOCX), atau Gambar (PNG/JPG).'), false);
    }
};

// Batas Ukuran File (10 MB)
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB
}).single('file');

// POST /api/upload - Mengunggah file tunggal
router.post('/', (req, res) => {
    upload(req, res, function (err) {
        if (err instanceof multer.MulterError) {
            // Kesalahan dari multer (misal melebihi batas ukuran)
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ success: false, message: 'Ukuran file melebihi batas maksimal (10MB).' });
            }
            return res.status(400).json({ success: false, message: `Kesalahan unggah file: ${err.message}` });
        } else if (err) {
            // Kesalahan lain (misal format tidak didukung)
            return res.status(400).json({ success: false, message: err.message });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Tidak ada file yang diunggah.' });
        }

        // Return path file statis
        const fileUrl = `/uploads/${req.file.filename}`;
        return res.status(200).json({
            success: true,
            message: 'File berhasil diunggah.',
            fileUrl: fileUrl
        });
    });
});

module.exports = router;
