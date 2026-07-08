# InterviewBuddy – Peer-to-Peer Interview Practice Platform

InterviewBuddy is a full-stack peer-to-peer mock interview platform designed to help students and developers improve their technical interview skills through structured practice sessions with other learners.

The platform follows a credit-based model:

**Conduct an interview → Earn credits → Use credits to get interviewed**

It allows users to practice real interview scenarios, connect with peers, schedule mock interviews, and receive feedback to improve their technical and communication skills.

---

## 🚀 Features

## 🔐 Authentication System

- User registration and login
- Firebase OAuth authentication
- JWT-based authentication
- Protected routes for secure access
- Session management

---

## 👤 User Profile Management

- Manage interview skills
- Select skills to practice
- Set availability preferences
- Track credit balance
- View ratings and feedback history

---

## 🤝 Smart Interview Matching

Users are matched based on:

- Skills compatibility
- Interview requirements
- Availability overlap
- Experience level
- User ratings

---

## 📅 Interview Scheduling

- Schedule peer mock interviews
- Manage availability
- Google Calendar integration
- Meeting link generation
- Email notifications

---

## ⭐ Feedback & Rating System

- Post interview feedback
- Rate interview experiences
- Track performance improvement
- Maintain interview history

---

# 🛠 Tech Stack

## Frontend

- React.js
- HTML5
- CSS3

## Backend

- Node.js
- Express.js

## Database

- MySQL

## Authentication & APIs

- Firebase OAuth
- JWT Authentication
- Google Calendar API

## Development Tools

- Git & GitHub
- VS Code
- Postman

---

# 🏗 System Architecture

The application follows a full-stack architecture:
React Frontend
|
|
REST API Layer
|
|
Node.js + Express Backend
|
|
MySQL Database


The frontend communicates with the backend through REST APIs. The backend handles authentication, business logic, interview workflows, scheduling, and database operations.

---

# 📂 Project Modules
InterviewBuddy
│
├── Authentication Module
│ ├── User Signup/Login
│ ├── Firebase OAuth Integration
│ └── JWT Authorization
│
├── User Profile Module
│ ├── Skills Management
│ ├── Availability Management
│ ├── Credit Tracking
│ └── Ratings & Feedback History
│
├── Interview Module
│ ├── Smart Matching System
│ ├── Interview Scheduling
│ ├── Feedback System
│ └── Interview History
│
└── Integration Module
├── Google Calendar Integration
└── Email Notifications



---

# ⚙️ Installation & Setup

## Clone Repository

```bash
git clone <repository-url>

Install Dependencies
Frontend
cd client
npm install
Backend
cd server
npm install

🔐 Environment Variables

Create a .env file inside the backend directory.

Example:

PORT=
DATABASE_URL=
JWT_SECRET=
FIREBASE_CONFIG=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=


▶️ Running the Application
Start Backend
npm run dev
Start Frontend
npm start

Demo Url: https://drive.google.com/file/d/10uVHrQPB3jvYzw4_12sIZu9GqTnzT9Vx/view?usp=sharing

🔮 Future Enhancements
AI-powered interview simulator
AI-generated interview feedback
Video interview recording and analysis
Skill gap analytics
Mobile applications
Gamification with badges and leaderboards
Professional interviewer marketplace

💡 Learning Outcomes

This project provided practical experience in:

Building a complete full-stack application
Designing and consuming REST APIs
Implementing authentication and authorization
Designing relational database schemas
Integrating third-party APIs
Managing complex user workflows
Following structured software development practices



👩‍💻 Developer
Aparna Mishra ( Backend Developer )
