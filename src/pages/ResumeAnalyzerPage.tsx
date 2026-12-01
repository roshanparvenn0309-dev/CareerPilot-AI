import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  FileUp,
  Info,
  Loader2,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SAMPLE_RESUME_TEXT, TARGET_ROLES } from '../data/sampleData';
import { careerPilotApi } from '../services/apiClient';
import { ResumeAnalysisResult } from '../types';
import { ErrorAlert } from '../components/StateFeedback';

export function ResumeAnalyzerPage() {
  const { profile, resumeHistory, addResumeAnalysis } = useApp();
  const [targetRole, setTargetRole] = useState<string>(profile.preferredRole);
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [resumeText, setResumeText] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [extracting, setExtracting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<ResumeAnalysisResult | null>(
    resumeHistory[resumeHistory.length - 1] || null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setExtracting(true);
    try {
      const res = await careerPilotApi.extractResumeText(file);
      setResumeText(res.extractedText);
      setFileName(res.fileName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read the selected file.');
    } finally {
      setExtracting(false);
    }
  };

  const handleLoadSample = () => {
    setError(null);
    setResumeText(SAMPLE_RESUME_TEXT);
    setFileName('Sample_CS_Student_Resume.txt');
    setInputMode('paste');
  };

  const handleAnalyze = async () => {
    setError(null);
    if (resumeText.trim().length < 50) {
      setError('Please upload a resume file or paste at least 50 characters of resume text before analyzing.');
      return;
    }

    setAnalyzing(true);
    try {
      const result = await careerPilotApi.analyzeResume({
        resumeText,
        targetRole,
        fileName: fileName || 'Pasted Resume',
      });
      setActiveResult(result);
      addResumeAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze resume.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Rubric Transparency Notice */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Resume Analyzer
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Upload a PDF, DOCX, or TXT resume—or paste text directly—for structured Gemini evaluation.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <FileText className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          Load Sample CS Resume
        </button>
      </div>

      {/* Rubric Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <Info className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 mt-0.5" />
        <p>
          <strong>Transparent Assessment Rubric:</strong> CareerPilot AI provides an estimated quality
          score across 8 placement dimensions (Career Objective, Technical Skills, Projects, Internships,
          Certifications, Education, Achievements, and Formatting &amp; Clarity). This is a structured
          coaching estimate and not an official employer ATS score.
        </p>
      </div>

      {/* Input & Controls Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-950 self-start">
            <button
              type="button"
              onClick={() => setInputMode('upload')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                inputMode === 'upload'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Upload File (PDF / DOCX / TXT)
            </button>
            <button
              type="button"
              onClick={() => setInputMode('paste')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                inputMode === 'paste'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Paste Resume Text
            </button>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="resume-target-role" className="text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
              Target Role:
            </label>
            <select
              id="resume-target-role"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {TARGET_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
        </div>

        {inputMode === 'upload' && (
          <div
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
            className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/60 dark:hover:border-indigo-600 transition-colors cursor-pointer"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
            {extracting ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
                <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                  Extracting text from resume...
                </p>
              </>
            ) : (
              <>
                <Upload className="h-8 w-8 text-slate-400" />
                <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                  {fileName ? `Loaded: ${fileName}` : 'Click to choose a PDF, DOCX, or TXT resume'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Maximum file size 5 MB · Extracted text stays private to your analysis session
                </p>
              </>
            )}
          </div>
        )}

        {(inputMode === 'paste' || resumeText.length > 0) && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="resume-text-area" className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {fileName ? `Extracted / Editable Text (${fileName})` : 'Resume Text'}
              </label>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {resumeText.length} chars
              </span>
            </div>
            <textarea
              id="resume-text-area"
              rows={8}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your complete resume text here (Career Objective, Education, Technical Skills, Projects, Internships, Certifications, Achievements)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
            />
          </div>
        )}

        {error && <ErrorAlert message={error} onRetry={handleAnalyze} />}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Powered by server-side Gemini structured JSON evaluation.
          </p>
          <button
            type="button"
            disabled={analyzing || extracting}
            onClick={handleAnalyze}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing with Gemini AI...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Run AI Resume Analysis
              </>
            )}
          </button>
        </div>
      </section>

      {/* Results View */}
      {activeResult && (
        <div className="space-y-6">
          {/* Overall Score & Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    {activeResult.source === 'gemini' ? 'Live Gemini AI Evaluation' : 'Sample Demo Baseline'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeResult.fileName}</span>
                  <span aria-hidden="true">·</span>
                  <span>Target: {activeResult.targetRole}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {new Date(activeResult.analyzedAt).toLocaleDateString()}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                  Estimated Placement Quality Review
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
                  {activeResult.rubricNote}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Overall Score</p>
                  <p className="font-display text-4xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {activeResult.overallScore}
                    <span className="text-lg font-normal text-slate-400">/100</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  activeResult.overallScore >= 80
                    ? 'bg-emerald-600'
                    : activeResult.overallScore >= 65
                      ? 'bg-indigo-600'
                      : 'bg-amber-600'
                }`}
                style={{ width: `${activeResult.overallScore}%` }}
              />
            </div>

            {/* History Selector */}
            {resumeHistory.length > 1 && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                  Saved Reviews:
                </span>
                {resumeHistory.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveResult(item)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                      activeResult.id === item.id
                        ? 'bg-slate-900 text-white dark:bg-indigo-600'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {item.fileName.slice(0, 22)} ({item.overallScore})
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 8 Section-wise Feedback Cards */}
          <section>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-3">
              8-Section Rubric Breakdown
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {activeResult.sectionScores.map((sec) => {
                const barColor =
                  sec.status === 'Strong'
                    ? 'bg-emerald-600'
                    : sec.status === 'Moderate'
                      ? 'bg-indigo-600'
                      : 'bg-amber-600';
                const statusColor =
                  sec.status === 'Strong'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : sec.status === 'Moderate'
                      ? 'text-indigo-700 dark:text-indigo-400'
                      : 'text-amber-700 dark:text-amber-400';

                return (
                  <div
                    key={sec.section}
                    className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{sec.section}</h4>
                      <div className="flex items-center gap-2 text-xs tabular-nums">
                        <span className={`font-medium ${statusColor}`}>{sec.status}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-white">
                          {sec.score}/100
                        </span>
                      </div>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className={`h-full rounded-full ${barColor}`} style={{ width: `${sec.score}%` }} />
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {sec.feedback}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Strong Points, Weak Points, Missing Skills & Suggestions */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Strong Points
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {activeResult.strongPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  Weak Points to Address
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {activeResult.weakPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-600 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Missing Important Skills for {activeResult.targetRole}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeResult.missingSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Actionable Improvement Suggestions
                </h3>
                <ol className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside">
                  {activeResult.improvementSuggestions.map((sug, i) => (
                    <li key={i}>{sug}</li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* Improved Bullet Points */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Example Improved Bullet Points
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Stronger action verbs, measurable engineering impact, and clear stack specificity
            </p>

            <div className="mt-5 space-y-4">
              {activeResult.improvedBullets.map((b, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-2.5"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Original</span>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400 line-through decoration-slate-400/60">
                      {b.original}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Suggested Rewrite
                    </span>
                    <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">{b.improved}</p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <strong>Why it works:</strong> {b.rationale}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
