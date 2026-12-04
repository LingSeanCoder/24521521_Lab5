/**
 * Firebase ID token verification middleware — Exercise 2.2
 *
 * Initializes firebase-admin once (modular admin SDK), verifies
 * Authorization: Bearer <token>, and attaches req.user.
 * All secrets loaded from process.env — zero hardcoded credentials.
 */

import admin from 'firebase-admin';

if (!admin.apps.length) {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (serviceAccountJson) {
    const credential = admin.credential.cert(JSON.parse(serviceAccountJson));
    admin.initializeApp({ credential });
  } else {
    // Fall back to application default credentials (e.g. GOOGLE_APPLICATION_CREDENTIALS).
    admin.initializeApp();
  }
}

/**
 * Verify the Firebase ID token in the Authorization header.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function verifyFirebaseToken(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res
      .status(401)
      .json({ error: 'Missing Authorization Bearer token' });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      name: decoded.name || decoded.email,
      role: decoded.role || 'student',
    };
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ error: 'Invalid or expired Firebase ID token' });
  }
}
