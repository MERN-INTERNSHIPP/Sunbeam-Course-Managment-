import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardList,
  CheckCircle2,
  Clock,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import './Dashboard.css';

export default function StaffDashboard() {
  const { currentUser } = useAuth();
  const { courses, schedules, workLogs, staff } = useData();

  // Match logged-in staff member to their staffId (fallback by email)
  const linkedStaff = staff.find(
    (s) =>
      (currentUser?.staffId && s.id === currentUser.staffId) ||
      s.email.toLowerCase() === (currentUser?.email || '').toLowerCase()
  );
  const myStaffId = linkedStaff?.id || currentUser?.staffId;

  const mySchedules = schedules.filter((s) => s.staffId === myStaffId);
  const myLogs = workLogs.filter((l) => l.staffId === myStaffId);
  const approvedCount = myLogs.filter((l) => l.status === 'Approved').length;
  const pendingCount = myLogs.filter((l) => l.status === 'Pending').length;
  const rejectedCount = myLogs.filter((l) => l.status === 'Rejected').length;
  const totalHours = myLogs.reduce((sum, l) => sum + Number(l.hours || 0), 0);

  const getCourseCode = (id) => courses.find((c) => c.id === id)?.code || 'N/A';

  return (
    <div>
      <section className="dashboard-banner staff-banner">
        <div>
          <h2>Hello, {currentUser?.name}</h2>
          <p>
            View your assigned courses and session schedule, complete your daily tasks,
            and submit daily work logs for admin verification.
          </p>
        </div>
        <div className="banner-actions">
          <Link to="/staff/work-logs" className="btn banner-btn">
            <Plus size={17} aria-hidden="true" />
            <span>Add Work Log</span>
          </Link>
        </div>
      </section>

      <section className="stats-grid" aria-label="Staff dashboard statistics">
        <StatCard
          label="Assigned Sessions"
          value={mySchedules.length}
          subtitle="Total scheduled classes"
          icon={CalendarDays}
          accent="green"
        />
        <StatCard
          label="Work Logs Submitted"
          value={myLogs.length}
          subtitle={`${totalHours} total hours logged`}
          icon={ClipboardList}
          accent="navy"
        />
        <StatCard
          label="Approved Logs"
          value={approvedCount}
          subtitle="Verified by admin"
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          label="Pending / Rejected"
          value={`${pendingCount} / ${rejectedCount}`}
          subtitle="Logs awaiting action"
          icon={Clock}
          accent="orange"
        />
      </section>

      <section className="card" style={{ marginBlockEnd: '1.5rem' }}>
        <div className="card-header">
          <h3 className="card-title">Staff Workflow</h3>
        </div>
        <div className="workflow-strip" style={{ marginBlockEnd: 0 }}>
          <div className="workflow-tile tone-green">
            <span className="workflow-tile-step">Step 1</span>
            <strong>Logged In</strong>
            <span>{currentUser?.role} access active</span>
          </div>
          <Link to="/staff/schedules" className="workflow-tile tone-green">
            <span className="workflow-tile-step">Step 2</span>
            <strong>View Assigned Work</strong>
            <span>{mySchedules.length} sessions assigned</span>
          </Link>
          <Link to="/staff/schedules" className="workflow-tile tone-navy">
            <span className="workflow-tile-step">Step 3</span>
            <strong>View Schedule</strong>
            <span>Check timings &amp; rooms</span>
          </Link>
          <Link to="/staff/work-logs" className="workflow-tile tone-orange">
            <span className="workflow-tile-step">Step 4</span>
            <strong>Add Daily Work Logs</strong>
            <span>Submit for verification</span>
          </Link>
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">My Assigned Schedule</h3>
            <Link to="/staff/schedules" className="view-all-link">
              View all <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {mySchedules.length === 0 ? (
            <div className="empty-state">
              <p>No sessions assigned to you yet.</p>
            </div>
          ) : (
            <div className="mini-list">
              {mySchedules.slice(0, 4).map((sch) => (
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

        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Work Log Status</h3>
            <Link to="/staff/work-logs" className="view-all-link">
              Manage logs <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {myLogs.length === 0 ? (
            <div className="empty-state">
              <p>You haven&apos;t submitted any work logs yet.</p>
            </div>
          ) : (
            <div className="mini-list">
              {myLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="mini-item">
                  <div className="mini-item-main">
                    <div className="mini-item-title">{log.topic}</div>
                    <div className="mini-item-meta">
                      {getCourseCode(log.courseId)} • {log.date} ({log.hours}h)
                      {log.adminRemarks ? ` — Remark: ${log.adminRemarks}` : ''}
                    </div>
                  </div>
                  <StatusBadge status={log.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
