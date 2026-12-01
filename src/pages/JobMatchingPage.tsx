import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Check,
  ExternalLink,
  Info,
  Loader2,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TARGET_ROLES } from '../data/sampleData';
import { careerPilotApi } from '../services/apiClient';
import { JobCategory, JobMatchResult, StudentSkill, TargetRole } from '../types';
import { ErrorAlert } from '../components/StateFeedback';

const CATEGORIES: Array<'All' | JobCategory> = ['All', 'Backend', 'Full Stack', 'AI / ML', 'Data'];

export function JobMatchingPage() {
  const { profile, savedJobIds, toggleSavedJob } = useApp();
  const [searchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedRole, setSelectedRole] = useState<'All' | TargetRole>('All');
  const [selectedCategory, setSelectedCategory] = useState<'All' | JobCategory>('All');
  const [customSkills, setCustomSkills] = useState<StudentSkill[]>(profile.technicalSkills);
  const [newSkillName, setNewSkillName] = useState('');
  const [selectedJobModal, setSelectedJobModal] = useState<JobMatchResult | null>(null);

  const [matchedJobs, setMatchedJobs] = useState<JobMatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMatches = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await careerPilotApi.matchJobs({
        skills: customSkills,
        targetRole: selectedRole,
        category: selectedCategory,
        query: searchQuery,
      });
      setMatchedJobs(res.matches);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch job matches from server.');
    } finally {
      setLoading(false);
    }
  }, [customSkills, selectedRole, selectedCategory, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchMatches();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchMatches]);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    if (customSkills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkillName('');
      return;
    }
    setCustomSkills((prev) => [...prev, { name: trimmed, level: 'Intermediate' }]);
    setNewSkillName('');
  };

  const handleRemoveSkill = (name: string) => {
    setCustomSkills((prev) => prev.filter((s) => s.name !== name));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Smart Job Matching
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Matches are computed server-side via <code className="font-mono text-xs">/api/v1/jobs/match</code> against the sample placement dataset.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCustomSkills(profile.technicalSkills)}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          Sync Skills from Profile
        </button>
      </div>

      {/* Clearly Labelled Demo Dataset Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <Info className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 mt-0.5" />
        <p>
          <strong>Sample Job Dataset (Demo Data) · Live Express Matching API:</strong> Job matching scores
          and filters are evaluated by the Node.js Express endpoint, while the job listings themselves are
          sample entry-level benchmarks rather than live external vacancies.
        </p>
      </div>

      {/* Skill Comparison & Filter Toolbar */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by title, company, or required skill..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as 'All' | TargetRole)}
              aria-label="Filter by target role"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="All">All Target Roles</option>
              {TARGET_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4 flex items-center gap-1 rounded-lg bg-slate-100 p-1 overflow-x-auto dark:bg-slate-950">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Skills Tester */}
        <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Skills Sent to Matching Engine ({customSkills.length})
            </span>
            <form onSubmit={handleAddSkill} className="flex items-center gap-2">
              <input
                type="text"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="Add skill (e.g. Docker, FastAPI)"
                className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Skill
              </button>
            </form>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {customSkills.map((skill) => (
              <span
                key={skill.name}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                {skill.name}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill.name)}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label={`Remove ${skill.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </section>

      {error && <ErrorAlert message={error} onRetry={fetchMatches} />}

      {/* Job Cards */}
      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-12 dark:border-slate-800 dark:bg-slate-900">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600 dark:text-indigo-400 mr-2.5" />
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Computing role matches on server...
          </span>
        </div>
      ) : matchedJobs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <Briefcase className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            No sample roles match your current filters
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search query or switching to All Categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {matchedJobs.map((job) => {
            const isSaved = savedJobIds.includes(job.id);
            const matchColor =
              job.matchPercentage >= 75
                ? 'text-emerald-700 dark:text-emerald-400'
                : job.matchPercentage >= 50
                  ? 'text-indigo-700 dark:text-indigo-400'
                  : 'text-amber-700 dark:text-amber-400';

            return (
              <article
                key={job.id}
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-300">{job.company}</span>
                        <span aria-hidden="true">·</span>
                        <span>{job.location}</span>
                        <span aria-hidden="true">·</span>
                        <span>{job.category}</span>
                      </div>
                      <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                        {job.title}
                      </h2>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`font-display text-2xl font-bold tabular-nums ${matchColor}`}>
                        {job.matchPercentage}%
                      </span>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Match</p>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span>{job.experienceRequired}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{job.compensationRange}</span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {job.description}
                  </p>

                  {/* Matched & Missing Skills */}
                  <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div className="text-xs">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Matched ({job.matchedSkills.length}):{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {job.matchedSkills.length > 0 ? job.matchedSkills.join(', ') : 'None yet'}
                      </span>
                    </div>

                    <div className="text-xs">
                      <span className="font-semibold text-amber-700 dark:text-amber-400">
                        Missing ({job.missingSkills.length}):{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {job.missingSkills.length > 0 ? job.missingSkills.join(', ') : 'All required skills met'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <strong>Eligibility Tip:</strong> {job.eligibilityRecommendations[0]}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => toggleSavedJob(job.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isSaved
                        ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {isSaved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                    {isSaved ? 'Saved' : 'Save Role'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedJobModal(job)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {job.applicationLinkLabel}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Sample Role Detail Modal */}
      {selectedJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  Sample Placement Role Preview
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                  {selectedJobModal.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedJobModal.company} · {selectedJobModal.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJobModal(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <p>{selectedJobModal.description}</p>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950 space-y-1.5">
                <p>
                  <strong>Current Match Score:</strong> {selectedJobModal.matchPercentage}%
                </p>
                <p>
                  <strong>Required Stack:</strong> {selectedJobModal.requiredSkills.join(', ')}
                </p>
                <p>
                  <strong>Nice-to-Have Stack:</strong> {selectedJobModal.niceToHaveSkills.join(', ')}
                </p>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Note: This is a simulated demo listing for placement readiness matching. When connected
                to a live university placement portal or Spring Boot job feed, the verified application URL
                opens here.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedJobModal(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600 cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
