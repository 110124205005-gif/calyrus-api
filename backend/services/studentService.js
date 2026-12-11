const { admin, db } = require('../config/firebaseAdmin');
const { logActivity } = require('./activityService');

const COLLECTION = 'students';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function createHttpError(statusCode, message, errors = null) {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
}

function normalizeTimestamp(ts) {
  if (!ts) return new Date().toISOString();
  if (typeof ts.toDate === 'function') return ts.toDate().toISOString();
  return String(ts);
}

function formatStudentDoc(docSnap) {
  const data = docSnap.data();
  const createdAt = normalizeTimestamp(data.createdAt);
  const updatedAt = normalizeTimestamp(data.updatedAt || data.createdAt);

  return {
    id: docSnap.id,
    studentId: data.studentId || data.registerNumber || '',
    registerNumber: data.registerNumber || data.studentId || '',
    fullName: data.fullName || '',
    email: data.email || '',
    phone: data.phone || '',
    department: data.department || '',
    course: data.course || '',
    year: data.year || data.academicYear || '',
    academicYear: data.academicYear || data.year || '',
    section: data.section || '',
    gender: data.gender || '',
    dob: data.dob || '',
    address: data.address || '',
    profileImage: data.profileImage || '',
    status: data.status || 'Active',
    ownerUid: data.ownerUid || '',
    registeredAt: createdAt,
    createdAt,
    updatedAt,
  };
}

function validateStudentPayload(body = {}) {
  const errors = {};
  const studentId = (body.studentId || body.registerNumber || '').trim();
  const fullName = (body.fullName || '').trim();
  const email = (body.email || '').trim();
  const phone = (body.phone || '').trim();
  const department = (body.department || '').trim();
  const year = (body.year || body.academicYear || '').trim();
  const address = (body.address || '').trim();
  const status = body.status || 'Active';

  if (!studentId) errors.studentId = 'Student ID / Register Number is required.';
  if (!fullName || fullName.length < 2) errors.fullName = 'Full name is required (min 2 chars).';
  if (!email || !EMAIL_REGEX.test(email)) errors.email = 'Valid email address is required.';
  if (!phone || phone.replace(/\D/g, '').length < 10) {
    errors.phone = 'Valid phone number (at least 10 digits) is required.';
  }
  if (!department) errors.department = 'Department is required.';
  if (!year) errors.year = 'Academic year is required.';
  if (!address || address.length < 3) errors.address = 'Address is required.';
  if (!['Active', 'Inactive'].includes(status)) {
    errors.status = 'Status must be Active or Inactive.';
  }

  return errors;
}

async function listStudents({
  uid,
  role,
  search = '',
  department = '',
  year = '',
  status = '',
  page = 1,
  limit = 50,
}) {
  const baseRef = db.collection(COLLECTION);
  const queryRef = role === 'admin' ? baseRef : baseRef.where('ownerUid', '==', uid);
  const snapshot = await queryRef.get();

  let records = snapshot.docs
    .map(formatStudentDoc)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const q = search.trim().toLowerCase();
  if (q) {
    records = records.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }
  if (department && department !== 'All') {
    records = records.filter((s) => s.department === department);
  }
  if (year && year !== 'All') {
    records = records.filter((s) => s.year === year);
  }
  if (status && status !== 'All') {
    records = records.filter((s) => s.status === status);
  }

  const total = records.length;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
  const start = (pageNum - 1) * limitNum;
  const paginated = records.slice(start, start + limitNum);

  return {
    students: paginated,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
}

async function getStudentById({ id, uid, role }) {
  const docSnap = await db.collection(COLLECTION).doc(id).get();
  if (!docSnap.exists) {
    throw createHttpError(404, `Student with ID "${id}" not found.`);
  }
  const student = formatStudentDoc(docSnap);
  if (student.ownerUid !== uid && role !== 'admin') {
    throw createHttpError(403, 'Forbidden: You do not have permission to access this student.');
  }
  return student;
}

async function createStudent({ payload, uid }) {
  const errors = validateStudentPayload(payload);
  if (Object.keys(errors).length > 0) {
    throw createHttpError(400, 'Validation failed for student data.', errors);
  }

  const normalizedId = (payload.studentId || payload.registerNumber).trim().toUpperCase();
  const duplicateSnap = await db
    .collection(COLLECTION)
    .where('studentId', '==', normalizedId)
    .limit(1)
    .get();

  if (!duplicateSnap.empty) {
    throw createHttpError(400, `Duplicate student ID: "${normalizedId}" already exists.`);
  }

  const yearVal = (payload.year || payload.academicYear).trim();
  const now = admin.firestore.FieldValue.serverTimestamp();

  const newRecord = {
    studentId: normalizedId,
    registerNumber: normalizedId,
    fullName: payload.fullName.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    department: payload.department.trim(),
    course: (payload.course || '').trim(),
    year: yearVal,
    academicYear: yearVal,
    section: (payload.section || '').trim().toUpperCase(),
    gender: (payload.gender || '').trim(),
    dob: (payload.dob || '').trim(),
    address: payload.address.trim(),
    profileImage: payload.profileImage || '',
    status: payload.status || 'Active',
    ownerUid: uid,
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await db.collection(COLLECTION).add(newRecord);
  const createdSnap = await docRef.get();
  const created = formatStudentDoc(createdSnap);

  await logActivity({
    action: 'CREATE',
    entityType: 'student',
    entityId: created.id,
    description: `Registered student ${created.fullName} (${created.studentId})`,
    actorUid: uid,
  });

  return created;
}

async function updateStudent({ id, payload, uid, role }) {
  const docRef = db.collection(COLLECTION).doc(id);
  const existingSnap = await docRef.get();

  if (!existingSnap.exists) {
    throw createHttpError(404, `Student with ID "${id}" not found.`);
  }

  const existingData = existingSnap.data();
  if (existingData.ownerUid !== uid && role !== 'admin') {
    throw createHttpError(403, 'Forbidden: You do not have permission to update this student.');
  }

  const merged = { ...existingData, ...payload };
  const errors = validateStudentPayload(merged);
  if (Object.keys(errors).length > 0) {
    throw createHttpError(400, 'Validation failed for student update.', errors);
  }

  const normalizedId = (merged.studentId || merged.registerNumber).trim().toUpperCase();
  if (normalizedId !== existingData.studentId) {
    const duplicateSnap = await db
      .collection(COLLECTION)
      .where('studentId', '==', normalizedId)
      .get();
    const hasConflict = duplicateSnap.docs.some((d) => d.id !== id);
    if (hasConflict) {
      throw createHttpError(400, `Duplicate student ID: "${normalizedId}" already exists.`);
    }
  }

  const yearVal = (merged.year || merged.academicYear).trim();
  const updates = {
    studentId: normalizedId,
    registerNumber: normalizedId,
    fullName: merged.fullName.trim(),
    email: merged.email.trim().toLowerCase(),
    phone: merged.phone.trim(),
    department: merged.department.trim(),
    course: (merged.course || '').trim(),
    year: yearVal,
    academicYear: yearVal,
    section: (merged.section || '').trim().toUpperCase(),
    gender: (merged.gender || '').trim(),
    dob: (merged.dob || '').trim(),
    address: merged.address.trim(),
    profileImage: merged.profileImage || '',
    status: merged.status || 'Active',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  await docRef.update(updates);
  const updatedSnap = await docRef.get();
  const updated = formatStudentDoc(updatedSnap);

  await logActivity({
    action: 'UPDATE',
    entityType: 'student',
    entityId: updated.id,
    description: `Updated student ${updated.fullName} (${updated.studentId})`,
    actorUid: uid,
  });

  return updated;
}

async function deleteStudent({ id, uid, role }) {
  const docRef = db.collection(COLLECTION).doc(id);
  const existingSnap = await docRef.get();

  if (!existingSnap.exists) {
    throw createHttpError(404, `Student with ID "${id}" not found.`);
  }

  const existingData = existingSnap.data();
  if (existingData.ownerUid !== uid && role !== 'admin') {
    throw createHttpError(403, 'Forbidden: You do not have permission to delete this student.');
  }

  await docRef.delete();

  await logActivity({
    action: 'DELETE',
    entityType: 'student',
    entityId: id,
    description: `Deleted student ${existingData.fullName || ''} (${existingData.studentId})`,
    actorUid: uid,
  });

  return { id, studentId: existingData.studentId };
}

module.exports = {
  listStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
