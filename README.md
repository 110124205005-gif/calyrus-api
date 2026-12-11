# CALYRUS / Calyra — Campus Management System

> **Every Student. Every Journey. One Place.**
> *Student records, thoughtfully organized.*

A full-stack React + Vite + Node.js + Express.js + Firebase application featuring **Firebase Authentication**, **Express REST APIs** with **Firebase Admin SDK**, **Cloud Firestore**, and the **Warm Elegance** design system.

---

## Tech Stack

- **Frontend**: React 18, Vite, React Router DOM v6, Lucide React, CSS3, Fetch API (`src/services/api.js`)
- **Backend**: Node.js, Express.js, CORS, Dotenv, Firebase Admin SDK
- **Database & Auth**: Firebase Cloud Firestore, Firebase Authentication (ID Token Bearer verification)
- **Testing**: Postman, Browser, VS Code Terminal

---

## Project Structure

```text
├── backend/
│   ├── config/
│   │   └── firebaseAdmin.js
│   ├── controllers/
│   │   └── studentController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── routes/
│   │   └── studentRoutes.js
│   ├── services/
│   │   └── studentService.js
│   ├── utils/
│   │   └── response.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── src/
│   ├── components/
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── StudentContext.jsx
│   ├── firebase/
│   │   └── firebase.js
│   ├── pages/
│   ├── services/
│   │   ├── api.js
│   │   └── authService.js
│   ├── utils/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── firestore.rules
├── package.json
└── README.md
```

---

## Setup & Installation

### 1. Firebase Setup (`calyra-campus`)
1. Open [Firebase Console](https://console.firebase.google.com/) and select/create **`calyra-campus`**.
2. Enable **Authentication → Email/Password** and **Cloud Firestore Database**.
3. Copy Web App config into root `.env` (using `.env.example` as a template).
4. Go to **Project Settings → Service accounts → Generate new private key**, save the JSON as `backend/serviceAccountKey.json`, and configure `backend/.env` (from `backend/.env.example`).

> **Security**: Never commit `.env`, `backend/.env`, or `backend/serviceAccountKey.json` to GitHub. All three are excluded in `.gitignore` and `backend/.gitignore`.

### 2. Run Backend Server (Port 5000)
```bash
cd backend
npm install
npm run dev
```
Expected output:
```text
Calyra backend server running on http://localhost:5000
```

### 3. Run Frontend App (Port 5173)
In a second terminal at the project root:
```bash
npm install
npm run dev
```

---

## REST API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | API & Firebase Admin connectivity check |
| `POST` | `/students` | Bearer Token | Create a new student record |
| `GET` | `/students` | Bearer Token | List students (supports `search`, `department`, `year`, `status`, `page`, `limit`) |
| `GET` | `/students/:id` | Bearer Token | Get a single student by Firestore document ID |
| `PUT` | `/students/:id` | Bearer Token | Update student details & `updatedAt` timestamp |
| `DELETE` | `/students/:id` | Bearer Token | Delete a student record |

Standard JSON format:
```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {}
}
```
HTTP Status Codes: `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `500 Internal Server Error`.

---

## Postman Testing Guide

1. **Create a Collection**: Open Postman → **New → Collection** → name it `Calyra Campus API`.
2. **Set Base URL Variable**: In Collection **Variables**, add `baseUrl` = `http://localhost:5000/api`.
3. **Test Health Check (Public)**:
   - `GET {{baseUrl}}/health` → Send → expect `200 OK` with `"firebaseConnected": true`.
4. **Obtain a Firebase ID Token**:
   - Register/sign in via the React app (`/register` or `/login`), OR send:
     - `POST https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=<YOUR_VITE_FIREBASE_API_KEY>`
     - Body (`raw` JSON):
       ```json
       {
         "email": "your-email@campus.edu",
         "password": "your-password",
         "returnSecureToken": true
       }
       ```
   - Copy `idToken` from the response.
5. **Authorize Protected Requests**:
   - In Postman Collection **Authorization**, select **Bearer Token** and paste `<idToken>` (or add header `Authorization: Bearer <idToken>`).
6. **Test CRUD Endpoints**:
   - **Create (`POST {{baseUrl}}/students`)**:
     ```json
     {
       "studentId": "CAL001",
       "fullName": "Aarav Mehta",
       "email": "aarav@campus.edu",
       "phone": "9876543210",
       "department": "Information Technology",
       "course": "B.Tech",
       "year": "3rd Year",
       "section": "A",
       "address": "Chennai",
       "status": "Active"
     }
     ```
     Expect `201 Created` and copy the returned `data.id`.
   - **Get All (`GET {{baseUrl}}/students?page=1&limit=10`)**: Expect `200 OK`.
   - **Get By ID (`GET {{baseUrl}}/students/<id>`)**: Expect `200 OK` (or `404` for invalid ID).
   - **Update (`PUT {{baseUrl}}/students/<id>`)**: Send `{ "section": "B", "status": "Inactive" }` → expect `200 OK`.
   - **Delete (`DELETE {{baseUrl}}/students/<id>`)**: Expect `200 OK`.
   - **Negative Tests**: Send `GET {{baseUrl}}/students` without a token (`401 Unauthorized`), or send duplicate `studentId` (`400 Bad Request`).
7. **Verify in Firestore**: Open **Firebase Console → Firestore Database → `students`** to confirm documents match your API operations.
