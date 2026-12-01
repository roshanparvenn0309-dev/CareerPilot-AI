import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  FileSearch,
  Map,
  MessageSquareCode,
  Moon,
  Sun,
  Target,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useApp } from '../context/AppContext';

export function LandingPage() {
  const { theme, toggleTheme } = useApp();

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm dark:border-slate-800/80 dark:bg-slate-950/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <Logo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#features"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#benefits"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Benefits
            </a>
            <a
              href="#architecture"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/login"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 sm:px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
            >
              Sign Up
              <ArrowRight className="h-4 w-4 hidden sm:inline" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
              Navigate Your Career. Own Your Future.
            </p>
            <h1
              className="mt-3 font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
            >
              Your AI-Powered Career Success Partner
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              CareerPilot AI helps college students prepare for technical placements with transparent
              resume evaluations, role-aligned job matching, skill-gap diagnostics, structured
              weekly roadmaps, and AI mock interviews.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Explore Features
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              <img
                src="/src/assets/images/hero_career_workspace_1796101877913.jpg"
                alt="Software engineering student preparing technical placement materials in a sunlit modern workspace"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Proof Strip */}
        <div className="mt-12 grid grid-cols-2 gap-4 border-t border-slate-200 pt-8 md:grid-cols-4 dark:border-slate-800">
          <div>
            <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">8 Sections</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Rubric-based resume diagnostics across projects, skills, and formatting
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">5 Core Tracks</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Java, Full Stack, AI Engineering, Python, and Data Analyst benchmarks
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">6 Interview Modes</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Java, Python, SQL, OOP, DSA, and HR mock evaluations with rubric scores
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">Spring Boot Ready</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Modular `/api/v1/*` service contracts designed for PostgreSQL persistence
            </p>
          </div>
        </div>
      </section>

      {/* Platform Features (Asymmetric Bento Grid) */}
      <section
        id="features"
        className="border-t border-slate-200 bg-slate-50/70 py-16 sm:py-20 dark:border-slate-800 dark:bg-slate-900/40"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Six integrated modules built for placement readiness
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
              Move cleanly from baseline resume scoring to role-specific gap closure, weekly execution,
              and live interview evaluation.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Wide Feature 1 */}
            <Link
              to="/resume"
              className="group md:col-span-2 rounded-xl border border-slate-200 bg-white p-6 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-indigo-400">
                  <FileSearch className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                  Open Analyzer →
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                AI Resume Analyzer
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                Upload PDF, DOCX, or TXT resumes—or paste text directly—to receive an estimated 8-section
                quality review covering projects, internships, certifications, missing technical skills,
                and concrete bullet-point rewrites.
              </p>
            </Link>

            {/* Feature 2 */}
            <Link
              to="/jobs"
              className="group rounded-xl border border-slate-200 bg-white p-6 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-indigo-400">
                  <Briefcase className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                  Explore Roles →
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                Smart Job Matching
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Compare your verified technical stack against sample campus roles to see match percentages,
                matched vs. missing skills, and eligibility next steps.
              </p>
            </Link>

            {/* Feature 3 */}
            <Link
              to="/skills"
              className="group rounded-xl border border-slate-200 bg-white p-6 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-indigo-400">
                  <Target className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                  Detect Gaps →
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                Skill Gap Detector
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Benchmark your current proficiency against industry role matrices with priority rankings,
                estimated study hours, and curated learning resources.
              </p>
            </Link>

            {/* Feature 4 */}
            <Link
              to="/roadmap"
              className="group rounded-xl border border-slate-200 bg-white p-6 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-indigo-400">
                  <Map className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                  View Roadmap →
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                Personalized Learning Roadmap
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Generate week-by-week preparation plans featuring core topics, practical exercises,
                coding challenges, mini projects, and live task completion tracking.
              </p>
            </Link>

            {/* Feature 5 */}
            <Link
              to="/interview"
              className="group rounded-xl border border-slate-200 bg-white p-6 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-indigo-400">
                  <MessageSquareCode className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                  Start Practice →
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                AI Mock Interview
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Practice Java, Python, SQL, OOP, DSA, and HR rounds one question at a time with
                transparent rubric scoring and actionable answer outlines.
              </p>
            </Link>

            {/* Wide Feature 6 */}
            <Link
              to="/analytics"
              className="group md:col-span-3 rounded-xl border border-slate-200 bg-white p-6 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-indigo-400">
                  <BarChart3 className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Progress Analytics & Placement Telemetry
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                    Track resume score improvements, mock interview progression, completed roadmap
                    milestones, and role-level skill coverage in interactive Recharts visualizations.
                  </p>
                </div>
              </div>
              <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400 whitespace-nowrap shrink-0">
                Inspect Analytics →
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-5">
            <div className="h-72 sm:h-96 lg:h-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              <img
                src="/src/assets/images/feature_interview_prep_1796101876369.jpg"
                alt="Student practicing technical interview questions and reviewing structured feedback"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              How CareerPilot AI guides your placement season
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
              Every action inside the workspace feeds your readiness score and adapts your study priorities.
            </p>

            <div className="mt-8 space-y-6">
              {[
                {
                  step: '01. Establish your baseline',
                  desc: 'Configure your academic profile, preferred target role, and upload your current resume in PDF, DOCX, or TXT format.',
                },
                {
                  step: '02. Identify exact skill & resume gaps',
                  desc: 'Review section-by-section resume feedback alongside role skill matrices showing missing competencies and effort hours.',
                },
                {
                  step: '03. Follow a personalized weekly roadmap',
                  desc: 'Generate a multi-week schedule with coding challenges and mini projects, checking off tasks as you build mastery.',
                },
                {
                  step: '04. Validate readiness in AI mock interviews',
                  desc: 'Answer category-specific technical and HR questions evaluated against a transparent 4-dimension rubric.',
                },
              ].map((item) => (
                <div key={item.step} className="border-b border-slate-200 pb-5 last:border-b-0 last:pb-0 dark:border-slate-800">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {item.step}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Benefits & Spring Boot Architecture Readiness */}
      <section
        id="benefits"
        className="border-t border-slate-200 bg-slate-50/70 py-16 sm:py-20 dark:border-slate-800 dark:bg-slate-900/40"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Built for serious campus placement preparation
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Designed around transparent evaluation criteria rather than opaque scores or generic advice.
              </p>
              <ul className="mt-6 space-y-3.5 text-sm text-slate-700 dark:text-slate-200">
                {[
                  'Transparent 8-section resume rubric with concrete before/after bullet rewrites.',
                  'Deterministic skill-gap math combined with Gemini-powered study sequencing.',
                  'Single-question timed mock interview interface with immediate 4-criteria feedback.',
                  'Live localStorage demo persistence so every task and interview updates your charts.',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              id="architecture"
              className="rounded-xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Production-grade API client & Spring Boot readiness
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                All Gemini AI calls execute safely on the server side. A typed API gateway prepares the
                frontend for seamless connection to a Java Spring Boot + PostgreSQL backend.
              </p>
              <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 space-y-1.5">
                <p>GET  /api/v1/dashboard</p>
                <p>POST /api/v1/resumes/analyze</p>
                <p>GET  /api/v1/jobs · POST /api/v1/jobs/match</p>
                <p>POST /api/v1/skills/analyze · POST /api/v1/roadmaps/generate</p>
                <p>POST /api/v1/interviews/start · POST /api/v1/interviews/evaluate</p>
                <p>GET  /api/v1/progress</p>
              </div>
              <div className="mt-5 flex items-center justify-between gap-4">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  Launch interactive workspace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  {theme === 'dark' ? 'Light theme' : 'Dark theme'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <Logo size="sm" />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Navigate Your Career. Own Your Future. · Demo Mode with Local Persistence
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
            <Link to="/login" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Login
            </Link>
            <Link to="/signup" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Sign Up
            </Link>
            <Link to="/dashboard" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Dashboard
            </Link>
            <Link to="/resume" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Resume Analyzer
            </Link>
            <Link to="/jobs" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Job Matching
            </Link>
            <Link to="/interview" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Mock Interview
            </Link>
            <a
              href="mailto:support@careerpilot-demo.edu"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
