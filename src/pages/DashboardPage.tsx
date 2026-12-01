import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileSearch,
  GraduationCap,
  MessageSquareCode,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateSkillGap } from '../utils/careerMath';

export function DashboardPage() {
  const {
    profile,
    metrics,
    weeklyActivity,
    activities,
    roadmap,
    resumeHistory,
    interviewHistory,
  } = useApp();

  const skillGap = calculateSkillGap(profile.preferredRole, profile.technicalSkills);
  const missingPrioritySkills = skillGap.items.filter((i) => i.status !== 'Met').slice(0, 3);
  const latestResume = resumeHistory[resumeHistory.length - 1];
  const latestInterview = interviewHistory[interviewHistory.length - 1];

  const recommendedActions = [
    {
      id: 'rec-1',
      title:
        missingPrioritySkills.length > 0
          ? `Close ${missingPrioritySkills[0].skill} gap (${missingPrioritySkills[0].estimatedHours}h)`
          : 'Review advanced system design skills',
      detail: `Required for ${profile.preferredRole} readiness.`,
      actionLabel: 'Inspect Skill Gap',
      to: '/skills',
      icon: Target,
    },
    {
      id: 'rec-2',
      title: `Continue Week ${roadmap.weeks.find((w) => w.tasks.some((t) => !t.completed))?.weekNumber || 1} roadmap`,
      detail: `${metrics.completedRoadmapTasks} of ${metrics.totalRoadmapTasks} tasks completed so far.`,
      actionLabel: 'Open Roadmap',
      to: '/roadmap',
      icon: BookOpen,
    },
    {
      id: 'rec-3',
      title: 'Run a timed technical mock interview',
      detail: latestInterview
        ? `Last score: ${latestInterview.overallScore}/100 in ${latestInterview.category}.`
        : 'Start your first AI-evaluated mock session.',
      actionLabel: 'Start Interview',
      to: '/interview',
      icon: MessageSquareCode,
    },
    {
      id: 'rec-4',
      title: 'Re-score your updated resume draft',
      detail: latestResume
        ? `Latest rubric score: ${latestResume.overallScore}/100.`
        : 'Upload PDF, DOCX, or TXT to begin.',
      actionLabel: 'Analyze Resume',
      to: '/resume',
      icon: FileSearch,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome & Student Profile Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Welcome back, {profile.fullName.split(' ')[0]}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-slate-400" />
                  {profile.degree} {profile.department}
                </span>
                <span aria-hidden="true">·</span>
                <span>{profile.collegeName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs tabular-nums">CGPA {profile.cgpa.toFixed(2)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-indigo-600 dark:text-indigo-400">
                  Target: {profile.preferredRole}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/resume"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <FileSearch className="h-4 w-4" />
              Analyze Resume
            </Link>
            <Link
              to="/interview"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors whitespace-nowrap"
            >
              <MessageSquareCode className="h-4 w-4" />
              Practice Interview
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Core KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          to="/resume"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Resume Rubric Score</span>
            <FileSearch className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              {metrics.latestResumeScore}
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">/ 100</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Estimated 8-section quality review
          </p>
        </Link>

        <Link
          to="/jobs"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Top Role Match</span>
            <Briefcase className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              {metrics.topJobMatchPercentage}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              ({metrics.avgJobMatchPercentage}% avg)
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Matched against {profile.preferredRole} roles
          </p>
        </Link>

        <Link
          to="/skills"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Skills Completion</span>
            <Target className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              {metrics.skillsCompletionPercentage}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {profile.technicalSkills.length} active skills
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {skillGap.totalMissingHours}h estimated gap remaining
          </p>
        </Link>

        <Link
          to="/interview"
          className="rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Mock Interview Average</span>
            <MessageSquareCode className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              {metrics.mockInterviewAverage}
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">/ 100</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Across {interviewHistory.length} evaluated session{interviewHistory.length === 1 ? '' : 's'}
          </p>
        </Link>
      </section>

      {/* Main Chart + Weekly Progress */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Placement Preparation Progress Chart */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Placement Preparation Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Weekly practice score trend and study hours logged
              </p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              Full analytics
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyActivity} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '0.75rem',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="practiceScore"
                  name="Readiness Score"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  fill="url(#scoreGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Learning Progress Summary */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Weekly Learning Progress
              </h2>
              <span className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {metrics.roadmapCompletionPercentage}%
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {metrics.completedRoadmapTasks} of {metrics.totalRoadmapTasks} roadmap tasks completed
            </p>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${metrics.roadmapCompletionPercentage}%` }}
              />
            </div>

            <div className="mt-6 space-y-3.5">
              {roadmap.weeks.map((week) => {
                const done = week.tasks.filter((t) => t.completed).length;
                const total = week.tasks.length;
                const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                return (
                  <div key={week.weekNumber} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate pr-2">
                        Week {week.weekNumber}: {week.focusArea}
                      </span>
                      <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {done}/{total}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-slate-800 dark:bg-indigo-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            to="/roadmap"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Update Roadmap Tasks
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Recommended Actions + Recent Activities */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Recommended Next Actions
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Prioritized steps tailored to your current resume, skills, and interview baseline
          </p>

          <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
            {recommendedActions.map((act) => {
              const Icon = act.icon;
              return (
                <div
                  key={act.id}
                  className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-indigo-400">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{act.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{act.detail}</p>
                    </div>
                  </div>
                  <Link
                    to={act.to}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 whitespace-nowrap shrink-0"
                  >
                    {act.actionLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Recent Activities
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Latest actions recorded in your placement workspace
          </p>

          <div className="mt-5 space-y-4">
            {activities.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.title}
                    </p>
                    <span className="text-xs text-slate-400 tabular-nums shrink-0">
                      {new Date(item.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
