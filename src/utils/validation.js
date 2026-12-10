/**
 * Validation helpers for CALYRUS student registration & editing.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_REGEX = /^\+?[\d\s\-()]{7,20}$/;

export function validateStudentForm(formData, existingStudents = [], editingStudentId = null) {
  const errors = {};

  if (!formData.fullName?.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (formData.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const regNo = formData.registerNumber?.trim();
  if (!regNo) {
    errors.registerNumber = 'Student ID / Register Number is required.';
  } else {
    const duplicate = existingStudents.find(
      (student) =>
        student.registerNumber.trim().toLowerCase() === regNo.toLowerCase() &&
        student.id !== editingStudentId
    );
    if (duplicate) {
      errors.registerNumber = `Register Number "${regNo}" already exists.`;
    }
  }

  const email = formData.email?.trim();
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const phone = formData.phone?.trim();
  if (!phone) {
    errors.phone = 'Phone number is required.';
  } else {
    const digitCount = phone.replace(/\D/g, '').length;
    if (!PHONE_DIGITS_REGEX.test(phone) || digitCount < 10 || digitCount > 15) {
      errors.phone = 'Enter a valid phone number (10–15 digits).';
    }
  }

  if (!formData.department?.trim()) {
    errors.department = 'Please select a department.';
  }

  if (!formData.academicYear?.trim()) {
    errors.academicYear = 'Please select an academic year.';
  }

  if (!formData.gender?.trim()) {
    errors.gender = 'Please select a gender.';
  }

  if (!formData.dob?.trim()) {
    errors.dob = 'Date of birth is required.';
  } else {
    const dobDate = new Date(formData.dob);
    const today = new Date();
    if (Number.isNaN(dobDate.getTime()) || dobDate >= today) {
      errors.dob = 'Date of birth must be in the past.';
    }
  }

  if (!formData.address?.trim()) {
    errors.address = 'Address is required.';
  } else if (formData.address.trim().length < 5) {
    errors.address = 'Please enter a complete address.';
  }

  return errors;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
