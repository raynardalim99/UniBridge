// Wrapper API untuk Berkomunikasi dengan Backend Node.js

// Validasi sesi aktif: otomatis log out jika browser/tab ditutup
(function() {
    try {
        // Jangan jalankan validasi sesi jika menggunakan protokol file:// karena sessionStorage tidak di-share antar file lokal di beberapa browser.
        if (window.location.protocol === 'file:') {
            return;
        }

        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        if (token || user) {
            if (!sessionStorage.getItem('session_active')) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
        sessionStorage.setItem('session_active', 'true');
    } catch (e) {
        console.error('Session validation error:', e);
    }
})();

const API_BASE = window.location.protocol === 'file:' 
    ? 'http://localhost:3000/api' 
    : '/api';

const API = {
    getOrigin() {
        return window.location.protocol === 'file:' 
            ? 'http://localhost:3000' 
            : window.location.origin;
    },
    // Fungsi dasar fetch API
    async request(endpoint, options = {}) {
        let token = localStorage.getItem('token');
        
        // If it's a generic demo token, append the role from the stored user object
        if (token === 'DEMO_TOKEN') {
            const userString = localStorage.getItem('user');
            if (userString) {
                const user = JSON.parse(userString);
                token = `DEMO_TOKEN_${user.role}`;
            }
        }
        
        // Setup headers
        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const config = {
            ...options,
            headers
        };
        
        try {
            const response = await fetch(`${API_BASE}${endpoint}`, config);
            
            // Tangani status unauthorized / token expired
            if ((response.status === 401 || response.status === 403) && 
                !window.location.pathname.endsWith('login.html') && 
                !window.location.pathname.endsWith('register.html') &&
                window.location.pathname !== '/' &&
                !window.location.pathname.endsWith('index.html')) {
                
                // Hapus token dan kembalikan ke login
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                
                const path = window.location.pathname;
                const loginPath = (path.includes('/student/') || path.includes('/company/') || path.includes('/school/'))
                    ? '../login.html'
                    : 'login.html';
                window.location.href = loginPath;
                return null;
            }
            
            const data = await response.json();
            return data;
        } catch (err) {
            console.error(`API request error on ${endpoint}:`, err);
            return { success: false, message: "Gagal terhubung ke server." };
        }
    },
    
    // Auth endpoints
    async login(email, password) {
        const res = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        if (res && res.success) {
            localStorage.setItem('token', res.token);
            localStorage.setItem('user', JSON.stringify(res.user));
        }
        return res;
    },
    
    async register(email, password, name, role, details = {}) {
        return await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password, name, role, details })
        });
    },
    
    async getMe() {
        const res = await this.request('/auth/me');
        if (res && res.success) {
            localStorage.setItem('user', JSON.stringify(res.user));
        }
        return res;
    },
    
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        const path = window.location.pathname;
        const loginPath = (path.includes('/student/') || path.includes('/company/') || path.includes('/school/'))
            ? '../login.html'
            : 'login.html';
        window.location.href = loginPath;
    },
    
    // Profiles endpoints
    async getStudentProfile(id) {
        return await this.request(`/profiles/student/${id}`);
    },
    
    async updateStudentProfile(profileData) {
        return await this.request('/profiles/student', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    },
    
    async getCompanyProfile(id) {
        return await this.request(`/profiles/company/${id}`);
    },
    
    async updateCompanyProfile(profileData) {
        return await this.request('/profiles/company', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    },
    
    // Jobs endpoints
    async getJobs(filters = {}) {
        let url = '/jobs';
        const params = [];
        if (filters.visa) params.push(`visa=${encodeURIComponent(filters.visa)}`);
        if (filters.search) params.push(`search=${encodeURIComponent(filters.search)}`);
        if (filters.industry) params.push(`industry=${encodeURIComponent(filters.industry)}`);
        if (filters.jobType) params.push(`jobType=${encodeURIComponent(filters.jobType)}`);
        if (filters.language) params.push(`language=${encodeURIComponent(filters.language)}`);
        if (params.length > 0) url += `?${params.join('&')}`;
        
        return await this.request(url);
    },
    
    async getMyJobs() {
        return await this.request('/jobs/my');
    },
    
    async getJobDetails(id) {
        return await this.request(`/jobs/${id}`);
    },
    
    async createJob(jobData) {
        return await this.request('/jobs', {
            method: 'POST',
            body: JSON.stringify(jobData)
        });
    },
    
    async updateJob(id, jobData) {
        return await this.request(`/jobs/${id}`, {
            method: 'PUT',
            body: JSON.stringify(jobData)
        });
    },
    
    async deleteJob(id) {
        return await this.request(`/jobs/${id}`, {
            method: 'DELETE'
        });
    },
    
    async updateJobStatus(id, status) {
        return await this.request(`/jobs/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    },
    
    // Applications endpoints
    async applyJob(jobId, coverLetter, workPermitUrl, cvUrl) {
        return await this.request('/applications', {
            method: 'POST',
            body: JSON.stringify({ jobId, coverLetter, workPermitUrl, cvUrl })
        });
    },
    
    async getMyApplications() {
        return await this.request('/applications/my');
    },
    
    async getIncomingApplications() {
        return await this.request('/applications/incoming');
    },
    
    async getHiredEmployees() {
        return await this.request('/applications/hired');
    },
    
    async updateApplicationStatus(id, status, terminationReason) {
        return await this.request(`/applications/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status, terminationReason })
        });
    },

    // Interviews endpoints
    async scheduleInterview(applicationId, scheduledAt, location, notes) {
        return await this.request('/interviews', {
            method: 'POST',
            body: JSON.stringify({ applicationId, scheduledAt, location, notes })
        });
    },

    async getMyInterviews() {
        return await this.request('/interviews/my');
    },

    async updateInterviewStatus(id, status, suggestedAt = null, studentNotes = '') {
        return await this.request(`/interviews/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status, suggestedAt, studentNotes })
        });
    },

    async respondReschedule(id, action) {
        return await this.request(`/interviews/${id}/respond-reschedule`, {
            method: 'PUT',
            body: JSON.stringify({ action })
        });
    },

    async updateInterview(id, scheduledAt, location, notes) {
        return await this.request(`/interviews/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ scheduledAt, location, notes })
        });
    },

    async cancelInterview(id) {
        return await this.request(`/interviews/${id}`, {
            method: 'DELETE'
        });
    },
    
    // School Admin endpoints
    async getSchoolStudents() {
        return await this.request('/school/students');
    },
    
    async getStudentApplicationsForAdmin(studentId) {
        return await this.request(`/school/students/${studentId}/applications`);
    },
    
    async getRecentApplicationsForAdmin() {
        return await this.request('/school/recent-applications');
    },
    
    async getCompanyJobsForAdmin(companyId) {
        return await this.request(`/school/companies/${companyId}/jobs`);
    },
    
    async verifyStudent(id, verified) {
        return await this.request(`/school/students/${id}/verify`, {
            method: 'PUT',
            body: JSON.stringify({ verified })
        });
    },
    
    async deleteStudent(id) {
        return await this.request(`/school/students/${id}`, {
            method: 'DELETE'
        });
    },
    
    async getSchoolCompanies() {
        return await this.request('/school/companies');
    },
    
    async deleteCompany(id) {
        return await this.request(`/school/companies/${id}`, {
            method: 'DELETE'
        });
    },
    
    async approveCompany(id, approved) {
        return await this.request(`/school/companies/${id}/approve`, {
            method: 'PUT',
            body: JSON.stringify({ approved })
        });
    },
    
    async getSchoolStatistics() {
        return await this.request('/school/statistics');
    },
    
    async getRecentRegistrations() {
        return await this.request('/school/recent-registrations');
    },
    
    async uploadFile(file) {
        const formData = new FormData();
        formData.append('file', file);
        
        const token = localStorage.getItem('token');
        const headers = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        try {
            const response = await fetch(`${API_BASE}/upload`, {
                method: 'POST',
                headers,
                body: formData
            });
            return await response.json();
        } catch (err) {
            console.error('File upload error:', err);
            return { success: false, message: "Gagal mengunggah file ke server." };
        }
    },

    // Notifications endpoints
    async getNotifications() {
        return await this.request('/notifications');
    },
    
    async markNotificationsRead() {
        return await this.request('/notifications/read', {
            method: 'PUT'
        });
    },
    
    async markNotificationSingleRead(id) {
        return await this.request(`/notifications/${id}/read`, {
            method: 'PUT'
        });
    },
    
    async deleteNotification(id) {
        return await this.request(`/notifications/${id}`, {
            method: 'DELETE'
        });
    },
    
    async clearAllNotifications() {
        return await this.request('/notifications', {
            method: 'DELETE'
        });
    }
};

// UI HELPER: Toast Alert Notification
function showToast(message, type = 'success') {
    // Cari atau buat wadah alert
    let toast = document.getElementById('alert-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'alert-toast';
        toast.className = 'alert-toast';
        document.body.appendChild(toast);
    }
    
    // Atur kelas & konten
    toast.className = `alert-toast show toast-${type}`;
    toast.innerHTML = `
        <span class="toast-message">${message}</span>
    `;
    
    // Sembunyikan setelah 3 detik
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Tambahkan ke window agar bisa diakses global
window.API = API;
window.showToast = showToast;

// Relative time formatter helper
function getRelativeTime(dateString, lang = 'en') {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now - date;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    const trans = window.TRANSLATIONS && window.TRANSLATIONS[lang] ? window.TRANSLATIONS[lang] : {};
    
    if (diffDays <= 0) {
        const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
        if (diffHours <= 0) {
            const diffMinutes = Math.floor(diffTime / (1000 * 60));
            if (diffMinutes <= 0) {
                return trans.time_just_now || (lang === 'zh-TW' ? '剛剛' : 'Just now');
            }
            const minPattern = trans.time_minutes_ago || (lang === 'zh-TW' ? '{} 分鐘前' : '{}m ago');
            return minPattern.replace('{}', diffMinutes);
        }
        const hourPattern = trans.time_hours_ago || (lang === 'zh-TW' ? '{} 小時前' : '{}h ago');
        return hourPattern.replace('{}', diffHours);
    } else if (diffDays === 1) {
        return trans.time_yesterday || (lang === 'zh-TW' ? '昨天' : 'Yesterday');
    } else if (diffDays < 7) {
        const dayPattern = trans.time_days_ago || (lang === 'zh-TW' ? '{} 天前' : '{}d ago');
        return dayPattern.replace('{}', diffDays);
    } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        const weekPattern = trans.time_weeks_ago || (lang === 'zh-TW' ? '{} 週前' : '{}w ago');
        return weekPattern.replace('{}', weeks);
    } else {
        const months = Math.floor(diffDays / 30);
        const monthPattern = trans.time_months_ago || (lang === 'zh-TW' ? '{} 個月前' : '{}mo ago');
        return monthPattern.replace('{}', months);
    }
}
window.getRelativeTime = getRelativeTime;


// Helper untuk memeriksa proteksi halaman berdasarkan sesi & role
function checkPageProtection(requiredRole = null) {
    const token = localStorage.getItem('token');
    const userString = localStorage.getItem('user');
    const path = window.location.pathname;
    
    if (!token || !userString) {
        const loginPath = (path.includes('/student/') || path.includes('/company/') || path.includes('/school/'))
            ? '../login.html'
            : 'login.html';
        window.location.href = loginPath;
        return null;
    }
    
    const user = JSON.parse(userString);
    if (requiredRole && user.role !== requiredRole) {
        // Arahkan ke dashboard peran masing-masing jika peran salah
        const prefix = (path.includes('/student/') || path.includes('/company/') || path.includes('/school/'))
            ? '../'
            : '';
        if (user.role === 'student') window.location.href = prefix + 'student/dashboard.html';
        else if (user.role === 'company') window.location.href = prefix + 'company/dashboard.html';
        else if (user.role === 'school') window.location.href = prefix + 'school/dashboard.html';
        return null;
    }
    
    return user;
}

window.checkPageProtection = checkPageProtection;

// Dynamic mobile menu toggle setup
document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        // Create toggle button
        const toggleBtn = document.createElement('div');
        toggleBtn.className = 'menu-toggle';
        toggleBtn.id = 'menu-toggle';
        toggleBtn.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
        `;
        document.body.appendChild(toggleBtn);

        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        document.body.appendChild(overlay);

        // Event listeners
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('active');
            overlay.classList.toggle('active');
            toggleBtn.classList.toggle('active');
        });
        
        overlay.addEventListener('click', () => {
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
            toggleBtn.classList.remove('active');
        });
        
        const menuItems = sidebar.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            item.addEventListener('click', () => {
                sidebar.classList.remove('active');
                overlay.classList.remove('active');
                toggleBtn.classList.remove('active');
            });
        });
    }
});

// Helper to resolve relative upload paths to absolute backend server URLs if running via file://
function resolveUploadUrl(url) {
    if (!url) return '';
    const uploadsIdx = url.indexOf('/uploads/');
    if (uploadsIdx !== -1) {
        const relativePath = url.substring(uploadsIdx);
        const base = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';
        return base + relativePath;
    }
    return url;
}
window.resolveUploadUrl = resolveUploadUrl;
