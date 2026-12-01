import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { SAMPLE_JOBS, TARGET_ROLES } from '../data/sampleData';
import { calculateJobMatches, calculateRoadmapCompletion, calculateSkillGap } from '../utils/careerMath';

export function ProgressAnalyticsPage() {
  const { resumeHistory, interviewHistory, weeklyActivity, profile, roadmap } = useApp();

  const resumeChartData = resumeHistory.map((r, idx) => ({
    label: `Scan ${idx + 1}`,
    fileName: r.fileName,
    score: r.overallScore,
  }));

  const interviewChartData = interviewHistory.map((s, idx) => ({
    label: `${s.category.split(' ')[0]} #${idx + 1}`,
    score: s.overallScore,
    difficulty: s.difficulty,
  }));

  const roleCoverageData = TARGET_ROLES.map((role) => {
    const gap = calculateSkillGap(role, profile.technicalSkills);
    return {
      role: role.replace(' Software Engineer', ' Eng.').replace(' Developer', ' Dev'),
      coverage: gap.coveragePercentage,
    };
  });

  const jobMatchData = calculateJobMatches(SAMPLE_JOBS, profile.technicalSkills)
    .slice(0, 6)
    .map((j) => ({
      role: j.title.length > 22 ? `${j.title.slice(0, 20)}…` : j.title,
      match: j.matchPercentage,
    }));

  const roadmapStats = calculateRoadmapCompletion(roadmap);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Progress Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Dynamic telemetry derived directly from your resume scans, mock interviews, skill matrix, and completed roadmap tasks.
        </p>
      </div>

      {/* Summary Metrics Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Resume Scans</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {resumeHistory.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Interviews Completed</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {interviewHistory.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Roadmap Tasks Done</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {roadmapStats.completedTasks}/{roadmapStats.totalTasks}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Hours Logged (4 Wks)</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {weeklyActivity.reduce((sum, w) => sum + w.hoursStudied, 0).toFixed(1)}h
          </p>
        </div>
      </section>

      {/* Row 1: Resume Improvement History & Interview Scores */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Resume Improvement History
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Score progression across uploaded and analyzed resume revisions
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={resumeChartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="score"
                  name="Rubric Score"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#4F46E5' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Mock Interview Scores
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Session performance across technical and HR interview categories
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={interviewChartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: '12px' }} />
                <Bar dataKey="score" name="Session Score" fill="#0F172A" className="dark:fill-indigo-500" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 2: Skill Development Across Roles & Weekly Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Skill Development Coverage by Target Role
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Percentage of role-required competencies currently met by your skill profile
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleCoverageData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey="role" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: '12px' }} />
                <Bar dataKey="coverage" name="Skill Coverage %" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Weekly Preparation Activity
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Study hours and completed learning tasks logged per week
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyActivity} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="hoursStudied"
                  name="Hours Studied"
                  stroke="#059669"
                  fill="#10B981"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="tasksCompleted"
                  name="Tasks Completed"
                  stroke="#4F46E5"
                  fill="#6366F1"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 3: Job Matching Statistics */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Sample Job Matching Distribution
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Eligibility match percentage across top sample campus roles based on your active skills
        </p>
        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={jobMatchData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" className="dark:stroke-slate-800" />
              <XAxis dataKey="role" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: '12px' }} />
              <Bar dataKey="match" name="Job Match %" fill="#4F46E5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
