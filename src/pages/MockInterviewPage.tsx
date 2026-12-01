import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquareCode,
  Play,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { careerPilotApi } from '../services/apiClient';
import {
  InterviewAnswerEvaluation,
  InterviewCategory,
  InterviewDifficulty,
  InterviewQuestion,
} from '../types';
import { ErrorAlert } from '../components/StateFeedback';

const INTERVIEW_CATEGORIES: InterviewCategory[] = [
  'Java technical interview',
  'Python technical interview',
  'SQL interview',
  'OOP concepts',
  'Data Structures and Algorithms',
  'HR interview',
];

const DIFFICULTIES: InterviewDifficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

export function MockInterviewPage() {
  const { profile, interviewHistory, addInterviewSession } = useApp();

  const [category, setCategory] = useState<InterviewCategory>('Java technical interview');
  const [difficulty, setDifficulty] = useState<InterviewDifficulty>('Intermediate');
  const [questionCount, setQuestionCount] = useState<number>(3);

  const [stage, setStage] = useState<'setup' | 'active' | 'summary'>('setup');
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [evaluations, setEvaluations] = useState<InterviewAnswerEvaluation[]>([]);
  const [currentEvaluation, setCurrentEvaluation] = useState<InterviewAnswerEvaluation | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [starting, setStarting] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (stage !== 'active' || currentEvaluation) return;
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [stage, currentEvaluation]);

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStartSession = async () => {
    setError(null);
    setStarting(true);
    try {
      const res = await careerPilotApi.startInterview({
        category,
        difficulty,
        questionCount,
        targetRole: profile.preferredRole,
      });
      setQuestions(res.questions);
      setCurrentIndex(0);
      setAnswerText('');
      setEvaluations([]);
      setCurrentEvaluation(null);
      setElapsedSeconds(0);
      setStage('active');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start interview session.');
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAnswer = async () => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    if (answerText.trim().length < 10) {
      setError('Please enter at least 10 characters for your answer before submitting.');
      return;
    }

    setError(null);
    setEvaluating(true);
    try {
      const evalResult = await careerPilotApi.evaluateInterviewAnswer({
        category,
        difficulty,
        questionId: currentQ.id,
        question: currentQ.question,
        expectedConcepts: currentQ.expectedConcepts,
        studentAnswer: answerText,
      });
      setCurrentEvaluation(evalResult);
      setEvaluations((prev) => [...prev, evalResult]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate answer.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    setError(null);
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setAnswerText('');
      setCurrentEvaluation(null);
      setElapsedSeconds(0);
    } else {
      const overallScore =
        evaluations.length > 0
          ? Math.round(evaluations.reduce((sum, e) => sum + e.score, 0) / evaluations.length)
          : 0;

      addInterviewSession({
        id: `int-${Date.now()}`,
        source: 'gemini',
        date: new Date().toISOString(),
        category,
        difficulty,
        overallScore,
        evaluations,
      });
      setStage('summary');
    }
  };

  const currentQuestion = questions[currentIndex];
  const sessionOverallScore =
    evaluations.length > 0
      ? Math.round(evaluations.reduce((sum, e) => sum + e.score, 0) / evaluations.length)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          AI Mock Interview
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Practice realistic placement questions one at a time and receive transparent 4-criteria rubric feedback.
        </p>
      </div>

      {error && (
        <ErrorAlert
          message={error}
          onRetry={stage === 'setup' ? handleStartSession : handleSubmitAnswer}
        />
      )}

      {/* SETUP STAGE */}
      {stage === 'setup' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-6">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Configure Interview Session
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Gemini generates fresh questions tailored to your category, difficulty, and target role ({profile.preferredRole}).
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                Interview Category
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {INTERVIEW_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                      category === cat
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Difficulty Level
                </label>
                <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
                  {DIFFICULTIES.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        difficulty === lvl
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="question-count"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2"
                >
                  Session Length
                </label>
                <select
                  id="question-count"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value={3}>3 Questions (~10 min)</option>
                  <option value={5}>5 Questions (~18 min)</option>
                </select>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <strong>Evaluation Rubric:</strong> Every answer is graded 0–100 across four explicit
              criteria: Technical Accuracy, Clarity, Depth, and Structure.
            </div>

            <button
              type="button"
              disabled={starting}
              onClick={handleStartSession}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              {starting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Interview Questions...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Start AI Mock Interview
                </>
              )}
            </button>
          </section>

          {/* Past Sessions History */}
          <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Recent Interview Sessions
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Completed mock sessions stored in your demo progress log
            </p>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {interviewHistory
                .slice()
                .reverse()
                .slice(0, 6)
                .map((sess) => (
                  <div key={sess.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {sess.category}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {sess.difficulty} · {new Date(sess.date).toLocaleDateString()} · {sess.evaluations.length}Q ·{' '}
                        <span className={sess.source === 'gemini' ? 'text-indigo-600 dark:text-indigo-400 font-medium' : ''}>
                          {sess.source === 'gemini' ? 'Live Gemini AI' : 'Sample Baseline'}
                        </span>
                      </p>
                    </div>
                    <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                      {sess.overallScore}/100
                    </span>
                  </div>
                ))}
            </div>
          </section>
        </div>
      )}

      {/* ACTIVE QUESTION STAGE */}
      {stage === 'active' && currentQuestion && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{category}</span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.topic}</span>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(elapsedSeconds)}
              </span>
              <button
                type="button"
                onClick={() => setStage('setup')}
                className="text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                End session
              </button>
            </div>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold leading-snug text-slate-900 dark:text-white">
              {currentQuestion.question}
            </h2>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              <strong>Rubric Focus:</strong> {currentQuestion.rubricFocus}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="student-answer" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Your Answer
              </label>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {answerText.trim() ? answerText.trim().split(/\s+/).length : 0} words
              </span>
            </div>
            <textarea
              id="student-answer"
              rows={7}
              disabled={Boolean(currentEvaluation) || evaluating}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Explain your reasoning clearly, include trade-offs, complexity, or concrete examples..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none disabled:opacity-75 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          {!currentEvaluation ? (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={evaluating}
                onClick={handleSubmitAnswer}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer"
              >
                {evaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Evaluating Answer...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Answer for Evaluation
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Immediate Evaluation Card */
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Gemini Evaluation Feedback
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {currentEvaluation.feedbackSummary}
                  </p>
                </div>
                <span className="font-display text-3xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                  {currentEvaluation.score}/100
                </span>
              </div>

              {/* 4-Criteria Rubric */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Technical Accuracy', val: currentEvaluation.rubricBreakdown.technicalAccuracy },
                  { label: 'Clarity', val: currentEvaluation.rubricBreakdown.clarity },
                  { label: 'Depth', val: currentEvaluation.rubricBreakdown.depth },
                  { label: 'Structure', val: currentEvaluation.rubricBreakdown.structure },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{metric.label}</p>
                    <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                      {metric.val}%
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
                <div>
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400">Strengths</p>
                  <ul className="mt-1.5 space-y-1 text-slate-700 dark:text-slate-300">
                    {currentEvaluation.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-amber-700 dark:text-amber-400">Improvements</p>
                  <ul className="mt-1.5 space-y-1 text-slate-700 dark:text-slate-300">
                    {currentEvaluation.improvements.map((imp, i) => (
                      <li key={i}>• {imp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900">
                <p className="font-semibold text-slate-900 dark:text-white">Ideal Answer Outline</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">
                  {currentEvaluation.idealAnswerOutline}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer"
                >
                  {currentIndex + 1 < questions.length ? 'Next Question' : 'View Final Performance'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* FINAL PERFORMANCE SUMMARY */}
      {stage === 'summary' && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-6">
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400 shrink-0">
                <Award className="h-6 w-6" />
              </span>
              <div>
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  Interview Completed · Saved to Analytics
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                  {category} ({difficulty})
                </h2>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400">Session Score</p>
              <p className="font-display text-4xl font-bold text-slate-900 dark:text-white tabular-nums">
                {sessionOverallScore}
                <span className="text-lg font-normal text-slate-400">/100</span>
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {evaluations.map((ev, idx) => (
              <div
                key={ev.questionId}
                className="rounded-lg border border-slate-200 p-4 dark:border-slate-800 space-y-2"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Q{idx + 1}. {ev.question}
                  </p>
                  <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                    {ev.score}/100
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{ev.feedbackSummary}</p>
                <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Top strength: {ev.strengths[0] || 'Clear attempt'}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => setStage('setup')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              New Session Setup
            </button>
            <button
              type="button"
              onClick={handleStartSession}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 cursor-pointer"
            >
              <MessageSquareCode className="h-4 w-4" />
              Retry {category}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
