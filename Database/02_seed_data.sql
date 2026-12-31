-- =====================================================
-- Sunbeam Course Management System
-- 02_seed_data.sql - Sample Seed Data
-- Run AFTER 01_schema.sql
-- NOTE: Replace placeholder passwords with bcrypt hashes
--       once authentication is implemented.
-- =====================================================

USE sunbeam_course_management;

INSERT INTO users
(name, email, password, phone, designation, role, status)
VALUES
('Rahul Patil', 'rahul@gmail.com', 'hashed_password1', '9876543210', 'Course Coordinator', 'ADMIN', 'ACTIVE'),
('Priya Sharma', 'priya@gmail.com', 'hashed_password2', '9876543211', 'Java Trainer', 'STAFF', 'ACTIVE'),
('Amit Shah', 'amit@gmail.com', 'hashed_password3', '9876543212', 'MERN Trainer', 'STAFF', 'ACTIVE'),
('Sneha Joshi', 'sneha@gmail.com', 'hashed_password4', '9876543213', 'Python Trainer', 'STAFF', 'ACTIVE');

INSERT INTO courses
(course_name, description, start_date, end_date, total_planned_hours, status)
VALUES
('MERN Stack', 'Full Stack Web Development', '2026-12-26', '2027-03-26', 300, 'UPCOMING'),
('Java Programming', 'Core Java and Advanced Java', '2026-12-26', '2027-02-26', 200, 'UPCOMING'),
('Python Programming', 'Python Development Course', '2026-12-26', '2027-02-26', 180, 'UPCOMING'),
('Data Science', 'Machine Learning and Data Analytics', '2027-01-05', '2027-04-05', 250, 'UPCOMING'),
('Web Development', 'HTML CSS and JavaScript', '2027-01-10', '2027-03-10', 150, 'UPCOMING');

INSERT INTO modules
(course_id, module_name, description, planned_hours, status)
VALUES
(1, 'HTML and CSS', 'Frontend fundamentals', 40, 'ACTIVE'),
(1, 'JavaScript', 'JavaScript programming', 50, 'ACTIVE'),
(1, 'React JS', 'Frontend library', 60, 'ACTIVE'),
(1, 'Node JS', 'Backend development', 50, 'ACTIVE'),
(1, 'Express JS', 'Backend framework', 40, 'ACTIVE'),
(2, 'Core Java', 'Java fundamentals', 50, 'ACTIVE'),
(2, 'OOP Concepts', 'Object oriented programming', 30, 'ACTIVE'),
(3, 'Python Basics', 'Python fundamentals', 40, 'ACTIVE'),
(3, 'Python Libraries', 'NumPy and Pandas', 50, 'ACTIVE');

INSERT INTO schedules
(course_id, module_id, staff_id, schedule_date,
start_time, end_time, session_type, topic, status, created_by)
VALUES
(1, 1, 3, '2026-12-26', '10:00:00', '12:00:00', 'THEORY', 'HTML Introduction', 'SCHEDULED', 1),
(1, 2, 3, '2026-12-27', '10:00:00', '12:00:00', 'PRACTICAL', 'JavaScript Basics', 'SCHEDULED', 1),
(2, 6, 2, '2026-12-26', '14:00:00', '16:00:00', 'THEORY', 'Core Java Introduction', 'SCHEDULED', 1);

INSERT INTO teaching_logs
(schedule_id, staff_id, topics_covered,
actual_start_time, actual_end_time,
hours_completed, remarks, status)
VALUES
(1, 3, 'HTML Introduction and Tags', '10:00:00', '12:00:00', 2.00, 'Completed successfully', 'PENDING'),
(2, 3, 'JavaScript Variables and Functions', '10:00:00', '12:00:00', 2.00, 'Practical completed', 'PENDING'),
(3, 2, 'Introduction to Java', '14:00:00', '16:00:00', 2.00, 'All topics covered', 'PENDING');
