import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  FolderGit2,
  Loader2,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TARGET_ROLES } from '../data/sampleData';
import { calculateRoadmapCompletion, calculateSkillGap } from '../utils/careerMath';
import { ApiError, careerPilotApi } from '../services/apiClient';
import { TargetRole } from '../types';
import { ErrorAlert } from '../components/StateFeedback';

export function LearningRoadmapPage() {
  const { profile, roadmap, setRoadmap, toggleRoadmapTask } = useApp();
  const [targetRole, setTargetRole] = useState<TargetRole>(roadmap.targetRole || profile.preferredRole);
  const [weeksCount, setWeeksCount] = useState<number>(4);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<{ title: string; message: string } | null>(null);

  const stats = calculateRoadmapCompletion(roadmap);

  const handleGenerateRoadmap = async () => {
    setError(null);
    setGenerating(true);
    try {
      const gap = calculateSkillGap(targetRole, profile.technicalSkills);
      const missingSkills = gap.items.filter((i) => i.status !== 'Met').map((i) => i.skill);
      const currentSkills = profile.technicalSkills.map((s) => `${s.name} (${s.level})`);

      const generated = await careerPilotApi.generateRoadmap({
        targetRole,
        currentSkills,
        missingSkills,
        weeksCount,
      });
      setRoadmap(generated);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 429 || err.code === 'QUOTA_EXCEEDED' || err.code === 'RESOURCE_EXHAUSTED')) {
        setError({
          title: 'Gemini API Quota Limit Reached (429)',
          message: err.message,
        });
      } else if (err instanceof ApiError && (err.status === 503 || err.code === 'AI_UNAVAILABLE')) {
        setError({
          title: 'Gemini AI Service Temporarily Busy (503)',
          message: err.message,
        });
      } else {
        setError({
          title: 'Unable to Generate Personalized Roadmap',
          message: err instanceof Error ? err.message : 'Unable to generate personalized roadmap.',
        });
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Generator Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Personalized Learning Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Weekly placement preparation milestones tailored to your target role and current skill gaps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value as TargetRole)}
            aria-label="Target role for learning roadmap"
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {TARGET_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={weeksCount}
            onChange={(e) => setWeeksCount(Number(e.target.value))}
            aria-label="Roadmap duration in weeks"
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value={3}>3 Weeks</option>
            <option value={4}>4 Weeks</option>
            <option value={6}>6 Weeks</option>
          </select>

          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateRoadmap}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating Roadmap...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate AI Roadmap
              </>
            )}
          </button>
        </div>
      </div>

      {error && <ErrorAlert title={error.title} message={error.message} onRetry={handleGenerateRoadmap} />}

      {/* Overall Completion Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Active Track: {roadmap.targetRole}</span>
              <span aria-hidden="true">·</span>
              <span>{roadmap.weeks.length}-Week Plan</span>
              <span aria-hidden="true">·</span>
              <span>{roadmap.source === 'gemini' ? 'Gemini Generated' : 'Starter Blueprint'}</span>
            </div>
            <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
              Overall Completion Progress
            </h2>
          </div>
          <div className="text-left sm:text-right">
            <span className="font-display text-3xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {stats.percentage}%
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {stats.completedTasks} of {stats.totalTasks} tasks completed
            </p>
          </div>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${stats.percentage}%` }}
          />
        </div>
      </section>

      {/* Week-by-Week Breakdown */}
      <div className="space-y-5">
        {roadmap.weeks.map((week) => {
          const done = week.tasks.filter((t) => t.completed).length;
          const total = week.tasks.length;
          const weekPct = total === 0 ? 0 : Math.round((done / total) * 100);

          return (
            <section
              key={week.weekNumber}
              className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    <span>Week {week.weekNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>{week.focusArea}</span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {week.goal}
                  </h3>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-28 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${weekPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                    {done}/{total} ({weekPct}%)
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Interactive Task Checklist */}
                <div className="lg:col-span-6 space-y-2.5">
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Weekly Action Checklist
                  </h4>
                  {week.tasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleRoadmapTask(week.weekNumber, task.id)}
                      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                        task.completed
                          ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                          : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium ${
                            task.completed
                              ? 'text-slate-500 line-through dark:text-slate-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 capitalize tabular-nums">
                          {task.type} · {task.estimatedHours}h est.
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Study Guide Details */}
                <div className="lg:col-span-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                      Topics to Study
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {week.topics.map((t, i) => (
                        <li key={i}>• {t}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <Wrench className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                      Practical Exercises
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {week.practicalExercises.map((ex, i) => (
                        <li key={i}>• {ex}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <Code2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                      Programming Challenges
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {week.programmingChallenges.map((c, i) => (
                        <li key={i}>• {c}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <FolderGit2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                      Mini Project & Resources
                    </h4>
                    <p className="mt-2 text-xs font-medium text-slate-800 dark:text-slate-200">
                      {week.miniProject}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {week.recommendedResources.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
