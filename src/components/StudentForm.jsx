import React, { useState, useEffect } from 'react';
import { Upload, RotateCcw, UserPlus, Save, X } from 'lucide-react';
import {
  DEPARTMENTS,
  ACADEMIC_YEARS,
  STUDENT_STATUSES,
} from '../utils/storage';
import { validateStudentForm, getInitials } from '../utils/validation';

const EMPTY_FORM = {
  fullName: '',
  registerNumber: '',
  email: '',
  phone: '',
  department: '',
  course: '',
  academicYear: '',
  section: '',
  gender: '',
  dob: '',
  address: '',
  profileImage: '',
  status: 'Active',
};

export default function StudentForm({
  initialData = null,
  existingStudents = [],
  onSubmit,
  onCancel = null,
  submitLabel = 'Register Student',
}) {
  const isEditing = Boolean(initialData?.id);
  const [formData, setFormData] = useState(
    initialData ? { ...EMPTY_FORM, ...initialData } : EMPTY_FORM
  );
  const [errors, setErrors] = useState({});
  const [formBannerError, setFormBannerError] = useState('');

  useEffect(() => {
    setFormData(initialData ? { ...EMPTY_FORM, ...initialData } : EMPTY_FORM);
    setErrors({});
    setFormBannerError('');
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formBannerError) {
      setFormBannerError('');
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        profileImage: 'Please select a valid image file.',
      }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, profileImage: String(reader.result || '') }));
      setErrors((prev) => ({ ...prev, profileImage: '' }));
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setFormData(initialData ? { ...EMPTY_FORM, ...initialData } : EMPTY_FORM);
    setErrors({});
    setFormBannerError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateStudentForm(
      formData,
      existingStudents,
      initialData?.id || null
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFormBannerError('Please fix the highlighted fields before submitting.');
      return;
    }
    onSubmit({
      ...formData,
      fullName: formData.fullName.trim(),
      registerNumber: formData.registerNumber.trim().toUpperCase(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
    });
    if (!isEditing) {
      setFormData(EMPTY_FORM);
    }
    setErrors({});
    setFormBannerError('');
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formBannerError && (
        <div
          role="alert"
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--danger-soft)',
            color: 'var(--danger)',
            fontSize: '0.88rem',
            fontWeight: 500,
            marginBottom: 18,
          }}
        >
          {formBannerError}
        </div>
      )}

      <div className="form-grid">
        {/* Optional Profile Image */}
        <div className="form-field form-field--full">
          <label className="form-label" htmlFor="student-avatar-upload">
            Profile Image (Optional)
          </label>
          <div className="avatar-upload">
            <div className="student-avatar" style={{ width: 54, height: 54 }}>
              {formData.profileImage ? (
                <img src={formData.profileImage} alt="Student preview" />
              ) : (
                getInitials(formData.fullName || 'New Student')
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <label htmlFor="student-avatar-upload" className="btn btn--secondary btn--sm">
                <Upload size={15} />
                <span>Upload Photo</span>
              </label>
              <input
                id="student-avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
              {formData.profileImage && (
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => setFormData((prev) => ({ ...prev, profileImage: '' }))}
                >
                  <X size={14} />
                  <span>Remove</span>
                </button>
              )}
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                PNG, JPG up to 2MB
              </span>
            </div>
          </div>
          {errors.profileImage && <span className="form-error">{errors.profileImage}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="fullName">
            Full Name<span className="form-label__req">*</span>
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            className={`form-input ${errors.fullName ? 'form-input--error' : ''}`}
            placeholder="e.g. Aarav Mehta"
            value={formData.fullName}
            onChange={handleChange}
          />
          {errors.fullName && <span className="form-error">{errors.fullName}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="registerNumber">
            Student ID / Register Number<span className="form-label__req">*</span>
          </label>
          <input
            id="registerNumber"
            name="registerNumber"
            type="text"
            className={`form-input ${errors.registerNumber ? 'form-input--error' : ''}`}
            placeholder="e.g. CAL-2026-009"
            value={formData.registerNumber}
            onChange={handleChange}
          />
          {errors.registerNumber && (
            <span className="form-error">{errors.registerNumber}</span>
          )}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="email">
            Email Address<span className="form-label__req">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className={`form-input ${errors.email ? 'form-input--error' : ''}`}
            placeholder="student@calyrus.edu"
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="phone">
            Phone Number<span className="form-label__req">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            className={`form-input ${errors.phone ? 'form-input--error' : ''}`}
            placeholder="+91 98765 43210"
            value={formData.phone}
            onChange={handleChange}
          />
          {errors.phone && <span className="form-error">{errors.phone}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="department">
            Department<span className="form-label__req">*</span>
          </label>
          <select
            id="department"
            name="department"
            className={`form-select ${errors.department ? 'form-input--error' : ''}`}
            value={formData.department}
            onChange={handleChange}
          >
            <option value="">Select department</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          {errors.department && <span className="form-error">{errors.department}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="course">
            Course / Program
          </label>
          <input
            id="course"
            name="course"
            type="text"
            className="form-input"
            placeholder="e.g. B.Tech IT"
            value={formData.course}
            onChange={handleChange}
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="academicYear">
            Academic Year<span className="form-label__req">*</span>
          </label>
          <select
            id="academicYear"
            name="academicYear"
            className={`form-select ${errors.academicYear ? 'form-input--error' : ''}`}
            value={formData.academicYear}
            onChange={handleChange}
          >
            <option value="">Select academic year</option>
            {ACADEMIC_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
          {errors.academicYear && (
            <span className="form-error">{errors.academicYear}</span>
          )}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="section">
            Section
          </label>
          <input
            id="section"
            name="section"
            type="text"
            className="form-input"
            placeholder="e.g. A"
            value={formData.section}
            onChange={handleChange}
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="gender">
            Gender<span className="form-label__req">*</span>
          </label>
          <select
            id="gender"
            name="gender"
            className={`form-select ${errors.gender ? 'form-input--error' : ''}`}
            value={formData.gender}
            onChange={handleChange}
          >
            <option value="">Select gender</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Non-binary">Non-binary</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
          {errors.gender && <span className="form-error">{errors.gender}</span>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="dob">
            Date of Birth<span className="form-label__req">*</span>
          </label>
          <input
            id="dob"
            name="dob"
            type="date"
            className={`form-input ${errors.dob ? 'form-input--error' : ''}`}
            value={formData.dob}
            onChange={handleChange}
          />
          {errors.dob && <span className="form-error">{errors.dob}</span>}
        </div>

        {isEditing && (
          <div className="form-field">
            <label className="form-label" htmlFor="status">
              Enrollment Status
            </label>
            <select
              id="status"
              name="status"
              className="form-select"
              value={formData.status}
              onChange={handleChange}
            >
              {STUDENT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="form-field form-field--full">
          <label className="form-label" htmlFor="address">
            Address<span className="form-label__req">*</span>
          </label>
          <textarea
            id="address"
            name="address"
            rows={3}
            className={`form-textarea ${errors.address ? 'form-input--error' : ''}`}
            placeholder="Street, city, state, postal code"
            value={formData.address}
            onChange={handleChange}
          />
          {errors.address && <span className="form-error">{errors.address}</span>}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn--primary">
          {isEditing ? <Save size={17} /> : <UserPlus size={17} />}
          <span>{submitLabel}</span>
        </button>

        <button type="button" className="btn btn--secondary" onClick={handleReset}>
          <RotateCcw size={16} />
          <span>Reset Form</span>
        </button>

        {onCancel && (
          <button type="button" className="btn btn--secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
