import { useState, useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ClipboardCheck,
  AlertCircle,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import './Pages.css';

export default function AdminVerification() {
  const { workLogs, staff, courses, verifyWorkLog } = useData();

  const [statusFilter, setStatusFilter] = useState('Pending');
  const [staffFilter, setStaffFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedLog, setSelectedLog] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [remarkError, setRemarkError] = useState('');
  const [feedback, setFeedback] = useState('');

  const getStaffName = (id) => staff.find((s) => s.id === id)?.name || 'Unknown Staff';
  const getCourseCode = (id) => courses.find((c) => c.id === id)?.code || 'N/A';

  const counts = useMemo(
    () => ({
      all: workLogs.length,
      pending: workLogs.filter((l) => l.status === 'Pending').length,
      approved: workLogs.filter((l) => l.status === 'Approved').length,
      rejected: workLogs.filter((l) => l.status === 'Rejected').length,
    }),
    [workLogs]
  );

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return workLogs
      .filter((log) => {
        const matchesStatus = statusFilter === 'All' || log.status === statusFilter;
        const matchesStaff = staffFilter === 'All' || log.staffId === staffFilter;
        const matchesSearch =
          !q ||
          log.topic.toLowerCase().includes(q) ||
          log.workSummary.toLowerCase().includes(q) ||
          getStaffName(log.staffId).toLowerCase().includes(q) ||
          getCourseCode(log.courseId).toLowerCase().includes(q);
        return matchesStatus && matchesStaff && matchesSearch;
      })
      .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0));
  }, [workLogs, statusFilter, staffFilter, searchTerm, staff, courses]);

  const showMessage = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const openReviewModal = (log) => {
    setSelectedLog(log);
    setRemarks(log.adminRemarks || '');
    setRemarkError('');
  };

  const handleDecision = (decision) => {
    if (!selectedLog) return;
    if (decision === 'Rejected' && !remarks.trim()) {
      setRemarkError('Please enter a remark explaining why this log is rejected.');
      return;
    }

    const finalRemark =
      remarks.trim() || (decision === 'Approved' ? 'Verified and approved.' : '');
    verifyWorkLog(selectedLog.id, decision, finalRemark);
    showMessage(
      `${decision} work log "${selectedLog.topic}" by ${getStaffName(selectedLog.staffId)}.`
    );
    setSelectedLog(null);
  };

  return (
    <div>
      <div className="accent-strip orange">
        <div>
          <h2>Admin Verification</h2>
          <p>Review staff daily work logs and approve or reject entries with remarks.</p>
        </div>
      </div>

      <section className="stats-grid" aria-label="Verification statistics">
        <StatCard
          label="Pending Review"
          value={counts.pending}
          subtitle="Awaiting admin action"
          icon={Clock}
          accent="orange"
        />
        <StatCard
          label="Approved Logs"
          value={counts.approved}
          subtitle="Verified entries"
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          label="Rejected Logs"
          value={counts.rejected}
          subtitle="Returned for updates"
          icon={XCircle}
          accent="red"
        />
        <StatCard
          label="Total Submissions"
          value={counts.all}
          subtitle="All staff work logs"
          icon={ClipboardCheck}
          accent="navy"
        />
      </section>

      {feedback && (
        <div className="alert alert-success" role="status" aria-live="polite">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="filter-pills" role="group" aria-label="Filter logs by status">
        <button
          type="button"
          className="pill-btn"
          aria-pressed={statusFilter === 'All'}
          onClick={() => setStatusFilter('All')}
        >
          All ({counts.all})
        </button>
        <button
          type="button"
          className="pill-btn tone-orange"
          aria-pressed={statusFilter === 'Pending'}
          onClick={() => setStatusFilter('Pending')}
        >
          Pending ({counts.pending})
        </button>
        <button
          type="button"
          className="pill-btn tone-green"
          aria-pressed={statusFilter === 'Approved'}
          onClick={() => setStatusFilter('Approved')}
        >
          Approved ({counts.approved})
        </button>
        <button
          type="button"
          className="pill-btn tone-red"
          aria-pressed={statusFilter === 'Rejected'}
          onClick={() => setStatusFilter('Rejected')}
        >
          Rejected ({counts.rejected})
        </button>
      </div>

      <div className="toolbar-card">
        <search>
          <form className="toolbar-form" onSubmit={(e) => e.preventDefault()}>
            <div className="search-input-wrap">
              <Search size={17} className="search-input-icon" aria-hidden="true" />
              <label htmlFor="verify-search" className="visually-hidden">
                Search work logs
              </label>
              <input
                id="verify-search"
                type="search"
                className="form-control"
                placeholder="Search by staff, topic, or course..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <label htmlFor="verify-staff-filter" className="visually-hidden">
              Filter by staff member
            </label>
            <select
              id="verify-staff-filter"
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

            <span className="toolbar-count">{filteredLogs.length} log(s)</span>
          </form>
        </search>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="card empty-state">
          <ClipboardCheck size={36} aria-hidden="true" />
          <h3>No logs to display</h3>
          <p>There are no work logs matching the selected status or filters.</p>
        </div>
      ) : (
        <div
          className="table-wrapper"
          tabIndex={0}
          role="region"
          aria-label="Work log verification table"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Staff &amp; Topic</th>
                <th scope="col">Course</th>
                <th scope="col">Date &amp; Hours</th>
                <th scope="col">Status &amp; Remarks</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id}>
                  <th scope="row">
                    {log.topic}
                    <span className="cell-subtext">{getStaffName(log.staffId)}</span>
                  </th>
                  <td data-label="Course">
                    <span className="code-chip">{getCourseCode(log.courseId)}</span>
                  </td>
                  <td data-label="Date & Hours">
                    {log.date}
                    <span className="cell-subtext">{log.hours} hrs</span>
                  </td>
                  <td data-label="Status & Remarks">
                    <StatusBadge status={log.status} />
                    {log.adminRemarks && (
                      <div className="remarks-note">{log.adminRemarks}</div>
                    )}
                  </td>
                  <td data-label="Action">
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        log.status === 'Pending' ? 'btn-orange' : 'btn-outline'
                      }`}
                      onClick={() => openReviewModal(log)}
                    >
                      {log.status === 'Pending' ? 'Review' : 'Update'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review & Decision Modal */}
      <Modal
        isOpen={Boolean(selectedLog)}
        title="Verify Daily Work Log"
        onClose={() => setSelectedLog(null)}
      >
        {selectedLog && (
          <div>
            <dl className="detail-grid" style={{ marginBlockEnd: '1.25rem' }}>
              <div className="detail-item detail-full">
                <dt>Topic</dt>
                <dd>{selectedLog.topic}</dd>
              </div>
              <div className="detail-item">
                <dt>Staff Member</dt>
                <dd>{getStaffName(selectedLog.staffId)}</dd>
              </div>
              <div className="detail-item">
                <dt>Course</dt>
                <dd>
                  <span className="code-chip">{getCourseCode(selectedLog.courseId)}</span>
                </dd>
              </div>
              <div className="detail-item">
                <dt>Date &amp; Hours</dt>
                <dd>
                  {selectedLog.date} ({selectedLog.hours} hrs)
                </dd>
              </div>
              <div className="detail-item">
                <dt>Current Status</dt>
                <dd>
                  <StatusBadge status={selectedLog.status} />
                </dd>
              </div>
              <div className="detail-item detail-full">
                <dt>Work Summary</dt>
                <dd>{selectedLog.workSummary}</dd>
              </div>
            </dl>

            {remarkError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{remarkError}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="admin-remarks">
                Admin Remarks (required for rejection)
              </label>
              <textarea
                id="admin-remarks"
                className="form-control"
                placeholder="Write feedback or approval notes for the staff member..."
                value={remarks}
                onChange={(e) => {
                  setRemarks(e.target.value);
                  if (remarkError) setRemarkError('');
                }}
                autoFocus
              />
            </div>

            <div className="modal-footer" style={{ margin: '1rem -1.35rem -1.25rem' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedLog(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleDecision('Rejected')}
              >
                <XCircle size={16} aria-hidden="true" />
                <span>Reject</span>
              </button>
              <button
                type="button"
                className="btn btn-staff"
                onClick={() => handleDecision('Approved')}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Approve</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
