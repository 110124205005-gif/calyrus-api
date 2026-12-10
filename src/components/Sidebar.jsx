import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  BarChart3,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import CalyrusLogo from './CalyrusLogo';
import { useStudents } from '../context/StudentContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/add-student', label: 'Add Student', icon: UserPlus },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose, onRequestLogout }) {
  const { settings } = useStudents();

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}
        aria-label="Primary Sidebar"
      >
        <div>
          <div className="sidebar__header">
            <CalyrusLogo size={38} compact showTagline={false} />
            <button
              type="button"
              className="sidebar__close-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="sidebar__nav">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar__footer">
          <div className="sidebar__session-card">
            <div className="sidebar__session-label">Academic Session</div>
            <div className="sidebar__session-value">
              {settings.appProfile.academicSession}
            </div>
          </div>

          <button
            type="button"
            className="sidebar__logout-btn"
            onClick={onRequestLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
