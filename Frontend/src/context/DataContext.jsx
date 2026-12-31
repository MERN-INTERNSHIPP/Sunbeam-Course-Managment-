import { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext(null);

const STORAGE_KEYS = {
  staff: 'sunbeam_staff',
  courses: 'sunbeam_courses',
  schedules: 'sunbeam_schedules',
  logs: 'sunbeam_work_logs',
};

const DEFAULT_STAFF = [
  {
    id: 'stf-1',
    name: 'Prof. Rajesh Kulkarni',
    email: 'rajesh@sunbeam.edu',
    phone: '9822011223',
    department: 'Java & Spring Boot',
    designation: 'Senior Trainer',
    status: 'Active',
  },
  {
    id: 'stf-2',
    name: 'Prof. Snehal Deshmukh',
    email: 'snehal@sunbeam.edu',
    phone: '9822044556',
    department: 'Web Development',
    designation: 'Course Coordinator',
    status: 'Active',
  },
  {
    id: 'stf-3',
    name: 'Prof. Amit Joshi',
    email: 'amit@sunbeam.edu',
    phone: '9822077889',
    department: 'Database & Big Data',
    designation: 'Technical Trainer',
    status: 'Active',
  },
  {
    id: 'stf-4',
    name: 'Prof. Priya Patil',
    email: 'priya@sunbeam.edu',
    phone: '9822099001',
    department: 'OS & Networking',
    designation: 'Lab Instructor',
    status: 'On Leave',
  },
];

const DEFAULT_COURSES = [
  {
    id: 'crs-1',
    code: 'PG-DAC',
    name: 'Post Graduate Diploma in Advanced Computing',
    category: 'Diploma',
    duration: '6 Months',
    totalHours: 900,
    status: 'Active',
    description: 'Full-stack enterprise software development covering Java, Web, DB, and OS.',
  },
  {
    id: 'crs-2',
    code: 'PG-DBDA',
    name: 'Post Graduate Diploma in Big Data Analytics',
    category: 'Diploma',
    duration: '6 Months',
    totalHours: 900,
    status: 'Active',
    description: 'Data engineering, Python, SQL, Hadoop, Spark, and analytics pipelines.',
  },
  {
    id: 'crs-3',
    code: 'PG-DMC',
    name: 'Post Graduate Diploma in Mobile Computing',
    category: 'Diploma',
    duration: '6 Months',
    totalHours: 840,
    status: 'Active',
    description: 'Android, iOS, hybrid mobile frameworks, and mobile backend APIs.',
  },
  {
    id: 'crs-4',
    code: 'PRE-CAT',
    name: 'Pre-CAT Foundation Batch',
    category: 'Certificate',
    duration: '6 Weeks',
    totalHours: 160,
    status: 'Active',
    description: 'C programming, data structures, aptitude, and computer fundamentals.',
  },
  {
    id: 'crs-5',
    code: 'MOD-MERN',
    name: 'Full-Stack MERN Bootcamp',
    category: 'Modular',
    duration: '8 Weeks',
    totalHours: 200,
    status: 'Inactive',
    description: 'Hands-on MongoDB, Express, React.js, and Node.js project track.',
  },
];

const today = new Date();
const formatDateOffset = (days) => {
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

const DEFAULT_SCHEDULES = [
  {
    id: 'sch-1',
    courseId: 'crs-1',
    staffId: 'stf-1',
    subject: 'Core Java & OOP Concepts',
    date: formatDateOffset(0),
    startTime: '09:00',
    endTime: '12:00',
    room: 'Lab 101 - Pune',
    sessionType: 'Theory',
    status: 'Scheduled',
  },
  {
    id: 'sch-2',
    courseId: 'crs-1',
    staffId: 'stf-2',
    subject: 'React.js Hooks & Routing Lab',
    date: formatDateOffset(0),
    startTime: '14:00',
    endTime: '17:00',
    room: 'Lab 204 - Pune',
    sessionType: 'Lab',
    status: 'Scheduled',
  },
  {
    id: 'sch-3',
    courseId: 'crs-2',
    staffId: 'stf-3',
    subject: 'Advanced SQL & Indexing',
    date: formatDateOffset(1),
    startTime: '10:00',
    endTime: '13:00',
    room: 'Seminar Hall A',
    sessionType: 'Theory',
    status: 'Scheduled',
  },
  {
    id: 'sch-4',
    courseId: 'crs-4',
    staffId: 'stf-1',
    subject: 'Data Structures Mock Test',
    date: formatDateOffset(-1),
    startTime: '09:30',
    endTime: '11:30',
    room: 'Lab 102 - Karad',
    sessionType: 'Evaluation',
    status: 'Completed',
  },
  {
    id: 'sch-5',
    courseId: 'crs-3',
    staffId: 'stf-2',
    subject: 'REST API Integration Workshop',
    date: formatDateOffset(2),
    startTime: '11:00',
    endTime: '14:00',
    room: 'Lab 301 - Pune',
    sessionType: 'Workshop',
    status: 'Scheduled',
  },
];

const DEFAULT_LOGS = [
  {
    id: 'log-1',
    staffId: 'stf-1',
    courseId: 'crs-1',
    scheduleId: 'sch-4',
    date: formatDateOffset(-1),
    hours: 2,
    topic: 'Data Structures Mock Test & Paper Discussion',
    workSummary: 'Conducted timed assessment for 60 DAC/Pre-CAT students and reviewed tree traversal solutions.',
    status: 'Approved',
    adminRemarks: 'Well documented and completed on time.',
    reviewedAt: formatDateOffset(0),
  },
  {
    id: 'log-2',
    staffId: 'stf-2',
    courseId: 'crs-1',
    scheduleId: 'sch-2',
    date: formatDateOffset(0),
    hours: 3,
    topic: 'React.js Routing & Context API Hands-on',
    workSummary: 'Guided students through building protected routes and localStorage persistence in Vite.',
    status: 'Pending',
    adminRemarks: '',
    reviewedAt: '',
  },
  {
    id: 'log-3',
    staffId: 'stf-3',
    courseId: 'crs-2',
    scheduleId: 'sch-3',
    date: formatDateOffset(-2),
    hours: 3,
    topic: 'Normalization & Query Optimization',
    workSummary: 'Explained 3NF, BCNF, and execution plans with MySQL examples.',
    status: 'Pending',
    adminRemarks: '',
    reviewedAt: '',
  },
  {
    id: 'log-4',
    staffId: 'stf-1',
    courseId: 'crs-1',
    scheduleId: 'sch-1',
    date: formatDateOffset(-3),
    hours: 1.5,
    topic: 'Java Collections Framework Lab',
    workSummary: 'Covered ArrayList and HashMap basics.',
    status: 'Rejected',
    adminRemarks: 'Please add assignment completion count and exact lab batch details before resubmitting.',
    reviewedAt: formatDateOffset(-2),
  },
];

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export function DataProvider({ children }) {
  const [staff, setStaff] = useState(() => readStorage(STORAGE_KEYS.staff, DEFAULT_STAFF));
  const [courses, setCourses] = useState(() => readStorage(STORAGE_KEYS.courses, DEFAULT_COURSES));
  const [schedules, setSchedules] = useState(() =>
    readStorage(STORAGE_KEYS.schedules, DEFAULT_SCHEDULES)
  );
  const [workLogs, setWorkLogs] = useState(() => readStorage(STORAGE_KEYS.logs, DEFAULT_LOGS));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.staff, JSON.stringify(staff));
  }, [staff]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.courses, JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.schedules, JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(workLogs));
  }, [workLogs]);

  // --- Staff CRUD ---
  const addStaff = (member) => {
    const newStaff = { ...member, id: `stf-${Date.now()}` };
    setStaff((prev) => [newStaff, ...prev]);
    return newStaff;
  };

  const updateStaff = (id, updates) => {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const deleteStaff = (id) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
  };

  // --- Course CRUD ---
  const addCourse = (course) => {
    const newCourse = { ...course, id: `crs-${Date.now()}` };
    setCourses((prev) => [newCourse, ...prev]);
    return newCourse;
  };

  const updateCourse = (id, updates) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const deleteCourse = (id) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  // --- Schedule CRUD ---
  const addSchedule = (schedule) => {
    const newSchedule = { ...schedule, id: `sch-${Date.now()}` };
    setSchedules((prev) => [newSchedule, ...prev]);
    return newSchedule;
  };

  const addMultipleSchedules = (items) => {
    const created = items.map((item, idx) => ({
      ...item,
      id: `sch-${Date.now()}-${idx}`,
    }));
    setSchedules((prev) => [...created, ...prev]);
    return created;
  };

  const updateSchedule = (id, updates) => {
    setSchedules((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const deleteSchedule = (id) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
  };

  // --- Daily Work Logs CRUD ---
  const addWorkLog = (log) => {
    const newLog = {
      ...log,
      id: `log-${Date.now()}`,
      status: 'Pending',
      adminRemarks: '',
      reviewedAt: '',
    };
    setWorkLogs((prev) => [newLog, ...prev]);
    return newLog;
  };

  const updateWorkLog = (id, updates) => {
    setWorkLogs((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l)));
  };

  const deleteWorkLog = (id) => {
    setWorkLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const verifyWorkLog = (id, status, adminRemarks) => {
    const reviewedAt = new Date().toISOString().split('T')[0];
    setWorkLogs((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, status, adminRemarks: adminRemarks.trim(), reviewedAt } : l
      )
    );
  };

  const value = {
    staff,
    courses,
    schedules,
    workLogs,
    addStaff,
    updateStaff,
    deleteStaff,
    addCourse,
    updateCourse,
    deleteCourse,
    addSchedule,
    addMultipleSchedules,
    updateSchedule,
    deleteSchedule,
    addWorkLog,
    updateWorkLog,
    deleteWorkLog,
    verifyWorkLog,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used inside DataProvider');
  }
  return ctx;
}
