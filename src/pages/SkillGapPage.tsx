import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, BookOpen, Clock, Loader2, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TARGET_ROLES } from '../data/sampleData';
import { AISkillGapInsights, SkillLevel, TargetRole } from '../types';
import { calculateSkillGap, skillLevelToScore } from '../utils/careerMath';
import { careerPilotApi } from '../services/apiClient';
import { ErrorAlert } from '../components/StateFeedback';

export function SkillGapPage() {
  const { profile, updateProfile } = useApp();
  const [searchParams] = useSearchParams();
  const initialRoleParam = searchParams.get('role') as TargetRole | null;

  const [selectedRole, setSelectedRole] = useState<TargetRole>(
    initialRoleParam && TARGET_ROLES.includes(initialRoleParam)
      ? initialRoleParam
      : profile.preferredRole
  );
  const [aiInsights, setAiInsights] = useState<AISkillGapInsights | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const gapReport = useMemo(
    () => calculateSkillGap(selectedRole, profile.technicalSkills),
    [selectedRole, profile.technicalSkills]
  );

  const chartData = useMemo(
    () =>
      gapReport.items.map((item) => ({
        skill: item.skill,
        current: skillLevelToScore(item.currentLevel),
        required: skillLevelToScore(item.requiredLevel),
      })),
    [gapReport.items]
  );

  const handleSetSkillLevel = (skillName: string, level: SkillLevel | 'Missing') => {
    if (level === 'Missing') {
      updateProfile({
        ...profile,
        technicalSkills: profile.technicalSkills.filter(
          (s) => s.name.toLowerCase() !== skillName.toLowerCase()
        ),
      });
      return;
    }

    const exists = profile.technicalSkills.some(
      (s) => s.name.toLowerCase() === skillName.toLowerCase()
    );
    const updatedSkills = exists
      ? profile.technicalSkills.map((s) =>
          s.name.toLowerCase() === skillName.toLowerCase() ? { ...s, level } : s
        )
      : [...profile.technicalSkills, { name: skillName, level }];

    updateProfile({
      ...profile,
      technicalSkills: updatedSkills,
    });
  };

  const handleRunAiAnalysis = async () => {
    setError(null);
    setLoadingAi(true);
    try {
      const missingSkills = gapReport.items
        .filter((i) => i.status !== 'Met')
        .map((i) => `${i.skill} (Current: ${i.currentLevel}, Required: ${i.requiredLevel})`);

      const result = await careerPilotApi.analyzeSkills({
        targetRole: selectedRole,
        currentSkills: profile.technicalSkills,
        missingSkills,
      });
      setAiInsights(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate AI skill-gap insights.');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Skill Gap Detector
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Benchmark your current skill proficiencies against target engineering role matrices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value as TargetRole);
              setAiInsights(null);
            }}
            aria-label="Target role for skill gap analysis"
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {TARGET_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={loadingAi}
            onClick={handleRunAiAnalysis}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            {loadingAi ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                AI Study Sequence
              </>
            )}
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Role Readiness Coverage</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {gapReport.coveragePercentage}%
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${gapReport.coveragePercentage}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Skills Requiring Action</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {gapReport.items.filter((i) => i.status !== 'Met').length}{' '}
            <span className="text-base font-normal text-slate-400">/ {gapReport.items.length}</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {gapReport.items.filter((i) => i.priority === 'High' && i.status !== 'Met').length} high priority gaps
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Estimated Effort to Close</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {gapReport.totalMissingHours}h
          </p>
          <Link
            to="/roadmap"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            Build learning roadmap
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {error && <ErrorAlert message={error} onRetry={handleRunAiAnalysis} />}

      {/* Gemini Deep Study Sequence */}
      {aiInsights && (
        <section className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-6 dark:border-indigo-900/60 dark:bg-indigo-950/20">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Gemini Personalized Study Sequence — {selectedRole}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{aiInsights.summary}</p>
            </div>
            <span className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300 tabular-nums shrink-0">
              AI Readiness: {aiInsights.readinessScore}/100
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {aiInsights.studySequence.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {idx + 1}. {item.skill}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {item.priority} Priority · {item.estimatedHours}h
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.actionPlan}
                </p>
                <p className="mt-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  Resource: {item.recommendedResource}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Proficiency Comparison Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Current vs. Required Skill Proficiency ({selectedRole})
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Adjust your proficiency levels directly in the table below to simulate readiness improvements
        </p>

        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" className="dark:stroke-slate-800" />
              <XAxis dataKey="skill" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: '0.75rem',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="current" name="Your Level" fill="#4F46E5" radius={[4, 4, 0, 0]} />
              <Bar dataKey="required" name="Role Target" fill="#94A3B8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Interactive Competency Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Competency Matrix & Recommended Resources
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <tr>
                <th className="px-6 py-3">Skill</th>
                <th className="px-4 py-3">Your Level (Editable)</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3 text-right">Effort</th>
                <th className="px-6 py-3">Recommended Resource</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {gapReport.items.map((item) => {
                const statusColor =
                  item.status === 'Met'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : item.status === 'Upgrade Needed'
                      ? 'text-indigo-700 dark:text-indigo-400'
                      : 'text-rose-700 dark:text-rose-400';

                return (
                  <tr key={item.skill} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">{item.skill}</p>
                      <p className={`text-xs font-medium ${statusColor}`}>{item.status}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={item.currentLevel}
                        onChange={(e) =>
                          handleSetSkillLevel(item.skill, e.target.value as SkillLevel | 'Missing')
                        }
                        aria-label={`Set proficiency for ${item.skill}`}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      >
                        <option value="Missing">Not Learned</option>
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {item.requiredLevel}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <span
                        className={`font-semibold ${
                          item.priority === 'High'
                            ? 'text-rose-700 dark:text-rose-400'
                            : item.priority === 'Medium'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        {item.estimatedHours}h
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-start gap-2 text-xs">
                        <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100">{item.resourceTitle}</p>
                          <p className="text-slate-500 dark:text-slate-400">{item.resourcePlatform}</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
