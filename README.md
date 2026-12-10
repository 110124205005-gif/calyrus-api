# CALYRUS — Student Registration & Management System

> **Every Student. Every Journey. One Place.**
> A smarter and simpler way to manage student information.

## Features
- **Brand Identity & Warm Elegance UI**: Custom shutter-inspired SVG **C** logo, favicon, and Warm Elegance palette (`#F7F3ED`, `#B86F59`, `#758C78`, `#FFFFFF`, `#E6D7C7`, `#383532`, `#858078`, `#E9E1D7`).
- **Academic Dashboard**: Four live KPI cards (Total, Active, New Registrations, Inactive), department registration chart, status overview meter, recent students list, and Quick Add action.
- **Student Registration**: Validated form (required fields, email format, phone number, duplicate Register Number prevention, optional profile image upload, and reset).
- **Student Directory & CRUD**: Search by name or register number, filter by department/year/status, sort records, view detailed profiles, edit in modal, and delete with confirmation dialog.
- **Reports & CSV Export**: Department-wise and year-wise breakdowns with one-click CSV export.
- **Settings & Session Flow**: Persistent application profile, admin profile, notification & theme preferences, and sign-out / sign-in flow.
- **LocalStorage Persistence**: All records and preferences persist across browser refreshes, structured in `src/utils/storage.js` for easy Firebase integration later.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
