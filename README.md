# CampusMate AI

CampusMate AI is a full-stack AI-powered academic productivity platform built to help students organize their studies, understand lecture materials faster, test their knowledge, and stay on top of deadlines—all inside one unified workspace.

## How CampusMate AI Helps Students

- Saves Exam Preparation Time: Instead of reading through 50-page lecture slides before exams, students can upload PDFs and immediately get crisp, structured summaries and key takeaways.
- Instant 24/7 Doubt Solving: Students do not have to wait for office hours or search across multiple websites—the AI Study Tutor explains complex topics step by step in simple language.
- Self-Assessment Without Manual Effort: Students can generate instant practice quizzes and MCQs from any topic or study note to check how well they actually understand a chapter.
- Eliminates App Switching: Replaces the need to juggle separate tools for PDFs, notes, to-do lists, study schedules, and AI chatbots by keeping everything synced in one dashboard.
- Consistent Study Discipline: Helps students track assignments, manage upcoming deadlines, and follow structured daily study plans so nothing gets missed at the last minute.
- Clear Career Direction: Guides students with personalized skill roadmaps, project ideas, and interview preparation tips alongside their regular coursework.

## Key Features

- AI Study Assistant: Interactive conversational tutor for instant doubt-solving, concept breakdowns, and exam preparation.
- PDF Notes Summarizer (RAG): Upload lecture notes or study PDFs to extract text and generate structured summaries and key takeaways.
- Smart Quiz Generator: Automatically generate practice quizzes from study topics or uploaded materials to test comprehension.
- Study Planner & Assignment Tracker: Organize daily study schedules, manage deadlines, and track assignment progress.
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
