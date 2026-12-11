import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loadSettings, saveSettings } from '../utils/storage';
import { useAuth } from './AuthContext';
import {
  fetchStudentsApi,
  createStudentApi,
  updateStudentApi,
  deleteStudentApi,
} from '../services/api';

const StudentContext = createContext(null);

export function StudentProvider({ children }) {
  const { currentUser, authLoading } = useAuth();
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState('');
  const [settings, setSettings] = useState(() => loadSettings());
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const refreshStudents = useCallback(async () => {
    if (!currentUser) {
      setStudents([]);
      setStudentsLoading(false);
      setStudentsError('');
      return;
    }

    setStudentsLoading(true);
    setStudentsError('');
    try {
      const list = await fetchStudentsApi({ limit: 100 });
      setStudents(list);
    } catch (err) {
      console.error('API fetchStudents error:', err);
      setStudentsError(err.message || 'Unable to load student records from API.');
      showToast(err.message || 'Failed to connect to Calyra API.', 'error');
    } finally {
      setStudentsLoading(false);
    }
  }, [currentUser, showToast]);

  useEffect(() => {
    if (!authLoading) {
      refreshStudents();
    }
  }, [authLoading, refreshStudents]);

  const addStudent = useCallback(
    async (studentData) => {
      try {
        const created = await createStudentApi(studentData);
        setStudents((prev) => [created, ...prev]);
        showToast(`${created.fullName} has been registered successfully.`);
        return created;
      } catch (err) {
        console.error('API createStudent error:', err);
        showToast(err.message || 'Failed to register student.', 'error');
        return null;
      }
    },
    [showToast]
  );

  const updateStudent = useCallback(
    async (id, updatedFields) => {
      try {
        const updated = await updateStudentApi(id, updatedFields);
        setStudents((prev) =>
          prev.map((student) => (student.id === id ? updated : student))
        );
        showToast('Student record updated successfully.');
        return updated;
      } catch (err) {
        console.error('API updateStudent error:', err);
        showToast(err.message || 'Failed to update student record.', 'error');
        return null;
      }
    },
    [showToast]
  );

  const deleteStudent = useCallback(
    async (id) => {
      const target = students.find((s) => s.id === id);
      try {
        await deleteStudentApi(id);
        setStudents((prev) => prev.filter((student) => student.id !== id));
        showToast(
          target ? `Removed ${target.fullName} from records.` : 'Student record deleted.'
        );
        return true;
      } catch (err) {
        console.error('API deleteStudent error:', err);
        showToast(err.message || 'Failed to delete student record.', 'error');
        return false;
      }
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

  return (
    <StudentContext.Provider
      value={{
        students,
        studentsLoading,
        studentsError,
        refreshStudents,
        settings,
        globalSearch,
        setGlobalSearch,
        toasts,
        showToast,
        addStudent,
        updateStudent,
        deleteStudent,
        updateSettings,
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
