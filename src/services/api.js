import { auth } from '../firebase/firebase';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');

async function getAuthHeaders() {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be signed in to perform this action.');
  }
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function apiRequest(endpoint, options = {}) {
  const headers = await getAuthHeaders();
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(
      'Unable to reach the Calyra backend server. Make sure the Express API is running on port 5000.'
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = payload?.message || `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.errors = payload?.errors || null;
    throw err;
  }

  return payload;
}

export async function fetchStudentsApi(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '' && val !== 'All') {
      query.set(key, String(val));
    }
  });
  const qs = query.toString();
  const result = await apiRequest(`/students${qs ? `?${qs}` : ''}`);
  return result.data || [];
}

export async function fetchStudentByIdApi(id) {
  const result = await apiRequest(`/students/${id}`);
  return result.data;
}

export async function createStudentApi(studentData) {
  const result = await apiRequest('/students', {
    method: 'POST',
    body: JSON.stringify({
      ...studentData,
      studentId: studentData.registerNumber || studentData.studentId,
      year: studentData.academicYear || studentData.year,
    }),
  });
  return result.data;
}

export async function updateStudentApi(id, updatedFields) {
  const result = await apiRequest(`/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      ...updatedFields,
      studentId: updatedFields.registerNumber || updatedFields.studentId,
      year: updatedFields.academicYear || updatedFields.year,
    }),
  });
  return result.data;
}

export async function deleteStudentApi(id) {
  const result = await apiRequest(`/students/${id}`, {
    method: 'DELETE',
  });
  return result.data;
}
