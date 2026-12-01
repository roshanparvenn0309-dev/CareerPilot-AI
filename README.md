# CareerPilot AI

**AI-Powered Career & Placement Intelligence Platform**  
*Navigate Your Career. Own Your Future.*

CareerPilot AI helps college students prepare for technical campus placements through structured resume reviews, role-based job matching, skill-gap diagnostics, personalized weekly learning roadmaps, and AI-evaluated mock interviews.

---

## Key Modules

1. **Landing Page (`/`)** — Product overview, capability matrix, workflow walkthrough, and Spring Boot integration readiness.
2. **Student Dashboard (`/dashboard`)** — Live KPI overview (Resume Score, Top Role Match, Skills Completion, Mock Interview Average), placement progress chart, weekly learning tracker, recommended next actions, and activity timeline.
3. **AI Resume Analyzer (`/resume`)** — Upload `.pdf`, `.docx`, or `.txt` resumes (or paste text directly) for server-side Gemini evaluation across 8 transparent rubric sections, plus missing skills and before/after bullet-point rewrites.
4. **Smart Job Matching (`/jobs`)** — Interactive skill comparison against clearly labelled sample placement roles, with match percentages, matched/missing skills, eligibility tips, and role filtering.
5. **Skill Gap Detector (`/skills`)** — Benchmark current proficiencies against 5 target role matrices (`Java Developer`, `Full Stack Developer`, `AI-Enabled Software Engineer`, `Python Developer`, `Data Analyst`) with Recharts comparison charts and Gemini-generated study sequences.
6. **Personalized Learning Roadmap (`/roadmap`)** — Generate multi-week study schedules with topics, practical exercises, coding challenges, mini projects, and interactive task checkboxes that dynamically update progress.
7. **AI Mock Interview (`/interview`)** — Practice across 6 categories (`Java`, `Python`, `SQL`, `OOP`, `DSA`, `HR`) and 3 difficulty levels, one question at a time, evaluated against a 4-criteria rubric (Technical Accuracy, Clarity, Depth, Structure).
8. **Progress Analytics (`/analytics`)** — Interactive Recharts visualizations of resume score history, interview performance, role skill coverage, weekly study hours, and job match distribution.
9. **Student Profile (`/profile`)** — Manage academic details, CGPA, technical skills, and career interests with browser `localStorage` persistence in Demo Mode.

---

## Architecture

```text
├── server.ts                  # Express server + Vite middleware + Server-side Gemini API gateway
├── src/
│   ├── components/            # Reusable UI primitives (Logo, StateFeedback)
│   ├── context/               # AppContext with localStorage demo-mode persistence
│   ├── data/                  # Sample student profile, job listings, and role skill matrices
│   ├── layouts/               # Responsive DashboardLayout (sidebar, top search, notifications, theme)
│   ├── pages/                 # Route views for Landing & all 8 dashboard modules
│   ├── services/              # Modular apiClient.ts targeting /api/v1/*
│   ├── types/                 # Shared TypeScript interfaces
│   └── utils/                 # Deterministic job-match, skill-gap, and completion calculators
```

### Security & AI Gateway Design
- All Google Gemini API calls (`@google/genai`, model `gemini-4-hydrogen`) execute exclusively on the server inside `server.ts`.
- API keys are never bundled or exposed in frontend code.
- File uploads (`POST /api/v1/resumes/extract`) use in-memory `multer` parsing with strict extension (`.pdf`, `.docx`, `.txt`) and 5 MB size validation.

---

## Environment Variables

Configure these in your runtime environment or Secrets panel (never commit secrets):

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Server-only | Google Gemini API key injected via platform secrets for `/api/v1/*` AI endpoints. |
| `APP_URL` | Server | Hosting base URL. |
| `VITE_API_BASE_URL` | Client (optional) | Leave empty to use the built-in Express server. Set to your Java Spring Boot URL (e.g. `https://api.example.com`) when connecting an external backend. |

---

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm start
```

---

## Connecting a Future Java Spring Boot & PostgreSQL Backend

`src/services/apiClient.ts` is structured around standard RESTful `/api/v1/*` routes so you can swap demo persistence for a Java Spring Boot + PostgreSQL backend without rewriting UI components.

### Expected REST Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/v1/dashboard` | Fetch aggregated student dashboard KPIs & recent activity |
| `POST` | `/api/v1/resumes/analyze` | Analyze extracted resume text via Gemini & persist score |
| `GET` | `/api/v1/jobs` | List placement job postings from PostgreSQL |
| `POST` | `/api/v1/jobs/match` | Compute/return ranked job matches for student skills |
| `POST` | `/api/v1/skills/analyze` | Evaluate role skill gaps & prioritized study sequence |
| `POST` | `/api/v1/roadmaps/generate` | Generate and persist a weekly learning roadmap |
| `POST` | `/api/v1/interviews/start` | Generate interview session questions |
| `POST` | `/api/v1/interviews/evaluate` | Score student answer against 4-part rubric & save session |
| `GET` | `/api/v1/progress` | Retrieve time-series analytics for charts |

### Suggested PostgreSQL Schema

```sql
CREATE TABLE students (
  id UUID PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  college_name VARCHAR(255),
  degree VARCHAR(80),
  department VARCHAR(120),
  graduation_year INT,
  cgpa NUMERIC(4,2),
  preferred_role VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE student_skills (
  id UUID PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  skill_name VARCHAR(100) NOT NULL,
  proficiency VARCHAR(30) NOT NULL
);

CREATE TABLE resume_analyses (
  id UUID PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  file_name VARCHAR(255),
  target_role VARCHAR(100),
  overall_score INT NOT NULL,
  report_json JSONB NOT NULL,
  analyzed_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE roadmap_tasks (
  id UUID PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  week_number INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  task_type VARCHAR(40) NOT NULL,
  estimated_hours INT DEFAULT 2,
  completed BOOLEAN DEFAULT FALSE
);

CREATE TABLE interview_sessions (
  id UUID PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  category VARCHAR(100) NOT NULL,
  difficulty VARCHAR(30) NOT NULL,
  overall_score INT NOT NULL,
  evaluations_json JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Integration Steps
1. Implement the Spring Boot controllers matching the `/api/v1/*` contract above with Spring Web, Spring Data JPA, and Flyway/Liquibase migrations.
2. Enable CORS in Spring Security for your frontend origin (and configure JWT/OAuth2 authentication once multi-user login is added).
3. Set `VITE_API_BASE_URL` to your Spring Boot service URL and rebuild the React client (`npm run build`).
