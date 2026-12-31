import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import StatusBadge from '../components/StatusBadge';
import './Pages.css';

const EMPTY_FORM = {
  code: '',
  name: '',
  category: 'Diploma',
  duration: '',
  totalHours: '',
  status: 'Active',
  description: '',
};

export default function CourseManagement() {
  const { courses, addCourse, updateCourse, deleteCourse } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [viewingCourse, setViewingCourse] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState('');

  const filteredCourses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesSearch =
        !q ||
        course.code.toLowerCase().includes(q) ||
        course.name.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'All' || course.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || course.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [courses, searchTerm, categoryFilter, statusFilter]);

  const showMessage = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const openAddModal = () => {
    setEditingCourse(null);
    setFormData(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const openEditModal = (course) => {
    setEditingCourse(course);
    setFormData({
      code: course.code,
      name: course.name,
      category: course.category,
      duration: course.duration,
      totalHours: String(course.totalHours),
      status: course.status,
      description: course.description || '',
    });
    setIsFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = {
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      category: formData.category,
      duration: formData.duration.trim(),
      totalHours: Number(formData.totalHours) || 0,
      status: formData.status,
      description: formData.description.trim(),
    };

    if (editingCourse) {
      updateCourse(editingCourse.id, cleaned);
      showMessage(`Updated course ${cleaned.code}.`);
    } else {
      addCourse(cleaned);
      showMessage(`Added course ${cleaned.code} - ${cleaned.name}.`);
    }
    setIsFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (deletingCourse) {
      deleteCourse(deletingCourse.id);
      showMessage(`Deleted course ${deletingCourse.code}.`);
    }
  };

  return (
    <div>
      <div className="accent-strip navy">
        <div>
          <h2>Course Management</h2>
          <p>Create, organize, edit, and maintain Sunbeam academic programs.</p>
        </div>
        <button type="button" className="btn banner-btn" onClick={openAddModal}>
          <Plus size={18} aria-hidden="true" />
          <span>Add Course</span>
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
              <label htmlFor="course-search" className="visually-hidden">
                Search courses
              </label>
              <input
                id="course-search"
                type="search"
                className="form-control"
                placeholder="Search by course code or title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <label htmlFor="course-category-filter" className="visually-hidden">
              Filter by category
            </label>
            <select
              id="course-category-filter"
              className="form-control toolbar-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Diploma">Diploma</option>
              <option value="Certificate">Certificate</option>
              <option value="Modular">Modular</option>
            </select>

            <label htmlFor="course-status-filter" className="visually-hidden">
              Filter by status
            </label>
            <select
              id="course-status-filter"
              className="form-control toolbar-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <span className="toolbar-count">
              {filteredCourses.length} of {courses.length} courses
            </span>
          </form>
        </search>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="card empty-state">
          <BookOpen size={36} aria-hidden="true" />
          <h3>No courses found</h3>
          <p>Try clearing your filters or create a new course.</p>
        </div>
      ) : (
        <div
          className="table-wrapper"
          tabIndex={0}
          role="region"
          aria-label="Course catalog table"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Course</th>
                <th scope="col">Code</th>
                <th scope="col">Category</th>
                <th scope="col">Duration</th>
                <th scope="col">Total Hours</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.map((course) => (
                <tr key={course.id}>
                  <th scope="row">{course.name}</th>
                  <td data-label="Code">
                    <span className="code-chip">{course.code}</span>
                  </td>
                  <td data-label="Category">{course.category}</td>
                  <td data-label="Duration">{course.duration}</td>
                  <td data-label="Total Hours">{course.totalHours} hrs</td>
                  <td data-label="Status">
                    <StatusBadge status={course.status} />
                  </td>
                  <td data-label="Actions">
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        aria-label={`View ${course.code}`}
                        title="View details"
                        onClick={() => setViewingCourse(course)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        aria-label={`Edit ${course.code}`}
                        title="Edit"
                        onClick={() => openEditModal(course)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon danger"
                        aria-label={`Delete ${course.code}`}
                        title="Delete"
                        onClick={() => setDeletingCourse(course)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        title={editingCourse ? 'Edit Course' : 'Add New Course'}
        onClose={() => setIsFormOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="crs-code">
                Course Code <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="crs-code"
                type="text"
                className="form-control"
                placeholder="e.g. PG-DITISS"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="crs-category">Category</label>
              <select
                id="crs-category"
                className="form-control"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="Diploma">Diploma</option>
                <option value="Certificate">Certificate</option>
                <option value="Modular">Modular</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="crs-name">
              Course Name <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="crs-name"
              type="text"
              className="form-control"
              placeholder="e.g. Post Graduate Diploma in IT Infrastructure"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="crs-duration">
                Duration <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="crs-duration"
                type="text"
                className="form-control"
                placeholder="e.g. 6 Months"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="crs-hours">
                Total Hours <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="crs-hours"
                type="number"
                min="1"
                className="form-control"
                placeholder="e.g. 900"
                value={formData.totalHours}
                onChange={(e) => setFormData({ ...formData, totalHours: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="crs-status">Status</label>
              <select
                id="crs-status"
                className="form-control"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="crs-desc">Description</label>
            <textarea
              id="crs-desc"
              className="form-control"
              placeholder="Short summary of modules covered..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
            <button type="submit" className="btn btn-primary">
              {editingCourse ? 'Save Changes' : 'Add Course'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Course Details */}
      <Modal
        isOpen={Boolean(viewingCourse)}
        title="Course Details"
        onClose={() => setViewingCourse(null)}
      >
        {viewingCourse && (
          <dl className="detail-grid">
            <div className="detail-item">
              <dt>Course Code</dt>
              <dd>
                <span className="code-chip">{viewingCourse.code}</span>
              </dd>
            </div>
            <div className="detail-item">
              <dt>Status</dt>
              <dd>
                <StatusBadge status={viewingCourse.status} />
              </dd>
            </div>
            <div className="detail-item detail-full">
              <dt>Course Name</dt>
              <dd>{viewingCourse.name}</dd>
            </div>
            <div className="detail-item">
              <dt>Category</dt>
              <dd>{viewingCourse.category}</dd>
            </div>
            <div className="detail-item">
              <dt>Duration</dt>
              <dd>{viewingCourse.duration}</dd>
            </div>
            <div className="detail-item">
              <dt>Total Hours</dt>
              <dd>{viewingCourse.totalHours} hrs</dd>
            </div>
            <div className="detail-item detail-full">
              <dt>Description</dt>
              <dd>{viewingCourse.description || 'No description provided.'}</dd>
            </div>
          </dl>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deletingCourse)}
        title="Delete Course"
        message={
          deletingCourse
            ? `Are you sure you want to delete ${deletingCourse.code} (${deletingCourse.name})?`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingCourse(null)}
      />
    </div>
  );
}
