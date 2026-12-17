import admin from 'firebase-admin';

/**
 * Check if a value is a placeholder (not real credentials).
 */
function isPlaceholder(value) {
  if (!value) return true;
  const lower = value.toLowerCase();
  return lower.includes('your_') || lower.includes('your-') || lower.includes('placeholder') || lower === 'undefined' || lower === 'null';
}

/**
 * Check if running in demo mode (no real Firebase credentials configured).
 * Also treats placeholder values as unconfigured.
 */
function isDemoMode() {
  return !process.env.FIREBASE_SERVICE_ACCOUNT_JSON && 
         (!process.env.FIREBASE_PROJECT_ID || isPlaceholder(process.env.FIREBASE_PROJECT_ID));
}

/**
 * Safely initialize Firebase Admin SDK.
 * - Checks if already initialized (admin.apps.length > 0)
 * - Parses FIREBASE_SERVICE_ACCOUNT_JSON if provided
 * - Falls back to projectId for ADC
 * - NEVER crashes on module load; fails closed at request time
 * - Returns null in demo mode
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

  // Check for demo mode BEFORE trying to initialize with projectId
  if (isDemoMode()) {
    console.warn('[firebase-admin] Running in DEMO MODE — token verification bypassed.');
    return null; // Return null in demo mode
  }

  if (projectId) {
    return admin.initializeApp({ projectId });
  }

  console.warn('[firebase-admin] No FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_PROJECT_ID set. Running in DEMO MODE — token verification bypassed.');
  return null;
}

const app = initFirebaseAdmin();
const auth = app ? admin.auth(app) : null;

/**
 * Express 5 middleware: Verify Firebase ID Token (Bearer).
 * Returns HTTP 401 on missing, malformed, or invalid tokens.
 * Attaches req.user = { uid, name, role } on success.
 * 
 * DEMO MODE: If no Firebase credentials configured, bypass verification
 * and attach a demo user for local development.
 */
export async function verifyFirebaseToken(req, res, next) {
  // DEMO MODE: Bypass token verification for local development
  if (isDemoMode()) {
    req.user = {
      uid: 'demo-user',
      name: 'Demo Reviewer',
      role: 'reviewer',
    };
    console.log('[auth] DEMO MODE — bypassing Firebase verification');
    return next();
  }

  // Production mode: strict Firebase verification
  if (!auth) {
    console.error('[auth] auth is null/undefined but not in demo mode!');
    return res.status(503).json({ error: 'Firebase Admin not initialized' });
  }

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
