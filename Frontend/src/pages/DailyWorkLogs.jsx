import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import StatusBadge from '../components/StatusBadge';
import './Pages.css';

const EMPTY_FORM = {
  courseId: '',
  scheduleId: '',
  date: new Date().toISOString().split('T')[0],
  hours: '2',
  topic: '',
  workSummary: '',
};

export default function DailyWorkLogs() {
  const { currentUser } = useAuth();
  const {
    workLogs,
    courses,
    schedules,
    staff,
    addWorkLog,
    updateWorkLog,
    deleteWorkLog,
  } = useData();

  const linkedStaff = staff.find(
    (s) =>
      (currentUser?.staffId && s.id === currentUser.staffId) ||
      s.email.toLowerCase() === (currentUser?.email || '').toLowerCase()
  );
  const myStaffId = linkedStaff?.id || currentUser?.staffId || '';

  const mySchedules = schedules.filter((sch) => sch.staffId === myStaffId);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [viewingLog, setViewingLog] = useState(null);
  const [deletingLog, setDeletingLog] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState('');

  const getCourse = (id) => courses.find((c) => c.id === id);

  const myLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return workLogs
      .filter((log) => log.staffId === myStaffId)
      .filter((log) => {
        const course = getCourse(log.courseId);
        const matchesSearch =
          !q ||
          log.topic.toLowerCase().includes(q) ||
          log.workSummary.toLowerCase().includes(q) ||
          (course?.code || '').toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'All' || log.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0));
  }, [workLogs, myStaffId, searchTerm, statusFilter, courses]);

  const showMessage = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const openAddModal = () => {
    setEditingLog(null);
    setFormData({
      ...EMPTY_FORM,
      courseId: courses[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
    });
    setIsFormOpen(true);
  };

  const openEditModal = (log) => {
    setEditingLog(log);
    setFormData({
      courseId: log.courseId,
      scheduleId: log.scheduleId || '',
      date: log.date,
      hours: String(log.hours),
      topic: log.topic,
      workSummary: log.workSummary,
    });
    setIsFormOpen(true);
  };

  const handleScheduleSelect = (scheduleId) => {
    const sch = mySchedules.find((s) => s.id === scheduleId);
    if (sch) {
      setFormData((prev) => ({
        ...prev,
        scheduleId,
        courseId: sch.courseId,
        date: sch.date,
        topic: sch.subject,
      }));
    } else {
      setFormData((prev) => ({ ...prev, scheduleId }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = {
      staffId: myStaffId,
      courseId: formData.courseId,
      scheduleId: formData.scheduleId,
      date: formData.date,
      hours: Number(formData.hours) || 0,
      topic: formData.topic.trim(),
      workSummary: formData.workSummary.trim(),
    };

    if (editingLog) {
      updateWorkLog(editingLog.id, {
        ...cleaned,
        status: 'Pending',
        adminRemarks: '',
        reviewedAt: '',
      });
      showMessage(`Resubmitted work log "${cleaned.topic}" for admin verification.`);
    } else {
      addWorkLog(cleaned);
      showMessage(`Submitted daily work log "${cleaned.topic}".`);
    }
    setIsFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (deletingLog) {
      deleteWorkLog(deletingLog.id);
      showMessage(`Deleted work log "${deletingLog.topic}".`);
    }
  };

  return (
    <div>
      <div className="accent-strip green">
        <div>
          <h2>Daily Work Logs</h2>
          <p>Submit your daily teaching and lab activities for admin verification.</p>
        </div>
        <button type="button" className="btn banner-btn" onClick={openAddModal}>
          <Plus size={18} aria-hidden="true" />
          <span>Add Daily Work Log</span>
        </button>
      </div>

      {feedback && (
        <div className="alert alert-success" role="status" aria-live="polite">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="toolbar-card">
        <search>
          <form className="toolbar-form" onSubmit={(e) => e.preventDefault()}>
            <div className="search-input-wrap">
              <Search size={17} className="search-input-icon" aria-hidden="true" />
              <label htmlFor="log-search" className="visually-hidden">
                Search work logs
              </label>
              <input
                id="log-search"
                type="search"
                className="form-control"
                placeholder="Search by topic, summary, or course..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <label htmlFor="log-status-filter" className="visually-hidden">
              Filter by status
            </label>
            <select
              id="log-status-filter"
              className="form-control toolbar-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <span className="toolbar-count">{myLogs.length} log(s)</span>
          </form>
        </search>
      </div>

      {myLogs.length === 0 ? (
        <div className="card empty-state">
          <ClipboardList size={36} aria-hidden="true" />
          <h3>No work logs found</h3>
          <p>Click &ldquo;Add Daily Work Log&rdquo; to record today&apos;s completed session.</p>
        </div>
      ) : (
        <div
          className="table-wrapper"
          tabIndex={0}
          role="region"
          aria-label="Daily work logs table"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Topic</th>
                <th scope="col">Course</th>
                <th scope="col">Date</th>
                <th scope="col">Hours</th>
                <th scope="col">Status &amp; Remarks</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {myLogs.map((log) => {
                const course = getCourse(log.courseId);
                const canModify = log.status !== 'Approved';
                return (
                  <tr key={log.id}>
                    <th scope="row">
                      {log.topic}
                      <span className="cell-subtext">{log.workSummary}</span>
                    </th>
                    <td data-label="Course">
                      <span className="code-chip">{course?.code || 'N/A'}</span>
                    </td>
                    <td data-label="Date">{log.date}</td>
                    <td data-label="Hours">{log.hours} hrs</td>
                    <td data-label="Status & Remarks">
                      <StatusBadge status={log.status} />
                      {log.adminRemarks && (
                        <div className="remarks-note">Remark: {log.adminRemarks}</div>
                      )}
                    </td>
                    <td data-label="Actions">
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn-icon"
                          aria-label={`View ${log.topic}`}
                          title="View details"
                          onClick={() => setViewingLog(log)}
                        >
                          <Eye size={16} />
                        </button>
                        {canModify && (
                          <>
                            <button
                              type="button"
                              className="btn-icon"
                              aria-label={`Edit ${log.topic}`}
                              title={log.status === 'Rejected' ? 'Edit & resubmit' : 'Edit'}
                              onClick={() => openEditModal(log)}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon danger"
                              aria-label={`Delete ${log.topic}`}
                              title="Delete"
                              onClick={() => setDeletingLog(log)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Log Modal */}
      <Modal
        isOpen={isFormOpen}
        title={editingLog ? 'Edit & Resubmit Work Log' : 'Submit Daily Work Log'}
        onClose={() => setIsFormOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          {mySchedules.length > 0 && (
            <div className="form-group">
              <label htmlFor="log-schedule">Link to Assigned Schedule (Optional)</label>
              <select
                id="log-schedule"
                className="form-control"
                value={formData.scheduleId}
                onChange={(e) => handleScheduleSelect(e.target.value)}
              >
                <option value="">-- Select a scheduled session --</option>
                {mySchedules.map((sch) => (
                  <option key={sch.id} value={sch.id}>
                    {sch.date} • {sch.subject} ({sch.room})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="log-course">
                Course <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <select
                id="log-course"
                className="form-control"
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                required
              >
                <option value="">Select course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} — {course.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="log-date">
                Date <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="log-date"
                type="date"
                className="form-control"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="log-hours">
                Hours Spent <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="log-hours"
                type="number"
                min="0.5"
                max="12"
                step="0.5"
                className="form-control"
                value={formData.hours}
                onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="log-topic">
              Topic Covered <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="log-topic"
              type="text"
              className="form-control"
              placeholder="e.g. React.js Hooks & Context API Lab"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="log-summary">
              Work Summary <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <textarea
              id="log-summary"
              className="form-control"
              placeholder="Describe topics taught, lab exercises conducted, and student progress..."
              value={formData.workSummary}
              onChange={(e) => setFormData({ ...formData, workSummary: e.target.value })}
              required
            />
          </div>

          <div className="modal-footer" style={{ margin: '1rem -1.35rem -1.25rem' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setIsFormOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-staff">
              {editingLog ? 'Resubmit Log' : 'Submit Work Log'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Work Log Details */}
      <Modal
        isOpen={Boolean(viewingLog)}
        title="Work Log Details"
        onClose={() => setViewingLog(null)}
      >
        {viewingLog && (
          <dl className="detail-grid">
            <div className="detail-item detail-full">
              <dt>Topic</dt>
              <dd>{viewingLog.topic}</dd>
            </div>
            <div className="detail-item">
              <dt>Course</dt>
              <dd>
                <span className="code-chip">{getCourse(viewingLog.courseId)?.code || 'N/A'}</span>
              </dd>
            </div>
            <div className="detail-item">
              <dt>Date &amp; Hours</dt>
              <dd>
                {viewingLog.date} ({viewingLog.hours} hrs)
              </dd>
            </div>
            <div className="detail-item">
              <dt>Status</dt>
              <dd>
                <StatusBadge status={viewingLog.status} />
              </dd>
            </div>
            <div className="detail-item">
              <dt>Reviewed On</dt>
              <dd>{viewingLog.reviewedAt || 'Pending review'}</dd>
            </div>
            <div className="detail-item detail-full">
              <dt>Work Summary</dt>
              <dd>{viewingLog.workSummary}</dd>
            </div>
            {viewingLog.adminRemarks && (
              <div className="detail-item detail-full">
                <dt>Admin Remarks</dt>
                <dd>{viewingLog.adminRemarks}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deletingLog)}
        title="Delete Work Log"
        message={
          deletingLog
            ? `Are you sure you want to delete the work log "${deletingLog.topic}"?`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingLog(null)}
      />
    </div>
  );
}
