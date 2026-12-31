import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ArrowRight,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import './Dashboard.css';

export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const { staff, courses, schedules, workLogs } = useData();

  const activeStaff = staff.filter((s) => s.status === 'Active').length;
  const activeCourses = courses.filter((c) => c.status === 'Active').length;
  const pendingLogs = workLogs.filter((l) => l.status === 'Pending');
  const approvedLogs = workLogs.filter((l) => l.status === 'Approved').length;

  const getStaffName = (id) => staff.find((s) => s.id === id)?.name || 'Unknown Staff';
  const getCourseCode = (id) => courses.find((c) => c.id === id)?.code || 'N/A';

  return (
    <div>
      <section className="dashboard-banner admin-banner">
        <div>
          <h2>Welcome back, {currentUser?.name}</h2>
          <p>
            Manage faculty, courses, schedules, verify daily staff logs, and review
            academic performance reports from one place.
          </p>
        </div>
        <div className="banner-actions">
          <Link to="/admin/verification" className="btn banner-btn">
            <ClipboardCheck size={17} aria-hidden="true" />
            <span>Verify Logs ({pendingLogs.length})</span>
          </Link>
        </div>
      </section>

      <section className="stats-grid" aria-label="Dashboard statistics">
        <StatCard
          label="Total Staff"
          value={staff.length}
          subtitle={`${activeStaff} active members`}
          icon={Users}
          accent="navy"
        />
        <StatCard
          label="Total Courses"
          value={courses.length}
          subtitle={`${activeCourses} active batches`}
          icon={BookOpen}
          accent="green"
        />
        <StatCard
          label="Scheduled Sessions"
          value={schedules.length}
          subtitle="Across all courses"
          icon={CalendarDays}
          accent="navy"
        />
        <StatCard
          label="Pending Verification"
          value={pendingLogs.length}
          subtitle={`${approvedLogs} approved logs`}
          icon={ClipboardCheck}
          accent="orange"
        />
      </section>

      <section className="card" style={{ marginBlockEnd: '1.5rem' }}>
        <div className="card-header">
          <h3 className="card-title">Admin Workflow</h3>
        </div>
        <div className="workflow-strip" style={{ marginBlockEnd: 0 }}>
          <Link to="/admin/staff" className="workflow-tile tone-navy">
            <span className="workflow-tile-step">Step 1</span>
            <strong>Add Staff</strong>
            <span>Manage trainers &amp; roles</span>
          </Link>
          <Link to="/admin/courses" className="workflow-tile tone-navy">
            <span className="workflow-tile-step">Step 2</span>
            <strong>Add Courses</strong>
            <span>Configure course catalog</span>
          </Link>
          <Link to="/admin/schedules" className="workflow-tile tone-green">
            <span className="workflow-tile-step">Step 3</span>
            <strong>Create Schedule</strong>
            <span>Assign &amp; upload timetables</span>
          </Link>
          <Link to="/admin/verification" className="workflow-tile tone-orange">
            <span className="workflow-tile-step">Step 4</span>
            <strong>Verify Staff Logs</strong>
            <span>Approve or reject with remarks</span>
          </Link>
          <Link to="/admin/reports" className="workflow-tile tone-purple">
            <span className="workflow-tile-step">Step 5</span>
            <strong>Generate Reports</strong>
            <span>Analytics &amp; CSV export</span>
          </Link>
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Daily Work Logs</h3>
            <Link to="/admin/verification" className="view-all-link">
              Review all <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {workLogs.length === 0 ? (
            <div className="empty-state">
              <p>No work logs submitted yet.</p>
            </div>
          ) : (
            <div className="mini-list">
              {workLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="mini-item">
                  <div className="mini-item-main">
                    <div className="mini-item-title">{log.topic}</div>
                    <div className="mini-item-meta">
                      {getStaffName(log.staffId)} • {getCourseCode(log.courseId)} •{' '}
                      {log.date} ({log.hours}h)
                    </div>
                  </div>
                  <StatusBadge status={log.status} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Upcoming Schedules</h3>
            <Link to="/admin/schedules" className="view-all-link">
              Manage <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {schedules.length === 0 ? (
            <div className="empty-state">
              <p>No schedules created yet.</p>
            </div>
          ) : (
            <div className="mini-list">
              {schedules.slice(0, 4).map((sch) => (
                <div key={sch.id} className="mini-item">
                  <div className="mini-item-main">
                    <div className="mini-item-title">{sch.subject}</div>
                    <div className="mini-item-meta">
                      {getCourseCode(sch.courseId)} • {sch.date} ({sch.startTime}–
                      {sch.endTime}) • {sch.room}
                    </div>
                  </div>
                  <StatusBadge status={sch.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div style={{ marginBlockStart: '1.25rem', textAlign: 'end' }}>
        <Link to="/admin/reports" className="btn btn-purple">
          <BarChart3 size={17} aria-hidden="true" />
          <span>Open Reports &amp; Analytics</span>
        </Link>
      </div>
    </div>
  );
}
