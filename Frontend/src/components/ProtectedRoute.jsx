import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    const fallbackPath =
      currentUser.role === 'Admin' ? '/admin/dashboard' : '/staff/dashboard';
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}
