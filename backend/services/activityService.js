const { admin, db } = require('../config/firebaseAdmin');

const COLLECTION = 'activity_logs';

async function logActivity({ action, entityType, entityId, description, actorUid }) {
  if (!db) return;
  try {
    await db.collection(COLLECTION).add({
      action,
      entityType,
      entityId: entityId || '',
      description,
      actorUid: actorUid || '',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch (err) {
    console.error('[Activity Log Warning]:', err.message);
  }
}

async function getRecentActivity({ uid, role, limit = 10 }) {
  const baseRef = db.collection(COLLECTION);
  const queryRef = role === 'admin' ? baseRef : baseRef.where('actorUid', '==', uid);
  const snapshot = await queryRef.get();

  return snapshot.docs
    .map((docSnap) => {
      const data = docSnap.data();
      const createdAt =
        data.createdAt && typeof data.createdAt.toDate === 'function'
          ? data.createdAt.toDate().toISOString()
          : new Date().toISOString();
      return {
        id: docSnap.id,
        action: data.action || '',
        entityType: data.entityType || '',
        entityId: data.entityId || '',
        description: data.description || '',
        actorUid: data.actorUid || '',
        createdAt,
      };
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit);
}

module.exports = {
  logActivity,
  getRecentActivity,
};
