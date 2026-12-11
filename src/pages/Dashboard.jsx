import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserPlus,
  UserMinus,
  ArrowRight,
  Plus,
  X,
} from 'lucide-react';
import { useStudents } from '../context/StudentContext';
import { DEPARTMENTS } from '../utils/storage';
import StatCard from '../components/StatCard';
import StudentTable from '../components/StudentTable';
import StudentForm from '../components/StudentForm';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Dashboard() {
  const { students, studentsLoading, studentsError, updateStudent, deleteStudent } = useStudents();
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  const stats = useMemo(() => {
    const total = students.length;
    const active = students.filter((s) => s.status === 'Active').length;
    const inactive = students.filter((s) => s.status === 'Inactive').length;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentCount = students.filter(
      (s) => new Date(s.registeredAt) >= thirtyDaysAgo
    ).length;

    return { total, active, inactive, recentCount };
  }, [students]);

  const departmentCounts = useMemo(() => {
    const counts = DEPARTMENTS.map((dept) => ({
      name: dept,
      count: students.filter((s) => s.department === dept).length,
    }));
    const max = Math.max(...counts.map((c) => c.count), 1);
    return counts.map((c) => ({ ...c, pct: Math.round((c.count / max) * 100) }));
  }, [students]);

  const recentStudents = useMemo(() => {
    return [...students]
      .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt))
      .slice(0, 5);
  }, [students]);

  const activePct =
    stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0;
  const inactivePct = stats.total > 0 ? 100 - activePct : 0;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Academic Dashboard</h1>
          <p className="page-header__subtitle">
            A smarter and simpler way to manage student information.
          </p>
        </div>

        <div className="page-header__actions">
          <Link to="/students" className="btn btn--secondary">
            <span>View All Students</span>
          </Link>
          <Link to="/add-student" className="btn btn--primary">
            <Plus size={18} />
            <span>Quick Add Student</span>
          </Link>
        </div>
      </div>

      {/* Four Key Statistic Cards */}
      <div className="stats-grid">
        <StatCard
          label="Total Students"
          value={stats.total}
          description="Registered across all departments"
          icon={Users}
          tone="terracotta"
        />
        <StatCard
          label="Active Students"
          value={stats.active}
          description="Currently enrolled this session"
          icon={UserCheck}
          tone="sage"
        />
        <StatCard
          label="New Registrations"
          value={stats.recentCount}
          description="Joined within the last 30 days"
          icon={UserPlus}
          tone="terracotta"
        />
        <StatCard
          label="Inactive Students"
          value={stats.inactive}
          description="On leave or archived records"
          icon={UserMinus}
          tone="beige"
        />
      </div>

      {/* Overview Chart & Status Overview */}
      <div className="dashboard-grid">
        <article className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">Student Registration Overview</h2>
              <p className="card__subtitle">
                Enrollment distribution by academic department
              </p>
            </div>
            <Link to="/reports" className="btn btn--secondary btn--sm">
              <span>Full Report</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="bar-chart">
            {departmentCounts.map((dept) => (
              <div key={dept.name} className="bar-chart__row">
                <div className="bar-chart__meta">
                  <span className="bar-chart__name">{dept.name}</span>
                  <span className="bar-chart__count">
                    {dept.count} {dept.count === 1 ? 'student' : 'students'}
                  </span>
                </div>
                <div className="bar-chart__track">
                  <div
                    className="bar-chart__fill"
                    style={{ width: `${dept.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">Student Status Overview</h2>
              <p className="card__subtitle">Active vs. inactive enrollment ratio</p>
            </div>
          </div>

          <div className="status-overview">
            <div className="status-meter" aria-label="Student status distribution">
              <div
                className="status-meter__active"
                style={{ width: `${activePct}%` }}
                title={`Active: ${activePct}%`}
              />
              <div
                className="status-meter__inactive"
                style={{ width: `${inactivePct}%` }}
                title={`Inactive: ${inactivePct}%`}
              />
            </div>

            <div className="status-legend">
              <div className="status-legend__item">
                <div className="status-legend__label">
                  <span
                    className="status-legend__dot"
                    style={{ background: 'var(--secondary-sage)' }}
                  />
                  Active ({activePct}%)
                </div>
                <div className="status-legend__val">{stats.active}</div>
              </div>

              <div className="status-legend__item">
                <div className="status-legend__label">
                  <span
                    className="status-legend__dot"
                    style={{ background: 'var(--soft-beige)' }}
                  />
                  Inactive ({inactivePct}%)
                </div>
                <div className="status-legend__val">{stats.inactive}</div>
              </div>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-cream)',
                border: '1px solid var(--border-color)',
                fontSize: '0.86rem',
                color: 'var(--text-secondary)',
              }}
            >
              <strong style={{ color: 'var(--text-main)' }}>CALYRUS Tip:</strong>{' '}
              Keep student records up to date or export CSV summaries from the Reports
              tab anytime.
            </div>
          </div>
        </article>
      </div>

      {/* Recent Registered Students */}
      <article className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">Recent Registered Students</h2>
            <p className="card__subtitle">
              Latest {recentStudents.length} entries added to CALYRUS
            </p>
          </div>
          <Link to="/students" className="btn btn--secondary btn--sm">
            <span>Manage Directory</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <StudentTable
          students={recentStudents}
          compact
          onEdit={(stu) => setEditingStudent(stu)}
          onDelete={(stu) => setDeletingStudent(stu)}
          emptyTitle={studentsLoading ? 'Loading students...' : 'No students registered yet'}
          emptyDescription={
            studentsError ||
            (studentsLoading
              ? 'Syncing live student records from Cloud Firestore.'
              : 'Add your first student to see live enrollment statistics and recent activity.')
          }
        />
      </article>

      {/* Edit Modal */}
      {editingStudent && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card modal-card--wide">
            <div className="card__header">
              <div>
                <h2 className="card__title">Edit Student Record</h2>
                <p className="card__subtitle">{editingStudent.registerNumber}</p>
              </div>
              <button
                type="button"
                className="icon-action-btn"
                onClick={() => setEditingStudent(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <StudentForm
              initialData={editingStudent}
              existingStudents={students}
              submitLabel="Save Changes"
              onCancel={() => setEditingStudent(null)}
              onSubmit={(updated) => {
                updateStudent(editingStudent.id, updated);
                setEditingStudent(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingStudent)}
        title="Delete Student Record"
        message={
          deletingStudent
            ? `Are you sure you want to permanently remove ${deletingStudent.fullName} (${deletingStudent.registerNumber})?`
            : ''
        }
        confirmLabel="Delete Student"
        onCancel={() => setDeletingStudent(null)}
        onConfirm={() => {
          deleteStudent(deletingStudent.id);
          setDeletingStudent(null);
        }}
      />
    </section>
  );
}
