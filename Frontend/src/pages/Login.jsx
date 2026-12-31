import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck, UserCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/sunbeam-logo.svg';
import './Auth.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('Admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const result = login(email, password, role);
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

  const fillDemo = (demoRole, demoEmail) => {
    setRole(demoRole);
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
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
          <h1>Streamline Courses, Schedules &amp; Daily Work Logs</h1>
          <p>
            A unified platform for administrators to coordinate staff, manage course
            timetables, verify daily progress logs, and track academic reports.
          </p>

          <div className="workflow-preview">
            <div className="workflow-step-card">
              <div className="workflow-dot navy">1</div>
              <div>
                <strong>Admin Setup &amp; Scheduling</strong>
                <span>Add staff, configure courses, and publish schedules</span>
              </div>
            </div>
            <div className="workflow-step-card">
              <div className="workflow-dot green">2</div>
              <div>
                <strong>Staff Execution &amp; Daily Logs</strong>
                <span>View assigned sessions and submit daily work logs</span>
              </div>
            </div>
            <div className="workflow-step-card">
              <div className="workflow-dot orange">3</div>
              <div>
                <strong>Admin Verification</strong>
                <span>Approve or reject work logs with clear remarks</span>
              </div>
            </div>
            <div className="workflow-step-card">
              <div className="workflow-dot purple">4</div>
              <div>
                <strong>Reports &amp; Analytics</strong>
                <span>Track completion rates, hours logged, and performance</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-footer-note">
          Sunbeam Institute • Frontend Demo powered by localStorage
        </div>
      </section>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Sign in to your account</h2>
            <p>Select your role and enter your credentials to continue.</p>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <fieldset className="role-fieldset">
              <legend>Login as</legend>
              <div className="role-options">
                <label
                  className={`role-option ${role === 'Admin' ? 'selected-admin' : ''}`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="Admin"
                    checked={role === 'Admin'}
                    onChange={() => {
                      setRole('Admin');
                      setError('');
                    }}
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
                    onChange={() => {
                      setRole('Staff');
                      setError('');
                    }}
                  />
                  <UserCheck size={17} aria-hidden="true" />
                  <span>Staff</span>
                </label>
              </div>
            </fieldset>

            <div className="form-group">
              <label htmlFor="login-email">
                Email address <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                className="form-control"
                placeholder="name@sunbeam.edu"
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck="false"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">
                Password <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <div className="password-field">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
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

            <button
              type="submit"
              className={`btn auth-submit ${role === 'Staff' ? 'btn-staff' : 'btn-primary'}`}
            >
              <LogIn size={18} aria-hidden="true" />
              <span>Sign in as {role}</span>
            </button>
          </form>

          <div className="demo-box">
            <div className="demo-box-title">Quick Demo Login</div>
            <div className="demo-buttons">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('Admin', 'admin@sunbeam.edu')}
              >
                Use Admin Account
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemo('Staff', 'rajesh@sunbeam.edu')}
              >
                Use Staff Account
              </button>
            </div>
            <p className="demo-creds-note">
              Demo password for all seeded accounts: <strong>password123</strong>
            </p>
          </div>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Register here</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
