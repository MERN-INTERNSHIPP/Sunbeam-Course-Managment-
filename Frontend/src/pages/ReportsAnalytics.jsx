import { useState, useMemo } from 'react';
import {
  Download,
  Printer,
  Clock,
  CheckCircle2,
  CalendarCheck2,
  BookOpen,
  BarChart3,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import './Pages.css';

export default function ReportsAnalytics() {
  const { staff, courses, schedules, workLogs } = useData();

  const [courseFilter, setCourseFilter] = useState('All');
  const [staffFilter, setStaffFilter] = useState('All');

  const filteredLogs = useMemo(
    () =>
      workLogs.filter((log) => {
        const matchesCourse = courseFilter === 'All' || log.courseId === courseFilter;
        const matchesStaff = staffFilter === 'All' || log.staffId === staffFilter;
        return matchesCourse && matchesStaff;
      }),
    [workLogs, courseFilter, staffFilter]
  );

  const filteredSchedules = useMemo(
    () =>
      schedules.filter((sch) => {
        const matchesCourse = courseFilter === 'All' || sch.courseId === courseFilter;
        const matchesStaff = staffFilter === 'All' || sch.staffId === staffFilter;
        return matchesCourse && matchesStaff;
      }),
    [schedules, courseFilter, staffFilter]
  );

  const metrics = useMemo(() => {
    const totalLogs = filteredLogs.length;
    const approved = filteredLogs.filter((l) => l.status === 'Approved').length;
    const pending = filteredLogs.filter((l) => l.status === 'Pending').length;
    const rejected = filteredLogs.filter((l) => l.status === 'Rejected').length;
    const totalHours = filteredLogs.reduce((sum, l) => sum + Number(l.hours || 0), 0);
    const approvalRate = totalLogs > 0 ? Math.round((approved / totalLogs) * 100) : 0;
    const completedSchedules = filteredSchedules.filter(
      (s) => s.status === 'Completed'
    ).length;

    return {
      totalLogs,
      approved,
      pending,
      rejected,
      totalHours,
      approvalRate,
      completedSchedules,
    };
  }, [filteredLogs, filteredSchedules]);

  const hoursByCourse = useMemo(() => {
    const map = courses.map((course) => {
      const hours = filteredLogs
        .filter((l) => l.courseId === course.id)
        .reduce((sum, l) => sum + Number(l.hours || 0), 0);
      return { id: course.id, code: course.code, name: course.name, hours };
    });
    const maxHours = Math.max(...map.map((item) => item.hours), 1);
    return map.map((item) => ({ ...item, percent: Math.round((item.hours / maxHours) * 100) }));
  }, [courses, filteredLogs]);

  const staffSummary = useMemo(
    () =>
      staff
        .filter((m) => staffFilter === 'All' || m.id === staffFilter)
        .map((member) => {
          const memberLogs = filteredLogs.filter((l) => l.staffId === member.id);
          const memberSchedules = filteredSchedules.filter((s) => s.staffId === member.id);
          return {
            id: member.id,
            name: member.name,
            department: member.department,
            status: member.status,
            sessions: memberSchedules.length,
            logsCount: memberLogs.length,
            approved: memberLogs.filter((l) => l.status === 'Approved').length,
            pending: memberLogs.filter((l) => l.status === 'Pending').length,
            rejected: memberLogs.filter((l) => l.status === 'Rejected').length,
            hours: memberLogs.reduce((sum, l) => sum + Number(l.hours || 0), 0),
          };
        }),
    [staff, staffFilter, filteredLogs, filteredSchedules]
  );

  const handleExportCsv = () => {
    const header = [
      'Staff Name',
      'Department',
      'Status',
      'Assigned Sessions',
      'Total Logs',
      'Approved Logs',
      'Pending Logs',
      'Rejected Logs',
      'Hours Logged',
    ];

    const rows = staffSummary.map((row) => [
      `"${row.name}"`,
      `"${row.department}"`,
      row.status,
      row.sessions,
      row.logsCount,
      row.approved,
      row.pending,
      row.rejected,
      row.hours,
    ]);

    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sunbeam-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const statusTotal = Math.max(metrics.totalLogs, 1);

  return (
    <div>
      <div className="accent-strip purple">
        <div>
          <h2>Reports &amp; Analytics</h2>
          <p>Track course hours, log verification rates, and faculty activity summaries.</p>
        </div>
        <div className="page-header-actions no-print">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => window.print()}
          >
            <Printer size={17} aria-hidden="true" />
            <span>Print Report</span>
          </button>
          <button type="button" className="btn banner-btn" onClick={handleExportCsv}>
            <Download size={17} aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="toolbar-card no-print">
        <search>
          <form className="toolbar-form" onSubmit={(e) => e.preventDefault()}>
            <BarChart3 size={18} color="#6d28d9" aria-hidden="true" />
            <label htmlFor="report-course-filter" className="visually-hidden">
              Filter by course
            </label>
            <select
              id="report-course-filter"
              className="form-control toolbar-select"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
            >
              <option value="All">All Courses</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code}
                </option>
              ))}
            </select>

            <label htmlFor="report-staff-filter" className="visually-hidden">
              Filter by staff member
            </label>
            <select
              id="report-staff-filter"
              className="form-control toolbar-select"
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
            >
              <option value="All">All Staff</option>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>

            <span className="toolbar-count">
              Showing {metrics.totalLogs} work log(s) &amp; {filteredSchedules.length}{' '}
              session(s)
            </span>
          </form>
        </search>
      </div>

      <section className="stats-grid" aria-label="Report KPIs">
        <StatCard
          label="Total Hours Logged"
          value={`${metrics.totalHours} hrs`}
          subtitle={`Across ${metrics.totalLogs} work logs`}
          icon={Clock}
          accent="purple"
        />
        <StatCard
          label="Approval Rate"
          value={`${metrics.approvalRate}%`}
          subtitle={`${metrics.approved} approved of ${metrics.totalLogs}`}
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          label="Completed Sessions"
          value={`${metrics.completedSchedules} / ${filteredSchedules.length}`}
          subtitle="From assigned schedules"
          icon={CalendarCheck2}
          accent="navy"
        />
        <StatCard
          label="Active Courses"
          value={courses.filter((c) => c.status === 'Active').length}
          subtitle={`${courses.length} total programs`}
          icon={BookOpen}
          accent="purple"
        />
      </section>

      <div className="charts-grid">
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Work Log Verification Breakdown</h3>
          </div>
          <div className="bar-chart-list">
            <div className="bar-chart-row">
              <div className="bar-chart-label-row">
                <span>Approved</span>
                <span>
                  {metrics.approved} ({Math.round((metrics.approved / statusTotal) * 100)}%)
                </span>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill green"
                  style={{ inlineSize: `${(metrics.approved / statusTotal) * 100}%` }}
                />
              </div>
            </div>

            <div className="bar-chart-row">
              <div className="bar-chart-label-row">
                <span>Pending</span>
                <span>
                  {metrics.pending} ({Math.round((metrics.pending / statusTotal) * 100)}%)
                </span>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill orange"
                  style={{ inlineSize: `${(metrics.pending / statusTotal) * 100}%` }}
                />
              </div>
            </div>

            <div className="bar-chart-row">
              <div className="bar-chart-label-row">
                <span>Rejected</span>
                <span>
                  {metrics.rejected} ({Math.round((metrics.rejected / statusTotal) * 100)}%)
                </span>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill red"
                  style={{ inlineSize: `${(metrics.rejected / statusTotal) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Hours Logged by Course</h3>
          </div>
          <div className="bar-chart-list">
            {hoursByCourse.map((item) => (
              <div key={item.id} className="bar-chart-row">
                <div className="bar-chart-label-row">
                  <span>{item.code}</span>
                  <span>{item.hours} hrs</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill purple"
                    style={{ inlineSize: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <h3 className="card-title">Staff Performance Summary</h3>
        </div>
        <div
          className="table-wrapper"
          tabIndex={0}
          role="region"
          aria-label="Staff performance report table"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Staff Member</th>
                <th scope="col">Status</th>
                <th scope="col">Sessions</th>
                <th scope="col">Total Logs</th>
                <th scope="col">Approved</th>
                <th scope="col">Pending</th>
                <th scope="col">Rejected</th>
                <th scope="col">Hours Logged</th>
              </tr>
            </thead>
            <tbody>
              {staffSummary.map((row) => (
                <tr key={row.id}>
                  <th scope="row">
                    {row.name}
                    <span className="cell-subtext">{row.department}</span>
                  </th>
                  <td data-label="Status">
                    <StatusBadge status={row.status} />
                  </td>
                  <td data-label="Sessions">{row.sessions}</td>
                  <td data-label="Total Logs">{row.logsCount}</td>
                  <td data-label="Approved">{row.approved}</td>
                  <td data-label="Pending">{row.pending}</td>
                  <td data-label="Rejected">{row.rejected}</td>
                  <td data-label="Hours Logged">
                    <strong>{row.hours} hrs</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
