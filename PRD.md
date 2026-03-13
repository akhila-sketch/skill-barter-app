# Product Requirements Document (PRD)
**Product Name:** Skill Barter Platform
**Version:** MVP v1
**Prepared For:** Agentic AI Code Generation
**Author:** Akhila
**Architecture:** Full-Stack Web App

---

# 1. Product Overview

Skill Barter is a **peer-to-peer skill exchange platform** where users can teach and learn skills without money. Instead, users exchange **credits** earned by teaching others.

The platform emphasizes **trust, moderation, identity verification, and fair skill exchange**.

Users can:

* create profiles
* list skills they can teach
* request skills they want to learn
* trade sessions using credits
* communicate through moderated chat
* verify identity and certificates
* build trust scores based on activity

The system includes **anti-scam protections**, **content moderation**, and **reputation tracking**.

---

# 2. Technology Stack

The AI agent must generate a full stack application using the following technologies.

### Frontend

* **Vite**
* **React JS**
* React Router
* Axios
* Tailwind CSS (preferred for styling)

### Backend

* **Node.js**
* **Express.js**

### Database

* **MongoDB**
* Use **Mongoose ODM**

### Realtime Communication

* **Socket.io** for chat

### Authentication

* **JWT-based authentication**

### File Storage

* Local storage for MVP (folder-based)
* Later scalable to cloud storage

---

# 3. System Architecture

```
Frontend (React + Vite)

      ↓ REST API

Backend (Node.js + Express)

      ↓

MongoDB Database
```

Realtime messaging uses:

```
Socket.io
```

---

# 4. Core Features

The platform includes the following modules.

1. Authentication
2. User Profiles
3. Skills Marketplace
4. Sessions
5. Chat System
6. Trust Score System
7. Credits System
8. Identity Verification
9. Reporting System
10. Dashboard (Command Center)
11. Settings & Privacy Controls

---

# 5. User Roles

Only one role for MVP.

### User

Users can:

* create accounts
* teach skills
* learn skills
* chat with session partners
* verify identity
* earn credits
* spend credits

---

# 6. Authentication System

Users must sign up and log in.

### Signup Fields

* name
* email
* password
* phone number

Password must be hashed using **bcrypt**.

### Login

User logs in using:

* email
* password

Backend returns **JWT token**.

Token stored in frontend local storage.

---

# 7. User Profile System

Each user profile contains:

* name
* profile picture
* bio
* skills offered
* skills wanted
* certificates
* trust score
* credits balance
* sessions completed
* reviews

### Profile Fields (MongoDB)

```
User
{
  name
  email
  password
  phone
  bio
  profileImage
  skillsOffered[]
  skillsWanted[]
  certificates[]
  trustScore
  credits
  sessionsCompleted
  createdAt
}
```

---

# 8. Trust Score System

Trust score ranges from **0–100**.

### Levels

| Level | Score Range |
| ----- | ----------- |
| L0    | 0–20        |
| L1    | 21–40       |
| L2    | 41–60       |
| L3    | 61–80       |
| L4    | 81–100      |

### Score Changes

Increase when:

* session completed
* positive review
* verified identity

Decrease when:

* reported by users
* session cancelled
* spam detected

---

# 9. Credits System

Credits are the barter currency.

### Rules

* Teaching session → **earn credits**
* Learning session → **spend credits**

### Example

```
Teach session → +2 credits
Learn session → -1 credit
```

Credits stored in user profile.

---

# 10. Skills Marketplace

Users can list skills they teach.

### Skill Listing Fields

```
Skill
{
  title
  description
  category
  teacherId
  duration
  creditsRequired
}
```

Users can browse available skills and request a session.

---

# 11. Session System

Sessions represent skill trades.

### Session Status

* scheduled
* live
* completed
* cancelled
* reported

### Session Model

```
Session
{
  teacherId
  learnerId
  skillId
  scheduledTime
  duration
  status
  credits
}
```

### Session Completion

After session ends:

* credits transferred
* trust score updated

---

# 12. Chat System

Users in a session can chat.

Features:

* real-time messaging
* session-specific chat rooms
* content moderation

Use **Socket.io**.

### Chat Message Model

```
Message
{
  senderId
  receiverId
  sessionId
  message
  timestamp
}
```

---

# 13. Content Moderation

Messages must be filtered before sending.

Block:

* curse words
* contact sharing
* scam phrases

Examples:

```
WhatsApp
Telegram
UPI
send number
call me
email me
```

If detected:

* message blocked
* warning shown

---

# 14. Identity Verification

Users can upload identity documents.

Allowed uploads:

* ID card
* face photo
* certificates

Verification status stored in profile.

```
verificationStatus
{
  idVerified
  certificatesVerified
}
```

---

# 15. Reporting System

Users can report other users after sessions.

### Report Fields

```
Report
{
  reporterId
  reportedUserId
  sessionId
  reason
  comment
  screenshot
}
```

Report reasons:

* abuse
* scam
* fake teaching
* inappropriate behavior

---

# 16. Command Center Dashboard

Dashboard acts as user control panel.

Widgets include:

### Overview

* trust score
* credits
* upcoming sessions
* unread messages

### Next Session Widget

Shows:

* session name
* partner name
* countdown timer

Buttons:

* join session
* open chat

### Quick Actions

* find skill trade
* start session
* open chat
* view profile

---

# 17. Session History

Users can view past sessions.

Example list:

```
Python Basics – Completed
UI Design Intro – Completed
Machine Learning – Scheduled
```

---

# 18. Settings System

Settings page includes five sections.

### Account Settings

* change name
* update profile photo
* update bio
* manage skills
* change password
* logout

---

### Privacy Settings

Users can toggle:

* show trust score publicly
* show completed sessions
* show certificates
* hide profile from search

---

### Notification Settings

Users control notifications.

Options:

* session requests
* session reminders
* trust score updates
* community messages
* promotional notifications

---

### Security Settings

Security options:

* enable 2FA
* verify phone number
* re-verify ID
* view active devices

Example device list:

```
Chrome Windows (Active)
Mobile Android (Last used: 3 days ago)
```

---

# 19. Frontend Pages

The React app must include the following pages.

```
/login
/signup
/dashboard
/profile
/settings
/skills
/sessions
/chat
/session-history
```

Use **React Router** for navigation.

---

# 20. UI Design Guidelines

* Clean dashboard layout
* Mobile responsive
* Use cards for widgets
* Use progress bars for trust score
* Display trust level badges

---

# 21. API Structure

Example REST endpoints.

### Auth

```
POST /api/auth/signup
POST /api/auth/login
```

### Users

```
GET /api/users/:id
PUT /api/users/update
```

### Skills

```
POST /api/skills
GET /api/skills
```

### Sessions

```
POST /api/sessions
GET /api/sessions
PUT /api/sessions/:id
```

### Chat

```
POST /api/messages
GET /api/messages/:sessionId
```

### Reports

```
POST /api/reports
```

---

# 22. Security Requirements

* passwords hashed with bcrypt
* JWT authentication
* input validation
* rate limiting for API

---

# 23. MVP Success Criteria

The MVP is successful if users can:

1. Sign up and create profile
2. List skills
3. Request a skill session
4. Chat with partner
5. Complete a session
6. Earn or spend credits
7. Build trust score

---

# Final Instruction for AI Agent

Generate the **complete full-stack application** based on this PRD using:

* Vite + React frontend
* Node.js + Express backend
* MongoDB database
* Socket.io for chat
* JWT authentication

The code must include:

* project folder structure
* backend API implementation
* MongoDB models
* frontend components
* routing
* API integration

---




# Project File Structure

The project must follow a **monorepo structure** with separate folders for frontend and backend.

```
skill-barter-platform/
│
├── frontend/
│
├── backend/
│
├── package.json
└── README.md
```

---

# Frontend Structure (Vite + React)

```
frontend/
│
├── public/
│   └── favicon.svg
│
├── src/
│
│   ├── assets/
│   │   └── images
│
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── SessionCard.jsx
│   │   ├── SkillCard.jsx
│   │   ├── TrustScoreWidget.jsx
│   │   ├── CreditWidget.jsx
│   │   └── NotificationBell.jsx
│
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Profile.jsx
│   │   ├── Settings.jsx
│   │   ├── Skills.jsx
│   │   ├── Sessions.jsx
│   │   ├── Chat.jsx
│   │   └── SessionHistory.jsx
│
│   ├── layouts/
│   │   └── MainLayout.jsx
│
│   ├── context/
│   │   └── AuthContext.jsx
│
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── sessionService.js
│   │   ├── chatService.js
│   │   └── userService.js
│
│   ├── utils/
│   │   ├── constants.js
│   │   └── helpers.js
│
│   ├── hooks/
│   │   └── useAuth.js
│
│   ├── styles/
│   │   └── global.css
│
│   ├── App.jsx
│   ├── main.jsx
│   └── router.jsx
│
├── package.json
└── vite.config.js
```

---

# Backend Structure (Node.js + Express + MongoDB)

```
backend/
│
├── src/
│
│   ├── config/
│   │   ├── db.js
│   │   └── socket.js
│
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── skillController.js
│   │   ├── sessionController.js
│   │   ├── chatController.js
│   │   └── reportController.js
│
│   ├── models/
│   │   ├── User.js
│   │   ├── Skill.js
│   │   ├── Session.js
│   │   ├── Message.js
│   │   └── Report.js
│
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── skillRoutes.js
│   │   ├── sessionRoutes.js
│   │   ├── chatRoutes.js
│   │   └── reportRoutes.js
│
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── moderationMiddleware.js
│
│   ├── services/
│   │   ├── trustScoreService.js
│   │   ├── creditService.js
│   │   ├── spamDetectionService.js
│   │   └── moderationService.js
│
│   ├── utils/
│   │   ├── jwt.js
│   │   └── validators.js
│
│   ├── uploads/
│   │   ├── profileImages
│   │   ├── certificates
│   │   └── ids
│
│   ├── app.js
│   └── server.js
│
├── package.json
└── .env
```

---

# Database Models (MongoDB)

The backend must define the following collections.

```
Users
Skills
Sessions
Messages
Reports
```

Each model must be defined using **Mongoose schemas**.

---

# API Folder Mapping

Routes must follow this mapping:

```
/api/auth
/api/users
/api/skills
/api/sessions
/api/messages
/api/reports
```

---

# Socket.io Structure

Realtime chat must be handled in:

```
backend/src/config/socket.js
```

This file should:

* initialize socket.io
* handle user connection
* manage chat rooms for sessions

---

# Environment Variables

Backend `.env` file must include:

```
PORT=5000
MONGO_URI=your_mongodb_connection
JWT_SECRET=your_secret_key
```

---

# How the Project Runs

### Start Backend

```
cd backend
npm install
npm run dev
```

### Start Frontend

```
cd frontend
npm install
npm run dev
```

Frontend should run on:

```
http://localhost:5173
```

Backend API should run on:

```
http://localhost:5000
```

---

# Why This Structure Works

This structure separates:

| Layer       | Purpose               |
| ----------- | --------------------- |
| Frontend    | UI                    |
| Controllers | Request logic         |
| Services    | Business logic        |
| Models      | Database schemas      |
| Routes      | API endpoints         |
| Middleware  | Security & validation |

It prevents **massive messy files**, which beginner projects suffer from.

---


