/**
 * Storage abstraction for CALYRUS.
 * Currently backed by browser LocalStorage, structured cleanly so
 * async Firebase Firestore/Auth adapters can replace these helpers later.
 */

const STUDENTS_KEY = 'calyrus_students_v1';
const SETTINGS_KEY = 'calyrus_settings_v1';
const AUTH_KEY = 'calyrus_auth_session_v1';

export const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Business Administration',
  'Design & Media',
];

export const ACADEMIC_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export const STUDENT_STATUSES = ['Active', 'Inactive'];

export const INITIAL_STUDENTS = [
  {
    id: 'stu-1001',
    fullName: 'Aarav Mehta',
    registerNumber: 'CAL-2026-001',
    email: 'aarav.mehta@calyrus.edu',
    phone: '+91 98765 43210',
    department: 'Computer Science',
    academicYear: '3rd Year',
    gender: 'Male',
    dob: '2005-04-14',
    address: '42 Residency Road, Bengaluru, Karnataka',
    status: 'Active',
    profileImage: '',
    registeredAt: '2026-12-09T10:15:00.000Z',
  },
  {
    id: 'stu-1002',
    fullName: 'Diya Nair',
    registerNumber: 'CAL-2026-002',
    email: 'diya.nair@calyrus.edu',
    phone: '+91 98450 11223',
    department: 'Design & Media',
    academicYear: '2nd Year',
    gender: 'Female',
    dob: '2006-08-22',
    address: '18 Panampilly Nagar, Kochi, Kerala',
    status: 'Active',
    profileImage: '',
    registeredAt: '2026-12-08T14:30:00.000Z',
  },
  {
    id: 'stu-1003',
    fullName: 'Rohan Kulkarni',
    registerNumber: 'CAL-2026-003',
    email: 'rohan.k@calyrus.edu',
    phone: '+91 97654 33445',
    department: 'Information Technology',
    academicYear: '4th Year',
    gender: 'Male',
    dob: '2004-01-19',
    address: '7 Prabhat Road, Pune, Maharashtra',
    status: 'Active',
    profileImage: '',
    registeredAt: '2026-12-06T09:05:00.000Z',
  },
  {
    id: 'stu-1004',
    fullName: 'Sana Farooq',
    registerNumber: 'CAL-2026-004',
    email: 'sana.farooq@calyrus.edu',
    phone: '+91 99123 77889',
    department: 'Business Administration',
    academicYear: '1st Year',
    gender: 'Female',
    dob: '2007-11-03',
    address: '104 Banjara Hills, Hyderabad, Telangana',
    status: 'Active',
    profileImage: '',
    registeredAt: '2026-12-05T11:45:00.000Z',
  },
  {
    id: 'stu-1005',
    fullName: 'Vikramaditya Rao',
    registerNumber: 'CAL-2026-005',
    email: 'vikram.rao@calyrus.edu',
    phone: '+91 98220 55667',
    department: 'Mechanical Engineering',
    academicYear: '3rd Year',
    gender: 'Male',
    dob: '2005-06-28',
    address: '29 Anna Nagar West, Chennai, Tamil Nadu',
    status: 'Inactive',
    profileImage: '',
    registeredAt: '2026-11-24T16:20:00.000Z',
  },
  {
    id: 'stu-1006',
    fullName: 'Ishita Sen',
    registerNumber: 'CAL-2026-006',
    email: 'ishita.sen@calyrus.edu',
    phone: '+91 98301 99001',
    department: 'Electronics & Communication',
    academicYear: '2nd Year',
    gender: 'Female',
    dob: '2006-03-11',
    address: '15 Salt Lake Sector II, Kolkata, West Bengal',
    status: 'Active',
    profileImage: '',
    registeredAt: '2026-11-18T12:10:00.000Z',
  },
  {
    id: 'stu-1007',
    fullName: 'Kabir Sharma',
    registerNumber: 'CAL-2026-007',
    email: 'kabir.sharma@calyrus.edu',
    phone: '+91 98111 44556',
    department: 'Computer Science',
    academicYear: '1st Year',
    gender: 'Male',
    dob: '2007-09-09',
    address: '88 Vasant Kunj, New Delhi',
    status: 'Active',
    profileImage: '',
    registeredAt: '2026-12-10T08:20:00.000Z',
  },
  {
    id: 'stu-1008',
    fullName: 'Meera Deshmukh',
    registerNumber: 'CAL-2026-008',
    email: 'meera.d@calyrus.edu',
    phone: '+91 98900 22334',
    department: 'Design & Media',
    academicYear: '4th Year',
    gender: 'Female',
    dob: '2004-07-15',
    address: '12 Shivaji Nagar, Nagpur, Maharashtra',
    status: 'Inactive',
    profileImage: '',
    registeredAt: '2026-10-12T10:00:00.000Z',
  },
];

export const DEFAULT_SETTINGS = {
  appProfile: {
    institutionName: 'CALYRUS Academic Hub',
    academicSession: '2026–2027',
    supportEmail: 'registrar@calyrus.edu',
  },
  adminProfile: {
    name: 'Dr. Elena Vance',
    role: 'Academic Registrar',
    email: 'elena.vance@calyrus.edu',
  },
  notifications: {
    newRegistrations: true,
    statusChanges: true,
    weeklySummary: false,
  },
  theme: {
    palette: 'warm-elegance',
    compactTables: false,
  },
};

export function loadStudents() {
  try {
    const raw = localStorage.getItem(STUDENTS_KEY);
    if (!raw) {
      localStorage.setItem(STUDENTS_KEY, JSON.stringify(INITIAL_STUDENTS));
      return INITIAL_STUDENTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_STUDENTS;
  } catch {
    return INITIAL_STUDENTS;
  }
}

export function saveStudents(students) {
  try {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  } catch (err) {
    console.error('Failed to persist students:', err);
  }
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to persist settings:', err);
  }
}

export function loadAuthSession() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : { isAuthenticated: true };
  } catch {
    return { isAuthenticated: true };
  }
}

export function saveAuthSession(session) {
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  } catch (err) {
    console.error('Failed to persist auth session:', err);
  }
}
