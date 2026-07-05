// Library Internasionalisasi (i18n) untuk Bahasa Inggris (EN) & Mandarin Taiwan (ZH-TW)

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

const TRANSLATIONS = {
    'en': {
        // Global / Navbar / Roles
        'nav_home': 'Home',
        'nav_login': 'Login',
        'nav_register': 'Register',
        'nav_logout': 'Logout',
        'role_student': 'Student',
        'role_company': 'Company Admin',
        'role_school': 'School Admin',
        
        // Landing Page (index.html)
        'hero_badge': 'From Campus to Career',
        'hero_title': 'Global Career Bridge for <span>NTCUST International Students</span>',
        'hero_desc': 'Connecting international students at NTCUST with global companies offering visa sponsorships (Work Permit, ARC) and direct support from the NTCUST Office of International Affairs.',
        'hero_btn_start': 'Get Started',
        'hero_btn_portal': 'Enter Portal',
        'stat_students': 'Active Students',
        'stat_jobs': 'Visa-Friendly Jobs',
        'stat_companies': 'Partner Companies',
        'stat_rate': 'Employment Rate',
        'features_title': 'Three-Way Integrated Solution',
        'features_desc': 'A collaborative platform connecting NTCUST Students, the Office of International Affairs, and Companies directly.',
        'feature_student_title': 'For Students',
        'feature_student_desc': 'Find internships (Student Work Permit) or full-time jobs with clear sponsorship tags. Build your professional profile and request work authorization verification directly from your school admin.',
        'feature_school_title': 'For NTCUST Admins',
        'feature_school_desc': 'Verify international students\' immigration status, manage documents, and monitor student employment metrics on an integrated dashboard.',
        'feature_company_title': 'For Companies',
        'feature_company_desc': 'Post job openings, specify visa sponsorship availability (Work Permit, Student Work Permit), and screen candidates verified by the university.',
        'footer_text': '© 2026 NTCUST UniBridge. Designed to simplify international student employment and administration for National Taichung University of Science and Technology.',

        // Login (login.html)
        'login_title': 'Welcome Back',
        'login_subtitle': 'Sign in to manage your career or student administration.',
        'lbl_email': 'Email Address',
        'lbl_password': 'Password',
        'lbl_phone': 'Phone Number',
        'btn_login': 'Sign In',
        'demo_title': 'Demo Accounts (One-Click)',
        'login_footer': 'Don\'t have an account?',
        'link_register': 'Register Now',
        'login_success': 'Login successful!',
        'login_failed': 'Login failed. Please check your credentials.',
        
        // Demo labels
        'demo_student_label': 'Aria Wijaya (Student)',
        'demo_student_sub': 'Resident Visa',
        'demo_company_label': 'Budi Santoso (Company)',
        'demo_company_sub': 'TechCorp HR',
        'demo_school_label': 'Dr. Sarah Adams (Admin)',
        'demo_school_sub': 'NTCUST OIA',

        // Register (register.html)
        'reg_title': 'Create New Account',
        'reg_subtitle': 'Join the NTCUST UniBridge network to start connecting.',
        'lbl_fullname': 'Full Name',
        'lbl_role': 'Register As',
        'opt_student': 'International Student',
        'opt_company': 'Company Representative',
        'lbl_university': 'University / School',
        'placeholder_uni': 'National Taichung University of Science and Technology (NTCUST)',
        'lbl_student_card': 'Student ID / Enrollment Proof URL',
        'lbl_major': 'Major',
        'lbl_visa': 'Current Visa Type',
        'lbl_grad': 'Graduation Date (Estimated)',
        'lbl_comp_name': 'Company Name',
        'lbl_position': 'Your Position / Title',
        'btn_register': 'Register Now',
        'reg_footer': 'Already have an account?',
        'link_login': 'Sign in here',
        'reg_success': 'Registration successful! Redirecting to login...',

        // Visa Option translations
        'visa_resident': 'Resident Visa (Student)',
        'visa_visitor': 'Visitor Visa (Study)',
        'visa_work_permit': 'Student Work Permit',
        'visa_post_grad': 'Post-Graduation ARC (Job Seeking)',
        'visa_other': 'Other / None',
        
        'view_student_id': 'View Student ID ↗',
        'no_student_id': 'No card provided',

        // Login Pending / Approval Errors
        'ERR_PENDING_STUDENT': 'Your student account is pending verification by the school admin before you can log in.',
        'ERR_PENDING_COMPANY': 'Your company account is pending approval by the school admin before you can log in.',
        'ERR_MISSING_JOB_ID': 'Job ID is required.',
        'ERR_JOB_NOT_FOUND': 'Job not found.',
        'ERR_DUPLICATE_APPLICATION': 'You have already applied to this job.',
        'ERR_MISSING_CV': 'Resume/CV URL is required. Please upload one in your profile or attach a link.',
        'ERR_MISSING_WORK_PERMIT': 'Work Permit URL is required. Please upload one in your profile or attach a link.',
        'ERR_INTERNAL_SERVER': 'An internal server error occurred.',
        'btn_cancel': 'Cancel',

        'lbl_work_permit_url': 'Work Permit URL (Google Drive/Dropbox link)',
        'lbl_upload_file': 'Or upload a file:',
        'lbl_uploading': 'Uploading...',
        'lbl_upload_success': 'Upload success!',
        'lbl_upload_failed': 'Upload failed.',

        // Policy Option translations
        'policy_sp_work': 'Work Permit Sponsorship',
        'policy_student_work': 'Student Work Permit Friendly (Internships/Part-time)',
        'policy_no_sp': 'No Sponsorship Required',

        // Student Dashboard (student/dashboard.html)
        'stud_dash_subtitle': 'Track your job search progress and work authorization status.',
        'verified_status': '✓ Verified by OIA',
        'pending_status': '⚠️ Pending OIA Verification',
        'warning_verification': '<strong>Notice:</strong> Your profile has not been verified by the NTCUST Office of International Affairs. Companies can still see your applications, but verification adds extra credibility.',
        'metric_total_apps': 'Total Applications',
        'metric_shortlisted': 'Shortlisted',
        'metric_hired': 'Hired Candidates',
        'recent_apps': 'Recent Applications',
        'th_job': 'Job Title',
        'th_company': 'Company',
        'th_applied_date': 'Date Applied',
        'th_posted_date': 'Date Posted',
        'th_visa': 'Sponsorship',
        'th_status': 'Application Status',
        'no_apps_yet': 'You have not submitted any applications yet.',
        'history_title': 'Application History',
        'lbl_filter_time': 'Timeframe:',
        'opt_all_time': 'All Time',
        'opt_last_7': 'Last 7 Days',
        'opt_last_30': 'Last 30 Days',
        'time_just_now': 'Just now',
        'time_minutes_ago': '{}m ago',
        'time_hours_ago': '{}h ago',
        'time_yesterday': 'Yesterday',
        'time_days_ago': '{}d ago',
        'time_weeks_ago': '{}w ago',
        'time_months_ago': '{}mo ago',

        // Student Profile (student/profile.html)
        'profile_title': 'My Profile',
        'profile_subtitle': 'Complete your academic and visa details to be verified by school and attract companies.',
        'lbl_cv': 'Resume / CV URL',
        'lbl_cv_help': 'Provide a public Google Drive or Dropbox link. Ensure permissions are set to viewer.',
        'lbl_wp_help': 'Provide a public Work Permit document link. Ensure permissions are set to viewer.',
        'lbl_skills': 'Skills (comma separated)',
        'lbl_bio': 'Short Bio / About Me',
        'btn_save': 'Save Changes',
        'profile_success': 'Profile updated successfully!',

        // Student Jobs (student/jobs.html)
        'jobs_title': 'Find Jobs',
        'jobs_subtitle': 'Discover career opportunities with work permit sponsorship in Taiwan.',
        'search_placeholder': 'Search by title, location, or company...',
        'all_visas': 'All Visa / Sponsorship Types',
        'btn_filter': 'Filter',
        'jobs_loading': 'Loading job listings...',
        'no_jobs_found': 'No jobs found matching your criteria.',
        'select_job_prompt': 'Select a job on the left to view the description and apply.',
        'job_salary_title': 'Salary Info',
        'job_desc_title': 'Job Description',
        'about_comp_title': 'About Company',
        'visit_web': 'Visit Website',
        'app_sent_btn': '✓ Application Submitted',
        'apply_now_btn': 'Apply Now',
        'modal_apply_desc': 'Write a brief cover letter. Please verify and attach your CV and Work Permit files.',
        'lbl_cover_letter': 'Cover Letter',
        'btn_submit_app': 'Send Application',
        'app_success': 'Application sent successfully!',
        'lbl_job_type': 'Job Type',
        'opt_all_types': 'All Job Types',
        'opt_full_time': 'Full-time',
        'opt_internship': 'Internship',
        'opt_part_time': 'Part-time',
        'lbl_lang_req': 'Language Requirement',
        'opt_all_langs': 'All Language Requirements',
        'lang_both': 'English & Mandarin',
        'lang_english': 'English Only',
        'lang_mandarin': 'Mandarin Only',
        'lang_none': 'No Requirement',
        'menu_interviews': 'Interviews',
        'lbl_interviews_upcoming': 'Upcoming Interviews',
        'lbl_interview_details': 'Interview Details',
        'lbl_interview_datetime': 'Date & Time',
        'lbl_interview_location': 'Location / Link',
        'lbl_interview_notes': 'Notes / Instructions',
        'btn_schedule_interview': 'Schedule Interview',
        'btn_reschedule': 'Reschedule',
        'btn_cancel_interview': 'Cancel Interview',
        'status_pending': 'Pending',
        'status_accepted': 'Accepted',
        'status_declined': 'Declined',
        'no_interviews_yet': 'No interviews scheduled yet.',
        'lbl_accept': 'Accept',
        'lbl_decline': 'Decline',
        'lbl_decline_interview': 'Decline & Propose New Time',
        'decline_modal_help': 'You are declining this interview. You can optionally propose a new date and time and provide a brief note or reason.',
        'lbl_suggest_datetime': 'Proposed Date & Time (Optional)',
        'lbl_decline_reason': 'Notes / Reason (Optional)',
        'btn_decline_only': 'Decline Only',
        'btn_submit_reschedule': 'Submit Propose',
        'lbl_industry': 'Industry / Sector',
        'opt_select_industry': 'Select Industry / Sector',
        'opt_all_industries': 'All Industries',
        'ind_business': 'Business & Finance',
        'ind_design': 'Art & Design',
        'ind_info_dist': 'Technology & Logistics',
        'ind_smart_industry': 'Intelligent Industry & AI',
        'ind_languages': 'Languages & Education',
        'ind_nursing_health': 'Healthcare & Nursing',

        // Company Dashboard (company/dashboard.html)
        'comp_dash_subtitle': 'Manage your international recruitment and job openings.',
        'metric_active_jobs': 'Active Job Posts',
        'metric_incoming_apps': 'Total Applicants',
        'recent_applicants': 'Recent Incoming Applicants',
        'th_applicant': 'Applicant',
        'th_cv': 'CV / Resume',
        'th_action': 'Action',
        'no_applicants_yet': 'No applications received from students yet.',

        // Company Profile (company/profile.html)
        'comp_profile_title': 'Company Profile',
        'comp_profile_subtitle': 'Manage your organization\'s public profile to stand out to international candidates.',
        'lbl_web': 'Company Website',
        'lbl_logo': 'Logo URL',
        'lbl_comp_bio': 'Company Description / Bio',
        'menu_employees': 'Hired Employees',
        'employees_title': 'Hired Employees',
        'employees_subtitle': 'View and track international students successfully hired by your organization.',
        'no_employees_yet': 'No hired employees found.',
        'th_hired_date': 'Date Hired',

        // Company Jobs (company/jobs.html)
        'comp_jobs_title': 'Manage Jobs',
        'comp_jobs_subtitle': 'Create, edit, and monitor job listings published by your company.',
        'btn_post_job': '＋ Post a Job',
        'th_applicants_count': 'Applicants',
        'no_company_jobs': 'You have not posted any jobs yet. Click "Post a Job" to create your first listing.',
        'modal_create_job': 'Create Job Post',
        'modal_edit_job': 'Edit Job Post',
        'lbl_job_title': 'Job Title',
        'lbl_location': 'Job Location',
        'lbl_salary': 'Salary / Monthly Compensation',
        'lbl_visa_policy': 'Work Permit Policy',
        'lbl_job_desc': 'Job Description & Requirements',
        'btn_delete': 'Delete',
        'btn_edit': 'Edit',

        // Company Applicants (company/applicants.html)
        'applicants_title': 'Job Applicants',
        'applicants_subtitle': 'Review profiles, visa status, and manage hiring workflows.',

        // School Admin Dashboard (school/dashboard.html)
        'school_dash_title': 'NTCUST Office of International Affairs',
        'school_dash_subtitle': 'Verify student work authorization documents and monitor employment statistics.',
        'metric_students': 'Total Students',
        'metric_verified_students': 'Verified Students',
        'metric_partners': 'Partner Companies',
        'verification_queue': 'Student Verification Queue',
        'no_pending_students': '✓ All international students are verified.',
        'btn_verify_now': '✓ Verify Now',
        'fired_students_title': 'Fired Records',
        'fired_students_subtitle': 'Track international students who were terminated or fired by corporate partners.',

        // School Admin Students (school/students.html)
        'manage_students_title': 'NTCUST International Students',
        'manage_students_subtitle': 'Verify academic and ARC records to approve student work permit applications.',
        'btn_revoke_verif': 'Revoke Verify',
        'th_placement': 'Internship Placement',
        'btn_view_apps': '📋 View Applications',
        'no_apps_student': 'This student has not applied for any jobs yet.',

        // School Admin Companies (school/companies.html)
        'manage_companies_title': 'Manage Partner Companies',
        'manage_companies_subtitle': 'Monitor registered employers and manage cooperation status.',
        'th_contact_hr': 'HR Contact',
        'th_contact_email': 'Contact Email',
        'th_web': 'Official Website',
        'th_status_acc': 'Account Status',
        'btn_block_partner': 'Delete Company',
        'btn_view_jobs': '💼 View Jobs',

        // School Admin Stats (school/statistics.html)
        'stats_title': 'Job Statistics & Reports',
        'stats_subtitle': 'Monitor key metrics, visa distributions, and international student placement rates.',
        'metric_verify_rate': 'Student Verification Rate',
        'chart_status_title': 'Student Application Outcomes',
        'chart_visa_title': 'Employer Visa Sponsorship Distribution',
        'btn_close_job': 'Close',
        'btn_reopen_job': 'Reopen',
        'status_active': 'Active',
        'status_closed': 'Closed',
        'ERR_JOB_CLOSED': 'This job is closed and no longer accepting applications.',
        'theme_dark': 'Dark Mode',
        'theme_light': 'Light Mode',
        'nav_notifications': 'Notifications',
        'notif_title': 'Notifications Center',
        'notif_empty': 'No new notifications.',
        'btn_clear_all': 'Clear All',
        'btn_mark_read': 'Mark All Read'
    },
    'zh-TW': {
        // Global / Navbar / Roles
        'nav_home': '首頁',
        'nav_login': '登入',
        'nav_register': '註冊',
        'nav_logout': '登出',
        'role_student': '學生',
        'role_company': '企業管理員',
        'role_school': '學校管理員',

        // Landing Page (index.html)
        'hero_badge': '從校園走向職場',
        'hero_title': '為<span>中科大國際學生</span>搭建的全球職涯橋樑',
        'hero_desc': '連結國立臺中科技大學（中科大）國際學生與提供工作許可/簽證贊助的全球企業，並獲得本校國際事務處的直接支援。',
        'hero_btn_start': '開始使用',
        'hero_btn_portal': '進入平台',
        'stat_students': '活躍學生',
        'stat_jobs': '簽證友善職缺',
        'stat_companies': '合作企業',
        'stat_rate': '就業媒合率',
        'features_title': '三方整合解決方案',
        'features_desc': '直接連結學生、本校國際事務處與企業的協同合作平台。',
        'feature_student_title': '針對學生',
        'feature_student_desc': '尋找標註清晰工作許可及簽證類型的實習或全職工作。建立您的專業檔案並直接向本校國際事務處申請身分驗證。',
        'feature_school_title': '針對中科大管理員',
        'feature_school_desc': '驗證國際學生的居留與工作權狀態、管理檔案，並在整合式儀表板上監控學生就業指標。',
        'feature_company_title': '針對企業',
        'feature_company_desc': '發布職缺、指定簽證與工作許可贊助政策（工作許可證、學生工作許可），並篩選已通過大學驗證的候選人。',
        'footer_text': '© 2026 國立臺中科技大學 NTCUST UniBridge. 專為簡化本校國際學生就業與行政流程而設計。',

        // Login (login.html)
        'login_title': '歡迎回來',
        'login_subtitle': '登入以管理您的職涯或學生行政事務。',
        'lbl_email': '電子郵件地址',
        'lbl_password': '密碼',
        'lbl_phone': '聯絡電話',
        'btn_login': '登入',
        'demo_title': '一鍵測試帳號登入',
        'login_footer': '還沒有帳號嗎？',
        'link_register': '立即註冊',
        'login_success': '登入成功！',
        'login_failed': '登入失敗，請檢查您的帳號密碼。',
        
        // Demo labels
        'demo_student_label': 'Aria Wijaya (學生)',
        'demo_student_sub': '居留簽證',
        'demo_company_label': 'Budi Santoso (企業主管)',
        'demo_company_sub': 'TechCorp 人資',
        'demo_school_label': 'Dr. Sarah Adams (管理員)',
        'demo_school_sub': '中科大 國際處',

        // Register (register.html)
        'reg_title': '註冊新帳號',
        'reg_subtitle': '加入中科大 UniBridge 網絡開始建立連結。',
        'lbl_fullname': '姓名',
        'lbl_role': '註冊身分',
        'opt_student': '國際學生',
        'opt_company': '企業代表',
        'lbl_university': '就讀學校 / 大學',
        'placeholder_uni': '國立臺中科技大學 (NTCUST)',
        'lbl_student_card': '學生證 / 在學證明連結 (URL)',
        'lbl_major': '就讀科系',
        'lbl_visa': '目前簽證類型',
        'lbl_grad': '預計畢業日期',
        'lbl_comp_name': '企業名稱',
        'lbl_position': '您的職稱 / 職位',
        'btn_register': '立即註冊',
        'reg_footer': '已經有帳號了？',
        'link_login': '按此登入',
        'reg_success': '註冊成功！正在導向登入頁面...',

        // Visa Option translations
        'visa_resident': '居留簽證 (就學)',
        'visa_visitor': '停留簽證 (研習/就學)',
        'visa_work_permit': '學生工作許可證',
        'visa_post_grad': '畢業留臺覓職外僑居留證',
        'visa_other': '其他 / 無',
        
        'view_student_id': '檢視學生證 ↗',
        'no_student_id': '未提供學生證',

        // Login Pending / Approval Errors
        'ERR_PENDING_STUDENT': '您的學生帳號正在等待學校管理員驗證，通過後方可登入。',
        'ERR_PENDING_COMPANY': '您的企業帳號正在等待學校管理員審核，通過後方可登入。',
        'ERR_MISSING_JOB_ID': '職缺 ID 為必填。',
        'ERR_JOB_NOT_FOUND': '找不到該職缺。',
        'ERR_DUPLICATE_APPLICATION': '您先前已經投遞過此職缺。',
        'ERR_MISSING_CV': '請提供線上履歷/CV 連結，或在個人檔案中上傳。',
        'ERR_MISSING_WORK_PERMIT': '請提供工作許可證連結，或在個人檔案中上傳。',
        'ERR_INTERNAL_SERVER': '伺服器內部錯誤，請稍後再試。',
        'btn_cancel': '取消',

        'lbl_work_permit_url': '工作許可證連結 (Google Drive/Dropbox 連結)',
        'lbl_upload_file': '或上傳檔案：',
        'lbl_uploading': '上傳中...',
        'lbl_upload_success': '上傳成功！',
        'lbl_upload_failed': '上傳失敗。',

        // Policy Option translations
        'policy_sp_work': '協助申請工作許可證 (評點制/一般聘僱)',
        'policy_student_work': '接受學生工作許可證 (實習/兼職)',
        'policy_no_sp': '無需協助申請 (已具備工作權)',

        // Student Dashboard (student/dashboard.html)
        'stud_dash_subtitle': '追蹤您的求職進度與工作許可狀態。',
        'verified_status': '✓ 國際處已驗證',
        'pending_status': '⚠️ 等待國際處驗證中',
        'warning_verification': '<strong>通知：</strong> 您的個人檔案尚未通過本校國際事務處驗證。企業仍可看到您的申請，但通過驗證可增加額外的誠信度。',
        'metric_total_apps': '投遞履歷總數',
        'metric_shortlisted': '被列入候選',
        'metric_hired': '成功錄取',
        'recent_apps': '最新申請進度',
        'th_job': '職缺名稱',
        'th_company': '公司名稱',
        'th_applied_date': '投遞日期',
        'th_posted_date': '發布日期',
        'th_visa': '工作許可政策',
        'th_status': '申請狀態',
        'no_apps_yet': '您目前尚未投遞任何職缺。',
        'history_title': '申請記錄',
        'lbl_filter_time': '時間範圍：',
        'opt_all_time': '全部時間',
        'opt_last_7': '最近 7 天',
        'opt_last_30': '最近 30 天',
        'time_just_now': '剛剛',
        'time_minutes_ago': '{} 分鐘前',
        'time_hours_ago': '{} 小時前',
        'time_yesterday': '昨天',
        'time_days_ago': '{} 天前',
        'time_weeks_ago': '{} 週前',
        'time_months_ago': '{} 個月前',

        // Student Profile (student/profile.html)
        'profile_title': '個人檔案',
        'profile_subtitle': '完善您的學術與簽證資訊，以便學校驗證並吸引企業關注。',
        'lbl_cv': '線上履歷 / CV 連結',
        'lbl_cv_help': '請提供公開的 Google Drive 或 Dropbox 連結。請確保權限設定為「知道連結的人均可檢視」。',
        'lbl_wp_help': '請提供公開的工作許可證文件連結。請確保權限設定為「知道連結的人均可檢視」。',
        'lbl_skills': '專業技能（以英文逗號分隔）',
        'lbl_bio': '簡短自我介紹',
        'btn_save': '儲存變更',
        'profile_success': '個人檔案已成功更新！',

        // Student Jobs (student/jobs.html)
        'jobs_title': '尋找工作',
        'jobs_subtitle': '探索支援工作許可與簽證贊助的職涯機會。',
        'search_placeholder': '輸入關鍵字搜尋職缺、地點或公司...',
        'all_visas': '所有簽證與贊助類型',
        'btn_filter': '篩選',
        'jobs_loading': '正在載入職缺列表...',
        'no_jobs_found': '找不到符合您條件的職缺。',
        'select_job_prompt': '請點擊左側的職缺查看詳細描述並進行申請。',
        'job_salary_title': '薪資資訊',
        'job_desc_title': '工作描述',
        'about_comp_title': '關於企業',
        'visit_web': '造訪官網',
        'app_sent_btn': '✓ 履歷已投遞',
        'apply_now_btn': '立即投遞履歷',
        'modal_apply_desc': '撰寫簡短的自我推薦信。請確認並附上您的履歷與工作許可證檔案。',
        'lbl_cover_letter': '自我推薦信 / Cover Letter',
        'btn_submit_app': '發送申請',
        'app_success': '成功投遞履歷！',
        'lbl_job_type': '工作類型',
        'opt_all_types': '所有工作類型',
        'opt_full_time': '全職',
        'opt_internship': '實習',
        'opt_part_time': '兼職',
        'lbl_lang_req': '語言要求',
        'opt_all_langs': '所有語言要求',
        'lang_both': '華語與英文',
        'lang_english': '僅限英文',
        'lang_mandarin': '僅限華語',
        'lang_none': '無特定語言要求',
        'menu_interviews': '面試排程',
        'lbl_interviews_upcoming': '即將進行的面試',
        'lbl_interview_details': '面試詳細資訊',
        'lbl_interview_datetime': '面試日期與時間',
        'lbl_interview_location': '面試地點 / 線上連結',
        'lbl_interview_notes': '注意事項 / 說明',
        'btn_schedule_interview': '安排面試',
        'btn_reschedule': '調整時間',
        'btn_cancel_interview': '取消面試',
        'status_pending': '待確認',
        'status_shortlisted': '候選中',
        'status_hired': '已錄取',
        'status_rejected': '已婉拒',
        'status_fired': '已解僱',
        'status_accepted': '已接受',
        'status_declined': '已拒絕',
        'no_interviews_yet': '目前尚未安排任何面試。',
        'lbl_accept': '接受面試',
        'lbl_decline': '拒絕面試',
        'lbl_decline_interview': '拒絕面試並提議新時間',
        'decline_modal_help': '您正在拒絕此面試邀請。您可以選擇提議新的面試日期與時間，並附上簡短說明或理由。',
        'lbl_suggest_datetime': '建議面試日期與時間（選填）',
        'lbl_decline_reason': '說明 / 理由（選填）',
        'btn_decline_only': '僅拒絕',
        'btn_submit_reschedule': '送出建議時間',
        'lbl_industry': '對應產業/學院',
        'opt_select_industry': '請選擇對應產業/學院',
        'opt_all_industries': '所有產業/學院',
        'ind_business': '商學院',
        'ind_design': '設計學院',
        'ind_info_dist': '資訊與流通學院',
        'ind_smart_industry': '智慧產業學院',
        'ind_languages': '語文學院',
        'ind_nursing_health': '中護健康學院',

        // Company Dashboard (company/dashboard.html)
        'comp_dash_subtitle': '管理您的國際人才招聘與發布的職缺。',
        'metric_active_jobs': '發布中的職缺',
        'metric_incoming_apps': '收到的申請總數',
        'recent_applicants': '最新求職候選人',
        'th_applicant': '求職者',
        'th_cv': '履歷檔案',
        'th_action': '招聘操作',
        'no_applicants_yet': '目前尚未收到任何學生的求職申請。',

        // Company Profile (company/profile.html)
        'comp_profile_title': '企業資訊',
        'comp_profile_subtitle': '管理您企業的公開資訊，在國際人才面前展現專業形象。',
        'lbl_web': '企業官網',
        'lbl_logo': 'Logo 圖片網址',
        'lbl_comp_bio': '企業簡介 / Bio',
        'menu_employees': '已錄取員工',
        'employees_title': '已錄取員工',
        'employees_subtitle': '查看並管理貴公司已成功錄取的國際學生。',
        'no_employees_yet': '目前尚未有已錄取的員工。',
        'th_hired_date': '錄取日期',

        // Company Jobs (company/jobs.html)
        'comp_jobs_title': '管理職缺',
        'comp_jobs_subtitle': '新增、編輯與監控您公司發布的職缺列表。',
        'btn_post_job': '＋ 發布新職缺',
        'th_applicants_count': '申請人數',
        'no_company_jobs': '您目前尚未發布任何職缺。點擊「發布新職缺」來建立您的第一個職缺。',
        'modal_create_job': '發布新職缺',
        'modal_edit_job': '編輯職缺資訊',
        'lbl_job_title': '職缺名稱',
        'lbl_location': '工作地點',
        'lbl_salary': '薪資報酬 / 月薪',
        'lbl_visa_policy': '工作許可政策',
        'lbl_job_desc': '工作描述與職缺要求',
        'btn_delete': '刪除',
        'btn_edit': '編輯',

        // Company Applicants (company/applicants.html)
        'applicants_title': '求職申請列表',
        'applicants_subtitle': '審查求職學生檔案、簽證類型，並進行招聘狀態管理。',

        // School Admin Dashboard (school/dashboard.html)
        'school_dash_title': '中科大 國際事務處',
        'school_dash_subtitle': '驗證學生的工作許可與身分文件，並監控就業統計指標。',
        'metric_students': '學生總數',
        'metric_verified_students': '已驗證學生數',
        'metric_partners': '合作企業數',
        'verification_queue': '待驗證學生佇列',
        'no_pending_students': '✓ 目前所有國際學生的身分皆已完成驗證。',
        'btn_verify_now': '✓ 立即驗證',
        'fired_students_title': '解僱記錄',
        'fired_students_subtitle': '追蹤被合作企業終止實習或解僱的國際學生記錄。',

        // School Admin Students (school/students.html)
        'manage_students_title': '中科大 國際學生身分管理',
        'manage_students_subtitle': '審查並驗證學生的學術與居留文件，以核准學生工作許可申請。',
        'btn_revoke_verif': '撤銷驗證',
        'th_placement': '實習錄取公司',
        'btn_view_apps': '📋 檢視申請記錄',
        'no_apps_student': '此學生目前尚未投遞任何職缺。',

        // School Admin Companies (school/companies.html)
        'manage_companies_title': '管理合作企業',
        'manage_companies_subtitle': '監控註冊的雇主並管理合作關係狀態。',
        'th_contact_hr': '人資聯絡人',
        'th_contact_email': '聯絡信箱',
        'th_web': '官方網站',
        'th_status_acc': '帳號狀態',
        'btn_block_partner': '刪除企業',
        'btn_view_jobs': '💼 檢視職缺',

        // School Admin Stats (school/statistics.html)
        'stats_title': '就業統計與報告',
        'stats_subtitle': '監控關鍵就業指標、簽證類型分布以及國際學生的媒合率。',
        'metric_verify_rate': '學生檔案驗證率',
        'chart_status_title': '國際學生求職狀態分布',
        'chart_visa_title': '雇主工作許可政策政策分布',
        'btn_close_job': '關閉職缺',
        'btn_reopen_job': '重新開啟',
        'status_active': '開放中',
        'status_closed': '已關閉',
        'ERR_JOB_CLOSED': '此職缺已關閉，不再接受新申請。',
        'theme_dark': '深色模式',
        'theme_light': '淺色模式',
        'nav_notifications': '通知消息',
        'notif_title': '通知中心',
        'notif_empty': '目前沒有新通知。',
        'btn_clear_all': '清除全部',
        'btn_mark_read': '全部標記已讀'
    }
};

// Fungsi utama untuk menerjemahkan halaman
function translatePage() {
    // Ambil bahasa saat ini (default: en)
    const currentLang = localStorage.getItem('lang') || 'en';
    
    // Cari semua elemen dengan atribut data-i18n
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) {
            // Jika elemen adalah input dengan placeholder, terjemahkan placeholdernya
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = TRANSLATIONS[currentLang][key];
            } else {
                // Terjemahkan textContent / HTML
                el.innerHTML = TRANSLATIONS[currentLang][key];
            }
        }
    });
}

// Setup theme immediately on script load to prevent white flash
function setupTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}
setupTheme();

// Menyisipkan dropdown bahasa secara dinamis ke navbar (jika ada) atau sidebar
function injectLanguageSwitcher() {
    const currentLang = localStorage.getItem('lang') || 'en';
    const navLinks = document.querySelector('.nav-links');
    const sidebarFooter = document.querySelector('.sidebar-footer');
    
    if (navLinks) {
        // Halaman publik: masukkan di sebelah tombol-tombol navbar
        const select = document.createElement('select');
        select.id = 'lang-select';
        select.className = 'nav-select';
        
        select.innerHTML = `
            <option value="en" ${currentLang === 'en' ? 'selected' : ''}>EN</option>
            <option value="zh-TW" ${currentLang === 'zh-TW' ? 'selected' : ''}>繁中</option>
        `;
        
        navLinks.appendChild(select);
    } else if (sidebarFooter) {
        // Halaman dashboard: masukkan di sidebar footer (di atas tombol logout)
        const wrapper = document.createElement('div');
        wrapper.id = 'lang-switcher-wrapper';
        wrapper.style.marginBottom = '15px';
        wrapper.style.display = 'flex';
        wrapper.style.flexDirection = 'column';
        wrapper.style.gap = '6px';
        
        const label = document.createElement('label');
        label.style.fontSize = '0.7rem';
        label.style.fontWeight = '700';
        label.style.color = 'var(--text-muted)';
        label.style.textTransform = 'uppercase';
        label.style.letterSpacing = '0.5px';
        label.textContent = currentLang === 'zh-TW' ? '語言 / Language' : 'Language / 語言';
        
        const select = document.createElement('select');
        select.id = 'lang-select';
        select.className = 'form-control';
        select.style.width = '100%';
        select.style.cursor = 'pointer';
        
        select.innerHTML = `
            <option value="en" ${currentLang === 'en' ? 'selected' : ''}>English</option>
            <option value="zh-TW" ${currentLang === 'zh-TW' ? 'selected' : ''}>繁體中文 (台灣)</option>
        `;
        
        wrapper.appendChild(label);
        wrapper.appendChild(select);
        sidebarFooter.insertBefore(wrapper, sidebarFooter.firstChild);

        // Update label bahasa jika berubah
        document.addEventListener('languageChanged', (e) => {
            label.textContent = e.detail === 'zh-TW' ? '語言 / Language' : 'Language / 語言';
        });
    } else {
        return;
    }
    
    // Event listener untuk perubahan bahasa
    const langSelect = document.getElementById('lang-select');
    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            localStorage.setItem('lang', e.target.value);
            translatePage();
            
            // Custom event so specific pages can redraw dynamically loaded tables/content
            document.dispatchEvent(new CustomEvent('languageChanged', { detail: e.target.value }));
        });
    }
}

// Menyisipkan tombol mode gelap secara dinamis
function injectThemeSwitcher() {
    const currentLang = localStorage.getItem('lang') || 'en';
    const navLinks = document.querySelector('.nav-links');
    const sidebarFooter = document.querySelector('.sidebar-footer');
    
    const theme = localStorage.getItem('theme') || 'light';
    
    const themeBtn = document.createElement('button');
    themeBtn.id = 'theme-toggle-btn';
    themeBtn.className = 'btn btn-outline';
    themeBtn.style.padding = '8px 12px';
    themeBtn.style.fontSize = '0.85rem';
    themeBtn.style.cursor = 'pointer';
    themeBtn.style.display = 'flex';
    themeBtn.style.alignItems = 'center';
    themeBtn.style.justifyContent = 'center';
    themeBtn.style.gap = '8px';
    themeBtn.style.width = '100%';
    themeBtn.style.marginTop = '10px';
    themeBtn.style.marginBottom = '15px';
    
    const updateBtnUI = (currentTheme) => {
        const trans = TRANSLATIONS[localStorage.getItem('lang') || 'en'] || {};
        if (currentTheme === 'dark') {
            themeBtn.innerHTML = `☀️ <span>${trans.theme_light || 'Light Mode'}</span>`;
        } else {
            themeBtn.innerHTML = `🌙 <span>${trans.theme_dark || 'Dark Mode'}</span>`;
        }
    };
    updateBtnUI(theme);
    
    themeBtn.addEventListener('click', () => {
        const currentTheme = localStorage.getItem('theme') || 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
        updateBtnUI(newTheme);
    });

    if (sidebarFooter) {
        // Masukkan di bawah language switcher (di atas tombol logout)
        const langWrapper = document.getElementById('lang-switcher-wrapper');
        if (langWrapper) {
            langWrapper.after(themeBtn);
        } else {
            sidebarFooter.insertBefore(themeBtn, sidebarFooter.firstChild);
        }
    } else if (navLinks) {
        themeBtn.style.width = 'auto';
        themeBtn.style.marginTop = '0';
        themeBtn.style.marginBottom = '0';
        themeBtn.style.marginLeft = '10px';
        navLinks.appendChild(themeBtn);
    }

    document.addEventListener('languageChanged', () => {
        const currentTheme = localStorage.getItem('theme') || 'light';
        updateBtnUI(currentTheme);
    });
}

// Fungsi untuk mengurutkan menu sidebar berdasarkan prioritas logika tiap role
function sortSidebarMenu() {
    const sidebarMenu = document.querySelector('.sidebar-menu');
    if (!sidebarMenu) return;
    
    const userString = localStorage.getItem('user');
    if (!userString) return;
    
    let role = '';
    try {
        const user = JSON.parse(userString);
        role = user.role;
    } catch(e) {
        return;
    }
    
    const items = Array.from(sidebarMenu.children);
    let priorityMap = {};
    
    if (role === 'student') {
        priorityMap = {
            'notif-bell-menu-item': 0,
            'dashboard.html': 1,
            'jobs.html': 2,
            'applications.html': 3,
            'profile.html': 4
        };
    } else if (role === 'company') {
        priorityMap = {
            'notif-bell-menu-item': 0,
            'dashboard.html': 1,
            'applicants.html': 2,
            'jobs.html': 3,
            'employees.html': 4,
            'profile.html': 5
        };
    } else if (role === 'school') {
        priorityMap = {
            'notif-bell-menu-item': 0,
            'dashboard.html': 1,
            'students.html': 2,
            'companies.html': 3,
            'fired.html': 4,
            'statistics.html': 5
        };
    } else {
        return;
    }
    
    // Filter out profile.html from sidebar items for student and company roles
    let filteredItems = items;
    if (role === 'student' || role === 'company') {
        filteredItems = items.filter(item => {
            const link = item.querySelector('a');
            if (link && link.getAttribute('href') === 'profile.html') {
                item.remove(); // Remove from DOM
                return false;  // Exclude from sorting
            }
            return true;
        });
    }
    
    filteredItems.sort((a, b) => {
        const linkA = a.querySelector('a');
        const linkB = b.querySelector('a');
        if (!linkA || !linkB) return 0;
        
        const idA = linkA.id;
        const idB = linkB.id;
        const hrefA = linkA.getAttribute('href') || '';
        const hrefB = linkB.getAttribute('href') || '';
        
        let weightA = 99;
        let weightB = 99;
        
        if (idA === 'notif-bell-menu-item') {
            weightA = 0;
        } else {
            Object.keys(priorityMap).forEach(key => {
                if (hrefA.endsWith(key)) weightA = priorityMap[key];
            });
        }
        
        if (idB === 'notif-bell-menu-item') {
            weightB = 0;
        } else {
            Object.keys(priorityMap).forEach(key => {
                if (hrefB.endsWith(key)) weightB = priorityMap[key];
            });
        }
        
        return weightA - weightB;
    });
    
    // Re-append to order them in DOM without destroying event listeners
    filteredItems.forEach(item => sidebarMenu.appendChild(item));

    // Bind profile click on sidebar user info card for student and company roles
    const sidebarUser = document.querySelector('.sidebar-user');
    if (sidebarUser && (role === 'student' || role === 'company')) {
        sidebarUser.style.cursor = 'pointer';
        sidebarUser.style.transition = 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)';
        
        // Remove existing listener reference if any, and add new ones
        sidebarUser.onmouseenter = () => {
            sidebarUser.style.backgroundColor = 'var(--primary-light)';
            sidebarUser.style.borderColor = 'var(--primary)';
            sidebarUser.style.transform = 'translateY(-1.5px)';
            sidebarUser.style.boxShadow = '0 4px 12px rgba(0, 80, 157, 0.06)';
        };
        sidebarUser.onmouseleave = () => {
            sidebarUser.style.backgroundColor = '';
            sidebarUser.style.borderColor = '';
            sidebarUser.style.transform = 'none';
            sidebarUser.style.boxShadow = 'none';
        };
        sidebarUser.onclick = () => {
            const currentPath = window.location.pathname;
            const prefix = currentPath.includes('/student/') || currentPath.includes('/company/') ? '' : `${role}/`;
            window.location.href = `${prefix}profile.html`;
        };
    }
}

// Mengatur Notifikasi Real-time
async function setupNotifications() {
    const currentLang = localStorage.getItem('lang') || 'en';
    const userString = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    // Hanya muat jika user sudah login
    if (!token || !userString) return;
    
    const sidebarMenu = document.querySelector('.sidebar-menu');
    if (sidebarMenu && !document.getElementById('notif-bell-menu-item')) {
        const li = document.createElement('li');
        li.innerHTML = `
            <a href="#" class="menu-item" id="notif-bell-menu-item" style="position: relative; display: flex; align-items: center; gap: 10px;">
                <span class="notif-icon">🔔</span>
                <span data-i18n="nav_notifications">${TRANSLATIONS[currentLang]?.nav_notifications || 'Notifications'}</span>
                <span id="notif-badge-count" style="display: none; background: var(--danger); color: white; border-radius: 50%; font-size: 0.7rem; padding: 2px 6px; position: absolute; right: 20px; font-weight: bold; border: 1.5px solid var(--background);">0</span>
            </a>
        `;
        sidebarMenu.insertBefore(li, sidebarMenu.firstChild);
        
        const notifLink = li.querySelector('a');
        notifLink.addEventListener('click', (e) => {
            e.preventDefault();
            window.openNotificationsModal();
        });
    }

    sortSidebarMenu();

    // Suntikkan modal notifikasi ke body jika belum ada
    if (!document.getElementById('notifications-modal')) {
        const modalDiv = document.createElement('div');
        modalDiv.className = 'modal';
        modalDiv.id = 'notifications-modal';
        modalDiv.style.zIndex = '9999';
        modalDiv.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3 data-i18n="notif_title" style="font-weight: 700;">${TRANSLATIONS[currentLang]?.notif_title || 'Notifications Center'}</h3>
                    <button class="modal-close" onclick="window.closeNotificationsModal()">&times;</button>
                </div>
                <div class="modal-body" id="notifications-list-container" style="max-height: 400px; overflow-y: auto; padding: 15px 0; display: flex; flex-direction: column; gap: 10px;">
                    <div style="text-align: center; color: var(--text-muted); padding: 20px;">Loading notifications...</div>
                </div>
                <div class="modal-footer" style="display: flex; justify-content: space-between; gap: 10px;">
                    <button class="btn btn-secondary" onclick="window.clearAllNotifications()" data-i18n="btn_clear_all">${TRANSLATIONS[currentLang]?.btn_clear_all || 'Clear All'}</button>
                    <button class="btn btn-primary" onclick="window.markAllNotificationsRead()" data-i18n="btn_mark_read">${TRANSLATIONS[currentLang]?.btn_mark_read || 'Mark All Read'}</button>
                </div>
            </div>
        `;
        document.body.appendChild(modalDiv);
    }
    
    // Ambil data pertama
    await fetchNotificationsCount();
    
    // Pooling notifikasi setiap 8 detik untuk kesan real-time
    setInterval(fetchNotificationsCount, 8000);
}

async function fetchNotificationsCount() {
    if (!window.API) return;
    const res = await window.API.getNotifications();
    if (res && res.success) {
        const unreadCount = res.notifications.filter(n => !n.read).length;
        const badge = document.getElementById('notif-badge-count');
        if (badge) {
            if (unreadCount > 0) {
                badge.textContent = unreadCount;
                badge.style.display = 'inline-block';
            } else {
                badge.style.display = 'none';
            }
        }
    }
}

window.openNotificationsModal = async function() {
    const modal = document.getElementById('notifications-modal');
    if (!modal) return;
    
    modal.classList.add('active');
    
    const container = document.getElementById('notifications-list-container');
    if (!container) return;
    
    const currentLang = localStorage.getItem('lang') || 'en';
    const trans = TRANSLATIONS[currentLang] || {};
    
    const res = await window.API.getNotifications();
    if (res && res.success) {
        const notifications = res.notifications;
        if (notifications.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; color: var(--text-muted); padding: 30px; font-style: italic;" data-i18n="notif_empty">
                    ${trans.notif_empty || 'No new notifications.'}
                </div>
            `;
        } else {
            container.innerHTML = notifications.map(n => {
                const relativeTime = window.getRelativeTime(n.created_at, currentLang);
                
                let parsedTitle = n.title;
                let parsedMessage = n.message;
                
                try {
                    const titleObj = JSON.parse(n.title);
                    parsedTitle = titleObj[currentLang] || titleObj['en'] || n.title;
                } catch (e) {}
                
                try {
                    const messageObj = JSON.parse(n.message);
                    parsedMessage = messageObj[currentLang] || messageObj['en'] || n.message;
                } catch (e) {}

                const titleEscaped = parsedTitle.replace(/'/g, "\\'").replace(/"/g, '\\"');
                const messageEscaped = parsedMessage.replace(/'/g, "\\'").replace(/"/g, '\\"');
                
                return `
                    <div class="notification-item ${n.read ? 'read' : 'unread'}" 
                         onclick="window.handleNotificationClick(event, ${n.id}, '${titleEscaped}', '${messageEscaped}', ${n.read})"
                         style="padding: 14px 16px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: ${n.read ? 'transparent' : 'var(--primary-light)'}; position: relative; transition: var(--transition); display: flex; flex-direction: column; gap: 4px; cursor: pointer;">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 15px;">
                            <strong style="font-size: 0.9rem; color: var(--text-main); font-weight: 700;">${parsedTitle}</strong>
                            <button class="delete-notif-btn" onclick="window.deleteNotification(event, ${n.id})" style="background: none; border: none; font-size: 1.25rem; cursor: pointer; color: var(--text-muted); line-height: 1; transition: var(--transition); padding: 0 4px;">&times;</button>
                        </div>
                        <div style="font-size: 0.8rem; color: var(--text-muted); white-space: pre-line; line-height: 1.45;">${parsedMessage}</div>
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 0.7rem; color: var(--text-muted);">
                            <span>🕒 ${relativeTime}</span>
                            ${!n.read ? `<span style="color: var(--primary); font-weight: 600; display: inline-flex; align-items: center; gap: 2px;">🔵 ${currentLang === 'zh-TW' ? '未讀 (點擊讀取)' : 'Unread (Click to read)'}</span>` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }
    } else {
        container.innerHTML = `
            <div style="text-align: center; color: var(--text-danger); padding: 20px;">
                Failed to load notifications.
            </div>
        `;
    }
};

window.closeNotificationsModal = function() {
    const modal = document.getElementById('notifications-modal');
    if (modal) {
        modal.classList.remove('active');
    }
};

window.markSingleRead = async function(e, id) {
    if (e) e.stopPropagation();
    if (!window.API) return;
    const res = await window.API.markNotificationSingleRead(id);
    if (res && res.success) {
        fetchNotificationsCount();
        openNotificationsModal(); // refresh list
    }
};

window.handleNotificationClick = async function(e, id, title, message, isRead) {
    if (e && e.target.classList.contains('delete-notif-btn')) return;
    
    // Mark as read if it is currently unread
    if (!isRead && window.API) {
        await window.API.markNotificationSingleRead(id);
    }
    
    // Determine redirect path based on user role and content
    const userString = localStorage.getItem('user');
    if (userString) {
        const user = JSON.parse(userString);
        const role = user.role;
        const msgLower = (message || '').toLowerCase();
        const titleLower = (title || '').toLowerCase();
        
        let targetUrl = '';
        if (role === 'student') {
            if (msgLower.includes('wawancara') || msgLower.includes('interview') || titleLower.includes('wawancara') || titleLower.includes('interview')) {
                targetUrl = 'dashboard.html';
            } else {
                targetUrl = 'applications.html';
            }
        } else if (role === 'company') {
            if (msgLower.includes('wawancara') || msgLower.includes('interview') || titleLower.includes('wawancara') || titleLower.includes('interview')) {
                targetUrl = 'dashboard.html';
            } else {
                targetUrl = 'applicants.html';
            }
        } else if (role === 'school') {
            if (msgLower.includes('partner') || msgLower.includes('perusahaan') || msgLower.includes('company')) {
                targetUrl = 'companies.html';
            } else {
                targetUrl = 'students.html';
            }
        }
        
        if (targetUrl) {
            const currentPath = window.location.pathname;
            if (currentPath.endsWith(targetUrl) || (targetUrl === 'dashboard.html' && currentPath.includes('/dashboard.html'))) {
                window.closeNotificationsModal();
                window.location.reload();
            } else {
                // Determine path direction
                const prefix = currentPath.includes('/student/') || currentPath.includes('/company/') || currentPath.includes('/school/') ? '' : `${role}/`;
                window.location.href = `${prefix}${targetUrl}`;
            }
            return;
        }
    }
    
    window.closeNotificationsModal();
    window.location.reload();
};

window.deleteNotification = async function(e, id) {
    if (e) e.stopPropagation();
    if (!window.API) return;
    const res = await window.API.deleteNotification(id);
    if (res && res.success) {
        fetchNotificationsCount();
        openNotificationsModal(); // refresh list
    }
};

window.clearAllNotifications = async function() {
    if (!window.API) return;
    const currentLang = localStorage.getItem('lang') || 'en';
    const confirmMsg = currentLang === 'zh-TW' ? '確定要清除所有通知嗎？' : 'Are you sure you want to clear all notifications?';
    if (confirm(confirmMsg)) {
        const res = await window.API.clearAllNotifications();
        if (res && res.success) {
            fetchNotificationsCount();
            openNotificationsModal(); // refresh list
        }
    }
};

window.markAllNotificationsRead = async function() {
    if (!window.API) return;
    const res = await window.API.markNotificationsRead();
    if (res && res.success) {
        fetchNotificationsCount();
        openNotificationsModal(); // refresh list
    }
};

// Inisialisasi saat DOM selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
    // Suntikkan dropdown bahasa
    injectLanguageSwitcher();
    // Suntikkan toggle Mode Gelap
    injectThemeSwitcher();
    // Inisialisasi notifikasi
    setupNotifications();
    // Terjemahkan halaman
    translatePage();
});

window.translatePage = translatePage;
window.TRANSLATIONS = TRANSLATIONS;

// Global Document Preview modal handlers
window.openDocumentPreview = function(url, title) {
    let modal = document.getElementById('document-preview-modal');
    const currentLang = localStorage.getItem('lang') || 'en';
    const downloadLabel = currentLang === 'zh-TW' ? '下載檔案' : 'Download';
    
    // Check if the URL points to an image file
    const urlLower = (url || '').toLowerCase();
    const isImage = urlLower.endsWith('.png') || 
                    urlLower.endsWith('.jpg') || 
                    urlLower.endsWith('.jpeg') || 
                    urlLower.endsWith('.gif') || 
                    urlLower.endsWith('.webp') ||
                    urlLower.endsWith('.svg');
    
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'document-preview-modal';
        modal.style.zIndex = '10000';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 950px; width: 92%; padding: 0; border-radius: var(--radius-md); overflow: hidden; box-shadow: var(--shadow-lg);">
                <div class="modal-header" style="padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; gap: 20px; background: #ffffff; border-bottom: 1px solid var(--border);">
                    <h3 id="document-preview-title" style="font-weight: 700; margin: 0; font-size: 1.15rem; color: var(--text-main); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1;">Document Preview</h3>
                    <div style="display: flex; align-items: center; gap: 14px;">
                        <a id="document-preview-download-btn" href="" download target="_blank" class="btn btn-primary" style="padding: 6px 14px; font-size: 0.8rem; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; text-decoration: none; border-radius: 6px;">
                            📥 <span id="document-preview-download-text">${downloadLabel}</span>
                        </a>
                        <button class="modal-close" onclick="window.closeDocumentPreview()" style="font-size: 1.8rem; line-height: 1; border: none; background: none; cursor: pointer; color: var(--text-muted); padding: 0 4px; display: flex; align-items: center; justify-content: center; transition: var(--transition);">&times;</button>
                    </div>
                </div>
                <div class="preview-modal-body" style="padding: 0; background: #525659; display: flex; justify-content: center; align-items: center; min-height: 500px; height: 78vh; position: relative; overflow: hidden;">
                    <iframe id="document-preview-iframe" class="preview-iframe" src="" style="width: 100%; height: 100%; border: none; display: block; background: #ffffff;"></iframe>
                    <div id="document-preview-image-container" style="display: none; width: 100%; height: 100%; justify-content: center; align-items: center; background: #1a1a1a; padding: 20px; box-sizing: border-box;">
                        <img id="document-preview-image" src="" style="max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 4px; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);" />
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    // Update labels and content
    document.getElementById('document-preview-title').textContent = title || (currentLang === 'zh-TW' ? '檔案預覽' : 'Document Preview');
    document.getElementById('document-preview-download-text').textContent = downloadLabel;
    
    const iframe = document.getElementById('document-preview-iframe');
    const imgContainer = document.getElementById('document-preview-image-container');
    const img = document.getElementById('document-preview-image');
    
    if (isImage) {
        // Show image mode, clear and hide iframe
        iframe.style.display = 'none';
        iframe.src = '';
        
        imgContainer.style.display = 'flex';
        img.src = url;
    } else {
        // Show iframe mode, clear and hide image container
        imgContainer.style.display = 'none';
        img.src = '';
        
        iframe.style.display = 'block';
        iframe.src = url;
    }
    
    const downloadBtn = document.getElementById('document-preview-download-btn');
    if (downloadBtn) {
        downloadBtn.href = url;
    }
    
    modal.classList.add('active');
};

window.closeDocumentPreview = function() {
    const modal = document.getElementById('document-preview-modal');
    if (modal) {
        modal.classList.remove('active');
        const iframe = document.getElementById('document-preview-iframe');
        if (iframe) iframe.src = '';
        const img = document.getElementById('document-preview-image');
        if (img) img.src = '';
    }
};

window.getGoogleCalendarUrl = function(title, scheduledAt, location, notes) {
    const startDateObj = new Date(scheduledAt);
    const start = startDateObj.toISOString().replace(/-|:|\.\d\d\d/g, "");
    const endDateObj = new Date(startDateObj.getTime() + 60 * 60 * 1000); // 1 hour duration
    const end = endDateObj.toISOString().replace(/-|:|\.\d\d\d/g, "");
    
    const details = encodeURIComponent(notes || "");
    const loc = encodeURIComponent(location || "");
    const text = encodeURIComponent(`Interview: ${title}`);
    
    return `https://www.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${start}/${end}&details=${details}&location=${loc}`;
};
