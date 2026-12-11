const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

let db = null;
let auth = null;
let isFirebaseAdminReady = false;
let firebaseInitError = null;

function resolveCredential() {
  // Option A: Full service account JSON string (convenient for Render / cloud env vars)
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    return admin.credential.cert(parsed);
  }

  // Option B: Individual environment variables (recommended for Render)
  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID.trim(),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL.trim(),
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
  }

  // Option C: Local serviceAccountKey.json file (excluded from Git)
  const rawPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json';
  const resolvedPath = path.isAbsolute(rawPath)
    ? rawPath
    : path.resolve(__dirname, '..', rawPath);

  if (!fs.existsSync(resolvedPath)) {
    throw new Error(
      `Firebase credentials not configured. Place serviceAccountKey.json at "${resolvedPath}" ` +
        'or set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in environment variables.'
    );
  }

  const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
  return admin.credential.cert(serviceAccount);
}

try {
  if (!admin.apps.length) {
    const credential = resolveCredential();
    admin.initializeApp({ credential });
  }
  db = admin.firestore();
  auth = admin.auth();
  isFirebaseAdminReady = true;
} catch (error) {
  firebaseInitError = error.message;
  console.error('[Firebase Admin Init Error]:', error.message);
}

/**
 * Verify live Firestore connectivity with a lightweight read.
 */
async function verifyFirestoreConnection() {
  if (!isFirebaseAdminReady || !db) {
    return { connected: false, error: firebaseInitError || 'Firebase Admin not initialized' };
  }
  try {
    await db.collection('students').limit(1).get();
    return { connected: true, error: null };
  } catch (err) {
    return { connected: false, error: err.message };
  }
}

module.exports = {
  admin,
  db,
  auth,
  isFirebaseAdminReady,
  firebaseInitError,
  verifyFirestoreConnection,
};
