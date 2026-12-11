import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bell } from 'lucide-react';
import { useStudents } from '../context/StudentContext';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/validation';

export default function Navbar({ onOpenSidebar }) {
  const navigate = useNavigate();
  const { students, settings, globalSearch, setGlobalSearch } = useStudents();
  const { userProfile } = useAuth();
  const displayName = userProfile?.fullName || settings.adminProfile.name;
  const displayRole = userProfile?.role
    ? userProfile.role.charAt(0).toUpperCase() + userProfile.role.slice(1)
    : settings.adminProfile.role;
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setGlobalSearch(value);
    if (value.trim()) {
      navigate('/students');
    }
  };

  const recentRegistrations = [...students]
    .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt))
    .slice(0, 3);

  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          type="button"
          className="navbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="navbar__welcome">
          <h2>Welcome back, {displayName.split(' ')[0]}</h2>
          <p className="navbar__date">{formattedDate}</p>
        </div>
      </div>

      <div className="navbar__right">
        <div className="navbar__search">
          <Search size={16} className="navbar__search-icon" />
          <input
            type="search"
            className="navbar__search-input"
            placeholder="Search name or ID..."
            aria-label="Search students"
            value={globalSearch}
            onChange={handleSearchChange}
          />
        </div>

        <div className="notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className="navbar__icon-btn"
            aria-label="Notifications"
            onClick={() => setShowNotifications((prev) => !prev)}
          >
            <Bell size={18} />
            {recentRegistrations.length > 0 && <span className="navbar__badge" />}
          </button>

          {showNotifications && (
            <div className="notif-popover" role="region" aria-label="Recent notifications">
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 8 }}>
                Recent Activity
              </div>
              {recentRegistrations.length === 0 ? (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  No recent registrations yet.
                </p>
              ) : (
                recentRegistrations.map((stu) => (
                  <div key={stu.id} className="notif-item">
                    <strong>{stu.fullName}</strong> registered in{' '}
                    <span>{stu.department}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="navbar__profile">
          <div className="navbar__avatar">
            {getInitials(displayName)}
          </div>
          <div className="navbar__profile-info">
            <span className="navbar__profile-name">{displayName}</span>
            <span className="navbar__profile-role">{displayRole}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
