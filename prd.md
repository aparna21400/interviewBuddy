# 📄 PRD — InterviewBuddy (MVP Version)

---

## 1. Product Overview

### 1.1 Product Name  
**InterviewBuddy**

### 1.2 Product Type  
Peer-to-peer mock interview web platform for computer science students.

### 1.3 Vision  
Provide a free, skill-based, human mock interview ecosystem where students learn by both giving and taking interviews.

### 1.4 Problem Statement  
Most mock interview platforms:  
- Use AI with generic questions  
- Or provide human interviews that are paid  

Students need:  
- Real human practice  
- Free access  
- Mutual learning  
- Structured feedback  

InterviewBuddy solves this through a **credit-based peer learning loop**.

---

## 2. Target Users

### 2.1 Primary Users
- CS / IT / Engineering students
- Preparing for placements or internships
- Need realistic mock practice
- Cannot afford paid platforms

### 2.2 User Goals
- Practice interviews
- Improve communication
- Improve technical clarity
- Receive structured feedback
- Build interview confidence

---

## 3. Scope Definition (MVP Only)

### 3.1 In Scope
1. Google Authentication (Firebase)  
2. User Profile Management  
3. Skill-Based Matching  
4. Interview Request System  
5. Credit System  
6. Mutual Feedback System  
7. User Dashboard  
8. Deployment (Free Tier)

### 3.2 Out of Scope (Post-MVP)
- AI interviews  
- In-app video calling  
- Chat system  
- Payment system  
- Resume analysis  
- Advanced matching algorithm  
- Notifications system  

---

## 4. Core Features

### 4.1 Authentication
**Description:** Users sign in using Google Authentication.  
**Functional Requirements:**  
- Google login via Firebase  
- Store Firebase UID in database  
- Auto-create user record if new  
- Protect private routes  

---

### 4.2 User Profile
**Description:** Users complete their profile after login.  
**Fields:**  
- Full Name  
- College  
- Year  
- Bio  
- Role Preference (Interviewer / Interviewee / Both)  
- Skills (Multiple selection)  
- Credits (default = 1)  

**APIs:**  
- `GET /me`  
- `PUT /me`  
- `POST /skills`  
- `DELETE /skills/:id`  

---

### 4.3 Skill-Based Matching
**Description:** Users can find other users based on selected skills.  
**Functional Requirements:**  
- Filter users by skill  
- Exclude current user  
- Filter by role preference  
- Return list of matched users  

**API:**  
- `GET /users/match?skill=DSA`  

---

### 4.4 Interview Lifecycle System
**Description:** Users can request, accept, reject, and complete interviews.  

**Status Flow:**  
`requested → accepted → completed`  
`requested → rejected`

**Functional Requirements:**  
- Request Interview:  
  - User must have ≥ 1 credit  
  - Deduct 1 credit  
  - Create interview record  
- Accept Interview: Change status to accepted  
- Complete Interview: Change status to completed, add 1 credit to interviewer  

**APIs:**  
- `POST /interviews/request`  
- `PATCH /interviews/:id/accept`  
- `PATCH /interviews/:id/reject`  
- `PATCH /interviews/:id/complete`  
- `GET /interviews/my`  

---

### 4.5 Credit System
**Description:** Ensures balanced ecosystem.  

**Rules:**  
- Conduct interview → +1 credit  
- Attend interview → -1 credit  
- Cannot request interview if credits < 1  

**Database:** `credit_transactions` table:  
- id  
- user_id  
- amount (+1 / -1)  
- type (earn/deduct)  
- reason  
- related_interview_id  
- created_at  

---

### 4.6 Feedback System
**Description:** Both interviewer and interviewee can review each other after completion.  

**Functional Requirements:**  
- Only allowed if interview status = completed  
- Only one feedback per user per interview  
- Store rating (1–5)  
- Store comments  
- Store skill tested  

**APIs:**  
- `POST /feedback`  
- `GET /feedback/:userId`  

---

### 4.7 Dashboard
**Displays:**  
- Profile summary  
- Current credits  
- Upcoming interviews  
- Past interviews  
- Feedback received  
- Feedback given  

---

## 5. Technical Architecture

### 5.1 Tech Stack

**Frontend:**  
- React (Vite)  
- Tailwind CSS  
- Axios  

**Backend:**  
- Node.js  
- Express  
- MySQL  

**Authentication:**  
- Firebase Google Auth  

**Deployment:**  
- Frontend → Vercel  
- Backend → Render  
- Database → Railway / PlanetScale  

---

## 6. Database Tables

### Users
- id  
- firebase_uid  
- full_name  
- email  
- college  
- year  
- bio  
- role_preference  
- credits  
- created_at  

### Skills
- id  
- name  

### UserSkills
- id  
- user_id  
- skill_id  

### Interviews
- id  
- interviewer_id  
- interviewee_id  
- skill_id  
- meeting_link  
- status  
- scheduled_time  
- created_at  

### Feedback
- id  
- interview_id  
- reviewer_id  
- reviewee_id  
- rating  
- comments  
- created_at  

### CreditTransactions
- id  
- user_id  
- amount  
- type  
- reason  
- related_interview_id  
- created_at  

---

## 7. Non-Functional Requirements
- API response time < 300ms  
- Secure route protection  
- Input validation on all APIs  
- DB transactions for credit operations  
- No hardcoded secrets  
- Environment variables used  

---

## 8. Success Criteria
MVP is considered successful if:  
- Users can login via Google  
- Users can add skills  
- Users can request interviews  
- Credit logic works correctly  
- Users can give feedback  
- Dashboard displays correct data  
- Application is deployed live  

---

## 9. Timeline (3 Weeks)
- **Week 1 →** Backend core  
- **Week 2 →** Frontend integration  
- **Week 3 →** Optimization + Deployment  

---

## 10. Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Credit miscalculation | Use DB transactions |
| Duplicate feedback | Add unique constraint |
| Race conditions | Atomic operations |
| Scope creep | Stick to MVP |

---

# END OF PRD
