import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useStudents } from '../context/StudentContext';
import StudentForm from '../components/StudentForm';

export default function AddStudent() {
  const { students, addStudent } = useStudents();
  const [lastAdded, setLastAdded] = useState(null);

  const handleRegister = async (studentData) => {
    const created = await addStudent(studentData);
    if (created) setLastAdded(created);
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Register New Student</h1>
          <p className="page-header__subtitle">
            Complete the enrollment form below to add a student to CALYRUS.
          </p>
        </div>

        <div className="page-header__actions">
          <Link to="/students" className="btn btn--secondary">
            <ArrowLeft size={16} />
            <span>Back to Students</span>
          </Link>
        </div>
      </div>

      {lastAdded && (
        <div
          className="card"
          style={{
            marginBottom: 20,
            borderLeft: '4px solid var(--secondary-sage)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 size={20} style={{ color: 'var(--secondary-sage)' }} />
            <div>
              <strong>{lastAdded.fullName}</strong> ({lastAdded.registerNumber}) was
              registered successfully.
            </div>
          </div>
          <Link to={`/students/${lastAdded.id}`} className="btn btn--sage btn--sm">
            View Profile
          </Link>
        </div>
      )}

      <article className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">Student Enrollment Form</h2>
            <p className="card__subtitle">
              Fields marked with * are required. Duplicate register numbers are
              automatically prevented.
            </p>
          </div>
        </div>

        <StudentForm
          existingStudents={students}
          onSubmit={handleRegister}
          submitLabel="Register Student"
        />
      </article>
    </section>
  );
}
