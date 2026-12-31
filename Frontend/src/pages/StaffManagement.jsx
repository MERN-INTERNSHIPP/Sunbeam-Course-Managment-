import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import StatusBadge from '../components/StatusBadge';
import './Pages.css';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  department: '',
  designation: '',
  status: 'Active',
};

export default function StaffManagement() {
  const { staff, addStaff, updateStaff, deleteStaff } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [viewingStaff, setViewingStaff] = useState(null);
  const [deletingStaff, setDeletingStaff] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState('');

  const departments = useMemo(() => {
    const unique = new Set(staff.map((s) => s.department).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, [staff]);

  const filteredStaff = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return staff.filter((member) => {
      const matchesSearch =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.designation.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || member.status === statusFilter;
      const matchesDept = deptFilter === 'All' || member.department === deptFilter;
      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [staff, searchTerm, statusFilter, deptFilter]);

  const showMessage = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const openAddModal = () => {
    setEditingStaff(null);
    setFormData(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const openEditModal = (member) => {
    setEditingStaff(member);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone,
      department: member.department,
      designation: member.designation,
      status: member.status,
    });
    setIsFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      department: formData.department.trim(),
      designation: formData.designation.trim(),
      status: formData.status,
    };

    if (editingStaff) {
      updateStaff(editingStaff.id, cleaned);
      showMessage(`Updated staff record for ${cleaned.name}.`);
    } else {
      addStaff(cleaned);
      showMessage(`Added ${cleaned.name} to the staff directory.`);
    }
    setIsFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (deletingStaff) {
      deleteStaff(deletingStaff.id);
      showMessage(`Removed ${deletingStaff.name} from the staff directory.`);
    }
  };

  return (
    <div>
      <div className="accent-strip navy">
        <div>
          <h2>Staff Management</h2>
          <p>Add, edit, view, search, and manage Sunbeam faculty and trainers.</p>
        </div>
        <button type="button" className="btn banner-btn" onClick={openAddModal}>
          <Plus size={18} aria-hidden="true" />
          <span>Add Staff</span>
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
              <label htmlFor="staff-search" className="visually-hidden">
                Search staff
              </label>
              <input
                id="staff-search"
                type="search"
                className="form-control"
                placeholder="Search by name, email, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <label htmlFor="staff-dept-filter" className="visually-hidden">
              Filter by department
            </label>
            <select
              id="staff-dept-filter"
              className="form-control toolbar-select"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? 'All Departments' : dept}
                </option>
              ))}
            </select>

            <label htmlFor="staff-status-filter" className="visually-hidden">
              Filter by status
            </label>
            <select
              id="staff-status-filter"
              className="form-control toolbar-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </select>

            <span className="toolbar-count">
              {filteredStaff.length} of {staff.length} staff
            </span>
          </form>
        </search>
      </div>

      {filteredStaff.length === 0 ? (
        <div className="card empty-state">
          <Users size={36} aria-hidden="true" />
          <h3>No staff members found</h3>
          <p>Try adjusting your search or filter criteria, or add a new staff member.</p>
        </div>
      ) : (
        <div
          className="table-wrapper"
          tabIndex={0}
          role="region"
          aria-label="Staff directory table"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Department</th>
                <th scope="col">Designation</th>
                <th scope="col">Phone</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStaff.map((member) => (
                <tr key={member.id}>
                  <th scope="row">
                    {member.name}
                    <span className="cell-subtext">{member.email}</span>
                  </th>
                  <td data-label="Department">{member.department}</td>
                  <td data-label="Designation">{member.designation}</td>
                  <td data-label="Phone">{member.phone}</td>
                  <td data-label="Status">
                    <StatusBadge status={member.status} />
                  </td>
                  <td data-label="Actions">
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        aria-label={`View ${member.name}`}
                        title="View details"
                        onClick={() => setViewingStaff(member)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        aria-label={`Edit ${member.name}`}
                        title="Edit"
                        onClick={() => openEditModal(member)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon danger"
                        aria-label={`Delete ${member.name}`}
                        title="Delete"
                        onClick={() => setDeletingStaff(member)}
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
        title={editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}
        onClose={() => setIsFormOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="stf-name">
              Full Name <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="stf-name"
              type="text"
              className="form-control"
              placeholder="e.g. Prof. Rohan Kale"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              autoFocus
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stf-email">
                Email <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="stf-email"
                type="email"
                className="form-control"
                placeholder="name@sunbeam.edu"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stf-phone">
                Phone <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="stf-phone"
                type="tel"
                className="form-control"
                placeholder="9822000000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stf-dept">
                Department <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="stf-dept"
                type="text"
                className="form-control"
                placeholder="e.g. Java & Spring Boot"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stf-desig">
                Designation <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="stf-desig"
                type="text"
                className="form-control"
                placeholder="e.g. Senior Trainer"
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="stf-status">Status</label>
            <select
              id="stf-status"
              className="form-control"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </select>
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
              {editingStaff ? 'Save Changes' : 'Add Staff Member'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={Boolean(viewingStaff)}
        title="Staff Member Details"
        onClose={() => setViewingStaff(null)}
      >
        {viewingStaff && (
          <dl className="detail-grid">
            <div className="detail-item">
              <dt>Full Name</dt>
              <dd>{viewingStaff.name}</dd>
            </div>
            <div className="detail-item">
              <dt>Status</dt>
              <dd>
                <StatusBadge status={viewingStaff.status} />
              </dd>
            </div>
            <div className="detail-item">
              <dt>Email</dt>
              <dd>{viewingStaff.email}</dd>
            </div>
            <div className="detail-item">
              <dt>Phone</dt>
              <dd>{viewingStaff.phone}</dd>
            </div>
            <div className="detail-item">
              <dt>Department</dt>
              <dd>{viewingStaff.department}</dd>
            </div>
            <div className="detail-item">
              <dt>Designation</dt>
              <dd>{viewingStaff.designation}</dd>
            </div>
          </dl>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deletingStaff)}
        title="Delete Staff Member"
        message={
          deletingStaff
            ? `Are you sure you want to delete ${deletingStaff.name}? This action cannot be undone.`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingStaff(null)}
      />
    </div>
  );
}
