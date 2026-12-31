-- =====================================================
-- Sunbeam Course Management System
-- 03_migration_fix_existing_db.sql
-- Use this ONLY if you already created the OLD tables
-- and want to apply the fixed constraints without
-- dropping the database.
-- =====================================================

USE sunbeam_course_management;

ALTER TABLE courses
    MODIFY start_date DATE NOT NULL,
    MODIFY end_date DATE NOT NULL,
    MODIFY total_planned_hours DECIMAL(8,2) NOT NULL,
    ADD CONSTRAINT chk_courses_dates CHECK (end_date >= start_date),
    ADD CONSTRAINT chk_courses_hours CHECK (total_planned_hours > 0);

ALTER TABLE modules
    MODIFY planned_hours DECIMAL(8,2) NOT NULL,
    ADD CONSTRAINT uq_modules_module_course UNIQUE (module_id, course_id),
    ADD CONSTRAINT chk_modules_hours CHECK (planned_hours > 0);

ALTER TABLE schedules
    MODIFY session_type ENUM('THEORY','PRACTICAL') NOT NULL DEFAULT 'THEORY',
    ADD CONSTRAINT fk_schedules_module_course
        FOREIGN KEY (module_id, course_id) REFERENCES modules(module_id, course_id),
    ADD CONSTRAINT chk_schedules_time CHECK (end_time > start_time);

ALTER TABLE teaching_logs
    MODIFY topics_covered TEXT NOT NULL,
    MODIFY actual_start_time TIME NOT NULL,
    MODIFY actual_end_time TIME NOT NULL,
    MODIFY hours_completed DECIMAL(5,2) NOT NULL,
    ADD CONSTRAINT uq_teaching_logs_schedule UNIQUE (schedule_id),
    ADD CONSTRAINT chk_teaching_logs_time CHECK (actual_end_time > actual_start_time),
    ADD CONSTRAINT chk_teaching_logs_hours CHECK (hours_completed > 0);
