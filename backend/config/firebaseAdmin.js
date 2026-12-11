const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

let db = null;
let auth = null;
let isFirebaseAdminReady = false;
let firebaseInitError = null;

function resolveCredential() {
  // Option A: Individual environment variables (great for cloud deployment)
  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
  }

  // Option B: Local serviceAccountKey.json path
  const rawPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json';
  const resolvedPath = path.isAbsolute(rawPath)
    ? rawPath
    : path.resolve(__dirname, '..', rawPath);

  if (!fs.existsSync(resolvedPath)) {
    throw new Error(
      `Firebase service account file not found at "${resolvedPath}". ` +
        'Download it from Firebase Console -> Project Settings -> Service accounts, ' +
        'or set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in backend/.env.'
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

module.exports = {
  admin,
  db,
  auth,
  isFirebaseAdminReady,
  firebaseInitError,
};
