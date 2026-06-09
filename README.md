# Organic Universe — Backend API

## Quick Setup

### 1. Install Dependencies
```bash
cd organic-universe-backend
npm install
```

### 2. Configure Environment
Edit `.env` with your settings:
```env
MONGODB_URI=mongodb://localhost:27017/organic-universe
# OR MongoDB Atlas:
# MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/organic-universe

JWT_SECRET=change_this_to_a_long_random_string
ADMIN_USERNAME=admin
ADMIN_PASSWORD=organic2024
PORT=5000
FRONTEND_URL=http://localhost:5173

# Optional: Email notifications when form is submitted
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=organicuniverse1@gmail.com
EMAIL_PASS=your_gmail_app_password
NOTIFY_EMAIL=organicuniverse1@gmail.com
```

### 3. Start Server
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The server auto-creates:
- Default admin: `admin` / `organic2024`
- Default services in database

### API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/login | No | Admin login |
| GET | /api/auth/verify | No | Verify JWT |
| POST | /api/contacts | No | Submit contact form |
| GET | /api/contacts | Admin | List all leads |
| GET | /api/contacts/stats/summary | Admin | Dashboard stats |
| PATCH | /api/contacts/:id | Admin | Update lead status/notes |
| DELETE | /api/contacts/:id | Admin | Delete lead |
| GET | /api/services | Admin | List services |
| POST | /api/services | Admin | Create service |
| PUT | /api/services/:id | Admin | Update service |
| DELETE | /api/services/:id | Admin | Delete service |
| GET | /api/health | No | Health check |

## MongoDB Atlas (Cloud - Recommended)
1. Go to https://cloud.mongodb.com → Create free cluster
2. Get connection string
3. Replace MONGODB_URI in .env
