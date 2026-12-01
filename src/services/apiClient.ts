import {
  AISkillGapInsights,
  InterviewAnswerEvaluation,
  InterviewCategory,
  InterviewDifficulty,
  InterviewQuestion,
  JobListing,
  JobMatchResult,
  LearningRoadmap,
  ResumeAnalysisResult,
  StudentProfile,
  StudentSkill,
  TargetRole,
} from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '';
const IS_EXTERNAL_BACKEND = Boolean(API_BASE_URL);
const DEFAULT_TIMEOUT_MS = 60000;

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status = 500, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function requestJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
      signal: controller.signal,
      ...options,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new ApiError(
        data?.error || data?.message || `Request failed with status ${response.status}`,
        response.status,
        data?.code
      );
    }
    return data as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('The server request timed out. Please try again.', 408, 'TIMEOUT');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export interface HealthStatus {
  status: string;
  service: string;
  aiConfigured: boolean;
  model: string;
  persistenceMode: string;
}

export const careerPilotApi = {
  isExternalBackend: IS_EXTERNAL_BACKEND,
  apiBaseUrl: API_BASE_URL || '(Integrated Node.js Express API)',

  async getHealth(): Promise<HealthStatus> {
    return requestJson<HealthStatus>('/api/v1/health');
  },

  // GET /api/v1/dashboard (Future Spring Boot PostgreSQL aggregation endpoint)
  async getDashboardSummary(profile: StudentProfile): Promise<{ mode: string; preferredRole: TargetRole }> {
    if (IS_EXTERNAL_BACKEND) {
      return requestJson('/api/v1/dashboard');
    }
    return requestJson(`/api/v1/dashboard?preferredRole=${encodeURIComponent(profile.preferredRole)}`);
  },

  // POST /api/v1/resumes/extract (Server-side PDF/DOCX/TXT extraction)
  async extractResumeText(file: File): Promise<{ fileName: string; characterCount: number; extractedText: string }> {
    const formData = new FormData();
    formData.append('resume', file);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/resumes/extract`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new ApiError(data?.error || 'Failed to extract text from resume file.', response.status);
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  },

  // POST /api/v1/resumes/analyze (Server-side Gemini evaluation)
  async analyzeResume(payload: {
    resumeText: string;
    targetRole: string;
    fileName?: string;
  }): Promise<ResumeAnalysisResult> {
    return requestJson<ResumeAnalysisResult>('/api/v1/resumes/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // GET /api/v1/jobs (Server-served sample dataset; swap to PostgreSQL in Spring Boot)
  async getJobs(): Promise<{ isDemoDataset: boolean; jobs: JobListing[] }> {
    return requestJson<{ isDemoDataset: boolean; jobs: JobListing[] }>('/api/v1/jobs');
  },

  // POST /api/v1/jobs/match (Server-side skill-matching engine)
  async matchJobs(payload: {
    skills: StudentSkill[];
    targetRole?: TargetRole | 'All';
    category?: string;
    query?: string;
  }): Promise<{ isDemoDataset: boolean; matches: JobMatchResult[] }> {
    return requestJson<{ isDemoDataset: boolean; matches: JobMatchResult[] }>('/api/v1/jobs/match', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // POST /api/v1/skills/analyze (Server-side Gemini skill-gap sequence)
  async analyzeSkills(payload: {
    targetRole: TargetRole;
    currentSkills: StudentSkill[];
    missingSkills: string[];
  }): Promise<AISkillGapInsights> {
    return requestJson<AISkillGapInsights>('/api/v1/skills/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // POST /api/v1/roadmaps/generate (Server-side Gemini weekly roadmap)
  async generateRoadmap(payload: {
    targetRole: TargetRole;
    currentSkills: string[];
    missingSkills: string[];
    weeksCount?: number;
  }): Promise<LearningRoadmap> {
    return requestJson<LearningRoadmap>('/api/v1/roadmaps/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // POST /api/v1/interviews/start (Server-side Gemini interview question generation)
  async startInterview(payload: {
    category: InterviewCategory;
    difficulty: InterviewDifficulty;
    questionCount: number;
    targetRole: TargetRole;
  }): Promise<{
    sessionId: string;
    category: InterviewCategory;
    difficulty: InterviewDifficulty;
    questions: InterviewQuestion[];
  }> {
    return requestJson('/api/v1/interviews/start', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // POST /api/v1/interviews/evaluate (Server-side Gemini 4-criteria rubric evaluation)
  async evaluateInterviewAnswer(payload: {
    category: InterviewCategory;
    difficulty: InterviewDifficulty;
    questionId: string;
    question: string;
    expectedConcepts: string[];
    studentAnswer: string;
  }): Promise<InterviewAnswerEvaluation> {
    return requestJson<InterviewAnswerEvaluation>('/api/v1/interviews/evaluate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // GET /api/v1/progress (Future Spring Boot PostgreSQL progress telemetry)
  async getProgressSnapshot(): Promise<{ mode: string; synced: boolean }> {
    return requestJson('/api/v1/progress');
  },
};
