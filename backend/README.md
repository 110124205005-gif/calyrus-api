# Calyra Campus Management — Backend REST API

Node.js + Express.js + Firebase Admin SDK + Cloud Firestore REST API for **Calyra Campus Management**.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Firebase Cloud Firestore
- **Authentication**: Firebase Authentication (Bearer ID Token verification via `firebase-admin`)

---

## Firestore Collections

1. **`students`**: `studentId`, `registerNumber`, `fullName`, `email`, `phone`, `department`, `course`, `year`, `academicYear`, `section`, `gender`, `dob`, `address`, `profileImage`, `status`, `ownerUid`, `createdAt`, `updatedAt`
2. **`departments`**: `name`, `code`, `headOfDepartment`, `description`, `status`, `ownerUid`, `createdAt`, `updatedAt`
3. **`activity_logs`**: `action`, `entityType`, `entityId`, `description`, `actorUid`, `createdAt`

---

## Environment Variables (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173,https://calyrus-management.vercel.app
FIREBASE_PROJECT_ID=calyra-campus
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@calyra-campus.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
```

*(For local development, you can alternatively place `serviceAccountKey.json` inside `backend/` — it is excluded from Git in `backend/.gitignore`.)*

---

## Local Installation & Testing

```bash
cd backend
npm install
npm run dev
```

Verify health check:
```bash
curl http://localhost:5000/api/health
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & Firestore connectivity check |
| `GET` | `/api/students` | Bearer Token | List students (supports `search`, `department`, `year`, `status`, `page`, `limit`) |
| `GET` | `/api/students/:id` | Bearer Token | Get single student |
| `POST` | `/api/students` | Bearer Token | Create student (prevents duplicate `studentId`) |
| `PUT` | `/api/students/:id` | Bearer Token | Update student |
| `DELETE` | `/api/students/:id` | Bearer Token | Delete student |
| `GET` | `/api/departments` | Bearer Token | List departments |
| `POST` | `/api/departments` | Bearer Token | Create department (prevents duplicate `code`) |
| `PUT` | `/api/departments/:id` | Bearer Token | Update department |
| `DELETE` | `/api/departments/:id` | Bearer Token | Delete department |
| `GET` | `/api/dashboard/stats` | Bearer Token | Live Firestore dashboard statistics & recent activity |

---

## Deploy on Render

1. Open [https://dashboard.render.com](https://dashboard.render.com) → **New +** → **Web Service**.
2. Connect GitHub repository: **`110124205005-gif/calyrus-api`** (branch `main`).
3. Configure service settings:
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add **Environment Variables** in Render:
   - `CORS_ORIGIN` = `https://calyrus-management.vercel.app,http://localhost:5173`
   - `FIREBASE_PROJECT_ID` = `calyra-campus`
   - `FIREBASE_CLIENT_EMAIL` = *(from your Firebase service account JSON)*
   - `FIREBASE_PRIVATE_KEY` = *(the full `private_key` string from your Firebase service account JSON)*
5. Click **Create Web Service**.
6. Once live, test `https://<your-render-url>/api/health` and set `VITE_API_URL=https://<your-render-url>` in your frontend environment.

*(Live Render URL: Pending your Render Web Service creation — update this line with your actual `https://....onrender.com` URL after deploying.)*
