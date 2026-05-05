# 🧠 NutriSense AI
### AI-Based Smart Appetite Detection & Automated Food Recommendation System

---

## 📁 Project Structure
```
nutrisense/
├── server.js               ← Main Express server
├── package.json            ← Dependencies
├── .env.example            ← Copy to .env
│
├── config/
│   └── db.js               ← MongoDB connection
│
├── models/                 ← MongoDB Schemas (NoSQL)
│   ├── User.js             ← User accounts & profiles
│   └── AppetiteLog.js      ← Session history
│
├── routes/
│   ├── auth.js             ← Register / Login / Profile
│   ├── appetite.js         ← AI Analysis + Food Recommendations
│   └── restaurants.js      ← Google Places + Weather
│
├── middleware/
│   └── auth.js             ← JWT token verification
│
└── client/
    └── index.html          ← Complete frontend (single file)
```

---

## 🚀 How to Run

### Step 1 — Install Node.js
https://nodejs.org (download LTS)

### Step 2 — Setup MongoDB (pick one)
**Local:** https://www.mongodb.com/try/download/community
```bash
mongod --dbpath /data/db
```
**Cloud (easier):** https://cloud.mongodb.com → free cluster → get connection string

### Step 3 — Configure Environment
```bash
cp .env.example .env
# Open .env and add your MONGODB_URI at minimum
```

### Step 4 — Install & Run
```bash
npm install
npm run dev        # development (auto-restart)
# OR
npm start          # production
```

### Step 5 — Open App
```
http://localhost:5000
```

---

## ✅ Works Without Any API Keys
- ✅ User Register / Login (MongoDB)
- ✅ Mood selection + sliders
- ✅ Rule-based appetite analysis
- ✅ 6 food recommendations per mood
- ✅ Session history saved to MongoDB
- ✅ Dashboard stats (MongoDB aggregation)
- ✅ Demo restaurant data

## 🔑 Optional API Keys (in .env)
| Key | Purpose | Get It |
|-----|---------|--------|
| OPENAI_API_KEY | AI food analysis | platform.openai.com |
| GOOGLE_PLACES_KEY | Real nearby restaurants | console.cloud.google.com |
| OPENWEATHER_KEY | Live weather data | openweathermap.org |

---

## 📡 API Endpoints
```
POST /api/auth/register        Register new user
POST /api/auth/login           Login, get JWT token
GET  /api/auth/me              Get logged in user

POST /api/appetite/analyze     Run appetite analysis (saved to MongoDB)
GET  /api/appetite/history     Get session history from MongoDB
GET  /api/appetite/stats       MongoDB aggregation stats
POST /api/appetite/feedback/:id  Submit session feedback

GET  /api/restaurants/nearby   Nearby restaurants (Google Places)
GET  /api/restaurants/weather  Current weather (OpenWeatherMap)
GET  /api/health               Server health check
```

---

## 🗃️ MongoDB Collections
| Collection | What's Stored |
|---|---|
| `users` | Name, email, hashed password, diet prefs |
| `appelitelogs` | Full appetite session: input + AI result + food recs |

---

## 🛠️ Tech Stack
| Layer | Tech |
|---|---|
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose (NoSQL) |
| Auth | JWT + bcryptjs |
| AI | OpenAI GPT-3.5 (optional) |
| Maps | Google Places API (optional) |
| Weather | OpenWeatherMap (optional) |
| Frontend | Pure HTML + CSS + JavaScript |
