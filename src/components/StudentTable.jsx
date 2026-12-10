import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2, Users } from 'lucide-react';
import { getInitials } from '../utils/validation';

export default function StudentTable({
  students,
  compact = false,
  onEdit,
  onDelete,
  emptyTitle = 'No students found',
  emptyDescription = 'Try adjusting your search or filter criteria, or register a new student.',
  onClearFilters = null,
}) {
  if (students.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">
          <Users size={24} />
        </div>
        <h3 className="empty-state__title">{emptyTitle}</h3>
        <p className="empty-state__desc">{emptyDescription}</p>
        {onClearFilters && (
          <button type="button" className="btn btn--secondary btn--sm" onClick={onClearFilters}>
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Desktop & Tablet Table */}
      <div className="table-wrapper">
        <table className={`data-table ${compact ? 'data-table--compact' : ''}`}>
          <thead>
            <tr>
              <th>Student</th>
              <th>Register No.</th>
              <th>Email</th>
              <th>Department</th>
              <th>Year</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>
                  <div className="student-cell">
                    <div className="student-avatar">
                      {student.profileImage ? (
                        <img src={student.profileImage} alt={student.fullName} />
                      ) : (
                        getInitials(student.fullName)
                      )}
                    </div>
                    <Link to={`/students/${student.id}`} className="student-cell__name">
                      {student.fullName}
                    </Link>
                  </div>
                </td>
                <td style={{ fontWeight: 500 }}>{student.registerNumber}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{student.email}</td>
                <td>{student.department}</td>
                <td>{student.academicYear}</td>
                <td>
                  <span
                    className={`badge ${
                      student.status === 'Active' ? 'badge--active' : 'badge--inactive'
                    }`}
                  >
                    {student.status}
                  </span>
                </td>
                <td>
                  <div className="table-actions">
                    <Link
                      to={`/students/${student.id}`}
                      className="icon-action-btn"
                      title="View Profile"
                      aria-label={`View ${student.fullName}`}
                    >
                      <Eye size={16} />
                    </Link>
                    <button
                      type="button"
                      className="icon-action-btn"
                      title="Edit Student"
                      aria-label={`Edit ${student.fullName}`}
                      onClick={() => onEdit(student)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn icon-action-btn--danger"
                      title="Delete Student"
                      aria-label={`Delete ${student.fullName}`}
                      onClick={() => onDelete(student)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="mobile-student-list">
        {students.map((student) => (
          <article key={student.id} className="mobile-student-card">
            <div className="mobile-student-card__top">
              <div className="student-cell">
                <div className="student-avatar">
                  {student.profileImage ? (
                    <img src={student.profileImage} alt={student.fullName} />
                  ) : (
                    getInitials(student.fullName)
                  )}
                </div>
                <div>
                  <Link to={`/students/${student.id}`} className="student-cell__name">
                    {student.fullName}
                  </Link>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {student.registerNumber}
                  </div>
                </div>
              </div>
              <span
                className={`badge ${
                  student.status === 'Active' ? 'badge--active' : 'badge--inactive'
                }`}
              >
                {student.status}
              </span>
            </div>

            <div className="mobile-student-card__meta">
              <div>
                <strong>Dept:</strong> {student.department}
              </div>
              <div>
                <strong>Year:</strong> {student.academicYear}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Email:</strong> {student.email}
              </div>
            </div>

            <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
              <Link
                to={`/students/${student.id}`}
                className="btn btn--secondary btn--sm"
              >
                <Eye size={14} />
                <span>View</span>
              </Link>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onEdit(student)}
              >
                <Pencil size={14} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => onDelete(student)}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
