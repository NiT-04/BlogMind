# BlogMind 🧠 — AI-Powered Blogging Platform

> Full-stack blogging platform with real-time sentiment analysis using MERN Stack + Python AI  
> B.Tech Major Project · CSE (AI & ML) · Acropolis Institute, Indore · 2025–26

---

## 📁 Project Structure

```
blogmind/
├── backend/          ← Node.js + Express API
│   ├── models/       ← Mongoose schemas (User, Blog, Comment)
│   ├── routes/       ← API routes (auth, blogs, comments, sentiment, users)
│   ├── middleware/   ← JWT auth middleware
│   ├── uploads/      ← Uploaded cover images
│   └── server.js     ← Entry point
├── frontend/         ← React.js app
│   └── src/
│       ├── context/  ← Auth context
│       ├── pages/    ← Home, Login, Register, BlogDetail, Dashboard, etc.
│       ├── components/ ← Navbar
│       └── utils/    ← Axios API helper
└── ai-service/       ← Python FastAPI sentiment microservice
    ├── main.py       ← Sentiment analysis with TextBlob + NLTK
    └── requirements.txt
```

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, React Router, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (NoSQL) |
| Authentication | JWT + bcryptjs |
| AI Service | Python, FastAPI, TextBlob, NLTK |
| File Upload | Multer |

---

## 🛠️ Prerequisites — Install These First

### 1. Node.js
Download from https://nodejs.org (LTS version, e.g. 20.x)  
Verify: `node -v` and `npm -v`

### 2. Python
Download from https://python.org (3.10 or above)  
Verify: `python --version` or `python3 --version`

### 3. Git
Download from https://git-scm.com  
Verify: `git --version`

### 4. MongoDB Atlas (free cloud database)
1. Go to https://cloud.mongodb.com
2. Create a free account
3. Create a new **free cluster** (M0 Sandbox)
4. Under Security → Database Access → Add a user (username + password)
5. Under Security → Network Access → Add IP Address → Allow Access from Anywhere (0.0.0.0/0)
6. Under Deployment → Connect → Drivers → Copy the connection string  
   It looks like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/`

---

## 🚀 Running Locally (Step-by-Step)

### Step 1 — Clone / Download the project
```bash
# If you have git:
git clone https://github.com/YOUR_USERNAME/blogmind.git
cd blogmind

# Or just extract the downloaded ZIP and open terminal in the blogmind folder
```

### Step 2 — Setup Backend
```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

Now open `backend/.env` in any text editor and fill in:
```
PORT=5000
MONGO_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/blogmind
JWT_SECRET=mySecretKey2025BlogMind
AI_SERVICE_URL=http://localhost:8000
CLIENT_URL=http://localhost:3000
```

Start the backend:
```bash
npm run dev
# You should see: MongoDB connected + Server running on port 5000
```

### Step 3 — Setup AI Service
Open a **new terminal**:
```bash
cd ai-service

# Create virtual environment (recommended)
python -m venv venv

# Activate it:
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start AI service
uvicorn main:app --reload --port 8000
# You should see: Uvicorn running on http://0.0.0.0:8000
```

Test it: Open browser → http://localhost:8000 → should show `{"message":"BlogMind AI Service is running"}`

### Step 4 — Setup Frontend
Open a **third terminal**:
```bash
cd frontend

# Install dependencies
npm install

# Create .env
cp .env.example .env
```

Open `frontend/.env` and set:
```
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend:
```bash
npm start
# Browser opens at http://localhost:3000
```

### ✅ All three services running:
| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000/api/health |
| AI Service | http://localhost:8000/health |

---

## 📤 Uploading to GitHub

### Step 1 — Create a GitHub account
Go to https://github.com and sign up (free).

### Step 2 — Create a new repository
1. Click the **+** icon → **New repository**
2. Name it: `blogmind`
3. Description: `AI-Powered Blogging Platform — MERN + Python`
4. Set to **Public**
5. Do NOT check "Initialize this repository"
6. Click **Create repository**

### Step 3 — Push your code
Open terminal in your `blogmind` folder:

```bash
# Initialize git (only once)
git init

# Add all files
git add .

# First commit
git commit -m "Initial commit: BlogMind full-stack project"

# Connect to GitHub (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/blogmind.git

# Push to GitHub
git branch -M main
git push -u origin main
```

GitHub will ask for your username + password.  
> **Note:** GitHub no longer accepts passwords — use a **Personal Access Token**  
> Go to GitHub → Settings → Developer settings → Personal access tokens → Generate new token (classic) → Check `repo` → Copy the token and use it as your password.

### Step 4 — Verify
Visit `https://github.com/YOUR_USERNAME/blogmind` — your code should be there! ✅

---

## ☁️ Deployment Guide

### Option A — Free Deployment (Recommended for beginners)

**Services used:**
- MongoDB Atlas (already set up above — free)
- Render.com — for Backend + AI Service (free tier)
- Vercel.com — for Frontend (free tier)

---

#### Deploy AI Service on Render

1. Go to https://render.com → Sign up with GitHub
2. Click **New** → **Web Service**
3. Connect your GitHub repo → select `blogmind`
4. Fill in:
   - **Name:** `blogmind-ai`
   - **Root Directory:** `ai-service`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Click **Create Web Service**
6. Wait for deploy (2–3 min) → copy the URL e.g. `https://blogmind-ai.onrender.com`

---

#### Deploy Backend on Render

1. Click **New** → **Web Service** again
2. Connect same repo
3. Fill in:
   - **Name:** `blogmind-backend`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. Under **Environment Variables**, add:
   ```
   MONGO_URI      = your MongoDB Atlas connection string
   JWT_SECRET     = yourSecretKey2025
   AI_SERVICE_URL = https://blogmind-ai.onrender.com
   CLIENT_URL     = https://blogmind-frontend.vercel.app
   PORT           = 5000
   ```
5. Click **Create Web Service**
6. Copy the URL e.g. `https://blogmind-backend.onrender.com`

---

#### Deploy Frontend on Vercel

1. Go to https://vercel.com → Sign up with GitHub
2. Click **Add New Project** → Import your `blogmind` repo
3. Configure:
   - **Framework Preset:** Create React App
   - **Root Directory:** `frontend`
4. Under **Environment Variables**, add:
   ```
   REACT_APP_API_URL = https://blogmind-backend.onrender.com/api
   ```
5. Click **Deploy**
6. Your app is live at `https://blogmind-XXXX.vercel.app` 🎉

---

### Option B — Railway (All-in-one, simpler)

1. Go to https://railway.app → Sign up with GitHub
2. Click **New Project** → **Deploy from GitHub repo**
3. Select `blogmind`
4. Railway auto-detects Node.js — set root to `backend`
5. Add environment variables as above
6. For AI service, add a second service pointing to `ai-service`
7. For frontend, add a third service or use Vercel

---

## 🔗 API Endpoints Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user (auth) |

### Blogs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/blogs | Get all blogs (search, page, limit) |
| GET | /api/blogs/:id | Get single blog |
| POST | /api/blogs | Create blog (auth) |
| PUT | /api/blogs/:id | Update blog (auth, owner) |
| DELETE | /api/blogs/:id | Delete blog (auth, owner) |
| POST | /api/blogs/:id/like | Toggle like (auth) |
| GET | /api/blogs/user/my | Get my blogs (auth) |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/comments/:blogId | Get comments for a blog |
| POST | /api/comments/:blogId | Add comment (auth) |
| DELETE | /api/comments/:id | Delete comment (auth) |

### Sentiment
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/sentiment/analyze | Analyze any text (auth) |
| GET | /api/sentiment/dashboard | Get analytics (auth) |

### AI Service (Python)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /analyze | Analyze text sentiment |
| GET | /health | Health check |

---

## 🐛 Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| `MongoDB connection error` | Check your MONGO_URI and whitelist your IP in Atlas |
| `CORS error` | Make sure CLIENT_URL in backend .env matches your frontend URL |
| `AI service unavailable` | Sentiment defaults to "neutral" — ensure Python service is running |
| `npm install fails` | Delete `node_modules/` and try again; check Node version |
| Render free tier slow | Free tier spins down after 15 min of inactivity — first request is slow |

---

## 📜 License
MIT — Free to use for academic and personal projects.
