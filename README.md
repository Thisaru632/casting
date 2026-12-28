# Cast Hub — Sri Lankan Entertainment Network & Talent Casting Platform

**Cast Hub** is a full-stack **MERN** web application combining social networking (feed, photos, short vertical reels, likes, comments) with professional talent profiles, LinkedIn-style connections, and casting opportunity management for the Sri Lankan entertainment industry.

---

## Core User Types

Cast Hub implements **three consistent user roles** (no separate admin role):

1. **Production Team** *(Producers, Directors, Casting Directors, Casting Callers)*
   - Create, edit, publish, close, and delete casting advertisements
   - Review applicants' profiles, portfolios, and introduction videos
   - Update application statuses (`Pending`, `Under Review`, `Shortlisted`, `Selected`, `Rejected`)
   - Share posts/reels and build industry connections
2. **Actor / Actress**
   - Build an acting profile with skills, languages, height, experience, portfolio gallery, and introduction video
   - Publish text posts, multi-image posts, and short vertical video reels
   - Connect with industry peers and apply to acting/open casting calls
   - Track application statuses in real time via in-app notifications
3. **Model**
   - Build a modeling profile with modeling skills, lookbook portfolio images, and introduction video
   - Share posts and reels, grow connections, and apply to modeling/open casting calls

---

## Technology Stack

- **Frontend:** React 19, Vite, JavaScript (ES6+), Tailwind CSS v4, React Router DOM, Axios, TanStack React Query, Lucide React Icons
- **Backend:** Node.js, Express.js (MVC REST API), express-validator, Helmet, CORS, express-rate-limit, NoSQL query sanitization
- **Database:** MongoDB + Mongoose ODM (9 collections: `User`, `Profile`, `Post`, `Like`, `Comment`, `Connection`, `CastingOpportunity`, `CastingApplication`, `Notification`)
- **Authentication:** `bcryptjs` password hashing + JWT stored strictly in **HTTP-only cookies** (`casthub_token`)
- **Media Storage:** Multer + Cloudinary (stores URLs and `publicId` in MongoDB, deletes replaced/deleted assets automatically; includes a local development fallback when Cloudinary credentials are not yet set)

---

## Project Structure

```text
casting/
├── client/                  # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/      # common, layout, posts, connections
│   │   ├── context/         # AuthContext, ToastContext
│   │   ├── layouts/         # PublicLayout, MainLayout
│   │   ├── pages/           # public, auth, feed, profile, explore, connections, casting, notifications
│   │   ├── routes/          # ProtectedRoute, PublicOnlyRoute
│   │   ├── services/        # Axios instance & resource API modules
│   │   └── utils/           # constants, formatters
│   └── package.json
├── server/                  # Express + Mongoose backend
│   ├── src/
│   │   ├── config/          # env.js, db.js, cloudinary.js
│   │   ├── constants/       # enums.js
│   │   ├── controllers/     # auth, user, profile, post, like, comment, connection, casting, application, notification, search
│   │   ├── middleware/      # auth, upload, validate, rateLimiter, sanitize, errorHandler
│   │   ├── models/          # 9 Mongoose schemas
│   │   ├── routes/          # Modular REST API routers
│   │   ├── services/        # mediaService, notificationService, emailService
│   │   ├── utils/           # ApiError, ApiResponse, asyncHandler, token
│   │   └── validators/      # express-validator chains
│   ├── tests/               # Automated integration tests
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested on Node v24)
- **MongoDB** (Local Community Server or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier)
- **Cloudinary Account** ([cloudinary.com](https://cloudinary.com)) for cloud image/video storage

---

## Installation & Environment Setup

### 1. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure Backend Environment (`server/.env`)

Copy `server/.env.example` to `server/.env` and update the values:

```env
PORT=5000
NODE_ENV=development

# Local MongoDB or MongoDB Atlas connection string
MONGODB_URI=mongodb://127.0.0.1:27017/casthub

# Frontend origin for CORS and password reset links
CLIENT_URL=http://localhost:5173

# Strong random secret for signing JWTs
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d

# Cloudinary credentials (Dashboard -> API Keys)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Upload limits (MB)
MAX_IMAGE_SIZE_MB=5
MAX_VIDEO_SIZE_MB=50

# Optional SMTP for Password Reset emails (logs reset link to console in dev if omitted)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=Cast Hub <noreply@casthub.lk>
```

### 3. Configure Frontend Environment (`client/.env`)

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

### Development Mode

Start the backend API and frontend dev server in two terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm run dev
```

Verify API health at `http://localhost:5000/api/health`.

### Production Build

```bash
# Build frontend static bundle (client/dist)
cd client
npm run build

# Run backend server
cd ../server
NODE_ENV=production npm start
```

> **Production Security Note:** Set `NODE_ENV=production`, a strong `JWT_SECRET`, your production `CLIENT_URL` (HTTPS), your MongoDB Atlas `MONGODB_URI`, and valid `CLOUDINARY_*` credentials. HTTP-only cookies automatically switch to `secure: true` in production.

### Deploy on Vercel (Multi-Service Project)

This repository includes a root `vercel.json` configured with **Vercel Services** (`client` Vite frontend + `server` Express backend on one domain):
1. Import the repository on Vercel.
2. Add environment variables in **Project Settings → Environment Variables**:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `CLIENT_URL` (your Vercel domain, e.g., `https://your-app.vercel.app`)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
3. Deploy — `/api/*` routes to `server` and all other routes serve `client`.

---

## Automated Testing

Run the backend integration test suite (covers authentication, RBAC, profile updates, file uploads, posts/likes/comments ownership, connection duplicate/reverse-duplicate prevention, casting applications, notifications, and global search using an isolated in-memory MongoDB instance):

```bash
cd server
npm test
```

---

## Main API Route Groups

| Route Group | Description |
| :--- | :--- |
| `/api/health` | API, database, and Cloudinary status check |
| `/api/auth` | Register, login, logout, session check (`/me`), forgot & reset password |
| `/api/users` | Suggested users & public user summaries |
| `/api/profiles` | View/edit profile, avatar, cover, company logo, portfolio gallery, intro video |
| `/api/posts` | Paginated feed (`all`, `connections`, `reels`), user posts, CRUD with media |
| `/api/likes` | Toggle like/unlike and list post likes |
| `/api/comments` | List, create, edit own, and delete own comments |
| `/api/connections` | Send, accept, reject, cancel, remove connections & status checks |
| `/api/casting` | Browse/filter castings, Production Team CRUD & publish/close |
| `/api/applications` | Talent apply & track applications; Production Team review & status updates |
| `/api/notifications` | Fetch notifications with `unreadCount`, mark read & mark all read |
| `/api/search` | Global search across people and casting opportunities with filters |
