import admin from 'firebase-admin';

/**
 * Safely initialize Firebase Admin SDK.
 * - Checks if already initialized (admin.apps.length > 0)
 * - Parses FIREBASE_SERVICE_ACCOUNT_JSON if provided
 * - Falls back to projectId for ADC
 * - NEVER crashes on module load; fails closed at request time
 */
function initFirebaseAdmin() {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const projectId = process.env.FIREBASE_PROJECT_ID;

  if (serviceAccountJson) {
    try {
      const serviceAccount = JSON.parse(serviceAccountJson);
      return admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id || projectId,
      });
    } catch (e) {
      console.error('[firebase-admin] Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON:', e.message);
      // Fall through to projectId init
    }
  }

  if (projectId) {
    return admin.initializeApp({ projectId });
  }

  console.warn('[firebase-admin] No FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_PROJECT_ID set. Token verification will fail closed with 503/401.');
  // Return a dummy app that will fail on verifyIdToken
  return admin.initializeApp({ projectId: 'unconfigured' }, 'unconfigured');
}

const app = initFirebaseAdmin();
const auth = admin.auth(app);

/**
 * Express 5 middleware: Verify Firebase ID Token (Bearer).
 * Returns HTTP 401 on missing, malformed, or invalid tokens.
 * Attaches req.user = { uid, name, role } on success.
 */
export async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed Bearer token' });
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return res.status(401).json({ error: 'Missing or malformed Bearer token' });
  }

  try {
    const decoded = await auth.verifyIdToken(idToken);

    // Extract custom claims for role if present, default to 'community'
    const role = decoded.role || decoded.custom_claims?.role || 'community';

    req.user = {
      uid: decoded.uid,
      name: decoded.name || decoded.email || 'Authenticated User',
      role,
    };

    next();
  } catch (error) {
    // All verification failures (expired, forged, wrong audience, revoked) → 401
    console.warn('[auth] Token verification failed:', error.code || error.message);
    return res.status(401).json({ error: 'Invalid or expired Firebase ID token' });
  }
}
