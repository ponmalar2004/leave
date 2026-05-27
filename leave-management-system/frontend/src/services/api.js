// ── Central API Service ─────────────────────────────────────────────────────
// All backend communication lives here.
// Components/pages never call fetch() directly — they import from this file.

const BASE_URL = 'http://127.0.0.1:5000/api';

const request = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed: ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
};

// ── AUTH ─────────────────────────────────────────────────────────────────────
export const authService = {
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};

// ── USERS ────────────────────────────────────────────────────────────────────
export const userService = {
  getAll: () => request('/users'),

  create: (payload) =>
    request('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id, payload) =>
    request(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  remove: (id) =>
    request(`/users/${id}`, { method: 'DELETE' }),
};

// ── LEAVES ───────────────────────────────────────────────────────────────────
export const leaveService = {
  /** GET /api/leaves/all-requests?manager=xxx */
  getAllRequests: (managerUsername) => {
    const qs = managerUsername
      ? `?manager=${encodeURIComponent(managerUsername.toLowerCase())}`
      : '';
    return request(`/leaves/all-requests${qs}`);
  },

  /** GET /api/leaves/user/:employee_id */
  getByEmployee: (employeeId) => request(`/leaves/user/${employeeId}`),

  /** GET /api/leaves/request/:request_id */
  getById: (requestId) => request(`/leaves/request/${requestId}`),

  /** POST /api/leaves/apply */
  apply: (payload) =>
    request('/leaves/apply', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  /** PUT /api/leaves/update/:request_id */
  update: (requestId, payload) =>
    request(`/leaves/update/${requestId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  /** PATCH /api/leaves/status/:request_id */
  updateStatus: (requestId, status, managerComment) =>
    request(`/leaves/status/${requestId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, manager_comment: managerComment }),
    }),
};

// ── MANAGERS ─────────────────────────────────────────────────────────────────
export const managerService = {
  getAll: () => request('/managers'),
};

// ── PROFILE ──────────────────────────────────────────────────────────────────
export const profileService = {
  get: (userId) => request(`/profile/${userId}`),

  update: (userId, payload) =>
    request(`/profile/update/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  updatePassword: (userId, payload) =>
    request(`/profile/password/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};
