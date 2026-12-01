import {
  ActivityItem,
  InterviewSessionRecord,
  JobListing,
  LearningRoadmap,
  ResumeAnalysisResult,
  RoleSkillRequirement,
  StudentProfile,
  TargetRole,
  WeeklyActivityPoint,
} from '../types';

export const TARGET_ROLES: TargetRole[] = [
  'Java Developer',
  'Full Stack Developer',
  'AI-Enabled Software Engineer',
  'Python Developer',
  'Data Analyst',
];

export const INITIAL_PROFILE: StudentProfile = {
  fullName: 'Roshan Parveen',
  email: 'roshan.parveen@nitb-demo.edu',
  collegeName: 'National Institute of Technology, Bengaluru',
  degree: 'B.Tech',
  department: 'Computer Science & Engineering',
  graduationYear: 2027,
  cgpa: 8.74,
  preferredRole: 'Full Stack Developer',
  careerInterests: [
    'Distributed Backend Systems',
    'Cloud-Native Microservices',
    'AI Product Engineering',
    'API Design & Performance',
  ],
  avatarUrl: '/src/assets/images/avatar_student_profile_1796101877359.jpg',
  technicalSkills: [
    { name: 'Java', level: 'Intermediate' },
    { name: 'React', level: 'Intermediate' },
    { name: 'TypeScript', level: 'Intermediate' },
    { name: 'SQL', level: 'Intermediate' },
    { name: 'Spring Boot', level: 'Beginner' },
    { name: 'Python', level: 'Intermediate' },
    { name: 'Git', level: 'Advanced' },
    { name: 'REST APIs', level: 'Intermediate' },
    { name: 'Data Structures', level: 'Intermediate' },
  ],
};

export const SAMPLE_RESUME_TEXT = `ROSHAN PARVEEN
roshan.parveen@nitb-demo.edu | Bengaluru, India | GitHub: github.com/roshan-demo

CAREER OBJECTIVE
Final-year Computer Science undergraduate seeking a Software Engineer or Full Stack Developer role to build reliable backend services and responsive web applications.

EDUCATION
B.Tech in Computer Science & Engineering, National Institute of Technology, Bengaluru (2023 - 2027)
CGPA: 8.74 / 10.0

TECHNICAL SKILLS
Languages: Java, TypeScript, JavaScript, Python, SQL
Frontend: React, Tailwind CSS, HTML5, CSS3
Backend & Tools: Spring Boot (Foundational), Node.js, Express, PostgreSQL, Git, Postman

PROJECTS
1. Campus Placement Tracker Portal
- Built a web application with React and Node.js to track student eligibility and interview schedules.
- Designed relational tables in PostgreSQL for 250+ sample student records.

2. Smart Library Issue CLI & REST Service
- Developed a Java application managing book inventory, borrow history, and overdue fine calculations.
- Implemented REST endpoints and tested payloads using Postman.

INTERNSHIPS
Software Engineering Intern (Summer 2026) — FinEdge Systems (8 Weeks)
- Worked on frontend bug fixes and assisted the backend team in writing SQL reporting queries.
- Participated in daily standups and sprint retrospectives.

CERTIFICATIONS
- Oracle Java Foundations Associate (2025)
- Meta Front-End Developer Certificate (2025)

ACHIEVEMENTS
- Top 12% finalist in University Smart Campus Hackathon 2025
- Solved 180+ algorithmic problems on coding practice platforms`;

export const SAMPLE_JOBS: JobListing[] = [
  {
    id: 'job-1',
    title: 'Associate Full Stack Engineer (Campus Hire)',
    company: 'Veridian Cloud Systems',
    location: 'Bengaluru · Hybrid',
    category: 'Full Stack',
    targetRole: 'Full Stack Developer',
    experienceRequired: '0–1 years (2027 Graduates)',
    compensationRange: 'Sample Band: 10–13 LPA',
    requiredSkills: ['React', 'TypeScript', 'Java', 'Spring Boot', 'SQL', 'REST APIs', 'Docker'],
    niceToHaveSkills: ['PostgreSQL', 'CI/CD', 'Redis'],
    description:
      'Build customer-facing SaaS workflows in React and TypeScript backed by Spring Boot microservices and relational PostgreSQL schemas.',
    applicationLinkLabel: 'Sample Listing · Campus Drive Preview',
    isDemoListing: true,
  },
  {
    id: 'job-2',
    title: 'Junior Java Backend Developer',
    company: 'FinLedger Technologies',
    location: 'Hyderabad · On-site',
    category: 'Backend',
    targetRole: 'Java Developer',
    experienceRequired: '0–2 years',
    compensationRange: 'Sample Band: 9–12 LPA',
    requiredSkills: ['Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'REST APIs', 'JUnit', 'Microservices'],
    niceToHaveSkills: ['Kafka', 'Docker', 'AWS'],
    description:
      'Design transactional REST APIs, optimize SQL queries, and maintain core settlement services with strong unit test coverage.',
    applicationLinkLabel: 'Sample Listing · Demo Role',
    isDemoListing: true,
  },
  {
    id: 'job-3',
    title: 'AI-Enabled Software Engineer (Grad)',
    company: 'LuminaLabs Software',
    location: 'Remote / Bengaluru',
    category: 'AI / ML',
    targetRole: 'AI-Enabled Software Engineer',
    experienceRequired: '0–1 years',
    compensationRange: 'Sample Band: 12–16 LPA',
    requiredSkills: ['Python', 'TypeScript', 'React', 'REST APIs', 'LLM Prompting', 'Vector Databases', 'FastAPI'],
    niceToHaveSkills: ['Docker', 'Evaluation Frameworks', 'PostgreSQL'],
    description:
      'Integrate foundation models into production workflows using structured JSON outputs, server-side orchestration, and evaluation harnesses.',
    applicationLinkLabel: 'Sample Listing · Demo Role',
    isDemoListing: true,
  },
  {
    id: 'job-4',
    title: 'Python Backend Engineer I',
    company: 'MetricPulse Analytics',
    location: 'Pune · Hybrid',
    category: 'Backend',
    targetRole: 'Python Developer',
    experienceRequired: '0–1 years',
    compensationRange: 'Sample Band: 8–11 LPA',
    requiredSkills: ['Python', 'FastAPI', 'SQL', 'PostgreSQL', 'Docker', 'Git', 'Pytest'],
    niceToHaveSkills: ['Celery', 'Redis', 'Linux'],
    description:
      'Build asynchronous data ingestion APIs, write clean automated tests in Pytest, and scale containerized Python services.',
    applicationLinkLabel: 'Sample Listing · Demo Role',
    isDemoListing: true,
  },
  {
    id: 'job-5',
    title: 'Junior Product Data Analyst',
    company: 'CartGrid Commerce',
    location: 'Gurugram · Hybrid',
    category: 'Data',
    targetRole: 'Data Analyst',
    experienceRequired: '0–1 years',
    compensationRange: 'Sample Band: 7–10 LPA',
    requiredSkills: ['SQL', 'Python', 'Pandas', 'Data Visualization', 'Excel', 'Statistics'],
    niceToHaveSkills: ['Tableau', 'Power BI', 'A/B Testing'],
    description:
      'Analyze funnel conversion metrics, automate cohort reporting in SQL and Python, and build executive dashboards.',
    applicationLinkLabel: 'Sample Listing · Demo Role',
    isDemoListing: true,
  },
  {
    id: 'job-6',
    title: 'Software Engineer — Platform UI & APIs',
    company: 'Northstar DevTools',
    location: 'Chennai · Hybrid',
    category: 'Full Stack',
    targetRole: 'Full Stack Developer',
    experienceRequired: '0–1 years',
    compensationRange: 'Sample Band: 11–14 LPA',
    requiredSkills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'REST APIs', 'Git', 'Testing'],
    niceToHaveSkills: ['GraphQL', 'Docker', 'Tailwind CSS'],
    description:
      'Ship responsive developer console interfaces and reliable Node/TypeScript API endpoints with strong accessibility standards.',
    applicationLinkLabel: 'Sample Listing · Demo Role',
    isDemoListing: true,
  },
  {
    id: 'job-7',
    title: 'Graduate Java & Cloud Engineer',
    company: 'AegisCore Enterprise',
    location: 'Bengaluru · On-site',
    category: 'Backend',
    targetRole: 'Java Developer',
    experienceRequired: 'Fresher (2027 Batch)',
    compensationRange: 'Sample Band: 8.5–11.5 LPA',
    requiredSkills: ['Java', 'OOP', 'Data Structures', 'Spring Boot', 'SQL', 'Git'],
    niceToHaveSkills: ['Docker', 'Kubernetes', 'Maven'],
    description:
      'Join our rotational engineering cohort building enterprise APIs in Java 21 and Spring Boot with automated CI pipelines.',
    applicationLinkLabel: 'Sample Listing · Demo Role',
    isDemoListing: true,
  },
  {
    id: 'job-8',
    title: 'Applied AI & Full Stack Apprentice',
    company: 'Synthetix Workspace',
    location: 'Bengaluru · Hybrid',
    category: 'AI / ML',
    targetRole: 'AI-Enabled Software Engineer',
    experienceRequired: '0–1 years',
    compensationRange: 'Sample Band: 11–15 LPA',
    requiredSkills: ['TypeScript', 'React', 'Python', 'LLM Prompting', 'REST APIs', 'SQL'],
    niceToHaveSkills: ['RAG', 'Docker', 'Evaluation'],
    description:
      'Collaborate with senior engineers on intelligent document pipelines, structured evaluation rubrics, and clean React user experiences.',
    applicationLinkLabel: 'Sample Listing · Demo Role',
    isDemoListing: true,
  },
];

export const ROLE_SKILL_MATRICES: Record<TargetRole, RoleSkillRequirement[]> = {
  'Java Developer': [
    {
      skill: 'Java',
      requiredLevel: 'Advanced',
      priority: 'High',
      estimatedHours: 24,
      resourceTitle: 'Effective Java & Modern Java 21 Concurrency',
      resourcePlatform: 'Oracle Dev Docs & Baeldung',
    },
    {
      skill: 'Spring Boot',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 30,
      resourceTitle: 'Spring Boot 3 REST APIs & JPA Persistence',
      resourcePlatform: 'Spring Academy',
    },
    {
      skill: 'SQL',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 16,
      resourceTitle: 'Query Optimization, Indexing & Joins',
      resourcePlatform: 'PostgreSQL Tutorial',
    },
    {
      skill: 'Data Structures',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 28,
      resourceTitle: 'Trees, Graphs & Dynamic Programming Patterns',
      resourcePlatform: 'NeetCode & GeeksforGeeks',
    },
    {
      skill: 'JUnit',
      requiredLevel: 'Intermediate',
      priority: 'Medium',
      estimatedHours: 10,
      resourceTitle: 'Unit & Integration Testing with JUnit 5 & Mockito',
      resourcePlatform: 'Baeldung Guides',
    },
    {
      skill: 'Docker',
      requiredLevel: 'Beginner',
      priority: 'Medium',
      estimatedHours: 8,
      resourceTitle: 'Containerizing Spring Boot Services with Docker',
      resourcePlatform: 'Docker Official Docs',
    },
    {
      skill: 'Microservices',
      requiredLevel: 'Beginner',
      priority: 'Low',
      estimatedHours: 14,
      resourceTitle: 'Service Discovery, Resilience4j & API Gateways',
      resourcePlatform: 'Spring Cloud Guides',
    },
  ],
  'Full Stack Developer': [
    {
      skill: 'React',
      requiredLevel: 'Advanced',
      priority: 'High',
      estimatedHours: 22,
      resourceTitle: 'React State Architecture, Hooks & Performance',
      resourcePlatform: 'react.dev Official Docs',
    },
    {
      skill: 'TypeScript',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 16,
      resourceTitle: 'TypeScript Generics, Narrowing & Strict APIs',
      resourcePlatform: 'TypeScript Handbook',
    },
    {
      skill: 'Spring Boot',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 28,
      resourceTitle: 'Building Production REST Backends with Spring Boot',
      resourcePlatform: 'Spring Academy',
    },
    {
      skill: 'SQL',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 16,
      resourceTitle: 'Relational Schema Design & PostgreSQL Indexing',
      resourcePlatform: 'Use The Index, Luke',
    },
    {
      skill: 'REST APIs',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 12,
      resourceTitle: 'RESTful Contract Design, Pagination & Auth Headers',
      resourcePlatform: 'MDN & OpenAPI Spec',
    },
    {
      skill: 'Docker',
      requiredLevel: 'Beginner',
      priority: 'Medium',
      estimatedHours: 10,
      resourceTitle: 'Multi-Container Dev Environments with Docker Compose',
      resourcePlatform: 'Docker Docs',
    },
    {
      skill: 'Testing',
      requiredLevel: 'Beginner',
      priority: 'Medium',
      estimatedHours: 12,
      resourceTitle: 'Frontend Component & API Integration Testing',
      resourcePlatform: 'Vitest & Testing Library',
    },
  ],
  'AI-Enabled Software Engineer': [
    {
      skill: 'Python',
      requiredLevel: 'Advanced',
      priority: 'High',
      estimatedHours: 20,
      resourceTitle: 'Async Python, Typing & FastAPI Service Design',
      resourcePlatform: 'FastAPI Official Docs',
    },
    {
      skill: 'TypeScript',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 14,
      resourceTitle: 'Full-Stack TypeScript & Streaming UI Patterns',
      resourcePlatform: 'TypeScript Docs',
    },
    {
      skill: 'LLM Prompting',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 16,
      resourceTitle: 'Structured JSON Outputs, Tool Calling & Grounding',
      resourcePlatform: 'Google AI for Developers',
    },
    {
      skill: 'Vector Databases',
      requiredLevel: 'Beginner',
      priority: 'High',
      estimatedHours: 14,
      resourceTitle: 'Embeddings, Hybrid Retrieval & pgvector',
      resourcePlatform: 'pgvector & Pinecone Learn',
    },
    {
      skill: 'FastAPI',
      requiredLevel: 'Intermediate',
      priority: 'Medium',
      estimatedHours: 14,
      resourceTitle: 'High-Throughput AI Endpoints with FastAPI & Pydantic',
      resourcePlatform: 'FastAPI Docs',
    },
    {
      skill: 'Evaluation Frameworks',
      requiredLevel: 'Beginner',
      priority: 'Medium',
      estimatedHours: 12,
      resourceTitle: 'Rubric-Based AI Output Testing & Regression Sets',
      resourcePlatform: 'Open Engineering Guides',
    },
  ],
  'Python Developer': [
    {
      skill: 'Python',
      requiredLevel: 'Advanced',
      priority: 'High',
      estimatedHours: 24,
      resourceTitle: 'Pythonic Patterns, AsyncIO & Memory Profiling',
      resourcePlatform: 'Real Python',
    },
    {
      skill: 'FastAPI',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 18,
      resourceTitle: 'REST APIs, Dependency Injection & Pydantic v2',
      resourcePlatform: 'FastAPI Official Tutorial',
    },
    {
      skill: 'SQL',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 16,
      resourceTitle: 'SQLAlchemy 2.0 & PostgreSQL Transactions',
      resourcePlatform: 'SQLAlchemy Docs',
    },
    {
      skill: 'Pytest',
      requiredLevel: 'Intermediate',
      priority: 'Medium',
      estimatedHours: 10,
      resourceTitle: 'Fixtures, Mocking & Parameterized Tests in Pytest',
      resourcePlatform: 'Pytest Documentation',
    },
    {
      skill: 'Docker',
      requiredLevel: 'Beginner',
      priority: 'Medium',
      estimatedHours: 10,
      resourceTitle: 'Slim Python Docker Images & Multi-Stage Builds',
      resourcePlatform: 'Docker Docs',
    },
  ],
  'Data Analyst': [
    {
      skill: 'SQL',
      requiredLevel: 'Advanced',
      priority: 'High',
      estimatedHours: 22,
      resourceTitle: 'Window Functions, CTEs & Funnel Cohort Queries',
      resourcePlatform: 'Mode SQL Tutorial',
    },
    {
      skill: 'Python',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 18,
      resourceTitle: 'Data Cleaning & Automation Scripts in Python',
      resourcePlatform: 'Kaggle Learn',
    },
    {
      skill: 'Pandas',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 16,
      resourceTitle: 'Vectorized Aggregations & Time-Series in Pandas',
      resourcePlatform: 'Pandas User Guide',
    },
    {
      skill: 'Data Visualization',
      requiredLevel: 'Intermediate',
      priority: 'High',
      estimatedHours: 14,
      resourceTitle: 'Storytelling with Dashboards & Chart Selection',
      resourcePlatform: 'Storytelling with Data',
    },
    {
      skill: 'Statistics',
      requiredLevel: 'Intermediate',
      priority: 'Medium',
      estimatedHours: 16,
      resourceTitle: 'Hypothesis Testing, Distributions & A/B Analysis',
      resourcePlatform: 'StatQuest',
    },
    {
      skill: 'Excel',
      requiredLevel: 'Intermediate',
      priority: 'Low',
      estimatedHours: 8,
      resourceTitle: 'Pivot Tables, XLOOKUP & Business Modeling',
      resourcePlatform: 'Microsoft Learn',
    },
  ],
};

export const INITIAL_RESUME_HISTORY: ResumeAnalysisResult[] = [
  {
    id: 'res-baseline-1',
    source: 'demo',
    analyzedAt: '2026-11-10T10:30:00.000Z',
    targetRole: 'Full Stack Developer',
    fileName: 'Roshan_Parveen_Draft_v1.pdf',
    overallScore: 68,
    rubricNote:
      'Estimated readiness review based on CareerPilot AI 8-dimension placement rubric (not an official ATS score).',
    sectionScores: [
      { section: 'Career Objective', score: 72, status: 'Moderate', feedback: 'Clear role target, but lacks specific system scale or tech focus.' },
      { section: 'Technical Skills', score: 76, status: 'Strong', feedback: 'Solid core languages; missing Docker and automated testing tools.' },
      { section: 'Projects', score: 66, status: 'Moderate', feedback: 'Good domain ideas, but bullet points lack measurable latency or throughput metrics.' },
      { section: 'Internships', score: 64, status: 'Moderate', feedback: 'Needs stronger ownership verbs and quantified query/UI impact.' },
      { section: 'Certifications', score: 70, status: 'Moderate', feedback: 'Relevant foundational certificates included.' },
      { section: 'Education', score: 86, status: 'Strong', feedback: 'Strong CGPA (8.74) and clear graduation timeline.' },
      { section: 'Achievements', score: 62, status: 'Needs Work', feedback: 'Add context on hackathon team size or technical architecture.' },
      { section: 'Formatting & Clarity', score: 74, status: 'Moderate', feedback: 'Clean layout; standardize verb tenses across past experience.' },
    ],
    missingSkills: ['Docker', 'Unit Testing (JUnit / Vitest)', 'CI/CD Pipelines', 'System Design Basics'],
    improvementSuggestions: [
      'Quantify project outcomes (e.g., query execution time reduction, test coverage percentage).',
      'Replace passive phrases like "Worked on" with ownership verbs like "Engineered", "Refactored", or "Optimized".',
      'Add a deployed live link or API specification badge for your top two projects.',
    ],
    strongPoints: [
      'Consistent 8.74 CGPA in Computer Science & Engineering.',
      'Balanced stack covering both React/TypeScript frontend and Java/SQL backend.',
    ],
    weakPoints: [
      'Limited evidence of automated testing and containerization.',
      'Project bullet points describe features without engineering metrics.',
    ],
    improvedBullets: [
      {
        original: 'Worked on frontend bug fixes and assisted the backend team in writing SQL reporting queries.',
        improved:
          'Resolved 14 UI state-sync defects in React and authored parameterized PostgreSQL reporting queries reducing weekly report generation time by 35%.',
        rationale: 'Adds concrete counts, technology specificity, and measurable business impact.',
      },
    ],
  },
  {
    id: 'res-baseline-2',
    source: 'demo',
    analyzedAt: '2026-11-24T15:45:00.000Z',
    targetRole: 'Full Stack Developer',
    fileName: 'Roshan_Parveen_Placement_v2.pdf',
    overallScore: 78,
    rubricNote:
      'Estimated readiness review based on CareerPilot AI 8-dimension placement rubric (not an official ATS score).',
    sectionScores: [
      { section: 'Career Objective', score: 80, status: 'Strong', feedback: 'Focused objective tailored to Full Stack & Backend roles.' },
      { section: 'Technical Skills', score: 82, status: 'Strong', feedback: 'Well-grouped categories across Languages, Frontend, Backend, and Databases.' },
      { section: 'Projects', score: 79, status: 'Strong', feedback: 'Good architecture context on PostgreSQL schema for 250+ records; add API benchmarks.' },
      { section: 'Internships', score: 74, status: 'Moderate', feedback: 'Clear sprint participation; quantify SQL reporting performance gains.' },
      { section: 'Certifications', score: 75, status: 'Strong', feedback: 'Oracle Java & Meta Front-End align well with target role.' },
      { section: 'Education', score: 88, status: 'Strong', feedback: 'Strong academic standing clearly presented.' },
      { section: 'Achievements', score: 72, status: 'Moderate', feedback: '180+ DSA problems and hackathon top 12% show consistency.' },
      { section: 'Formatting & Clarity', score: 78, status: 'Strong', feedback: 'Crisp single-page scannability with clear section hierarchy.' },
    ],
    missingSkills: ['Docker', 'JUnit / Vitest', 'Spring Security / JWT'],
    improvementSuggestions: [
      'Include unit test coverage metrics and Postman/OpenAPI documentation links.',
      'Highlight Spring Boot REST validation and exception handling in your Java project.',
      'Add Docker containerization to at least one full-stack portfolio repository.',
    ],
    strongPoints: [
      'Balanced full-stack capabilities demonstrated across academic and internship projects.',
      'Strong DSA consistency (180+ problems) paired with practical SQL usage.',
    ],
    weakPoints: [
      'Spring Boot experience is still labelled foundational without production auth patterns.',
      'Missing containerization or CI workflow experience expected by cloud SaaS teams.',
    ],
    improvedBullets: [
      {
        original: 'Built a web application with React and Node.js to track student eligibility and interview schedules.',
        improved:
          'Engineered a full-stack Placement Tracker in React, TypeScript, and PostgreSQL supporting role-filtered eligibility queries across 250+ student profiles with <45ms API latency.',
        rationale: 'Demonstrates full-stack ownership, schema thinking, and concrete latency benchmark.',
      },
    ],
  },
];

export const INITIAL_ROADMAP: LearningRoadmap = {
  id: 'roadmap-default-1',
  targetRole: 'Full Stack Developer',
  generatedAt: '2026-11-20T09:00:00.000Z',
  source: 'default',
  weeks: [
    {
      weekNumber: 1,
      goal: 'Solidify Spring Boot REST Architecture & Validation',
      focusArea: 'Backend Engineering',
      topics: ['Spring Boot Layered Architecture', 'DTO Mapping & Bean Validation', 'Global Exception Handling'],
      practicalExercises: [
        'Refactor controller entities into strict request/response DTOs',
        'Implement @ControllerAdvice with structured error payloads',
      ],
      programmingChallenges: ['Design a paginated, sortable REST endpoint for job listings'],
      miniProject: 'Student Placement API v1 with Spring Boot & Swagger OpenAPI docs',
      recommendedResources: ['Spring Academy — Building a REST API', 'Baeldung Spring Validation Guide'],
      tasks: [
        { id: 'w1-t1', title: 'Study Spring Boot Controller-Service-Repository pattern', type: 'topic', estimatedHours: 3, completed: true },
        { id: 'w1-t2', title: 'Implement DTO validation & @RestControllerAdvice error handler', type: 'exercise', estimatedHours: 4, completed: true },
        { id: 'w1-t3', title: 'Solve 5 HashMap & Two-Pointer DSA problems in Java', type: 'challenge', estimatedHours: 3, completed: true },
        { id: 'w1-t4', title: 'Build paginated Student API endpoints & test via Postman', type: 'project', estimatedHours: 5, completed: false },
      ],
    },
    {
      weekNumber: 2,
      goal: 'PostgreSQL Schema Design, Indexing & React State Mastery',
      focusArea: 'Full Stack Integration',
      topics: ['Foreign Keys & Normalization', 'EXPLAIN ANALYZE Indexing', 'React Custom Hooks & Error Boundaries'],
      practicalExercises: [
        'Write composite index benchmarks on 10,000 simulated records',
        'Connect React frontend to backend API with optimistic UI states',
      ],
      programmingChallenges: ['SQL Window Functions: Rank top candidates per department'],
      miniProject: 'Interactive Job Application Tracker with PostgreSQL persistence',
      recommendedResources: ['PostgreSQL Official Indexing Docs', 'React.dev — Reusing Logic with Custom Hooks'],
      tasks: [
        { id: 'w2-t1', title: 'Practice SQL Joins, CTEs, and Window Functions', type: 'topic', estimatedHours: 4, completed: true },
        { id: 'w2-t2', title: 'Build custom useAsyncMutation hook in TypeScript', type: 'exercise', estimatedHours: 3, completed: false },
        { id: 'w2-t3', title: 'Solve 5 Tree BFS/DFS coding challenges', type: 'challenge', estimatedHours: 4, completed: false },
        { id: 'w2-t4', title: 'Connect Job Tracker UI to normalized PostgreSQL tables', type: 'project', estimatedHours: 6, completed: false },
      ],
    },
    {
      weekNumber: 3,
      goal: 'Automated Testing, Docker & Production Readiness',
      focusArea: 'Quality & Deployment',
      topics: ['JUnit 5 & Mockito Service Tests', 'Vitest Component Testing', 'Multi-Stage Dockerfiles'],
      practicalExercises: [
        'Write unit tests covering 80% of core matching logic',
        'Create a docker-compose.yml pairing app service and PostgreSQL',
      ],
      programmingChallenges: ['Implement rate-limiting token bucket algorithm'],
      miniProject: 'Containerize full-stack project with automated test suite',
      recommendedResources: ['Docker Compose Quickstart', 'Vitest & Testing Library Guides'],
      tasks: [
        { id: 'w3-t1', title: 'Learn JUnit 5 assertions & Mockito service mocking', type: 'topic', estimatedHours: 3, completed: false },
        { id: 'w3-t2', title: 'Write 6 unit tests for skill-match calculation logic', type: 'exercise', estimatedHours: 4, completed: false },
        { id: 'w3-t3', title: 'Solve 4 Graph & Sliding Window problems', type: 'challenge', estimatedHours: 4, completed: false },
        { id: 'w3-t4', title: 'Package project with Docker Compose & README runbook', type: 'project', estimatedHours: 5, completed: false },
      ],
    },
    {
      weekNumber: 4,
      goal: 'System Design Foundations & Final Mock Interview Sprint',
      focusArea: 'Placement Readiness',
      topics: ['Caching with Redis Concepts', 'JWT Authentication Flows', 'STAR Behavioral Storytelling'],
      practicalExercises: [
        'Draw architecture diagram for URL Shortener & Placement Portal',
        'Complete 2 timed AI Mock Interviews (Java & HR)',
      ],
      programmingChallenges: ['LRU Cache implementation in Java/TypeScript'],
      miniProject: 'Final Portfolio Polish & End-to-End Architecture Walkthrough',
      recommendedResources: ['System Design Primer (GitHub)', 'CareerPilot AI Mock Interview Simulator'],
      tasks: [
        { id: 'w4-t1', title: 'Review stateless JWT flow & password hashing best practices', type: 'topic', estimatedHours: 3, completed: false },
        { id: 'w4-t2', title: 'Complete 1 Intermediate Java & 1 HR AI Mock Interview', type: 'exercise', estimatedHours: 3, completed: false },
        { id: 'w4-t3', title: 'Implement LRU Cache cleanly with O(1) get/put', type: 'challenge', estimatedHours: 3, completed: false },
        { id: 'w4-t4', title: 'Update resume with quantified project benchmarks', type: 'project', estimatedHours: 4, completed: false },
      ],
    },
  ],
};

export const INITIAL_INTERVIEW_HISTORY: InterviewSessionRecord[] = [
  {
    id: 'int-baseline-1',
    source: 'demo',
    date: '2026-11-12T14:00:00.000Z',
    category: 'OOP concepts',
    difficulty: 'Beginner',
    overallScore: 76,
    evaluations: [
      {
        questionId: 'q-1',
        question: 'Explain the difference between an interface and an abstract class in Java and when you would choose each.',
        studentAnswer: 'Interfaces define a contract with abstract methods and support multiple implementation, while abstract classes can hold shared state and constructors.',
        score: 76,
        rubricBreakdown: { technicalAccuracy: 82, clarity: 78, depth: 70, structure: 74 },
        strengths: ['Accurately contrasted multiple inheritance and shared state.'],
        improvements: ['Mention default/static methods introduced in Java 8 and give a concrete project example.'],
        idealAnswerOutline: 'Contract vs partial implementation, state/constructors, Java 8+ default methods, real-world PaymentGateway vs BaseEntity example.',
        feedbackSummary: 'Solid conceptual grasp; elevate your answer with a real-world class hierarchy example.',
      },
    ],
  },
  {
    id: 'int-baseline-2',
    source: 'demo',
    date: '2026-11-22T17:20:00.000Z',
    category: 'SQL interview',
    difficulty: 'Intermediate',
    overallScore: 82,
    evaluations: [
      {
        questionId: 'q-2',
        question: 'How does an index speed up SELECT queries, and what trade-offs does adding too many indexes introduce?',
        studentAnswer: 'B-tree indexes avoid full table scans by providing sorted lookup paths, though writes like INSERT and UPDATE become slower because indexes must also be updated.',
        score: 82,
        rubricBreakdown: { technicalAccuracy: 86, clarity: 84, depth: 78, structure: 80 },
        strengths: ['Clear understanding of B-tree lookup vs write amplification trade-off.'],
        improvements: ['Discuss cardinality/selectivity and composite index column ordering.'],
        idealAnswerOutline: 'B-Tree structure, O(log n) seeks vs sequential scans, write overhead, storage cost, selectivity and composite left-prefix rule.',
        feedbackSummary: 'Strong intermediate answer covering read-write trade-offs cleanly.',
      },
    ],
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    title: 'Resume analysis completed',
    detail: 'Roshan_Parveen_Placement_v2.pdf scored 78/100 on the 8-dimension rubric.',
    timestamp: '2026-11-24T15:45:00.000Z',
    module: 'resume',
    read: false,
  },
  {
    id: 'act-2',
    title: 'SQL Mock Interview evaluated',
    detail: 'Scored 82/100 on Intermediate SQL performance & indexing questions.',
    timestamp: '2026-11-22T17:20:00.000Z',
    module: 'interview',
    read: false,
  },
  {
    id: 'act-3',
    title: 'Week 1 roadmap milestone reached',
    detail: 'Completed 3 of 4 Spring Boot architecture tasks.',
    timestamp: '2026-11-20T18:10:00.000Z',
    module: 'roadmap',
    read: true,
  },
];

export const INITIAL_WEEKLY_ACTIVITY: WeeklyActivityPoint[] = [
  { week: 'Wk 1 (Nov 3)', hoursStudied: 7.5, tasksCompleted: 3, practiceScore: 66 },
  { week: 'Wk 2 (Nov 10)', hoursStudied: 9.0, tasksCompleted: 4, practiceScore: 72 },
  { week: 'Wk 3 (Nov 17)', hoursStudied: 11.5, tasksCompleted: 5, practiceScore: 76 },
  { week: 'Wk 4 (Nov 24)', hoursStudied: 13.0, tasksCompleted: 6, practiceScore: 81 },
];
