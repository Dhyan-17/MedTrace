// utils/studentRegistry.js

const REGISTRY_KEY = 'caselog_student_registry'; // { [email]: studentProfile }
const SESSION_KEY = 'caselog_current_session'; // just the logged-in email, or null

function getRegistry() {
  return JSON.parse(localStorage.getItem(REGISTRY_KEY) || '{}');
}

function saveRegistry(registry) {
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(registry));
}

/**
 * Signs up a new student profile and persists it in the local registry.
 * 
 * ⚠️ SECURITY NOTE: Storing plain-text passwords in localStorage is acceptable
 * ONLY for this frontend prototype. In a production environment, password credentials
 * must be hashed server-side. This must be replaced when the real server-side endpoints
 * /api/:degree/students/signup and /api/:degree/students/login are integrated.
 */
export function signup({ name, email, password, degree, enrolledSemester }) {
  const registry = getRegistry();
  const emailNormalized = email.trim().toLowerCase();
  
  if (registry[emailNormalized]) {
    throw new Error('An account with this email already exists.');
  }

  const profile = {
    id: `${degree.toUpperCase()}-${Date.now()}`,
    name: name.trim(),
    email: emailNormalized,
    password, // Plain text prototype-only
    degree: degree.toLowerCase(),
    currentSemester: Number(enrolledSemester),
    enrolledSemester: Number(enrolledSemester),
    caseLogAccessMode: Number(enrolledSemester) === 7 ? 'practice' : 'real',
  };

  registry[emailNormalized] = profile;
  saveRegistry(registry);
  localStorage.setItem(SESSION_KEY, emailNormalized);
  return profile;
}

/**
 * Validates login credentials and returns the student profile.
 */
export function login({ email, password }) {
  const registry = getRegistry();
  const emailNormalized = email.trim().toLowerCase();
  const profile = registry[emailNormalized];

  if (!profile || profile.password !== password) {
    throw new Error('Invalid email or password.');
  }

  localStorage.setItem(SESSION_KEY, emailNormalized);
  return profile;
}

/**
 * Clears the active session key.
 */
export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Retrieves the profile of the current active session.
 */
export function getCurrentSessionProfile() {
  const email = localStorage.getItem(SESSION_KEY);
  if (!email) return null;
  const registry = getRegistry();
  return registry[email] || null;
}
