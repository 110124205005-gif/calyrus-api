const { admin, db } = require('../config/firebaseAdmin');
const { logActivity } = require('./activityService');

const COLLECTION = 'departments';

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

function formatDepartmentDoc(docSnap) {
  const data = docSnap.data();
  const createdAt = normalizeTimestamp(data.createdAt);
  const updatedAt = normalizeTimestamp(data.updatedAt || data.createdAt);

  return {
    id: docSnap.id,
    name: data.name || '',
    code: data.code || '',
    headOfDepartment: data.headOfDepartment || '',
    description: data.description || '',
    status: data.status || 'Active',
    ownerUid: data.ownerUid || '',
    createdAt,
    updatedAt,
  };
}

function validateDepartmentPayload(body = {}) {
  const errors = {};
  const name = (body.name || '').trim();
  const code = (body.code || '').trim();
  const status = body.status || 'Active';

  if (!name || name.length < 2) {
    errors.name = 'Department name is required (min 2 characters).';
  }
  if (!code || code.length < 2) {
    errors.code = 'Department code is required (e.g. IT, CSE).';
  }
  if (!['Active', 'Inactive'].includes(status)) {
    errors.status = 'Status must be Active or Inactive.';
  }
  return errors;
}

async function listDepartments({ uid, role }) {
  const baseRef = db.collection(COLLECTION);
  const queryRef = role === 'admin' ? baseRef : baseRef.where('ownerUid', '==', uid);
  const snapshot = await queryRef.get();

  return snapshot.docs
    .map(formatDepartmentDoc)
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function createDepartment({ payload, uid }) {
  const errors = validateDepartmentPayload(payload);
  if (Object.keys(errors).length > 0) {
    throw createHttpError(400, 'Validation failed for department data.', errors);
  }

  const normalizedCode = payload.code.trim().toUpperCase();
  const duplicateSnap = await db
    .collection(COLLECTION)
    .where('code', '==', normalizedCode)
    .limit(1)
    .get();

  if (!duplicateSnap.empty) {
    throw createHttpError(400, `Department code "${normalizedCode}" already exists.`);
  }

  const now = admin.firestore.FieldValue.serverTimestamp();
  const docRef = await db.collection(COLLECTION).add({
    name: payload.name.trim(),
    code: normalizedCode,
    headOfDepartment: (payload.headOfDepartment || '').trim(),
    description: (payload.description || '').trim(),
    status: payload.status || 'Active',
    ownerUid: uid,
    createdAt: now,
    updatedAt: now,
  });

  const created = formatDepartmentDoc(await docRef.get());
  await logActivity({
    action: 'CREATE',
    entityType: 'department',
    entityId: created.id,
    description: `Created department ${created.name} (${created.code})`,
    actorUid: uid,
  });

  return created;
}

async function updateDepartment({ id, payload, uid, role }) {
  const docRef = db.collection(COLLECTION).doc(id);
  const existingSnap = await docRef.get();
  if (!existingSnap.exists) {
    throw createHttpError(404, `Department with ID "${id}" not found.`);
  }

  const existingData = existingSnap.data();
  if (existingData.ownerUid !== uid && role !== 'admin') {
    throw createHttpError(403, 'Forbidden: You do not have permission to update this department.');
  }

  const merged = { ...existingData, ...payload };
  const errors = validateDepartmentPayload(merged);
  if (Object.keys(errors).length > 0) {
    throw createHttpError(400, 'Validation failed for department update.', errors);
  }

  const normalizedCode = merged.code.trim().toUpperCase();
  if (normalizedCode !== existingData.code) {
    const duplicateSnap = await db
      .collection(COLLECTION)
      .where('code', '==', normalizedCode)
      .get();
    if (duplicateSnap.docs.some((d) => d.id !== id)) {
      throw createHttpError(400, `Department code "${normalizedCode}" already exists.`);
    }
  }

  await docRef.update({
    name: merged.name.trim(),
    code: normalizedCode,
    headOfDepartment: (merged.headOfDepartment || '').trim(),
    description: (merged.description || '').trim(),
    status: merged.status || 'Active',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  const updated = formatDepartmentDoc(await docRef.get());
  await logActivity({
    action: 'UPDATE',
    entityType: 'department',
    entityId: updated.id,
    description: `Updated department ${updated.name} (${updated.code})`,
    actorUid: uid,
  });

  return updated;
}

async function deleteDepartment({ id, uid, role }) {
  const docRef = db.collection(COLLECTION).doc(id);
  const existingSnap = await docRef.get();
  if (!existingSnap.exists) {
    throw createHttpError(404, `Department with ID "${id}" not found.`);
  }

  const existingData = existingSnap.data();
  if (existingData.ownerUid !== uid && role !== 'admin') {
    throw createHttpError(403, 'Forbidden: You do not have permission to delete this department.');
  }

  await docRef.delete();
  await logActivity({
    action: 'DELETE',
    entityType: 'department',
    entityId: id,
    description: `Deleted department ${existingData.name} (${existingData.code})`,
    actorUid: uid,
  });

  return { id, code: existingData.code };
}

module.exports = {
  listDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
