CREATE DATABASE sunbeam_course_management;

USE sunbeam_course_management;

CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    designation VARCHAR(100),
    role ENUM('ADMIN','STAFF') NOT NULL,
    status ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE'
);
INSERT INTO users
(name, email, password, phone, designation, role, status)
VALUES
('Rahul Patil', 'rahul@gmail.com', 'hashed_password1', '9876543210', 'Course Coordinator', 'ADMIN', 'ACTIVE'),
('Priya Sharma', 'priya@gmail.com', 'hashed_password2', '9876543211', 'Java Trainer', 'STAFF', 'ACTIVE'),
('Amit Shah', 'amit@gmail.com', 'hashed_password3', '9876543212', 'MERN Trainer', 'STAFF', 'ACTIVE'),
('Sneha Joshi', 'sneha@gmail.com', 'hashed_password4', '9876543213', 'Python Trainer', 'STAFF', 'ACTIVE');

CREATE TABLE courses (
    course_id INT PRIMARY KEY AUTO_INCREMENT,
    course_name VARCHAR(150) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    total_planned_hours DECIMAL(8,2),
    status ENUM('UPCOMING','ONGOING','COMPLETED','CANCELLED')
    DEFAULT 'UPCOMING'
);
INSERT INTO courses
(course_name, description, start_date, end_date, total_planned_hours, status)
VALUES
('MERN Stack', 'Full Stack Web Development', '2026-12-26', '2027-03-26', 300, 'UPCOMING'),
('Java Programming', 'Core Java and Advanced Java', '2026-12-26', '2027-02-26', 200, 'UPCOMING'),
('Python Programming', 'Python Development Course', '2026-12-26', '2027-02-26', 180, 'UPCOMING'),
('Data Science', 'Machine Learning and Data Analytics', '2027-01-05', '2027-04-05', 250, 'UPCOMING'),
('Web Development', 'HTML CSS and JavaScript', '2027-01-10', '2027-03-10', 150, 'UPCOMING');

CREATE TABLE modules (
    module_id INT PRIMARY KEY AUTO_INCREMENT,
    course_id INT NOT NULL,
    module_name VARCHAR(150) NOT NULL,
    description TEXT,
    planned_hours DECIMAL(8,2),
    status ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',

    FOREIGN KEY (course_id)
    REFERENCES courses(course_id)
);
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

CREATE TABLE schedules (
    schedule_id INT PRIMARY KEY AUTO_INCREMENT,
    course_id INT NOT NULL,
    module_id INT NOT NULL,
    staff_id INT NOT NULL,
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    session_type ENUM('THEORY','PRACTICAL') DEFAULT 'THEORY',
    topic VARCHAR(255),
    status ENUM('SCHEDULED','COMPLETED','CANCELLED')
    DEFAULT 'SCHEDULED',
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (course_id)
    REFERENCES courses(course_id),

    FOREIGN KEY (module_id)
    REFERENCES modules(module_id),

    FOREIGN KEY (staff_id)
    REFERENCES users(user_id),

    FOREIGN KEY (created_by)
    REFERENCES users(user_id)
);
INSERT INTO schedules
(course_id, module_id, staff_id, schedule_date,
start_time, end_time, session_type, topic, status, created_by)
VALUES
(1, 1, 3, '2026-12-26', '10:00:00', '12:00:00', 'THEORY', 'HTML Introduction', 'SCHEDULED', 1),

(1, 2, 3, '2026-12-27', '10:00:00', '12:00:00', 'PRACTICAL', 'JavaScript Basics', 'SCHEDULED', 1),

(2, 6, 2, '2026-12-26', '14:00:00', '16:00:00', 'THEORY', 'Core Java Introduction', 'SCHEDULED', 1);

CREATE TABLE teaching_logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    schedule_id INT NOT NULL,
    staff_id INT NOT NULL,
    topics_covered TEXT,
    actual_start_time TIME,
    actual_end_time TIME,
    hours_completed DECIMAL(5,2),
    remarks TEXT,
    status ENUM('PENDING','APPROVED','REJECTED')
    DEFAULT 'PENDING',
    reviewed_by INT,
    rejection_reason TEXT,
    reviewed_at TIMESTAMP NULL DEFAULT NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (schedule_id)
    REFERENCES schedules(schedule_id),

    FOREIGN KEY (staff_id)
    REFERENCES users(user_id),

    FOREIGN KEY (reviewed_by)
    REFERENCES users(user_id)
);
INSERT INTO teaching_logs
(schedule_id, staff_id, topics_covered,
actual_start_time, actual_end_time,
hours_completed, remarks, status)
VALUES
(1, 3, 'HTML Introduction and Tags',
'10:00:00', '12:00:00', 2.00,
'Completed successfully', 'PENDING'),

(2, 3, 'JavaScript Variables and Functions',
'10:00:00', '12:00:00', 2.00,
'Practical completed', 'PENDING'),

(3, 2, 'Introduction to Java',
'14:00:00', '16:00:00', 2.00,
'All topics covered', 'PENDING');

USE sunbeam_course_management;

SHOW TABLES;

DESC users;
DESC courses;
DESC modules;
DESC schedules;
DESC teaching_logs;

SELECT * FROM users WHERE role = 'STAFF';