# CodeForge — Online Coding Platform

> Practice programming, test solutions, and learn with AI-powered assistance.

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black) ![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white) ![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white) ![Gemini](https://img.shields.io/badge/AI-Google_Gemini-4285F4) ![AWS](https://img.shields.io/badge/Deployment-AWS_EC2-FF9900)

**[Live Application](http://coodeforge.duckdns.org/)**

CodeForge is a full-stack coding practice platform inspired by LeetCode. It brings problem discovery, an interactive code editor, multi-language execution, solution submissions, editorials and AI-powered assistance into a single learning environment.

Instead of switching between a problem website, a local editor and an AI chat application, users can write code, evaluate solutions and ask problem-specific questions within the same interface. Administrative functionality supports managing coding problems and editorial content.

The project explores end-to-end software engineering, including REST APIs, database persistence, authentication, external service integration, streaming responses and cloud deployment.

Developed by **Saimanikanta Madasu** as a developer portfolio project.

---

## Live Demo

[Explore CodeForge](http://coodeforge.duckdns.org/)

Use the demo account provided in the application to explore the platform without creating a new account. The documented deployment currently uses HTTP; avoid entering sensitive or reused credentials.

## Features

### Coding Environment

- Browse problems with descriptions, constraints and examples.
- Write solutions using the Monaco Editor.
- Execute code in supported programming languages through JDoodle.
- Submit solutions, review submission history and track solved problems.
- Explore editorials and reference solutions.

### AI Coding Assistant

- Ask questions about the current coding problem or solution.
- Use problem details and conversation history as context for Gemini responses.
- Receive progressively streamed answers directly within the coding environment.

### Authentication and User Progress

- Registration, login and logout with JWT-based authentication.
- Cookie-based authenticated requests and Redis-backed token management.
- Protected routes and user-associated solved-problem records.
- API rate limiting.

### Administration and Editorials

- Administrative functionality for managing coding problems.
- Video editorial uploads through signed Cloudinary requests.
- Persistent storage of editorial URLs and metadata.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, JavaScript, Vite, Tailwind CSS |
| State and routing | Redux Toolkit, React Router |
| Editor and forms | Monaco Editor, React Hook Form, Zod, Axios |
| Backend | Node.js, Express.js, REST APIs |
| Persistent storage | MongoDB, Mongoose |
| Authentication and token storage | JWT, HTTP cookies, Redis |
| Code execution | JDoodle API |
| AI integration | Google Gemini API, `@google/genai`, streaming responses |
| Media management | Cloudinary, signed direct uploads |
| Deployment | AWS EC2, Nginx, PM2 |
| Developer tools | Git, GitHub, Postman, npm, VS Code |

## System Architecture

```mermaid
flowchart LR
    U[User / Admin] --> F[React Frontend]
    F <-->|REST API / streaming| B[Express Backend]
    B <--> M[(MongoDB)]
    B <--> R[(Redis)]
    B <--> J[JDoodle API]
    B <--> G[Google Gemini API]
    B --> C[Cloudinary]
    F -->|Signed video upload| C
```

The application follows a client-server architecture. The frontend handles the interactive coding experience, while the backend coordinates authentication, persistence, code execution and AI requests. External services handle specialized workloads rather than requiring the application server to implement its own code execution infrastructure, language model or video storage.

## Production Deployment Architecture

```mermaid
flowchart TB
    U[Browser] --> N
    subgraph EC2[AWS EC2]
        N[Nginx] -->|Static assets| F[React production build]
        N -->|/api| B[Node.js / Express]
        P[PM2] -.->|Process management| B
    end
    B <--> M[(Cloud MongoDB)]
    B <--> R[(Cloud Redis)]
    B <--> J[JDoodle]
    B <--> G[Gemini]
    B --> C[Cloudinary]
    U -->|Signed direct upload| C
```

Nginx serves the React production build and forwards API requests to Express. PM2 manages the backend process. MongoDB, Redis and the external APIs operate outside the application instance.

## Code Execution and Submission Workflow

```mermaid
sequenceDiagram
    actor User
    participant UI as React / Monaco Editor
    participant API as Express Backend
    participant DB as MongoDB
    participant JD as JDoodle API
    User->>UI: Write and submit solution
    UI->>API: Submit code
    API->>DB: Save submission
    API->>JD: Request code execution
    JD-->>API: Execution result
    API-->>UI: Return result
    UI-->>User: Display result
```

JDoodle handles execution of user-submitted code. The backend coordinates submission persistence and external execution requests, while the frontend displays results and provides access to submission history.

## AI Coding Assistant Workflow

```mermaid
sequenceDiagram
    actor User
    participant UI as React Frontend
    participant API as Express Backend
    participant AI as Google Gemini
    User->>UI: Ask a coding question
    UI->>API: Question and conversation context
    Note over API: Combine history, question and problem details
    API->>AI: Generate response
    loop Response chunks
        AI-->>API: Generated content
        API-->>UI: Stream content
    end
    UI-->>User: Display progressive answer
```

The assistant uses the current problem details, conversation history and new question to provide relevant coding assistance. Streaming allows the interface to display generated content before the complete response is available. AI assistance is separate from the JDoodle execution workflow; generated explanations are not execution results.

## Authentication and Session Management

```mermaid
sequenceDiagram
    actor User
    participant UI as React Frontend
    participant API as Express Backend
    participant R as Redis
    User->>UI: Register or log in
    UI->>API: Authentication request
    API->>API: Generate JWT after authentication
    API->>R: Store token
    API-->>UI: Set authentication cookie
    UI->>API: Protected request with cookie
    API->>API: Validate JWT
    API-->>UI: Authorized response
```

JWTs are sent through HTTP cookies and stored in Redis for token and session management. Protected routes validate authenticated requests. Rate limiting provides an additional mechanism for controlling request frequency.

## Signed Video Upload Workflow

```mermaid
sequenceDiagram
    actor Admin
    participant UI as React Frontend
    participant API as Express Backend
    participant C as Cloudinary
    participant DB as MongoDB
    Admin->>UI: Select editorial video
    UI->>API: Request upload signature
    API-->>UI: Signed upload parameters
    UI->>C: Upload video directly
    C-->>UI: Video URL and metadata
    UI->>API: Save editorial metadata
    API->>DB: Persist video information
    API-->>UI: Success response
```

The backend generates the upload signature, but the browser transfers the video directly to Cloudinary. This avoids routing large video payloads through Express. MongoDB stores the resulting media URL and metadata rather than the video itself.

## Data Storage

| Service | Responsibility |
| --- | --- |
| MongoDB | Users, coding problems, submissions, solved-problem information and editorial metadata |
| Redis | JWT token storage and session management |
| Cloudinary | Editorial video and media storage |

## Engineering Highlights

| Design decision | Purpose |
| --- | --- |
| External code execution | Delegate execution of submitted programs to JDoodle instead of running them directly in Express. |
| Context-aware AI assistance | Include problem details and conversation history in Gemini requests. |
| Streaming responses | Display AI-generated content progressively. |
| Redis-backed token management | Maintain server-side token information alongside JWT authentication. |
| Signed direct media uploads | Avoid transferring video payloads through the application backend. |
| Reverse proxy and process management | Separate static asset serving and API routing through Nginx, with PM2 managing the backend. |

## Security Considerations

The documented implementation includes JWT authentication, protected routes, password handling, rate limiting and server-generated Cloudinary upload signatures. Keep API credentials and database secrets on the backend and outside version control.

The documented live URL uses HTTP. HTTPS should be configured before using the deployment for sensitive credentials or production user data. These mechanisms are not a substitute for a security audit.

## Project Structure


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
## Getting Started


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

Configure the backend environment variables described below before starting either service.

From the repository root, start the backend:

```bash
cd Backend
npm start
```

From the repository root, start the frontend in a separate terminal:

```bash
cd Frontend
npm run dev
```

The frontend will run using Vite, while the backend runs on the configured Node.js server port.

> **Note:** MongoDB and Redis are cloud-based services, so no local installation is required. Environment variables must be configured before starting the backend.

## Environment Variables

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

## External Service Configuration

Configure the services required by the backend before running the application:

| Service | Configuration required |
| --- | --- |
| MongoDB | Database connection string |
| Redis | Cloud Redis access and password; check the connection configuration in the backend |
| JDoodle | API client ID and client secret |
| Google Gemini | API key |
| Cloudinary | Cloud name, API key and API secret |

Use the environment variable names listed above. Check the frontend API configuration and backend service settings for your local environment.

## Production Build

From the repository root, build the Vite frontend:

```bash
cd Frontend
npm run build
```

The documented deployment serves the frontend production build through Nginx and runs the Node.js backend under PM2. Configure the reverse proxy and backend environment for your own server before deploying.

## Project Limitations

- Code execution and AI assistance depend on external API availability and usage limits.
- AI-generated explanations may contain mistakes; verify solutions using execution results and independent reasoning.
- Supported programming languages depend on the current execution integration.
- The documented deployment uses HTTP; HTTPS remains a recommended improvement.
- No load-test results or independent security assessment are claimed.

## Future Improvements

- Timed coding contests, rankings and leaderboards.
- More detailed user progress and performance analytics.
- Enhanced context-aware AI hints and code analysis.
- Additional supported programming languages.
- HTTPS for the documented deployment.

## Developer

**Saimanikanta Madasu**

[GitHub](https://github.com/MadasuSaimanikanta) · [LinkedIn](https://www.linkedin.com/in/saimanikanta-madasu/)

## Disclaimer

CodeForge is a developer portfolio project inspired by online coding practice platforms. It is not affiliated with LeetCode. External services are subject to their own terms, availability and usage limits.
