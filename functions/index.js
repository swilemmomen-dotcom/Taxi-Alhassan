const { onSchedule } = require("firebase-functions/v2/scheduler");
const { initializeApp } = require("firebase-admin/app");
const { getDatabase } = require("firebase-admin/database");
initializeApp();

// حذف فعلي من Realtime Database للطلبات التي مضى على إنشائها 24 ساعة.
exports.deleteExpiredRequests = onSchedule("every 15 minutes", async () => {
  const db = getDatabase();
  const snap = await db.ref("requests").get();
  if (!snap.exists()) return;
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const updates = {};
  snap.forEach(child => {
    const createdAt = Number(child.child("createdAt").val() || 0);
    if (createdAt > 0 && createdAt <= cutoff) updates[child.key] = null;
  });
  if (Object.keys(updates).length) await db.ref("requests").update(updates);
});
