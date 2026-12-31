import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import StaffDashboard from './pages/StaffDashboard';
import StaffManagement from './pages/StaffManagement';
import CourseManagement from './pages/CourseManagement';
import ScheduleManagement from './pages/ScheduleManagement';
import DailyWorkLogs from './pages/DailyWorkLogs';
import AdminVerification from './pages/AdminVerification';
import ReportsAnalytics from './pages/ReportsAnalytics';

function HomeRedirect() {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={currentUser.role === 'Admin' ? '/admin/dashboard' : '/staff/dashboard'}
      replace
    />
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="staff" element={<StaffManagement />} />
        <Route path="courses" element={<CourseManagement />} />
        <Route path="schedules" element={<ScheduleManagement />} />
        <Route path="verification" element={<AdminVerification />} />
        <Route path="reports" element={<ReportsAnalytics />} />
      </Route>

      {/* Staff Routes */}
      <Route
        path="/staff"
        element={
          <ProtectedRoute allowedRoles={['Staff']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StaffDashboard />} />
        <Route path="schedules" element={<ScheduleManagement />} />
        <Route path="work-logs" element={<DailyWorkLogs />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
