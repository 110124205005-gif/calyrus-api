import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StudentProvider, useStudents } from './context/StudentContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ConfirmDialog from './components/ConfirmDialog';
import ToastContainer from './components/ToastContainer';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import AddStudent from './pages/AddStudent';
import StudentProfile from './pages/StudentProfile';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Login from './pages/Login';

function AppShell() {
  const { auth, logout } = useStudents();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  if (!auth.isAuthenticated) {
    return (
      <>
        <Login />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onRequestLogout={() => setConfirmLogout(true)}
      />

      <div className="app-main">
        <Navbar onOpenSidebar={() => setSidebarOpen(true)} />

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/add-student" element={<AddStudent />} />
            <Route path="/students/:id" element={<StudentProfile />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <ConfirmDialog
        isOpen={confirmLogout}
        title="Sign Out of CALYRUS"
        message="Are you sure you want to end your current session? Your student records remain safely saved."
        confirmLabel="Logout"
        variant="primary"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          setSidebarOpen(false);
          logout();
        }}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StudentProvider>
        <AppShell />
      </StudentProvider>
    </BrowserRouter>
  );
}
