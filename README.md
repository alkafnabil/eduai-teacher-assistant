# EduAI Teacher Assistant

EduAI Teacher Assistant is an MVP web dashboard designed to help school admins and teachers manage learning activities. The application focuses on lesson materials, assignments, mock AI question generation, student submissions, grading, class insights, and QR-based attendance.

This project is intentionally scoped as an MVP. The main roles are `Admin` and `Teacher`, while students are represented only as database records, QR tokens, and assignment submissions.

## Tech Stack

- Frontend: Next.js App Router, React, TypeScript
- Styling: Tailwind CSS
- Backend: Next.js API Routes and Server Actions
- Database: PostgreSQL
- ORM: Prisma
- Auth: JWT cookie auth
- AI Provider: mock provider by default
- QR Scanner: `html5-qrcode`
- QR Generator: `qrcode.react`

## Core Features

Admin:

- Login
- Admin dashboard
- Manage teacher data
- Manage student data
- Manage classes
- Manage subjects
- View attendance reports

Teacher:

- Login
- Teacher dashboard
- View assigned classes
- Create lesson materials
- Generate material summaries with mock AI
- Generate simplified explanations from materials
- Create assignments
- Generate multiple-choice and essay questions
- View student submissions
- Add grades and feedback
- Take student attendance using QR scanner
- View simple class insights

Student:

- Student data is stored in the database
- Each student has a unique QR token
- Students can have assignment submissions
- Student dashboard is not included in this MVP

## Project Structure

```text
eduai-teacher-assistant/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── materials/
│   │   ├── assignments/
│   │   ├── submissions/
│   │   ├── attendance/
│   │   ├── students/
│   │   ├── teachers/
│   │   ├── classes/
│   │   ├── subjects/
│   │   └── ai-tools/
│   ├── components/
│   ├── generated/
│   ├── lib/
│   ├── services/
│   └── types/
├── .env.example
├── prisma.config.ts
└── README.md
```

## Database Models

Main models:

- `User`
- `Teacher`
- `Student`
- `Class`
- `Subject`
- `Material`
- `Assignment`
- `Submission`
- `Grade`
- `Attendance`
- `AIResult`

## Requirements

Make sure the following are installed:

- Node.js
- npm
- PostgreSQL

This project uses Prisma 7 and the official PostgreSQL adapter `@prisma/adapter-pg`.

## Installation

Clone the repository:

```bash
git clone https://github.com/username/eduai-teacher-assistant.git
cd eduai-teacher-assistant
```

Install dependencies:

```bash
npm install
```

## Environment Setup

Copy the environment example file:

```bash
cp .env.example .env
```

Configure `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/eduai_teacher_assistant?schema=public"
JWT_SECRET="change-this-secret-for-production"
AI_PROVIDER="mock"
GEMINI_API_KEY=""
GROQ_API_KEY=""
```

Notes:

- Use the PostgreSQL username and password from your local machine.
- If `AI_PROVIDER=mock`, the app will not call any external AI API.
- If `GEMINI_API_KEY` or `GROQ_API_KEY` is empty, the app will fall back to the mock provider.

## Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE eduai_teacher_assistant;
```

Generate Prisma Client:

```bash
npm run db:generate
```

Run migrations:

```bash
npm run db:migrate
```

Seed demo data:

```bash
npm run db:seed
```

The seed script creates:

- 1 admin
- 2 teachers
- 2 classes
- 10 students
- 2 subjects
- 3 lesson materials
- 2 assignments
- several submissions
- several grades
- several attendance records

## Running the App

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Build for production:

```bash
npm run build
npm run start
```

## Demo Accounts

Admin:

```text
admin@example.com
password123
```

Teacher:

```text
guru@example.com
password123
```

## API Endpoints

Main endpoints:

- `POST /api/login`
- `GET /api/dashboard/stats`
- `POST /api/materials`
- `POST /api/ai/material-summary`
- `POST /api/assignments`
- `POST /api/ai/questions`
- `POST /api/grades`
- `POST /api/attendance/scan`
- `POST /api/ai/class-insight`

All AI requests are handled through backend routes or server actions, not directly from the frontend.

## Mock AI Provider

The AI service is located in `src/services/ai.ts`.

The default provider is `mock`, so the application can run without any external AI API key. AI outputs are saved to the `AIResult` table using an input hash, so identical requests do not need to regenerate results repeatedly.

Available AI features:

- Generate material summaries
- Generate simplified explanations
- Generate multiple-choice questions
- Generate essay questions
- Generate simple class insights

## QR Attendance

Each student has a unique `qrToken`. Teachers can open the Attendance QR Scanner page and scan student QR codes using a laptop or phone camera.

Attendance validation:

- The student must exist in the database
- A student can only be marked present once per day
- If already marked present, the system returns `Siswa sudah absen hari ini`
- If valid, the system stores the scan timestamp

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run db:generate
npm run db:migrate
npm run db:seed
```

## Project Status

Status: MVP.

Intentionally not included yet:

- Student dashboard
- File upload for submissions
- Full edit and delete flows for every entity
- Production AI provider integration
- Granular role permissions
- Production deployment configuration

## License

Add or update the project license before publishing the repository.
