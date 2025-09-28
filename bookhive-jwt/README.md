# BookHive (JWT + EJS + Materialize)

A full-stack library demo using **Node/Express**, **MongoDB**, **JWT auth**, **EJS** views with **Materialize CSS**, and a sprinkle of vanilla JS.

## Features

- **Auth & Security**
  - JWT auth (access + refresh), logout & token revocation
  - CORS, Helmet, rate limiting
  - Frontend token flow: localStorage, refresh on 401, logout
- **Roles**
  - Users & Admins
  - Admin-only endpoints for managing books
- **Books**
  - Search, filters, sort
  - CRUD (admin)
  - Availability tracking
- **Borrowing**
  - Borrow / Return
  - Loan history per user
- **Reviews**
  - CRUD
  - Avg rating on books
- **Notifications**
  - Email due reminders (SMTP optional)
  - Optional SMS (Twilio) reminders
  - Per-user notification preferences
- **UI**
  - Materialize, dark/light theme, responsive, toasts
- **Quality**
  - express-validator on auth
  - Central error handler
  - seed script for sample books

## Quick Start

```bash
cp .env.example .env
npm install
npm run seed
npm run dev
```

Open http://localhost:8000

### Admin
Default (from `.env.example`):
- Email: `aneetaboni19@gmail.com`
- Password: `admin123`

### API
- `POST /api/auth/signup` `{ name, email, password }`
- `POST /api/auth/login` `{ email, password }`
- `POST /api/auth/refresh` `{ refreshToken }`
- `POST /api/auth/logout` `{ refreshToken }`
- `GET  /api/books` (public, supports `q`, `available`, `minRating`, `sort`)
- `POST /api/books` (admin)
- `PUT  /api/books/:id` (admin)
- `DELETE /api/books/:id` (admin)
- `POST /api/borrows` (auth)
- `POST /api/borrows/:id/return` (auth)
- `GET  /api/borrows/me/history` (auth)
- `GET  /api/reviews/book/:bookId` (public)
- `POST /api/reviews` (auth)
- `PUT  /api/reviews/:id` (auth, owner)
- `DELETE /api/reviews/:id` (auth, owner)

## Notes
- For emails, set SMTP vars in `.env`.
- For SMS, set Twilio vars.
- Change secrets before deploying.
