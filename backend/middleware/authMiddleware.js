const { auth, db, isFirebaseAdminReady, firebaseInitError } = require('../config/firebaseAdmin');
const { sendError } = require('../utils/response');

/**
 * Verify Firebase ID Token from `Authorization: Bearer <TOKEN>`.
 * Attaches `req.user = { uid, email, role }` for downstream controllers.
 */
async function authenticate(req, res, next) {
  if (!isFirebaseAdminReady || !auth || !db) {
    return sendError(
      res,
      500,
      firebaseInitError || 'Firebase Admin SDK is not initialized on the server.'
    );
  }

  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return sendError(res, 401, 'Unauthorized: Missing or malformed Bearer token.');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return sendError(res, 401, 'Unauthorized: Empty authentication token.');
  }

  try {
    const decoded = await auth.verifyIdToken(token);

    // Fetch role from Firestore `users/{uid}` (or custom claim)
    let role = decoded.role || (decoded.admin === true ? 'admin' : 'staff');
    try {
      const userDoc = await db.collection('users').doc(decoded.uid).get();
      if (userDoc.exists && userDoc.data()?.role) {
        role = userDoc.data().role;
      }
    } catch {
      // Fallback to claim/default role if user doc lookup fails
    }

    req.user = {
      uid: decoded.uid,
      email: decoded.email || '',
      role,
    };

    return next();
  } catch (error) {
    return sendError(res, 401, 'Unauthorized: Invalid or expired Firebase ID token.');
  }
}

module.exports = {
  authenticate,
};
