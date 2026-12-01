import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import mammoth from 'mammoth';
import { extractText } from 'unpdf';
import { GenerateContentParameters, GenerateContentResponse, GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_ACTIVITIES,
  INITIAL_PROFILE,
  INITIAL_WEEKLY_ACTIVITY,
  SAMPLE_JOBS,
} from './src/data/sampleData.ts';
import { calculateJobMatches } from './src/utils/careerMath.ts';
import type { StudentSkill } from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';
const GEMINI_FALLBACK_MODEL = 'gemini-3.1-flash-lite';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured in server secrets. Please add a valid key in Settings > Secrets.'
    ) as Error & { statusCode?: number; code?: string };
    err.statusCode = 503;
    err.code = 'AI_NOT_CONFIGURED';
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getErrorStatus(error: unknown): number {
  const errObj = error as { status?: number; statusCode?: number; message?: string };
  if (typeof errObj.statusCode === 'number') return errObj.statusCode;
  if (typeof errObj.status === 'number') return errObj.status;
  const msg = errObj.message || '';
  if (msg.includes('"code":429') || msg.includes('RESOURCE_EXHAUSTED')) return 429;
  if (msg.includes('"code":503') || msg.includes('UNAVAILABLE')) return 503;
  if (msg.includes('"code":403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) return 403;
  if (msg.includes('"code":404') || msg.includes('NOT_FOUND')) return 404;
  return 500;
}

function is429QuotaError(error: unknown): boolean {
  const status = getErrorStatus(error);
  const msg = (error as { message?: string })?.message || '';
  return status === 429 || msg.includes('RESOURCE_EXHAUSTED') || msg.toLowerCase().includes('quota');
}

function is503UnavailableError(error: unknown): boolean {
  if (is429QuotaError(error)) return false;
  const status = getErrorStatus(error);
  const msg = (error as { message?: string })?.message || '';
  return (
    status === 503 ||
    msg.includes('UNAVAILABLE') ||
    msg.toLowerCase().includes('high demand') ||
    msg.toLowerCase().includes('temporarily unavailable')
  );
}

async function callWithRetry503<T>(
  fn: () => Promise<T>,
  endpoint: string,
  maxRetries = 3
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      // Never retry 429 quota errors or 400/403 client/auth errors
      if (!is503UnavailableError(error) || attempt === maxRetries) {
        throw error;
      }
      const jitterMs = Math.floor(Math.random() * 350);
      const delayMs = 1000 * Math.pow(2, attempt) + jitterMs; // ~1s, ~2s, ~4s
      console.warn(
        `[CareerPilot AI] Transient 503 on ${endpoint} (attempt ${attempt + 1}/${maxRetries + 1}). Retrying in ${delayMs}ms...`
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

async function generateGeminiContentResilient(
  ai: GoogleGenAI,
  endpoint: string,
  buildRequest: (model: string, isPrimary: boolean) => GenerateContentParameters
): Promise<GenerateContentResponse> {
  try {
    return await callWithRetry503(
      () => ai.models.generateContent(buildRequest(GEMINI_MODEL, true)),
      `${endpoint} [${GEMINI_MODEL}]`,
      3
    );
  } catch (primaryError) {
    // Only fall back on persistent 503 unavailability, never on 429 quota or 403 key errors
    if (is503UnavailableError(primaryError)) {
      console.warn(
        `[CareerPilot AI] ${GEMINI_MODEL} remained 503 UNAVAILABLE on ${endpoint}; trying fallback model ${GEMINI_FALLBACK_MODEL}.`
      );
      return await callWithRetry503(
        () => ai.models.generateContent(buildRequest(GEMINI_FALLBACK_MODEL, false)),
        `${endpoint} [${GEMINI_FALLBACK_MODEL}]`,
        1
      );
    }
    throw primaryError;
  }
}

function extractReadableErrorMessage(rawMessage: string): string {
  try {
    const parsed = JSON.parse(rawMessage) as { error?: { message?: string }; message?: string };
    return parsed?.error?.message || parsed?.message || rawMessage;
  } catch {
    return rawMessage;
  }
}

function parseGeminiJson<T extends Record<string, unknown>>(
  rawText: string | undefined,
  requiredKeys: string[]
): T {
  const cleaned = (rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  if (!cleaned) {
    const err = new Error('AI service returned an empty response. Please try again.') as Error & {
      statusCode?: number;
      code?: string;
    };
    err.statusCode = 502;
    err.code = 'AI_EMPTY_RESPONSE';
    throw err;
  }

  let parsed: T;
  try {
    parsed = JSON.parse(cleaned) as T;
  } catch {
    const err = new Error('AI service returned malformed JSON output. Please try again.') as Error & {
      statusCode?: number;
      code?: string;
    };
    err.statusCode = 502;
    err.code = 'AI_INVALID_JSON';
    throw err;
  }

  for (const key of requiredKeys) {
    if (parsed[key] === undefined || parsed[key] === null) {
      const err = new Error(`AI response missed expected field "${key}". Please try again.`) as Error & {
        statusCode?: number;
        code?: string;
      };
      err.statusCode = 502;
      err.code = 'AI_INCOMPLETE_SCHEMA';
      throw err;
    }
  }

  return parsed;
}

function extractRetryAfterSeconds(message: string): number | undefined {
  const retryInMatch = message.match(/retry in\s+(\d+(?:\.\d+)?)\s*s/i);
  if (retryInMatch) {
    return Math.ceil(Number(retryInMatch[1]));
  }
  const retryDelayMatch = message.match(/retryDelay["']?\s*:\s*["']?(\d+)s/i);
  if (retryDelayMatch) {
    return Number(retryDelayMatch[1]);
  }
  return undefined;
}

function handleGeminiError(error: unknown, res: Response, endpoint = 'gemini'): void {
  const errObj = error as { status?: number; statusCode?: number; message?: string; code?: string };
  const statusCode = getErrorStatus(error);
  const rawMessage = errObj.message || 'An unexpected error occurred while calling the AI service.';
  const message = extractReadableErrorMessage(rawMessage);

  console.error('[CareerPilot AI Error]', {
    timestamp: new Date().toISOString(),
    endpoint,
    statusCode,
    code: errObj.code || 'GEMINI_ERROR',
    message: message.slice(0, 500),
  });

  if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') || statusCode === 403) {
    res.status(403).json({
      error: 'Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
      code: 'API_KEY_INVALID',
    });
    return;
  }

  if (is429QuotaError(error)) {
    const retryAfterSeconds = extractRetryAfterSeconds(rawMessage) ?? extractRetryAfterSeconds(message);
    if (retryAfterSeconds) {
      res.setHeader('Retry-After', String(retryAfterSeconds));
    }
    const waitHint = retryAfterSeconds
      ? ` Please wait ~${retryAfterSeconds} seconds before trying again,`
      : ' Please wait a minute before generating again,';
    res.status(429).json({
      error: `Gemini API quota limit reached (429).${waitHint} or check your API key billing and quota in Settings > Secrets.`,
      code: 'QUOTA_EXCEEDED',
      ...(retryAfterSeconds ? { retryAfterSeconds } : {}),
      detail: message.slice(0, 240),
    });
    return;
  }

  if (statusCode === 404 || message.includes('NOT_FOUND')) {
    res.status(502).json({
      error: `Configured Gemini model (${GEMINI_MODEL}) is unavailable or unsupported.`,
      code: 'MODEL_NOT_FOUND',
    });
    return;
  }

  if (is503UnavailableError(error)) {
    res.setHeader('Retry-After', '10');
    res.status(503).json({
      error:
        'The Gemini AI service is temporarily experiencing high demand (503) even after automatic retries. Please try again in a few seconds.',
      code: 'AI_UNAVAILABLE',
    });
    return;
  }

  res.status(statusCode >= 400 && statusCode < 600 ? statusCode : 500).json({
    error: message,
    code: errObj.code || 'GEMINI_ERROR',
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB limit
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExt = ['.pdf', '.docx', '.txt'];
    if (!allowedExt.includes(ext)) {
      cb(new Error('Unsupported file format. Please upload a .pdf, .docx, or .txt resume.'));
      return;
    }
    cb(null, true);
  },
});

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '2mb' }));

  // Health & Capability status (never exposes secrets)
  app.get('/api/v1/health', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const aiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
    let modelAvailable: boolean | null = null;
    let fallbackModelAvailable: boolean | null = null;

    if (aiConfigured && req.query.verifyModel === 'true') {
      try {
        const ai = getGeminiClient();
        await ai.models.get({ model: GEMINI_MODEL });
        modelAvailable = true;
      } catch {
        modelAvailable = false;
      }
      try {
        const ai = getGeminiClient();
        await ai.models.get({ model: GEMINI_FALLBACK_MODEL });
        fallbackModelAvailable = true;
      } catch {
        fallbackModelAvailable = false;
      }
    }

    res.json({
      status: 'ok',
      service: 'CareerPilot AI Express Gateway',
      aiConfigured,
      model: GEMINI_MODEL,
      fallbackModel: GEMINI_FALLBACK_MODEL,
      modelAvailable,
      fallbackModelAvailable,
      persistenceMode: 'demo-local-storage',
    });
  });

  // Extract plain text from uploaded PDF, DOCX, or TXT resume
  app.post('/api/v1/resumes/extract', upload.single('resume'), async (req: Request, res: Response) => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'No resume file was uploaded.' });
        return;
      }

      const ext = path.extname(file.originalname).toLowerCase();
      let extractedText = '';

      if (ext === '.txt') {
        extractedText = file.buffer.toString('utf-8');
      } else if (ext === '.docx') {
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        extractedText = result.value || '';
      } else if (ext === '.pdf') {
        const { text } = await extractText(new Uint8Array(file.buffer), { mergePages: true });
        extractedText = Array.isArray(text) ? text.join('\n') : String(text || '');
      }

      const cleaned = extractedText.replace(/\r\n/g, '\n').trim();
      if (cleaned.length < 30) {
        res.status(422).json({
          error:
            'Could not extract sufficient readable text from this file. If it is a scanned image PDF, please paste your resume text directly.',
        });
        return;
      }

      res.json({
        fileName: file.originalname,
        characterCount: cleaned.length,
        extractedText: cleaned.slice(0, 40000),
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to parse uploaded resume.';
      res.status(400).json({ error: msg });
    }
  });

  // Analyze resume content with Gemini structured JSON
  app.post('/api/v1/resumes/analyze', async (req: Request, res: Response) => {
    try {
      const { resumeText, targetRole, fileName } = req.body as {
        resumeText?: string;
        targetRole?: string;
        fileName?: string;
      };

      if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 50) {
        res.status(400).json({
          error: 'Please provide at least 50 characters of resume text for a meaningful analysis.',
        });
        return;
      }

      const trimmedText = resumeText.trim().slice(0, 35000);
      const role = (targetRole || 'Full Stack Developer').slice(0, 120);
      const ai = getGeminiClient();

      const prompt = `You are a senior technical hiring manager and university career coach.
Evaluate the following student resume for the target role: "${role}".

Assess all 8 sections rigorously and honestly:
1. Career Objective
2. Technical Skills
3. Projects
4. Internships
5. Certifications
6. Education
7. Achievements
8. Formatting & Clarity

Important rules:
- Provide an estimated quality score (0-100) based on a transparent placement rubric. Never claim this is an official ATS score.
- Every sectionScores entry MUST use one of these exact section names: "Career Objective", "Technical Skills", "Projects", "Internships", "Certifications", "Education", "Achievements", "Formatting & Clarity".
- Provide 2-4 concrete before/after bullet point rewrites grounded in the candidate's actual projects or internships (or suggest a template rewrite if a section is empty).
- Keep feedback specific, constructive, and actionable for college placement preparation.

Resume Content:
"""
${trimmedText}
"""`;

      const response = await generateGeminiContentResilient(
        ai,
        '/api/v1/resumes/analyze',
        (model, isPrimary) => ({
          model,
          contents: prompt,
          config: {
            ...(isPrimary ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
            systemInstruction:
              'You are an expert technical recruiter and placement advisor returning strict structured JSON evaluations.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overallScore: { type: Type.INTEGER, description: 'Overall quality score from 0 to 100.' },
                rubricNote: {
                  type: Type.STRING,
                  description:
                    'Clear statement explaining this is an estimated quality review based on an 8-dimension placement rubric, not an official ATS score.',
                },
                sectionScores: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      section: { type: Type.STRING },
                      score: { type: Type.INTEGER },
                      status: { type: Type.STRING, description: 'One of: Strong, Moderate, Needs Work' },
                      feedback: { type: Type.STRING },
                    },
                    required: ['section', 'score', 'status', 'feedback'],
                  },
                },
                missingSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                improvementSuggestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                strongPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                weakPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                improvedBullets: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      original: { type: Type.STRING },
                      improved: { type: Type.STRING },
                      rationale: { type: Type.STRING },
                    },
                    required: ['original', 'improved', 'rationale'],
                  },
                },
              },
              required: [
                'overallScore',
                'rubricNote',
                'sectionScores',
                'missingSkills',
                'improvementSuggestions',
                'strongPoints',
                'weakPoints',
                'improvedBullets',
              ],
            },
          },
        })
      );

      const parsed = parseGeminiJson<Record<string, unknown>>(response.text, [
        'overallScore',
        'sectionScores',
        'missingSkills',
        'improvementSuggestions',
      ]);
      res.json({
        id: `res-${Date.now()}`,
        source: 'gemini',
        analyzedAt: new Date().toISOString(),
        targetRole: role,
        fileName: fileName || 'Pasted Resume',
        ...parsed,
      });
    } catch (error) {
      handleGeminiError(error, res, '/api/v1/resumes/analyze');
    }
  });

  // AI Skill Gap Deep Analysis
  app.post('/api/v1/skills/analyze', async (req: Request, res: Response) => {
    try {
      const { targetRole, currentSkills, missingSkills } = req.body as {
        targetRole?: string;
        currentSkills?: Array<{ name: string; level: string }>;
        missingSkills?: string[];
      };

      if (!targetRole) {
        res.status(400).json({ error: 'targetRole is required.' });
        return;
      }

      const ai = getGeminiClient();
      const skillsSummary = (currentSkills || []).map((s) => `${s.name} (${s.level})`).join(', ') || 'None listed';
      const missingSummary = (missingSkills || []).join(', ') || 'None identified';

      const prompt = `Analyze the skill gap for a college student targeting the role: "${targetRole}".
Current Skills: ${skillsSummary}
Missing or Below-Target Skills: ${missingSummary}

Provide a prioritized study sequence, realistic learning effort in hours, and concrete action plans.`;

      const response = await generateGeminiContentResilient(
        ai,
        '/api/v1/skills/analyze',
        (model, isPrimary) => ({
          model,
          contents: prompt,
          config: {
            ...(isPrimary ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                readinessScore: { type: Type.INTEGER },
                studySequence: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      skill: { type: Type.STRING },
                      priority: { type: Type.STRING, description: 'High, Medium, or Low' },
                      estimatedHours: { type: Type.INTEGER },
                      actionPlan: { type: Type.STRING },
                      recommendedResource: { type: Type.STRING },
                    },
                    required: ['skill', 'priority', 'estimatedHours', 'actionPlan', 'recommendedResource'],
                  },
                },
              },
              required: ['summary', 'readinessScore', 'studySequence'],
            },
          },
        })
      );

      const parsed = parseGeminiJson<Record<string, unknown>>(response.text, [
        'summary',
        'readinessScore',
        'studySequence',
      ]);
      res.json(parsed);
    } catch (error) {
      handleGeminiError(error, res, '/api/v1/skills/analyze');
    }
  });

  // Personalized Learning Roadmap Generation
  app.post('/api/v1/roadmaps/generate', async (req: Request, res: Response) => {
    try {
      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        res.status(400).json({
          error: 'Request body must be a JSON object.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      const { targetRole, currentSkills, missingSkills, weeksCount } = req.body as {
        targetRole?: unknown;
        currentSkills?: unknown;
        missingSkills?: unknown;
        weeksCount?: unknown;
      };

      if (typeof targetRole !== 'string' || targetRole.trim().length < 2 || targetRole.trim().length > 100) {
        res.status(400).json({
          error: 'Invalid targetRole. Please provide a valid role name between 2 and 100 characters.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      if (currentSkills !== undefined && !Array.isArray(currentSkills)) {
        res.status(400).json({
          error: 'currentSkills must be an array of skill names.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      if (missingSkills !== undefined && !Array.isArray(missingSkills)) {
        res.status(400).json({
          error: 'missingSkills must be an array of skill names.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      const isValidWeeksType =
        weeksCount === undefined ||
        typeof weeksCount === 'number' ||
        (typeof weeksCount === 'string' && weeksCount.trim() !== '');
      const parsedWeeks = weeksCount === undefined ? 4 : Number(weeksCount);
      if (!isValidWeeksType || !Number.isInteger(parsedWeeks) || parsedWeeks < 2 || parsedWeeks > 6) {
        res.status(400).json({
          error: 'weeksCount must be an integer between 2 and 6 weeks.',
          code: 'VALIDATION_ERROR',
        });
        return;
      }

      const cleanRole = targetRole.trim();
      const cleanCurrent = (Array.isArray(currentSkills) ? currentSkills : [])
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim())
        .slice(0, 30);
      const cleanMissing = (Array.isArray(missingSkills) ? missingSkills : [])
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim())
        .slice(0, 20);

      const ai = getGeminiClient();

      const prompt = `Create a structured ${parsedWeeks}-week placement preparation learning roadmap for a student targeting "${cleanRole}".
Current skills: ${cleanCurrent.join(', ') || 'Foundational programming'}
Skills to acquire/strengthen: ${cleanMissing.join(', ') || 'Core role skills'}

Keep descriptions concise and actionable. For each week (${parsedWeeks} weeks total), include:
- A clear weekly learning goal and focus area
- 2-3 concise topics to study
- 2 concise practical exercises
- 1-2 programming challenges
- One mini project
- 2 recommended resources
- 4 concrete actionable tasks (1 topic, 1 exercise, 1 challenge, 1 project) with realistic integer estimatedHours.`;

      const response = await generateGeminiContentResilient(
        ai,
        '/api/v1/roadmaps/generate',
        (model, isPrimary) => ({
          model,
          contents: prompt,
          config: {
            ...(isPrimary ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                weeks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      weekNumber: { type: Type.INTEGER },
                      goal: { type: Type.STRING },
                      focusArea: { type: Type.STRING },
                      topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                      practicalExercises: { type: Type.ARRAY, items: { type: Type.STRING } },
                      programmingChallenges: { type: Type.ARRAY, items: { type: Type.STRING } },
                      miniProject: { type: Type.STRING },
                      recommendedResources: { type: Type.ARRAY, items: { type: Type.STRING } },
                      tasks: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            type: { type: Type.STRING, description: 'topic, exercise, challenge, or project' },
                            estimatedHours: { type: Type.INTEGER },
                          },
                          required: ['title', 'type', 'estimatedHours'],
                        },
                      },
                    },
                    required: [
                      'weekNumber',
                      'goal',
                      'focusArea',
                      'topics',
                      'practicalExercises',
                      'programmingChallenges',
                      'miniProject',
                      'recommendedResources',
                      'tasks',
                    ],
                  },
                },
              },
              required: ['weeks'],
            },
          },
        })
      );

      const parsed = parseGeminiJson<{
        weeks: Array<{
          weekNumber: number;
          goal: string;
          focusArea: string;
          topics: string[];
          practicalExercises: string[];
          programmingChallenges: string[];
          miniProject: string;
          recommendedResources: string[];
          tasks: Array<{ title: string; type: 'topic' | 'exercise' | 'challenge' | 'project'; estimatedHours: number }>;
        }>;
      }>(response.text, ['weeks']);

      if (!Array.isArray(parsed.weeks) || parsed.weeks.length === 0) {
        res.status(502).json({
          error: 'Gemini returned an empty roadmap schedule. Please try again.',
          code: 'AI_EMPTY_ROADMAP',
        });
        return;
      }

      const timestamp = Date.now();
      const formattedWeeks = parsed.weeks.map((week, wIdx) => ({
        ...week,
        weekNumber: week.weekNumber || wIdx + 1,
        tasks: (week.tasks || []).map((t, tIdx) => ({
          id: `gen-${timestamp}-w${wIdx + 1}-t${tIdx + 1}`,
          title: t.title,
          type: (['topic', 'exercise', 'challenge', 'project'].includes(t.type) ? t.type : 'topic') as
            | 'topic'
            | 'exercise'
            | 'challenge'
            | 'project',
          estimatedHours: Number(t.estimatedHours) || 2,
          completed: false,
        })),
      }));

      res.json({
        id: `roadmap-${timestamp}`,
        targetRole: cleanRole,
        generatedAt: new Date().toISOString(),
        source: 'gemini',
        weeks: formattedWeeks,
      });
    } catch (error) {
      handleGeminiError(error, res, '/api/v1/roadmaps/generate');
    }
  });

  // Start AI Mock Interview: Generate questions
  app.post('/api/v1/interviews/start', async (req: Request, res: Response) => {
    try {
      const { category, difficulty, questionCount, targetRole } = req.body as {
        category?: string;
        difficulty?: string;
        questionCount?: number;
        targetRole?: string;
      };

      if (!category || !difficulty) {
        res.status(400).json({ error: 'Interview category and difficulty are required.' });
        return;
      }

      const count = Math.min(5, Math.max(2, Number(questionCount) || 3));
      const ai = getGeminiClient();

      const prompt = `Generate ${count} realistic placement interview questions.
Category: ${category}
Difficulty: ${difficulty}
Candidate Target Role: ${targetRole || 'Software Engineer'}

Requirements:
- Ask clear, practical interview questions suitable for campus/entry-level software engineering placements.
- For each question, specify its topic tag, 3-4 expectedConcepts that a strong answer should cover, and a short rubricFocus note.`;

      const response = await generateGeminiContentResilient(
        ai,
        '/api/v1/interviews/start',
        (model, isPrimary) => ({
          model,
          contents: prompt,
          config: {
            ...(isPrimary ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      topic: { type: Type.STRING },
                      expectedConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                      rubricFocus: { type: Type.STRING },
                    },
                    required: ['question', 'topic', 'expectedConcepts', 'rubricFocus'],
                  },
                },
              },
              required: ['questions'],
            },
          },
        })
      );

      const parsed = parseGeminiJson<{
        questions: Array<{
          question: string;
          topic: string;
          expectedConcepts: string[];
          rubricFocus: string;
        }>;
      }>(response.text, ['questions']);

      if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        res.status(502).json({ error: 'AI did not generate any interview questions. Please try again.' });
        return;
      }

      const sessionId = `session-${Date.now()}`;
      const questions = parsed.questions.map((q, idx) => ({
        id: `${sessionId}-q${idx + 1}`,
        ...q,
      }));

      res.json({
        sessionId,
        category,
        difficulty,
        questions,
      });
    } catch (error) {
      handleGeminiError(error, res, '/api/v1/interviews/start');
    }
  });

  // Evaluate Mock Interview Answer
  app.post('/api/v1/interviews/evaluate', async (req: Request, res: Response) => {
    try {
      const { category, difficulty, questionId, question, expectedConcepts, studentAnswer } = req.body as {
        category?: string;
        difficulty?: string;
        questionId?: string;
        question?: string;
        expectedConcepts?: string[];
        studentAnswer?: string;
      };

      if (!question || !studentAnswer || studentAnswer.trim().length < 10) {
        res.status(400).json({ error: 'Please write a complete answer (at least 10 characters) before submitting.' });
        return;
      }

      const ai = getGeminiClient();

      const prompt = `Evaluate this student's mock interview response using a transparent 4-part rubric (Technical Accuracy, Clarity, Depth, Structure, each 0-100).

Category: ${category || 'Technical Interview'}
Difficulty: ${difficulty || 'Intermediate'}
Question: ${question}
Expected Key Concepts: ${(expectedConcepts || []).join(', ')}

Student Answer:
"""
${studentAnswer.trim().slice(0, 6000)}
"""

Score fairly and constructively. If the answer is vague, irrelevant, or inaccurate, reflect that honestly in the score and explain what was missing.`;

      const response = await generateGeminiContentResilient(
        ai,
        '/api/v1/interviews/evaluate',
        (model, isPrimary) => ({
          model,
          contents: prompt,
          config: {
            ...(isPrimary ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.INTEGER },
                rubricBreakdown: {
                  type: Type.OBJECT,
                  properties: {
                    technicalAccuracy: { type: Type.INTEGER },
                    clarity: { type: Type.INTEGER },
                    depth: { type: Type.INTEGER },
                    structure: { type: Type.INTEGER },
                  },
                  required: ['technicalAccuracy', 'clarity', 'depth', 'structure'],
                },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
                idealAnswerOutline: { type: Type.STRING },
                feedbackSummary: { type: Type.STRING },
              },
              required: [
                'score',
                'rubricBreakdown',
                'strengths',
                'improvements',
                'idealAnswerOutline',
                'feedbackSummary',
              ],
            },
          },
        })
      );

      const parsed = parseGeminiJson<Record<string, unknown>>(response.text, [
        'score',
        'rubricBreakdown',
        'strengths',
        'improvements',
        'feedbackSummary',
      ]);
      res.json({
        questionId: questionId || `q-${Date.now()}`,
        question,
        studentAnswer: studentAnswer.trim(),
        ...parsed,
      });
    } catch (error) {
      handleGeminiError(error, res, '/api/v1/interviews/evaluate');
    }
  });

  // GET /api/v1/dashboard (Demo baseline summary; swap to PostgreSQL aggregation in Spring Boot)
  app.get('/api/v1/dashboard', (req: Request, res: Response) => {
    const preferredRole = typeof req.query.preferredRole === 'string' ? req.query.preferredRole : INITIAL_PROFILE.preferredRole;
    res.json({
      mode: 'demo-baseline-plus-browser-storage',
      preferredRole,
      recentActivities: INITIAL_ACTIVITIES,
    });
  });

  // GET /api/v1/jobs (Sample placement listings served from Express; swap to PostgreSQL in Spring Boot)
  app.get('/api/v1/jobs', (_req: Request, res: Response) => {
    res.json({
      isDemoDataset: true,
      jobs: SAMPLE_JOBS,
    });
  });

  // POST /api/v1/jobs/match (Server-side job matching & filtering engine)
  app.post('/api/v1/jobs/match', (req: Request, res: Response) => {
    const { skills, targetRole, category, query } = req.body as {
      skills?: StudentSkill[];
      targetRole?: string;
      category?: string;
      query?: string;
    };

    if (!Array.isArray(skills)) {
      res.status(400).json({ error: 'skills must be an array of { name, level } objects.' });
      return;
    }

    const sanitizedSkills: StudentSkill[] = skills
      .filter((s) => s && typeof s.name === 'string' && s.name.trim().length > 0)
      .map((s) => ({
        name: s.name.trim(),
        level: s.level === 'Beginner' || s.level === 'Advanced' ? s.level : 'Intermediate',
      }));

    let matches = calculateJobMatches(SAMPLE_JOBS, sanitizedSkills);

    if (targetRole && targetRole !== 'All') {
      matches = matches.filter((j) => j.targetRole === targetRole);
    }
    if (category && category !== 'All') {
      matches = matches.filter((j) => j.category === category);
    }
    if (query && query.trim().length > 0) {
      const q = query.trim().toLowerCase();
      matches = matches.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q) ||
          j.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    }

    res.json({
      isDemoDataset: true,
      matches,
    });
  });

  // GET /api/v1/progress (Demo progress telemetry; swap to PostgreSQL in Spring Boot)
  app.get('/api/v1/progress', (_req: Request, res: Response) => {
    res.json({
      mode: 'demo-baseline-plus-browser-storage',
      synced: true,
      weeklyActivity: INITIAL_WEEKLY_ACTIVITY,
    });
  });

  // Multer & Express JSON error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(400).json({ error: err.message || 'Bad Request' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerPilot AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerPilot AI server:', err);
  process.exit(1);
});
