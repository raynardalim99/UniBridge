require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure upload directory exists
const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Files from /public folder
app.use(express.static(path.join(__dirname, 'public')));

// Import Routes
const authRouter = require('./routes/auth');
const profilesRouter = require('./routes/profiles');
const jobsRouter = require('./routes/jobs');
const applicationsRouter = require('./routes/applications');
const schoolRouter = require('./routes/school');
const uploadRouter = require('./routes/upload');
const interviewsRouter = require('./routes/interviews');
const notificationsRouter = require('./routes/notifications');

// API Routing
app.use('/api/auth', authRouter);
app.use('/api/profiles', profilesRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/school', schoolRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/interviews', interviewsRouter);
app.use('/api/notifications', notificationsRouter);

// Fallback to landing page for invalid routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
