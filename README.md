# CodeForge

> A full-stack coding practice platform built for solving problems, writing code, and improving programming skills.

CodeForge is a full-stack coding platform inspired by LeetCode. It provides an interactive environment where users can solve programming problems, write and execute code, submit solutions, view their submission history, explore editorials and reference solutions, and get assistance from an AI-powered coding assistant.

The platform supports multiple programming languages and includes authentication and administrative functionality for managing coding problems.

## 🚀 Live Demo

[![Try CodeForge](https://img.shields.io/badge/Try%20CodeForge-Live%20Demo-blue?style=for-the-badge)](http://coodeforge.duckdns.org/)

> **Demo access:** Use the demo account to explore CodeForge without creating a new account.

<!-- ## 📸 Screenshots -->

## 🎯 Why CodeForge?

CodeForge brings problem solving, code execution, submissions, progress tracking,
editorials, and AI-powered assistance into a single coding environment.

The project was built to understand how a real-world full-stack application works,
from authentication and REST APIs to external API integration, database management,
AI streaming, and AWS deployment.

## 🚀 Project Overview

This project is a full-stack web application designed to provide an online coding practice experience similar to LeetCode.

Users can:
- Create an account and securely log in.
- Browse and solve coding problems.
- Write and execute code using an in-browser code editor.
- Submit solutions and track solved problems.
- View their coding progress.
- Get AI-powered assistance while solving problems.
- Communicate with the AI assistant through a streaming chat interface.

The application includes a separate frontend and backend and is deployed on AWS EC2.

## ✨ Features

### 👤 User Authentication
- User registration and login.
- Secure password handling.
- JWT-based authentication.
- Protected routes for authenticated users.
- User logout functionality.

### 💻 Coding Platform
- Browse available coding problems.
- View problem descriptions, constraints, and examples.
- In-browser code editor powered by Monaco Editor.
- Write and submit solutions directly from the platform.
- Track problems solved by the user.

### 🤖 AI Coding Assistant
- Integrated AI-powered coding assistant using Google Gemini.
- Get help while solving coding problems.
- Ask questions about the problem or your code.
- Receive responses progressively through streaming.
- AI assistance is integrated directly into the coding environment.

### 📊 User Progress
- Track solved coding problems.
- View personal problem-solving progress.
- Problems solved are associated with the authenticated user.

### 🎨 Modern Web Interface
- Responsive React-based frontend.
- Interactive coding environment.
- Real-time-style AI response streaming.
- Clean and user-friendly interface.

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- Redux Toolkit
- React Router
- React Hook Form
- Zod
- Axios
- Monaco Editor
- Tailwind CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- REST APIs

### AI Integration
- Google Gemini API
- `@google/genai`
- Streaming AI responses

### Deployment & Infrastructure
- AWS EC2
- Nginx
- Git & GitHub

### Development Tools
- Visual Studio Code
- Postman
- npm

## 📁 Project Structure

```text
CODEFORGE/
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── index.js
│   ├── package.json
│   └── package-lock.json
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── utils/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── authSlice.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
└── README.md
```
## 🏗️ Architecture & How It Works

### System Architecture

```text
                         ┌──→ MongoDB
                         │
User → React Frontend → Node.js + Express Backend
                         │
                         ├──→ Redis
                         │
                         ├──→ JDoodle API
                         │
                         ├──→ Google Gemini API
                         │
                         └──→ Cloudinary
```

The application follows a **client-server architecture**.The React frontend communicates with the Node.js and Express backend through REST APIs. The backend handles authentication, coding problems, code submissions, code execution, and AI assistance.

- **MongoDB:** Stores user data, coding problems, submissions, and application data.
- **Redis:** Stores JWT tokens for authentication and session management.
- **JDoodle:** Executes user-submitted code.
- **Google Gemini:** Provides AI-powered coding assistance.
- **Cloudinary:** Stores and serves problem editorial videos and other media.

### 💻 Code Submission Flow

```text
Write Code
    ↓
React Frontend
    ↓
Node.js + Express Backend
    ↓
Save Submission in MongoDB
    ↓
JDoodle API
    ↓
Code Execution
    ↓
Execution Result
    ↓
React Frontend
```

When a user submits code, the backend saves the submission in MongoDB and sends the code to JDoodle for execution. The execution result is then returned to the frontend.

### 🤖 AI Assistant Flow

```text
User Question
      ↓
React Frontend
      ↓
Node.js + Express Backend
      ↓
Conversation History
      +
New User Question
      +
Problem Details
      ↓
Google Gemini API
      ↓
Streaming Response
      ↓
React Frontend
```

The backend sends the conversation history, the user's new question, and the current problem details to Google Gemini. The AI response is streamed progressively to the frontend.

### 🎥 Video Editorial Upload Flow

```text
Admin
 ↓
React Frontend
 ↓
Request Upload Signature
 ↓
Node.js + Express Backend
 ↓
Generate Upload Signature
 ↓
React Frontend
 ↓
Cloudinary
 ↓
Direct Video Upload
 ↓
Video URL + Metadata
 ↓
React Frontend
 ↓
Node.js + Express Backend
 ↓
MongoDB
 ↓
Save Video Metadata
 ↓
Success Response
 ↓
React Frontend
```

The backend generates a secure upload signature and provides it to the frontend. The frontend then uploads the video directly to **Cloudinary** using the signature, avoiding the need to transfer the video through the backend. After a successful upload, the frontend sends the video metadata and Cloudinary URL to the backend, which stores the information in MongoDB and returns a success response.

### 🔐 Authentication Flow

```text
User
 ↓
Signup / Login
 ↓
React Frontend
 ↓
Node.js + Express Backend
 ↓
Generate JWT
 ↓
Store JWT in Redis
 ↓
Send JWT through HTTP Cookie
 ↓
Authenticated Requests
 ↓
Backend Validates JWT
 ↓
Protected Routes
```

**JWT-based authentication** is used to protect user-specific routes. The JWT is stored in **Redis** and sent to the browser through an HTTP cookie. The browser automatically sends the cookie with authenticated requests, allowing the backend to validate the user's session.


## 🚀 Getting Started

### Prerequisites

Make sure the following are installed on your system:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- Git

### Clone the Repository

```bash
git clone https://github.com/MadasuSaimanikanta/CODEFORGE-.git
cd CODEFORGE-
```

### Install Dependencies

Install the backend dependencies:

```bash
cd Backend
npm install
```

Install the frontend dependencies:

```bash
cd ../Frontend
npm install
```

### Run the Application

Start the backend:

```bash
cd Backend
npm start
```

Start the frontend in a separate terminal:

```bash
cd Frontend
npm run dev
```

The frontend will run using Vite, while the backend runs on the configured Node.js server port.

> **Note:** MongoDB and Redis are cloud-based services, so no local installation is required. Environment variables must be configured before starting the backend.

## 🔐 Environment Variables

The backend uses environment variables to securely configure the database, authentication, external APIs, and cloud services.

Create a `.env` file inside the `Backend` directory:

```env
PORT=3000
DB_CONNECT_STRING=your_mongodb_connection_string
JWT_KEY=your_jwt_secret
REDIS_PASS=your_redis_password
JDOODLE_CLIENT_ID=your_jdoodle_client_id
JDOODLE_CLIENT_SECRET=your_jdoodle_client_secret
GEMINI_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### Environment Variables Description

- `PORT` → Port used by the backend server.
- `DB_CONNECT_STRING` → MongoDB connection string.
- `JWT_KEY` → Secret key used for JWT authentication.
- `REDIS_PASS` → Password for the Redis service.
- `JDOODLE_CLIENT_ID` → JDoodle API client ID.
- `JDOODLE_CLIENT_SECRET` → JDoodle API client secret.
- `GEMINI_KEY` → Google Gemini API key.
- `CLOUDINARY_CLOUD_NAME` → Cloudinary cloud name.
- `CLOUDINARY_API_KEY` → Cloudinary API key.
- `CLOUDINARY_API_SECRET` → Cloudinary API secret.

> **Security:** Never commit `.env` files or API keys, passwords, database credentials, or other secrets to GitHub.

## ☁️ Deployment & Infrastructure

The application is deployed on an **AWS EC2 instance**. Nginx is used as a reverse proxy and to serve the React production build, while PM2 manages the Node.js backend process.

### Deployment Architecture

```text
                         AWS EC2
                            │
                     ┌──────▼──────┐
                     │    Nginx    │
                     └──────┬──────┘
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
      React Frontend             Node.js + Express
                                        │
                  ┌─────────────────────┼─────────────────────┐
                  ▼                     ▼                     ▼
               MongoDB                Redis            External APIs
                                                          │
                                             ┌────────────┼────────────┐
                                             ▼            ▼            ▼
                                          JDoodle      Gemini      Cloudinary

                              PM2
                               │
                               └── Manages Node.js + Express
```

### Deployment Components

- **AWS EC2** → Hosts the frontend and backend application.
- **Nginx** → Serves the React production build and forwards `/api` requests to the backend.
- **PM2** → Manages and keeps the Node.js backend process running.
- **MongoDB** → Cloud database for persistent application data.
- **Redis** → Cloud service used for JWT token storage and session management.
- **JDoodle** → External code execution service.
- **Google Gemini** → External AI service for the coding assistant.
- **Cloudinary** → Cloud-based media storage and management.

### Production Request Flow

```text
User
 ↓
AWS EC2
 ↓
Nginx
 ├──→ React Frontend
 │
 └──→ /api → Node.js + Express Backend
                    │
                    ├──→ MongoDB
                    ├──→ Redis
                    ├──→ JDoodle
                    ├──→ Google Gemini
                    └──→ Cloudinary
```

Nginx handles incoming requests, serves the React production build, and forwards `/api` requests to the Node.js backend. **PM2** manages the backend process to keep the application running reliably.

## 🔮 Future Improvements

- 🏆 **Coding Contests** — Add timed coding contests with rankings and leaderboards.
- 📊 **User Dashboard** — Provide detailed statistics, solved-problem history, progress tracking, and performance insights.
- 🤖 **Enhanced AI Assistance** — Improve AI support with more context-aware hints, explanations, and code analysis.
- 💻 **More Programming Languages** — Expand code execution support to additional programming languages.