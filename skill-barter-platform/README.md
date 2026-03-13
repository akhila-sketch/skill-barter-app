# Skill Barter Platform

A peer-to-peer skill exchange platform built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.io for realtime communication.

## Platform Features

- **Authentication**: Secure JWT-based signup and login.
- **Credit System**: Teach a skill to earn +2 credits; learn a skill to spend -1 credit.
- **Trust Score**: Starts at 20. Increases with completed sessions and positive reviews. Automatically tracked.
- **Realtime Chat**: Socket.io powered messaging to communicate with session partners. Built-in content moderation blocks sharing contact details (phone, email, whatsapp).
- **Session Scheduling**: Book skills from the marketplace using your credits.
- **Reporting System**: Report scam or abusive behavior.

## Technologies Used

- **Frontend**: React, Vite, Tailwind CSS 3, React Router, Axios, Headless UI, socket.io-client.
- **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.io, JWT, bcrypt.

## Local Setup Instructions

### Prerequisites
1. Node.js installed on your machine.
2. MongoDB running locally on `mongodb://127.0.0.1:27017/`

### 1. Install Dependencies
Open a terminal in the root path and install dependencies for both the frontend and backend:
```bash
npm install concurrently --save-dev
cd backend && npm install
cd ../frontend && npm install
cd ..
```

*(Or just run `npm run install:all` if you have Node setup at the root).*

### 2. Environment Variables
The backend has `.env` already populated (for Hackathon local testing). It points to:
`MONGO_URI=mongodb://127.0.0.1:27017/skillbarter`

### 3. Run the Servers
You can run both at the same time from the root directory safely:
```bash
npm run dev
```

If you prefer to run them separately:
**Backend**:
```bash
cd backend
npm run dev
```
(Starts on http://localhost:5000)

**Frontend**:
```bash
cd frontend
npm run dev
```
(Starts on http://localhost:5173 - The proxy is configured in Vite)

### Testing the System Locally

1. **Create Test Users**: 
   - Open [http://localhost:5173](http://localhost:5173).
   - Sign up two users (e.g., `Teacher` and `Learner`). Use incognito windows to test both at once.
2. **Create a Skill**: 
   - Logged in as `Teacher`, go to **Skills** and click **List a Skill**.
3. **Schedule a Session**: 
   - Logged in as `Learner`, navigate to **Skills**, find the teacher's skill, and book a session.
4. **Test Realtime Chat**: 
   - From the Dashboard or Sessions page, both users can click **Open Chat** next to the session.
   - Send messages back and forth. Try sending "whatsapp" or a phone number to see the moderation block!
5. **Complete a Session**: 
   - Go to **Sessions** and click **Complete**. 
   - Watch the credits update (+2 for Teacher, -1 for Learner) and trust scores increase.
