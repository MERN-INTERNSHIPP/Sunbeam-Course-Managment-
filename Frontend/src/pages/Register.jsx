import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, ShieldCheck, UserCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import logo from '../assets/sunbeam-logo.svg';
import './Auth.css';

export default function Register() {
  const { users, register } = useAuth();
  const { addStaff } = useData();
  const navigate = useNavigate();

  const [role, setRole] = useState('Staff');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      setError('An account with this email already exists.');
      return;
    }

    let staffId = null;
    if (role === 'Staff') {
      const createdStaff = addStaff({
        name: name.trim(),
        email: normalizedEmail,
        phone: 'Not Provided',
        department: department.trim() || 'General',
        designation: 'Trainer',
        status: 'Active',
      });
      staffId = createdStaff.id;
    }

    const result = register({
      name,
      email,
      password,
      role,
      department: department || (role === 'Admin' ? 'Academic Administration' : 'General'),
      staffId,
    });

    if (!result.success) {
      setError(result.message);
      return;
    }

    if (result.user.role === 'Admin') {
      navigate('/admin/dashboard', { replace: true });
    } else {
      navigate('/staff/dashboard', { replace: true });
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-hero" aria-label="Sunbeam Course Management overview">
        <div className="auth-brand">
          <img src={logo} alt="Sunbeam logo" width="46" height="46" />
          <div>
            <div className="auth-brand-title">Sunbeam CMS</div>
            <div className="auth-brand-subtitle">Course Management System</div>
          </div>
        </div>

        <div className="auth-hero-body">
          <h1>Create Your Sunbeam CMS Account</h1>
          <p>
            Join as a Staff member to track assigned classes and daily work logs, or
            register as an Admin to manage courses, schedules, and approvals.
          </p>

          <div className="workflow-preview">
            <div className="workflow-step-card">
              <div className="workflow-dot green">S</div>
              <div>
                <strong>Staff Accounts</strong>
                <span>Automatically linked to the Staff Directory</span>
              </div>
            </div>
            <div className="workflow-step-card">
              <div className="workflow-dot navy">A</div>
              <div>
                <strong>Admin Accounts</strong>
                <span>Full access to courses, schedules, and verification</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-footer-note">
          Sunbeam Institute • Registration data stored locally
        </div>
      </section>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Create an account</h2>
            <p>Fill in your details to get started.</p>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <fieldset className="role-fieldset">
              <legend>Account role</legend>
              <div className="role-options">
                <label
                  className={`role-option ${role === 'Admin' ? 'selected-admin' : ''}`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="Admin"
                    checked={role === 'Admin'}
                    onChange={() => setRole('Admin')}
                  />
                  <ShieldCheck size={17} aria-hidden="true" />
                  <span>Admin</span>
                </label>

                <label
                  className={`role-option ${role === 'Staff' ? 'selected-staff' : ''}`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="Staff"
                    checked={role === 'Staff'}
                    onChange={() => setRole('Staff')}
                  />
                  <UserCheck size={17} aria-hidden="true" />
                  <span>Staff</span>
                </label>
              </div>
            </fieldset>

            <div className="form-group">
              <label htmlFor="reg-name">
                Full name <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                className="form-control"
                placeholder="e.g. Prof. Meera Sharma"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-email">
                Email address <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                className="form-control"
                placeholder="name@sunbeam.edu"
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck="false"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-dept">Department</label>
              <input
                id="reg-dept"
                name="department"
                type="text"
                className="form-control"
                placeholder={role === 'Admin' ? 'Academic Administration' : 'e.g. Java & Web'}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-password">
                  Password <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <div className="password-field">
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    placeholder="Min. 6 chars"
                    autoComplete="new-password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-confirm">
                  Confirm <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="reg-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className={`btn auth-submit ${role === 'Staff' ? 'btn-staff' : 'btn-primary'}`}
            >
              <UserPlus size={18} aria-hidden="true" />
              <span>Register as {role}</span>
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
