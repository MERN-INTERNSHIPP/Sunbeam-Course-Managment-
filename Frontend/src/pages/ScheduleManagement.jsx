import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Upload,
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  CalendarDays,
  ClipboardPlus,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import StatusBadge from '../components/StatusBadge';
import './Pages.css';

const EMPTY_FORM = {
  courseId: '',
  staffId: '',
  subject: '',
  date: new Date().toISOString().split('T')[0],
  startTime: '09:00',
  endTime: '12:00',
  room: '',
  sessionType: 'Theory',
  status: 'Scheduled',
};

export default function ScheduleManagement() {
  const { currentUser } = useAuth();
  const {
    schedules,
    courses,
    staff,
    addSchedule,
    addMultipleSchedules,
    updateSchedule,
    deleteSchedule,
  } = useData();

  const isAdmin = currentUser?.role === 'Admin';
  const linkedStaff = staff.find(
    (s) =>
      (currentUser?.staffId && s.id === currentUser.staffId) ||
      s.email.toLowerCase() === (currentUser?.email || '').toLowerCase()
  );
  const myStaffId = linkedStaff?.id || currentUser?.staffId;

  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [deletingSchedule, setDeletingSchedule] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState('');
  const [uploadError, setUploadError] = useState('');

  const getCourse = (id) => courses.find((c) => c.id === id);
  const getStaff = (id) => staff.find((s) => s.id === id);

  const visibleSchedules = useMemo(() => {
    const base = isAdmin
      ? schedules
      : schedules.filter((sch) => sch.staffId === myStaffId);
    const q = searchTerm.trim().toLowerCase();

    return base
      .filter((sch) => {
        const course = getCourse(sch.courseId);
        const member = getStaff(sch.staffId);
        const matchesSearch =
          !q ||
          sch.subject.toLowerCase().includes(q) ||
          sch.room.toLowerCase().includes(q) ||
          (course?.code || '').toLowerCase().includes(q) ||
          (course?.name || '').toLowerCase().includes(q) ||
          (member?.name || '').toLowerCase().includes(q);
        const matchesCourse = courseFilter === 'All' || sch.courseId === courseFilter;
        const matchesStatus = statusFilter === 'All' || sch.status === statusFilter;
        return matchesSearch && matchesCourse && matchesStatus;
      })
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }, [schedules, isAdmin, myStaffId, searchTerm, courseFilter, statusFilter, courses, staff]);

  const showMessage = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const openAddModal = () => {
    setEditingSchedule(null);
    setFormData({
      ...EMPTY_FORM,
      courseId: courses[0]?.id || '',
      staffId: staff[0]?.id || '',
    });
    setIsFormOpen(true);
  };

  const openEditModal = (sch) => {
    setEditingSchedule(sch);
    setFormData({
      courseId: sch.courseId,
      staffId: sch.staffId,
      subject: sch.subject,
      date: sch.date,
      startTime: sch.startTime,
      endTime: sch.endTime,
      room: sch.room,
      sessionType: sch.sessionType,
      status: sch.status,
    });
    setIsFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = {
      courseId: formData.courseId,
      staffId: formData.staffId,
      subject: formData.subject.trim(),
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      room: formData.room.trim(),
      sessionType: formData.sessionType,
      status: formData.status,
    };

    if (editingSchedule) {
      updateSchedule(editingSchedule.id, cleaned);
      showMessage(`Updated schedule for "${cleaned.subject}".`);
    } else {
      addSchedule(cleaned);
      showMessage(`Created schedule for "${cleaned.subject}".`);
    }
    setIsFormOpen(false);
  };

  const handleCsvUpload = (e) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '').trim();
        const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
        if (lines.length < 2) {
          setUploadError('CSV must contain a header row and at least one schedule row.');
          return;
        }

        const imported = [];
        for (let i = 1; i < lines.length; i += 1) {
          const cols = lines[i].split(',').map((c) => c.trim());
          if (cols.length < 7) continue;

          const [courseCode, staffEmail, subject, date, startTime, endTime, room, sessionType] =
            cols;
          const course = courses.find(
            (c) => c.code.toLowerCase() === courseCode.toLowerCase()
          );
          const member = staff.find(
            (s) => s.email.toLowerCase() === staffEmail.toLowerCase()
          );

          imported.push({
            courseId: course?.id || courses[0]?.id || '',
            staffId: member?.id || staff[0]?.id || '',
            subject: subject || 'Scheduled Session',
            date: date || new Date().toISOString().split('T')[0],
            startTime: startTime || '09:00',
            endTime: endTime || '12:00',
            room: room || 'Lab 101',
            sessionType: sessionType || 'Theory',
            status: 'Scheduled',
          });
        }

        if (imported.length === 0) {
          setUploadError('No valid schedule rows found. Please check the CSV format.');
          return;
        }

        addMultipleSchedules(imported);
        setIsUploadOpen(false);
        showMessage(`Uploaded ${imported.length} schedule session(s) from CSV.`);
      } catch {
        setUploadError('Could not read the CSV file. Please verify it is plain text CSV.');
      }
    };
    reader.readAsText(file);
  };

  const handleMarkComplete = (sch) => {
    updateSchedule(sch.id, { status: 'Completed' });
    showMessage(`Marked "${sch.subject}" as Completed.`);
  };

  const handleConfirmDelete = () => {
    if (deletingSchedule) {
      deleteSchedule(deletingSchedule.id);
      showMessage(`Deleted schedule "${deletingSchedule.subject}".`);
    }
  };

  return (
    <div>
      <div className={`accent-strip ${isAdmin ? 'navy' : 'green'}`}>
        <div>
          <h2>{isAdmin ? 'Schedule Management' : 'My Assigned Schedule'}</h2>
          <p>
            {isAdmin
              ? 'Create, assign, edit, and upload course timetables for staff.'
              : 'Review your assigned sessions, rooms, and timings.'}
          </p>
        </div>

        {isAdmin && (
          <div className="page-header-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setUploadError('');
                setIsUploadOpen(true);
              }}
            >
              <Upload size={17} aria-hidden="true" />
              <span>Upload CSV</span>
            </button>
            <button type="button" className="btn banner-btn" onClick={openAddModal}>
              <Plus size={18} aria-hidden="true" />
              <span>Create Schedule</span>
            </button>
          </div>
        )}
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
              <label htmlFor="schedule-search" className="visually-hidden">
                Search schedules
              </label>
              <input
                id="schedule-search"
                type="search"
                className="form-control"
                placeholder="Search by subject, room, course, or staff..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <label htmlFor="schedule-course-filter" className="visually-hidden">
              Filter by course
            </label>
            <select
              id="schedule-course-filter"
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

            <label htmlFor="schedule-status-filter" className="visually-hidden">
              Filter by status
            </label>
            <select
              id="schedule-status-filter"
              className="form-control toolbar-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <span className="toolbar-count">{visibleSchedules.length} session(s)</span>
          </form>
        </search>
      </div>

      {visibleSchedules.length === 0 ? (
        <div className="card empty-state">
          <CalendarDays size={36} aria-hidden="true" />
          <h3>No schedules found</h3>
          <p>
            {isAdmin
              ? 'Create a schedule session or upload a CSV timetable to get started.'
              : 'No sessions match your filters or have been assigned to you yet.'}
          </p>
        </div>
      ) : (
        <div
          className="table-wrapper"
          tabIndex={0}
          role="region"
          aria-label="Course schedule table"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Subject / Topic</th>
                <th scope="col">Course</th>
                {isAdmin && <th scope="col">Assigned Staff</th>}
                <th scope="col">Date &amp; Time</th>
                <th scope="col">Room</th>
                <th scope="col">Type</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleSchedules.map((sch) => {
                const course = getCourse(sch.courseId);
                const member = getStaff(sch.staffId);
                return (
                  <tr key={sch.id}>
                    <th scope="row">{sch.subject}</th>
                    <td data-label="Course">
                      <span className="code-chip">{course?.code || 'N/A'}</span>
                    </td>
                    {isAdmin && (
                      <td data-label="Assigned Staff">{member?.name || 'Unassigned'}</td>
                    )}
                    <td data-label="Date & Time">
                      {sch.date}
                      <span className="cell-subtext">
                        {sch.startTime} – {sch.endTime}
                      </span>
                    </td>
                    <td data-label="Room">{sch.room}</td>
                    <td data-label="Type">{sch.sessionType}</td>
                    <td data-label="Status">
                      <StatusBadge status={sch.status} />
                    </td>
                    <td data-label="Actions">
                      <div className="table-actions">
                        {isAdmin ? (
                          <>
                            <button
                              type="button"
                              className="btn-icon"
                              aria-label={`Edit ${sch.subject}`}
                              title="Edit"
                              onClick={() => openEditModal(sch)}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon danger"
                              aria-label={`Delete ${sch.subject}`}
                              title="Delete"
                              onClick={() => setDeletingSchedule(sch)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        ) : (
                          <>
                            {sch.status === 'Scheduled' && (
                              <button
                                type="button"
                                className="btn-icon approve"
                                aria-label={`Mark ${sch.subject} completed`}
                                title="Mark completed"
                                onClick={() => handleMarkComplete(sch)}
                              >
                                <CheckCircle2 size={16} />
                              </button>
                            )}
                            <Link
                              to="/staff/work-logs"
                              className="btn btn-staff btn-sm"
                              title="Add daily work log"
                            >
                              <ClipboardPlus size={15} aria-hidden="true" />
                              <span>Log Work</span>
                            </Link>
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

      {/* Add / Edit Schedule Modal */}
      <Modal
        isOpen={isFormOpen}
        title={editingSchedule ? 'Edit Schedule' : 'Create New Schedule'}
        onClose={() => setIsFormOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="sch-subject">
              Subject / Topic <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="sch-subject"
              type="text"
              className="form-control"
              placeholder="e.g. Spring Boot REST Controllers"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              autoFocus
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sch-course">
                Course <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <select
                id="sch-course"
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
              <label htmlFor="sch-staff">
                Assign Staff <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <select
                id="sch-staff"
                className="form-control"
                value={formData.staffId}
                onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
                required
              >
                <option value="">Select staff</option>
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sch-date">
                Date <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="sch-date"
                type="date"
                className="form-control"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="sch-start">
                Start Time <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="sch-start"
                type="time"
                className="form-control"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="sch-end">
                End Time <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="sch-end"
                type="time"
                className="form-control"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sch-room">
                Lab / Room <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="sch-room"
                type="text"
                className="form-control"
                placeholder="e.g. Lab 204 - Pune"
                value={formData.room}
                onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="sch-type">Session Type</label>
              <select
                id="sch-type"
                className="form-control"
                value={formData.sessionType}
                onChange={(e) => setFormData({ ...formData, sessionType: e.target.value })}
              >
                <option value="Theory">Theory</option>
                <option value="Lab">Lab</option>
                <option value="Workshop">Workshop</option>
                <option value="Evaluation">Evaluation</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="sch-status">Status</label>
              <select
                id="sch-status"
                className="form-control"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="modal-footer" style={{ margin: '1rem -1.35rem -1.25rem' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setIsFormOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingSchedule ? 'Save Changes' : 'Create Schedule'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Upload CSV Schedule Modal */}
      <Modal
        isOpen={isUploadOpen}
        title="Upload Schedule CSV"
        onClose={() => setIsUploadOpen(false)}
      >
        {uploadError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{uploadError}</span>
          </div>
        )}

        <div className="upload-box">
          <Upload size={32} color="#1e3a5f" aria-hidden="true" />
          <p>Select a <code>.csv</code> file to bulk import schedule sessions.</p>
          <label htmlFor="csv-schedule-input" className="btn btn-primary">
            Choose CSV File
          </label>
          <input
            id="csv-schedule-input"
            type="file"
            accept=".csv,text/csv"
            className="visually-hidden"
            onChange={handleCsvUpload}
          />
          <code className="csv-preview-code">
            courseCode,staffEmail,subject,date,startTime,endTime,room,sessionType{'\n'}
            PG-DAC,rajesh@sunbeam.edu,Spring MVC,2026-12-31,09:00,12:00,Lab 101,Theory
          </code>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deletingSchedule)}
        title="Delete Schedule"
        message={
          deletingSchedule
            ? `Are you sure you want to delete the schedule "${deletingSchedule.subject}"?`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingSchedule(null)}
      />
    </div>
  );
}
