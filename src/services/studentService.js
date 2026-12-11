import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';

const STUDENTS_COLLECTION = 'students';

function normalizeTimestamp(ts) {
  if (!ts) return new Date().toISOString();
  if (typeof ts.toDate === 'function') return ts.toDate().toISOString();
  return String(ts);
}

function mapStudentDoc(docSnap) {
  const data = docSnap.data();
  const createdIso = normalizeTimestamp(data.createdAt);
  const updatedIso = normalizeTimestamp(data.updatedAt || data.createdAt);

  return {
    id: docSnap.id,
    ...data,
    studentId: data.studentId || data.registerNumber || '',
    registerNumber: data.registerNumber || data.studentId || '',
    academicYear: data.academicYear || data.year || '',
    year: data.year || data.academicYear || '',
    course: data.course || '',
    section: data.section || '',
    registeredAt: createdIso,
    createdAt: createdIso,
    updatedAt: updatedIso,
  };
}

/**
 * Subscribe to real-time student updates from Firestore.
 * Admins see all students; standard staff users see records they created.
 */
export function subscribeToStudents({ uid, isAdmin, onData, onError }) {
  if (!uid) {
    onData([]);
    return () => {};
  }

  const baseRef = collection(db, STUDENTS_COLLECTION);
  const q = isAdmin ? query(baseRef) : query(baseRef, where('ownerUid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map(mapStudentDoc)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

/**
 * Create a new student document in Firestore.
 */
export async function createStudent(studentData, ownerUid) {
  const payload = {
    fullName: studentData.fullName.trim(),
    registerNumber: studentData.registerNumber.trim().toUpperCase(),
    studentId: studentData.registerNumber.trim().toUpperCase(),
    email: studentData.email.trim(),
    phone: studentData.phone.trim(),
    department: studentData.department,
    course: (studentData.course || '').trim(),
    academicYear: studentData.academicYear,
    year: studentData.academicYear,
    section: (studentData.section || '').trim().toUpperCase(),
    gender: studentData.gender,
    dob: studentData.dob,
    address: studentData.address.trim(),
    profileImage: studentData.profileImage || '',
    status: studentData.status || 'Active',
    ownerUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, STUDENTS_COLLECTION), payload);
  return {
    id: docRef.id,
    ...payload,
    registeredAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Update an existing student document in Firestore.
 */
export async function updateStudentRecord(id, updatedFields) {
  const docRef = doc(db, STUDENTS_COLLECTION, id);
  const payload = {
    ...updatedFields,
    studentId: (updatedFields.registerNumber || updatedFields.studentId || '').trim().toUpperCase(),
    registerNumber: (updatedFields.registerNumber || updatedFields.studentId || '').trim().toUpperCase(),
    year: updatedFields.academicYear || updatedFields.year || '',
    academicYear: updatedFields.academicYear || updatedFields.year || '',
    course: (updatedFields.course || '').trim(),
    section: (updatedFields.section || '').trim().toUpperCase(),
    updatedAt: serverTimestamp(),
  };
  await updateDoc(docRef, payload);
}

/**
 * Delete a student document from Firestore.
 */
export async function deleteStudentRecord(id) {
  await deleteDoc(doc(db, STUDENTS_COLLECTION, id));
}
