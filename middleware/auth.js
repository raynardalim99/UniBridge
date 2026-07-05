const jwt = require('jsonwebtoken');

// Middleware untuk memverifikasi token JWT
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

    if (!token) {
        return res.status(401).json({ success: false, message: "Akses ditolak. Token tidak ditemukan." });
    }

    // Bypass verification for demo switcher token
    if (token && token.startsWith('DEMO_TOKEN')) {
        let mockUser = null;
        if (token.includes('student')) {
            mockUser = { id: 1, email: 'student@demo.com', name: 'Aria Wijaya', role: 'student' };
        } else if (token.includes('company')) {
            mockUser = { id: 3, email: 'company@demo.com', name: 'Budi Santoso', role: 'company' };
        } else if (token.includes('school')) {
            mockUser = { id: 2, email: 'school@demo.com', name: 'Dr. Sarah Adams', role: 'school' };
        } else {
            // Fallback to Referer check in case of legacy frontend code
            const referer = req.headers['referer'] || '';
            if (referer.includes('/student/')) {
                mockUser = { id: 1, email: 'student@demo.com', name: 'Aria Wijaya', role: 'student' };
            } else if (referer.includes('/company/')) {
                mockUser = { id: 3, email: 'company@demo.com', name: 'Budi Santoso', role: 'company' };
            } else if (referer.includes('/school/')) {
                mockUser = { id: 2, email: 'school@demo.com', name: 'Dr. Sarah Adams', role: 'school' };
            }
        }

        if (mockUser) {
            req.user = mockUser;
            return next();
        }
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkeyforunibridgeportal');
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ success: false, message: "Token tidak valid atau telah kedaluwarsa." });
    }
}

// Middleware untuk memeriksa peran (role) pengguna
function authorizeRoles(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ 
                success: false, 
                message: `Akses ditolak. Peran Anda (${req.user ? req.user.role : 'Guest'}) tidak memiliki izin.` 
            });
        }
        next();
    };
}

module.exports = {
    authenticateToken,
    authorizeRoles
};
