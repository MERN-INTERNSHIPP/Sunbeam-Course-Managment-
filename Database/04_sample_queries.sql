-- =====================================================
-- Sunbeam Course Management System
-- 04_sample_queries.sql - Verification & Report Queries
-- =====================================================

USE sunbeam_course_management;

-- 1. Inspect tables and structure
SHOW TABLES;
DESC users;
DESC courses;
DESC modules;
DESC schedules;
DESC teaching_logs;

-- 2. List all active staff
SELECT user_id, name, email, phone, designation, status
FROM users
WHERE role = 'STAFF' AND status = 'ACTIVE';

-- 3. Staff dashboard: full schedule details
SELECT
    s.schedule_id,
    s.schedule_date,
    s.start_time,
    s.end_time,
    s.session_type,
    s.topic,
    s.status AS schedule_status,
    c.course_name,
    m.module_name,
    u.name AS staff_name
FROM schedules s
JOIN courses c ON s.course_id = c.course_id
JOIN modules m ON s.module_id = m.module_id
JOIN users u ON s.staff_id = u.user_id
ORDER BY s.schedule_date, s.start_time;

-- 4. Admin verification: pending teaching logs
SELECT
    tl.log_id,
    tl.schedule_id,
    s.schedule_date,
    c.course_name,
    m.module_name,
    u.name AS staff_name,
    tl.topics_covered,
    tl.actual_start_time,
    tl.actual_end_time,
    tl.hours_completed,
    tl.remarks,
    tl.status,
    tl.submitted_at
FROM teaching_logs tl
JOIN schedules s ON tl.schedule_id = s.schedule_id
JOIN courses c ON s.course_id = c.course_id
JOIN modules m ON s.module_id = m.module_id
JOIN users u ON tl.staff_id = u.user_id
WHERE tl.status = 'PENDING'
ORDER BY tl.submitted_at ASC;

-- 5. Report: staff workload summary
SELECT
    u.user_id,
    u.name AS staff_name,
    u.designation,
    COUNT(s.schedule_id) AS total_sessions_assigned,
    COUNT(tl.log_id) AS total_logs_submitted,
    COALESCE(SUM(CASE WHEN tl.status = 'APPROVED' THEN tl.hours_completed ELSE 0 END), 0) AS approved_hours,
    COALESCE(SUM(CASE WHEN tl.status = 'PENDING' THEN 1 ELSE 0 END), 0) AS pending_logs,
    COALESCE(SUM(CASE WHEN tl.status = 'REJECTED' THEN 1 ELSE 0 END), 0) AS rejected_logs
FROM users u
LEFT JOIN schedules s ON u.user_id = s.staff_id
LEFT JOIN teaching_logs tl ON s.schedule_id = tl.schedule_id
WHERE u.role = 'STAFF'
GROUP BY u.user_id, u.name, u.designation
ORDER BY u.name;

-- 6. Report: course tracking & completion
SELECT
    c.course_id,
    c.course_name,
    c.total_planned_hours,
    COALESCE(SUM(CASE WHEN tl.status = 'APPROVED' THEN tl.hours_completed ELSE 0 END), 0) AS approved_hours,
    ROUND(
        COALESCE(SUM(CASE WHEN tl.status = 'APPROVED' THEN tl.hours_completed ELSE 0 END), 0)
        / c.total_planned_hours * 100,
        2
    ) AS completion_percent,
    c.status
FROM courses c
LEFT JOIN schedules s ON c.course_id = s.course_id
LEFT JOIN teaching_logs tl ON s.schedule_id = tl.schedule_id
GROUP BY c.course_id, c.course_name, c.total_planned_hours, c.status
ORDER BY c.course_id;

-- 7. Report: module completion breakdown
SELECT
    c.course_name,
    m.module_name,
    m.planned_hours,
    COALESCE(SUM(CASE WHEN tl.status = 'APPROVED' THEN tl.hours_completed ELSE 0 END), 0) AS approved_hours,
    ROUND(
        COALESCE(SUM(CASE WHEN tl.status = 'APPROVED' THEN tl.hours_completed ELSE 0 END), 0)
        / m.planned_hours * 100,
        2
    ) AS completion_percent
FROM modules m
JOIN courses c ON m.course_id = c.course_id
LEFT JOIN schedules s ON m.module_id = s.module_id
LEFT JOIN teaching_logs tl ON s.schedule_id = tl.schedule_id
GROUP BY c.course_id, c.course_name, m.module_id, m.module_name, m.planned_hours
ORDER BY c.course_id, m.module_id;
