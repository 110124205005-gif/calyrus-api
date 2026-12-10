import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  loadStudents,
  saveStudents,
  loadSettings,
  saveSettings,
  loadAuthSession,
  saveAuthSession,
} from '../utils/storage';

const StudentContext = createContext(null);

export function StudentProvider({ children }) {
  const [students, setStudents] = useState(() => loadStudents());
  const [settings, setSettings] = useState(() => loadSettings());
  const [auth, setAuth] = useState(() => loadAuthSession());
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    saveStudents(students);
  }, [students]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveAuthSession(auth);
  }, [auth]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const addStudent = useCallback(
    (studentData) => {
      const newStudent = {
        ...studentData,
        id: `stu-${Date.now()}`,
        status: studentData.status || 'Active',
        registeredAt: new Date().toISOString(),
      };
      setStudents((prev) => [newStudent, ...prev]);
      showToast(`${newStudent.fullName} has been registered successfully.`);
      return newStudent;
    },
    [showToast]
  );

  const updateStudent = useCallback(
    (id, updatedFields) => {
      setStudents((prev) =>
        prev.map((student) =>
          student.id === id ? { ...student, ...updatedFields } : student
        )
      );
      showToast('Student record updated successfully.');
    },
    [showToast]
  );

  const deleteStudent = useCallback(
    (id) => {
      const target = students.find((s) => s.id === id);
      setStudents((prev) => prev.filter((student) => student.id !== id));
      showToast(
        target ? `Removed ${target.fullName} from records.` : 'Student record deleted.'
      );
    },
    [students, showToast]
  );

  const updateSettings = useCallback(
    (nextSettings) => {
      setSettings(nextSettings);
      showToast('Settings saved successfully.');
    },
    [showToast]
  );

  const login = useCallback(
    (email) => {
      setAuth({ isAuthenticated: true, email });
      showToast('Welcome back to CALYRUS.');
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setAuth({ isAuthenticated: false });
    showToast('Signed out of CALYRUS.');
  }, [showToast]);

  return (
    <StudentContext.Provider
      value={{
        students,
        settings,
        auth,
        globalSearch,
        setGlobalSearch,
        toasts,
        showToast,
        addStudent,
        updateStudent,
        deleteStudent,
        updateSettings,
        login,
        logout,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
}

export function useStudents() {
  const ctx = useContext(StudentContext);
  if (!ctx) {
    throw new Error('useStudents must be used inside a StudentProvider');
  }
  return ctx;
}
