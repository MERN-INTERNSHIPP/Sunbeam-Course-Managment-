import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarDays,
  ClipboardList,
  ClipboardCheck,
  BarChart3,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import logo from '../assets/sunbeam-logo.svg';
import './DashboardLayout.css';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, tone: 'navy' },
  { to: '/admin/staff', label: 'Staff Management', icon: Users, tone: 'navy' },
  { to: '/admin/courses', label: 'Course Management', icon: BookOpen, tone: 'navy' },
  { to: '/admin/schedules', label: 'Schedule Management', icon: CalendarDays, tone: 'navy' },
  { to: '/admin/verification', label: 'Admin Verification', icon: ClipboardCheck, tone: 'orange', showPending: true },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3, tone: 'purple' },
];

const STAFF_NAV = [
  { to: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard, tone: 'green' },
  { to: '/staff/schedules', label: 'My Schedule', icon: CalendarDays, tone: 'green' },
  { to: '/staff/work-logs', label: 'Daily Work Logs', icon: ClipboardList, tone: 'green' },
];

export default function DashboardLayout() {
  const { currentUser, logout } = useAuth();
  const { workLogs } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = currentUser?.role === 'Admin';
  const navItems = isAdmin ? ADMIN_NAV : STAFF_NAV;
  const pendingCount = workLogs.filter((l) => l.status === 'Pending').length;

  const activeItem = navItems.find((item) => location.pathname.startsWith(item.to));
  const pageTitle = activeItem ? activeItem.label : 'Sunbeam CMS';

  const initials = (currentUser?.name || 'U')
    .replace(/^Prof\.\s*|^Dr\.\s*/i, '')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="layout-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Sidebar navigation">
        <div className="sidebar-brand">
          <NavLink
            to={isAdmin ? '/admin/dashboard' : '/staff/dashboard'}
            className="brand-link"
            onClick={() => setSidebarOpen(false)}
          >
            <img src={logo} alt="Sunbeam logo" width="38" height="38" />
            <div>
              <div className="brand-name">Sunbeam CMS</div>
              <div className="brand-tag">{isAdmin ? 'Admin Portal' : 'Staff Portal'}</div>
            </div>
          </NavLink>
          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Close navigation menu"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          <div className="nav-section-label">
            {isAdmin ? 'Administration' : 'Staff Workspace'}
          </div>
          <ul className="nav-list">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={`nav-link nav-${item.tone}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                    {item.showPending && pendingCount > 0 && (
                      <span className="nav-badge" aria-label={`${pendingCount} pending logs`}>
                        {pendingCount}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className={`user-avatar ${isAdmin ? '' : 'staff'}`} aria-hidden="true">
              {initials}
            </div>
            <div className="user-meta">
              <div className="user-name">{currentUser?.name}</div>
              <div className="user-role">{currentUser?.department || currentUser?.role}</div>
            </div>
          </div>
          <button type="button" className="btn logout-btn" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="layout-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle-btn"
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <h1 className="topbar-title">{pageTitle}</h1>
          </div>

          <div className="topbar-right">
            <span className={`role-pill ${isAdmin ? 'admin' : 'staff'}`}>
              {isAdmin ? (
                <ShieldCheck size={15} aria-hidden="true" />
              ) : (
                <UserCheck size={15} aria-hidden="true" />
              )}
              {currentUser?.role}
            </span>
          </div>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
