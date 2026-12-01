export type ThemeMode = 'light' | 'dark';

export type TargetRole =
  | 'Java Developer'
  | 'Full Stack Developer'
  | 'AI-Enabled Software Engineer'
  | 'Python Developer'
  | 'Data Analyst';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface StudentSkill {
  name: string;
  level: SkillLevel;
}

export interface StudentProfile {
  fullName: string;
  email: string;
  collegeName: string;
  degree: string;
  department: string;
  graduationYear: number;
  cgpa: number;
  technicalSkills: StudentSkill[];
  preferredRole: TargetRole;
  careerInterests: string[];
  avatarUrl: string;
}

export interface ResumeSectionFeedback {
  section:
    | 'Career Objective'
    | 'Technical Skills'
    | 'Projects'
    | 'Internships'
    | 'Certifications'
    | 'Education'
    | 'Achievements'
    | 'Formatting & Clarity';
  score: number;
  status: 'Strong' | 'Moderate' | 'Needs Work';
  feedback: string;
}

export interface ImprovedBullet {
  original: string;
  improved: string;
  rationale: string;
}

export interface ResumeAnalysisResult {
  id: string;
  source?: 'demo' | 'gemini';
  analyzedAt: string;
  targetRole: string;
  fileName: string;
  overallScore: number;
  rubricNote: string;
  sectionScores: ResumeSectionFeedback[];
  missingSkills: string[];
  improvementSuggestions: string[];
  strongPoints: string[];
  weakPoints: string[];
  improvedBullets: ImprovedBullet[];
}

export type JobCategory = 'Backend' | 'Full Stack' | 'AI / ML' | 'Data';

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  category: JobCategory;
  targetRole: TargetRole;
  experienceRequired: string;
  compensationRange: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  description: string;
  applicationLinkLabel: string;
  isDemoListing: boolean;
}

export interface JobMatchResult extends JobListing {
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  eligibilityRecommendations: string[];
}

export interface RoleSkillRequirement {
  skill: string;
  requiredLevel: SkillLevel;
  priority: 'High' | 'Medium' | 'Low';
  estimatedHours: number;
  resourceTitle: string;
  resourcePlatform: string;
}

export interface SkillGapItem {
  skill: string;
  currentLevel: SkillLevel | 'Missing';
  requiredLevel: SkillLevel;
  priority: 'High' | 'Medium' | 'Low';
  estimatedHours: number;
  resourceTitle: string;
  resourcePlatform: string;
  status: 'Met' | 'Upgrade Needed' | 'Missing';
}

export interface AISkillGapInsights {
  summary: string;
  readinessScore: number;
  studySequence: Array<{
    skill: string;
    priority: 'High' | 'Medium' | 'Low';
    estimatedHours: number;
    actionPlan: string;
    recommendedResource: string;
  }>;
}

export interface RoadmapTask {
  id: string;
  title: string;
  type: 'topic' | 'exercise' | 'challenge' | 'project';
  estimatedHours: number;
  completed: boolean;
}

export interface RoadmapWeek {
  weekNumber: number;
  goal: string;
  focusArea: string;
  topics: string[];
  practicalExercises: string[];
  programmingChallenges: string[];
  miniProject: string;
  recommendedResources: string[];
  tasks: RoadmapTask[];
}

export interface LearningRoadmap {
  id: string;
  targetRole: TargetRole;
  generatedAt: string;
  source: 'default' | 'gemini';
  weeks: RoadmapWeek[];
}

export type InterviewCategory =
  | 'Java technical interview'
  | 'Python technical interview'
  | 'SQL interview'
  | 'OOP concepts'
  | 'Data Structures and Algorithms'
  | 'HR interview';

export type InterviewDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface InterviewQuestion {
  id: string;
  question: string;
  topic: string;
  expectedConcepts: string[];
  rubricFocus: string;
}

export interface InterviewRubricBreakdown {
  technicalAccuracy: number;
  clarity: number;
  depth: number;
  structure: number;
}

export interface InterviewAnswerEvaluation {
  questionId: string;
  question: string;
  studentAnswer: string;
  score: number;
  rubricBreakdown: InterviewRubricBreakdown;
  strengths: string[];
  improvements: string[];
  idealAnswerOutline: string;
  feedbackSummary: string;
}

export interface InterviewSessionRecord {
  id: string;
  source?: 'demo' | 'gemini';
  date: string;
  category: InterviewCategory;
  difficulty: InterviewDifficulty;
  overallScore: number;
  evaluations: InterviewAnswerEvaluation[];
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  module: 'resume' | 'roadmap' | 'interview' | 'jobs' | 'profile';
  read: boolean;
}

export interface WeeklyActivityPoint {
  week: string;
  hoursStudied: number;
  tasksCompleted: number;
  practiceScore: number;
}
