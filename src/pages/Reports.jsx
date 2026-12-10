import React, { useMemo } from 'react';
import { Download, Users, UserCheck, UserMinus } from 'lucide-react';
import { useStudents } from '../context/StudentContext';
import { DEPARTMENTS, ACADEMIC_YEARS } from '../utils/storage';
import StatCard from '../components/StatCard';

function escapeCsvValue(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function Reports() {
  const { students, showToast } = useStudents();

  const summary = useMemo(() => {
    const total = students.length;
    const active = students.filter((s) => s.status === 'Active').length;
    const inactive = students.filter((s) => s.status === 'Inactive').length;

    const byDepartment = DEPARTMENTS.map((dept) => {
      const count = students.filter((s) => s.department === dept).length;
      return {
        label: dept,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });

    const byYear = ACADEMIC_YEARS.map((year) => {
      const count = students.filter((s) => s.academicYear === year).length;
      return {
        label: year,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });

    return { total, active, inactive, byDepartment, byYear };
  }, [students]);

  const handleExportCsv = () => {
    if (students.length === 0) {
      showToast('No student records available to export.', 'error');
      return;
    }

    const headers = [
      'Register Number',
      'Full Name',
      'Email',
      'Phone',
      'Department',
      'Academic Year',
      'Gender',
      'Date of Birth',
      'Status',
      'Address',
      'Registered At',
    ];

    const rows = students.map((s) =>
      [
        s.registerNumber,
        s.fullName,
        s.email,
        s.phone,
        s.department,
        s.academicYear,
        s.gender,
        s.dob,
        s.status,
        s.address,
        s.registeredAt,
      ]
        .map(escapeCsvValue)
        .join(',')
    );

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `calyrus-students-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Exported ${students.length} student records to CSV.`);
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Academic Reports</h1>
          <p className="page-header__subtitle">
            Department, academic year, and status breakdowns with CSV export.
          </p>
        </div>

        <div className="page-header__actions">
          <button type="button" className="btn btn--primary" onClick={handleExportCsv}>
            <Download size={17} />
            <span>Export to CSV</span>
          </button>
        </div>
      </div>

      <div className="stats-grid stats-grid--3">
        <StatCard
          label="Total Students"
          value={summary.total}
          description="Complete student directory"
          icon={Users}
          tone="terracotta"
        />
        <StatCard
          label="Active Students"
          value={summary.active}
          description="Active academic standing"
          icon={UserCheck}
          tone="sage"
        />
        <StatCard
          label="Inactive Students"
          value={summary.inactive}
          description="Inactive or graduated records"
          icon={UserMinus}
          tone="beige"
        />
      </div>

      <div className="dashboard-grid dashboard-grid--even">
        <article className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">Department-wise Student Count</h2>
              <p className="card__subtitle">Distribution across programs</p>
            </div>
          </div>

          <div className="bar-chart">
            {summary.byDepartment.map((item) => (
              <div key={item.label} className="bar-chart__row">
                <div className="bar-chart__meta">
                  <span className="bar-chart__name">{item.label}</span>
                  <span className="bar-chart__count">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="bar-chart__track">
                  <div className="bar-chart__fill" style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">Year-wise Student Count</h2>
              <p className="card__subtitle">Students grouped by academic year</p>
            </div>
          </div>

          <div className="bar-chart">
            {summary.byYear.map((item) => (
              <div key={item.label} className="bar-chart__row">
                <div className="bar-chart__meta">
                  <span className="bar-chart__name">{item.label}</span>
                  <span className="bar-chart__count">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="bar-chart__track">
                  <div
                    className="bar-chart__fill bar-chart__fill--sage"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
