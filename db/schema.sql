-- Drop tables if they exist to start fresh (useful for setup/testing)
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS interviews CASCADE;
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS jobs CASCADE;
DROP TABLE IF EXISTS company_profiles CASCADE;
DROP TABLE IF EXISTS student_profiles CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'company', 'school')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Student Profiles table
CREATE TABLE student_profiles (
    user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    university VARCHAR(255) DEFAULT '',
    major VARCHAR(255) DEFAULT '',
    visa_type VARCHAR(100) DEFAULT '',
    graduation_date DATE,
    skills TEXT DEFAULT '',
    bio TEXT DEFAULT '',
    cv_url TEXT DEFAULT '',
    work_permit_url TEXT DEFAULT '',
    student_card_url TEXT DEFAULT '',
    phone VARCHAR(50) DEFAULT '',
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Company Profiles table
CREATE TABLE company_profiles (
    user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    position VARCHAR(255) DEFAULT '',
    industry VARCHAR(100) DEFAULT '',
    bio TEXT DEFAULT '',
    logo_url TEXT DEFAULT '',
    website VARCHAR(255) DEFAULT '',
    phone VARCHAR(50) DEFAULT '',
    approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Jobs table
CREATE TABLE jobs (
    id SERIAL PRIMARY KEY,
    company_id INT REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    salary VARCHAR(100) NOT NULL,
    visa_status VARCHAR(100) NOT NULL, -- e.g., OPT/CPT friendly, H-1B Sponsorship, etc.
    job_type VARCHAR(50) DEFAULT 'Full-time',
    language_requirement VARCHAR(100) DEFAULT 'No Requirement',
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'closed')),
    posted_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Applications table
CREATE TABLE applications (
    id SERIAL PRIMARY KEY,
    job_id INT REFERENCES jobs(id) ON DELETE CASCADE,
    student_id INT REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'shortlisted', 'hired', 'rejected', 'fired')),
    applied_date DATE DEFAULT CURRENT_DATE,
    cover_letter TEXT,
    work_permit_url TEXT DEFAULT '',
    cv_url TEXT DEFAULT '',
    termination_reason TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Interviews table
CREATE TABLE interviews (
    id SERIAL PRIMARY KEY,
    application_id INT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMP NOT NULL,
    location VARCHAR(255) NOT NULL,
    notes TEXT DEFAULT '',
    status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Accepted', 'Declined')),
    suggested_at TIMESTAMP DEFAULT NULL,
    student_notes TEXT DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Default Seed Data (password is bcrypt hash of 'password')
-- bcrypt hash: $2a$10$Hz09xmQ2ZA24X4HXN0EnwucfvVVSHwLQVnCTfccKCEKijlzt/n0g6
INSERT INTO users (email, password, name, role) VALUES
('student@demo.com', '$2a$10$Hz09xmQ2ZA24X4HXN0EnwucfvVVSHwLQVnCTfccKCEKijlzt/n0g6', 'Aria Wijaya', 'student'),
('school@demo.com', '$2a$10$Hz09xmQ2ZA24X4HXN0EnwucfvVVSHwLQVnCTfccKCEKijlzt/n0g6', 'Dr. Sarah Adams', 'school'),
('company@demo.com', '$2a$10$Hz09xmQ2ZA24X4HXN0EnwucfvVVSHwLQVnCTfccKCEKijlzt/n0g6', 'Budi Santoso', 'company');

-- Insert profiles
INSERT INTO student_profiles (user_id, university, major, visa_type, graduation_date, skills, bio, student_card_url, phone, verified) VALUES
(1, 'National Taichung University of Science and Technology (NTCUST)', 'Information Management', 'Resident Visa (Student)', '2027-06-15', 'HTML, CSS, JavaScript, Python', 'NTCUST international student looking for software engineer internships.', 'https://drive.google.com/file/d/1demo-student-card-ntcust/view', '+886 912 345 678', TRUE);

INSERT INTO company_profiles (user_id, company_name, position, industry, bio, website, phone, approved) VALUES
(3, 'TechCorp', 'HR Manager', 'Technology & Logistics', 'A leading international technology solutions provider.', 'https://techcorp.example.com', '04-2219-5678', TRUE);

-- Insert default jobs
INSERT INTO jobs (company_id, title, description, location, salary, visa_status, job_type, language_requirement) VALUES
(3, 'Frontend Developer Intern', 'Looking for a passionate frontend developer intern. Familiar with HTML, CSS, JavaScript. React experience is a plus. The candidate will work closely with our UI/UX designers to implement modern web interfaces.', 'Taichung (Hybrid)', 'NT$ 25,000 / month', 'Student Work Permit Friendly', 'Internship', 'English & Mandarin'),
(3, 'Software Engineer Trainee', 'Entry level software engineering position. Willing to sponsor work visa for qualified international graduates. You will be responsible for developing reliable backend services using Python or Node.js.', 'Taipei (Hybrid)', 'NT$ 45,000 / month', 'Work Permit Sponsorship', 'Full-time', 'English Only');

-- Insert initial applications
INSERT INTO applications (job_id, student_id, status, cover_letter) VALUES
(1, 1, 'pending', '我對 TechCorp 的前端實習生職位非常感興趣。我是國立臺中科技大學的國際學生，並已申請取得學生工作許可證。我具備 HTML、CSS 和 JavaScript 的開發技能，希望能有機會參與貴公司的實務專案。');
