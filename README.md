# CampusMate AI

CampusMate AI is a full-stack AI-powered academic productivity platform built for students to organize their studies, summarize lecture PDFs, generate practice quizzes, track assignments, and plan their career paths inside one unified workspace.

## Key Features

- AI Study Assistant: Interactive conversational tutor for instant doubt-solving, concept breakdowns, and exam preparation.
- PDF Notes Summarizer (RAG): Upload lecture notes or study PDFs to extract text and generate structured summaries and key takeaways.
- Smart Quiz Generator: Automatically generate practice quizzes from study topics or uploaded materials to test comprehension.
- Study Planner & Task Tracker: Organize daily study schedules, manage deadlines, and track assignment progress.
- Notes Library: Create, organize, and revisit personal study notes in one centralized dashboard.
- Career Assistant: Get AI-guided career roadmaps, skill recommendations, and interview preparation tips.
- Secure Authentication & Admin Controls: Role-based user authentication with JWT and protected API routes.

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express.js, TypeScript
- Database: MongoDB Atlas (Mongoose ODM)
- AI Engine: OpenAI-Compatible LLM Integration (Groq / Llama)
- File Processing: Multer & PDF text extraction

## Project Structure

```text
CampusMate-AI/
├── client/                 # React + Vite frontend application
│   ├── public/
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── layouts/        # Page layouts & navigation
│       ├── pages/          # Feature views (Dashboard, AI Chat, PDF, Quizzes, etc.)
│       └── services/       # API service integrations
├── server/                 # Node.js + Express backend API
│   └── src/
│       ├── config/         # Database & environment configuration
│       ├── controllers/    # Route business logic
│       ├── middleware/     # Auth & file upload middleware
│       ├── models/         # Mongoose schemas
│       └── routes/         # REST API endpoints
└── package.json            # Root scripts for running client & server concurrently
