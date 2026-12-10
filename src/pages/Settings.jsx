import React, { useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { useStudents } from '../context/StudentContext';
import { DEFAULT_SETTINGS } from '../utils/storage';

export default function Settings() {
  const { settings, updateSettings } = useStudents();
  const [draft, setDraft] = useState(settings);

  const handleNestedChange = (section, field, value) => {
    setDraft((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings(draft);
  };

  const handleResetDefaults = () => {
    setDraft(DEFAULT_SETTINGS);
    updateSettings(DEFAULT_SETTINGS);
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Settings</h1>
          <p className="page-header__subtitle">
            Manage application profile, administrator details, notifications, and theme
            preferences.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <article className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">Application Profile</h2>
              <p className="card__subtitle">Institution branding &amp; active session</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="institutionName">
                Institution Name
              </label>
              <input
                id="institutionName"
                type="text"
                className="form-input"
                value={draft.appProfile.institutionName}
                onChange={(e) =>
                  handleNestedChange('appProfile', 'institutionName', e.target.value)
                }
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="academicSession">
                Academic Session
              </label>
              <input
                id="academicSession"
                type="text"
                className="form-input"
                value={draft.appProfile.academicSession}
                onChange={(e) =>
                  handleNestedChange('appProfile', 'academicSession', e.target.value)
                }
              />
            </div>

            <div className="form-field form-field--full">
              <label className="form-label" htmlFor="supportEmail">
                Support Email
              </label>
              <input
                id="supportEmail"
                type="email"
                className="form-input"
                value={draft.appProfile.supportEmail}
                onChange={(e) =>
                  handleNestedChange('appProfile', 'supportEmail', e.target.value)
                }
              />
            </div>
          </div>
        </article>

        <article className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">Admin Profile</h2>
              <p className="card__subtitle">Displayed in the top navigation bar</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="adminName">
                Administrator Name
              </label>
              <input
                id="adminName"
                type="text"
                className="form-input"
                value={draft.adminProfile.name}
                onChange={(e) =>
                  handleNestedChange('adminProfile', 'name', e.target.value)
                }
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="adminRole">
                Role / Title
              </label>
              <input
                id="adminRole"
                type="text"
                className="form-input"
                value={draft.adminProfile.role}
                onChange={(e) =>
                  handleNestedChange('adminProfile', 'role', e.target.value)
                }
              />
            </div>

            <div className="form-field form-field--full">
              <label className="form-label" htmlFor="adminEmail">
                Admin Email
              </label>
              <input
                id="adminEmail"
                type="email"
                className="form-input"
                value={draft.adminProfile.email}
                onChange={(e) =>
                  handleNestedChange('adminProfile', 'email', e.target.value)
                }
              />
            </div>
          </div>
        </article>

        <div className="dashboard-grid dashboard-grid--even" style={{ marginBottom: 0 }}>
          <article className="card">
            <div className="card__header">
              <div>
                <h2 className="card__title">Notification Preferences</h2>
                <p className="card__subtitle">Choose which alerts to show</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={draft.notifications.newRegistrations}
                  onChange={(e) =>
                    handleNestedChange('notifications', 'newRegistrations', e.target.checked)
                  }
                />
                <span>Notify on new student registrations</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={draft.notifications.statusChanges}
                  onChange={(e) =>
                    handleNestedChange('notifications', 'statusChanges', e.target.checked)
                  }
                />
                <span>Notify on student status updates</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={draft.notifications.weeklySummary}
                  onChange={(e) =>
                    handleNestedChange('notifications', 'weeklySummary', e.target.checked)
                  }
                />
                <span>Weekly enrollment summary digest</span>
              </label>
            </div>
          </article>

          <article className="card">
            <div className="card__header">
              <div>
                <h2 className="card__title">Theme Preferences</h2>
                <p className="card__subtitle">Visual density &amp; palette</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-field">
                <label className="form-label" htmlFor="themePalette">
                  Active Palette
                </label>
                <select
                  id="themePalette"
                  className="form-select"
                  value={draft.theme.palette}
                  onChange={(e) =>
                    handleNestedChange('theme', 'palette', e.target.value)
                  }
                >
                  <option value="warm-elegance">Warm Elegance (Default)</option>
                  <option value="warm-elegance-high-contrast">
                    Warm Elegance — Crisp Borders
                  </option>
                </select>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={draft.theme.compactTables}
                  onChange={(e) =>
                    handleNestedChange('theme', 'compactTables', e.target.checked)
                  }
                />
                <span>Use compact row spacing in student tables</span>
              </label>
            </div>
          </article>
        </div>

        <div className="form-actions" style={{ marginTop: 4 }}>
          <button type="submit" className="btn btn--primary">
            <Save size={16} />
            <span>Save Preferences</span>
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleResetDefaults}
          >
            <RotateCcw size={16} />
            <span>Restore Defaults</span>
          </button>
        </div>
      </form>
    </section>
  );
}
