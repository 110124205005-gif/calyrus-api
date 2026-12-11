import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, X } from 'lucide-react';
import { useStudents } from '../context/StudentContext';
import { getInitials } from '../utils/validation';
import StudentForm from '../components/StudentForm';
import ConfirmDialog from '../components/ConfirmDialog';

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { students, updateStudent, deleteStudent } = useStudents();
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const student = students.find((s) => s.id === id);

  if (!student) {
    return (
      <section className="card">
        <div className="empty-state">
          <h2 className="empty-state__title">Student Not Found</h2>
          <p className="empty-state__desc">
            The requested student record could not be found or may have been removed.
          </p>
          <Link to="/students" className="btn btn--primary">
            <ArrowLeft size={16} />
            <span>Back to Students</span>
          </Link>
        </div>
      </section>
    );
  }

  const formattedRegDate = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(new Date(student.registeredAt));

  return (
    <section>
      <div className="page-header">
        <div>
          <Link
            to="/students"
            className="btn btn--secondary btn--sm"
            style={{ marginBottom: 10 }}
          >
            <ArrowLeft size={14} />
            <span>Back to Students</span>
          </Link>
          <h1 className="page-header__title">Student Profile</h1>
        </div>

        <div className="page-header__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => setIsEditing(true)}
          >
            <Pencil size={16} />
            <span>Edit Student</span>
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 size={16} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <article className="card">
        <div className="profile-banner">
          <div className="profile-identity">
            <div className="student-avatar student-avatar--lg">
              {student.profileImage ? (
                <img src={student.profileImage} alt={student.fullName} />
              ) : (
                getInitials(student.fullName)
              )}
            </div>
            <div>
              <h2 style={{ fontSize: '1.45rem' }}>{student.fullName}</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                {student.registerNumber} • {student.department}
              </p>
            </div>
          </div>

          <span
            className={`badge ${
              student.status === 'Active' ? 'badge--active' : 'badge--inactive'
            }`}
            style={{ fontSize: '0.88rem', padding: '6px 14px' }}
          >
            {student.status}
          </span>
        </div>

        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-item__label">Email Address</div>
            <div className="detail-item__value">{student.email}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item__label">Phone Number</div>
            <div className="detail-item__value">{student.phone}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item__label">Department</div>
            <div className="detail-item__value">{student.department}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item__label">Course / Section</div>
            <div className="detail-item__value">
              {[student.course, student.section ? `Sec ${student.section}` : '']
                .filter(Boolean)
                .join(' • ') || '—'}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-item__label">Academic Year</div>
            <div className="detail-item__value">{student.academicYear}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item__label">Gender</div>
            <div className="detail-item__value">{student.gender}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item__label">Date of Birth</div>
            <div className="detail-item__value">{student.dob}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item__label">Registration Date</div>
            <div className="detail-item__value">{formattedRegDate}</div>
          </div>

          <div className="detail-item detail-item--wide">
            <div className="detail-item__label">Residential Address</div>
            <div className="detail-item__value">{student.address}</div>
          </div>
        </div>
      </article>

      {isEditing && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card modal-card--wide">
            <div className="card__header">
              <div>
                <h2 className="card__title">Edit Student Profile</h2>
                <p className="card__subtitle">{student.registerNumber}</p>
              </div>
              <button
                type="button"
                className="icon-action-btn"
                onClick={() => setIsEditing(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <StudentForm
              initialData={student}
              existingStudents={students}
              submitLabel="Save Changes"
              onCancel={() => setIsEditing(false)}
              onSubmit={(updated) => {
                updateStudent(student.id, updated);
                setIsEditing(false);
              }}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Delete Student Profile"
        message={`Are you sure you want to delete ${student.fullName} (${student.registerNumber})?`}
        confirmLabel="Delete Student"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteStudent(student.id);
          navigate('/students');
        }}
      />
    </section>
  );
}
