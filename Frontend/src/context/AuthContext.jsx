import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const USERS_KEY = 'sunbeam_users';
const SESSION_KEY = 'sunbeam_session';

const DEFAULT_USERS = [
  {
    id: 'usr-admin',
    name: 'Dr. Vikram Mehta',
    email: 'admin@sunbeam.edu',
    password: 'password123',
    role: 'Admin',
    department: 'Academic Administration',
  },
  {
    id: 'usr-stf-1',
    name: 'Prof. Rajesh Kulkarni',
    email: 'rajesh@sunbeam.edu',
    password: 'password123',
    role: 'Staff',
    staffId: 'stf-1',
    department: 'Java & Spring Boot',
  },
  {
    id: 'usr-stf-2',
    name: 'Prof. Snehal Deshmukh',
    email: 'snehal@sunbeam.edu',
    password: 'password123',
    role: 'Staff',
    staffId: 'stf-2',
    department: 'Web Development',
  },
  {
    id: 'usr-stf-3',
    name: 'Prof. Amit Joshi',
    email: 'amit@sunbeam.edu',
    password: 'password123',
    role: 'Staff',
    staffId: 'stf-3',
    department: 'Database & Big Data',
  },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => readJson(USERS_KEY, DEFAULT_USERS));
  const [currentUser, setCurrentUser] = useState(() => readJson(SESSION_KEY, null));

  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [currentUser]);

  const login = (email, password, role) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = users.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail &&
        u.password === password &&
        u.role === role
    );

    if (!matched) {
      return {
        success: false,
        message: 'Invalid email, password, or selected role.',
      };
    }

    const sessionUser = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: matched.role,
      staffId: matched.staffId || null,
      department: matched.department || '',
    };
    setCurrentUser(sessionUser);
    return { success: true, user: sessionUser };
  };

  const register = ({ name, email, password, role, department, staffId }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return {
        success: false,
        message: 'An account with this email already exists.',
      };
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
      department: department.trim(),
      staffId: staffId || null,
    };

    setUsers((prev) => [...prev, newUser]);

    const sessionUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      staffId: newUser.staffId,
      department: newUser.department,
    };
    setCurrentUser(sessionUser);
    return { success: true, user: sessionUser };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, users, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
