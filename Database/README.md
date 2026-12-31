# Sunbeam Course Management System — Database

MySQL database scripts aligned with the project ER diagram and application workflow.

## Folder Contents

| File | Purpose |
| --- | --- |
| `01_schema.sql` | Creates `sunbeam_course_management` database and all 5 tables with keys and constraints |
| `02_seed_data.sql` | Inserts sample users, courses, modules, schedules, and teaching logs |
| `03_migration_fix_existing_db.sql` | Upgrades an **already created** old database in place with `ALTER TABLE` |
| `04_sample_queries.sql` | Verification queries + report queries (pending logs, staff workload, course & module completion) |
| `sunbeam_project_database.sql` | All-in-one script (schema + seed data combined) for single-click Workbench execution |

## How to Run

### Option A: Fresh Setup (recommended)
Run in order in MySQL Workbench or CLI:
1. `01_schema.sql`
2. `02_seed_data.sql`
3. *(Optional)* `04_sample_queries.sql`

*(Or run `sunbeam_project_database.sql` alone to execute steps 1 & 2 together.)*

### Option B: Upgrade an Existing Old Database
If you already ran the previous version of `sunbeam_project_database.sql` and want to keep your data:
1. Run `03_migration_fix_existing_db.sql`

## Tables & Relationships

- **`users`**: Admin/coordinator and staff profiles (`email` UNIQUE, `role` `ADMIN|STAFF`).
- **`courses`**: Courses with start/end dates and `total_planned_hours`.
- **`modules`**: Course modules linked to `courses(course_id)` with `UNIQUE (module_id, course_id)`.
- **`schedules`**: Scheduled sessions linked to `courses`, `modules` (composite FK ensures module belongs to course), assigned staff (`users`), and creator (`users`).
- **`teaching_logs`**: Daily logs with `UNIQUE (schedule_id)` (1-to-1 with `schedules`), linked to `staff_id` and nullable `reviewed_by` (`users`).

## Notes
- `CHECK` constraints (dates, times, positive hours) are enforced on **MySQL 8.0.16+**.
- Passwords in `02_seed_data.sql` (`hashed_password1`, etc.) are placeholders — replace them with real bcrypt hashes once authentication is implemented.
- Attendance is **not** included in the schema yet since it is not part of the current ER diagram.
