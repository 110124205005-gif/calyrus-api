import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, X } from 'lucide-react';
import { useStudents } from '../context/StudentContext';
import {
  DEPARTMENTS,
  ACADEMIC_YEARS,
  STUDENT_STATUSES,
} from '../utils/storage';
import StudentTable from '../components/StudentTable';
import StudentForm from '../components/StudentForm';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Students() {
  const {
    students,
    studentsLoading,
    studentsError,
    globalSearch,
    setGlobalSearch,
    updateStudent,
    deleteStudent,
    settings,
  } = useStudents();

  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  const filteredStudents = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();

    const filtered = students.filter((student) => {
      const matchesQuery =
        !query ||
        student.fullName.toLowerCase().includes(query) ||
        student.registerNumber.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query);

      const matchesDept =
        departmentFilter === 'All' || student.department === departmentFilter;
      const matchesYear =
        yearFilter === 'All' || student.academicYear === yearFilter;
      const matchesStatus =
        statusFilter === 'All' || student.status === statusFilter;

      return matchesQuery && matchesDept && matchesYear && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.registeredAt) - new Date(b.registeredAt);
        case 'name-asc':
          return a.fullName.localeCompare(b.fullName);
        case 'name-desc':
          return b.fullName.localeCompare(a.fullName);
        case 'reg-asc':
          return a.registerNumber.localeCompare(b.registerNumber);
        case 'newest':
        default:
          return new Date(b.registeredAt) - new Date(a.registeredAt);
      }
    });
  }, [students, globalSearch, departmentFilter, yearFilter, statusFilter, sortBy]);

  const clearFilters = () => {
    setGlobalSearch('');
    setDepartmentFilter('All');
    setYearFilter('All');
    setStatusFilter('All');
    setSortBy('newest');
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Students Directory</h1>
          <p className="page-header__subtitle">
            Showing <strong>{filteredStudents.length}</strong> of{' '}
            <strong>{students.length}</strong> total students
          </p>
        </div>

        <div className="page-header__actions">
          <Link to="/add-student" className="btn btn--primary">
            <Plus size={18} />
            <span>Add Student</span>
          </Link>
        </div>
      </div>

      <article className="card">
        {/* Search, Filters & Sort */}
        <div className="filters-bar">
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="search"
              className="form-input"
              style={{ paddingLeft: 36 }}
              placeholder="Search name or register number..."
              aria-label="Search students by name or register number"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select"
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            aria-label="Filter by academic year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
          >
            <option value="All">All Years</option>
            {ACADEMIC_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {STUDENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            aria-label="Sort student records"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="name-asc">Sort: Name (A–Z)</option>
            <option value="name-desc">Sort: Name (Z–A)</option>
            <option value="reg-asc">Sort: Register No.</option>
          </select>
        </div>

        <StudentTable
          students={filteredStudents}
          compact={settings.theme?.compactTables}
          onEdit={(stu) => setEditingStudent(stu)}
          onDelete={(stu) => setDeletingStudent(stu)}
          emptyTitle={studentsLoading ? 'Loading student records...' : 'No students found'}
          emptyDescription={
            studentsError ||
            (studentsLoading
              ? 'Fetching live records from Cloud Firestore.'
              : 'Try adjusting your search or filter criteria, or register a new student.')
          }
          onClearFilters={studentsLoading ? null : clearFilters}
        />
      </article>

      {/* Edit Modal */}
      {editingStudent && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card modal-card--wide">
            <div className="card__header">
              <div>
                <h2 className="card__title">Edit Student Information</h2>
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
            ? `Are you sure you want to permanently remove ${deletingStudent.fullName} (${deletingStudent.registerNumber})? This action cannot be undone.`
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
