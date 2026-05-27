# Leave Management System — Avanteec Medical

## Project Structure

```
leave-management-system/
├── backend/
│   ├── .env                          # DB + mail config
│   ├── package.json
│   ├── database/
│   │   └── stored_procedures.sql
│   └── src/
│       ├── app.js                    # Express entry point
│       ├── config/
│       │   ├── db.js                 # PostgreSQL pool
│       │   └── mail.js               # Nodemailer / Zoho
│       └── features/                 # Corporate feature structure
│           ├── auth/     → routes / controllers / services / db
│           ├── leave/    → routes / controllers / services / db
│           ├── user/     → routes / controllers / services / db
│           ├── profile/  → routes / controllers / services / db
│           └── manager/  → routes / controllers / services / db
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx              # Mounts <AuthProvider> + <App>
        ├── App.jsx               # Routing + page switching ONLY
        ├── index.css
        ├── services/
        │   └── api.js            # ALL backend calls centralised here
        ├── context/
        │   └── AuthContext.jsx   # Global auth state
        ├── layouts/
        │   └── AppLayout.jsx     # Sidebar + Header extracted from App
        ├── pages/
        │   ├── employee/         # Dashboard, ApplyLeave, LeaveHistory, Profile
        │   ├── manager/          # ManagerLeaveView
        │   ├── admin/            # AdminUserRegistry, ProfileEditView, SecurityView
        │   └── shared/           # AuthView, UnifiedDashboardView
        └── components/
            ├── layout/           # NavItem, Sidebar, Header
            ├── cards/            # StatCard
            └── ui/               # AlertModal, ConfirmModal
```

## What Was Fixed

### Bug Fixes
| # | Problem | Fix |
|---|---------|-----|
| 1 | `fetchUsers` called `/api/all-requests` (doesn't exist) | Changed to `/api/users` |
| 2 | `ManagerLeaveView.showAlert` called with 3 args, `App` only sent 2 | Standardised to `(message, type)` |
| 3 | `userController.createUser` expected `password_hash`, frontend sent `password` | Controller now accepts both |

### Frontend Restructure
- **`App.jsx`** reduced from ~600 lines to ~80 lines — now only does routing and page switching
- **`src/services/api.js`** — single file for all `fetch()` calls; pages import named functions instead of hardcoding URLs
- **`src/context/AuthContext.jsx`** — login/logout state lifted out of `App.jsx`
- **`src/layouts/AppLayout.jsx`** — sidebar + header extracted from `App.jsx`
- Every page (`Dashboard`, `ApplyLeave`, etc.) now imports from `api.js` instead of calling `fetch()` directly

## Running Locally

### Backend
```bash
cd backend
npm install
# edit .env with your DB credentials
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Backend runs on `http://127.0.0.1:5000`  
Frontend runs on `http://localhost:5173`

## API Endpoints (Backend)

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/auth/login` | Login |
| GET    | `/api/users` | Get all users |
| POST   | `/api/users` | Create user |
| PATCH  | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| GET    | `/api/leaves/all-requests?manager=x` | All leave requests |
| GET    | `/api/leaves/user/:employee_id` | Employee leaves + balances |
| GET    | `/api/leaves/request/:request_id` | Single leave |
| POST   | `/api/leaves/apply` | Apply for leave |
| PUT    | `/api/leaves/update/:request_id` | Edit pending leave |
| PATCH  | `/api/leaves/status/:request_id` | Approve / Reject |
| GET    | `/api/managers` | All managers |
| GET    | `/api/profile/:user_id` | Get profile |
| PATCH  | `/api/profile/update/:user_id` | Update profile |
| PATCH  | `/api/profile/password/:user_id` | Change password |
