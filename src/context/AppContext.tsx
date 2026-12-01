import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityItem,
  InterviewSessionRecord,
  LearningRoadmap,
  ResumeAnalysisResult,
  StudentProfile,
  ThemeMode,
  WeeklyActivityPoint,
} from '../types';
import {
  INITIAL_ACTIVITIES,
  INITIAL_INTERVIEW_HISTORY,
  INITIAL_PROFILE,
  INITIAL_RESUME_HISTORY,
  INITIAL_ROADMAP,
  INITIAL_WEEKLY_ACTIVITY,
  SAMPLE_JOBS,
} from '../data/sampleData';
import { calculateJobMatches, calculateRoadmapCompletion, calculateSkillGap } from '../utils/careerMath';
import { careerPilotApi } from '../services/apiClient';

const STORAGE_KEY = 'careerpilot_demo_state_v2';
const REMEMBER_EMAIL_KEY = 'careerpilot_remembered_email';

interface PersistedState {
  theme: ThemeMode;
  profile: StudentProfile;
  resumeHistory: ResumeAnalysisResult[];
  roadmap: LearningRoadmap;
  interviewHistory: InterviewSessionRecord[];
  savedJobIds: string[];
  activities: ActivityItem[];
  weeklyActivity: WeeklyActivityPoint[];
}

interface RegisterAccountPayload {
  fullName: string;
  email: string;
  collegeName: string;
  department: string;
  graduationYear: number;
}

interface AppContextValue extends PersistedState {
  aiConfigured: boolean | null;
  isAuthenticated: boolean;
  rememberedEmail: string;
  loginAccount: (payload: { email: string; rememberMe: boolean }) => void;
  registerAccount: (payload: RegisterAccountPayload) => void;
  logoutAccount: () => void;
  toggleTheme: () => void;
  updateProfile: (next: StudentProfile) => void;
  addResumeAnalysis: (analysis: ResumeAnalysisResult) => void;
  setRoadmap: (roadmap: LearningRoadmap) => void;
  toggleRoadmapTask: (weekNumber: number, taskId: string) => void;
  addInterviewSession: (session: InterviewSessionRecord) => void;
  toggleSavedJob: (jobId: string) => void;
  markAllActivitiesRead: () => void;
  resetDemoData: () => void;
  metrics: {
    latestResumeScore: number;
    topJobMatchPercentage: number;
    avgJobMatchPercentage: number;
    skillsCompletionPercentage: number;
    roadmapCompletionPercentage: number;
    completedRoadmapTasks: number;
    totalRoadmapTasks: number;
    mockInterviewAverage: number;
    unreadNotifications: number;
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        profile: parsed.profile || INITIAL_PROFILE,
        resumeHistory:
          Array.isArray(parsed.resumeHistory) && parsed.resumeHistory.length > 0
            ? parsed.resumeHistory
            : INITIAL_RESUME_HISTORY,
        roadmap: parsed.roadmap || INITIAL_ROADMAP,
        interviewHistory:
          Array.isArray(parsed.interviewHistory) && parsed.interviewHistory.length > 0
            ? parsed.interviewHistory
            : INITIAL_INTERVIEW_HISTORY,
        savedJobIds: Array.isArray(parsed.savedJobIds) ? parsed.savedJobIds : ['job-1', 'job-6'],
        activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_ACTIVITIES,
        weeklyActivity:
          Array.isArray(parsed.weeklyActivity) && parsed.weeklyActivity.length > 0
            ? parsed.weeklyActivity
            : INITIAL_WEEKLY_ACTIVITY,
      };
    }
  } catch {
    // Fall back to default demo state if localStorage is unavailable or corrupt
  }

  return {
    theme: 'light',
    profile: INITIAL_PROFILE,
    resumeHistory: INITIAL_RESUME_HISTORY,
    roadmap: INITIAL_ROADMAP,
    interviewHistory: INITIAL_INTERVIEW_HISTORY,
    savedJobIds: ['job-1', 'job-6'],
    activities: INITIAL_ACTIVITIES,
    weeklyActivity: INITIAL_WEEKLY_ACTIVITY,
  };
}

const AppContext = createContext<AppContextValue | null>(null);

function loadRememberedEmail(): string {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [rememberedEmail, setRememberedEmail] = useState<string>(loadRememberedEmail);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [state]);

  useEffect(() => {
    careerPilotApi
      .getHealth()
      .then((res) => setAiConfigured(res.aiConfigured))
      .catch(() => setAiConfigured(false));
  }, []);

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  };

  const loginAccount = ({ email, rememberMe }: { email: string; rememberMe: boolean }) => {
    const cleanEmail = email.trim();
    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, cleanEmail);
        setRememberedEmail(cleanEmail);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
        setRememberedEmail('');
      }
    } catch {
      // Ignore storage errors
    }

    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        email: cleanEmail,
      },
      activities: [
        {
          id: `act-${Date.now()}`,
          title: 'Signed in to CareerPilot AI',
          detail: `Active workspace session started for ${cleanEmail} (Demo UI session).`,
          timestamp: new Date().toISOString(),
          module: 'profile' as const,
          read: false,
        },
        ...prev.activities,
      ].slice(0, 20),
    }));
    setIsAuthenticated(true);
  };

  const registerAccount = ({
    fullName,
    email,
    collegeName,
    department,
    graduationYear,
  }: RegisterAccountPayload) => {
    const cleanEmail = email.trim();
    const cleanName = fullName.trim();
    const cleanCollege = collegeName.trim();
    const cleanDept = department.trim();

    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        fullName: cleanName,
        email: cleanEmail,
        collegeName: cleanCollege,
        department: cleanDept,
        graduationYear,
      },
      activities: [
        {
          id: `act-${Date.now()}`,
          title: 'Student account registered',
          detail: `${cleanName} (${cleanCollege}, Class of ${graduationYear}) joined CareerPilot AI.`,
          timestamp: new Date().toISOString(),
          module: 'profile' as const,
          read: false,
        },
        ...prev.activities,
      ].slice(0, 20),
    }));
    setIsAuthenticated(true);
  };

  const logoutAccount = () => {
    setIsAuthenticated(false);
  };

  const updateProfile = (next: StudentProfile) => {
    setState((prev) => ({
      ...prev,
      profile: next,
      activities: [
        {
          id: `act-${Date.now()}`,
          title: 'Student profile updated',
          detail: `Updated target role to ${next.preferredRole} with ${next.technicalSkills.length} listed skills.`,
          timestamp: new Date().toISOString(),
          module: 'profile' as const,
          read: false,
        },
        ...prev.activities,
      ].slice(0, 20),
    }));
  };

  const addResumeAnalysis = (analysis: ResumeAnalysisResult) => {
    setState((prev) => ({
      ...prev,
      resumeHistory: [...prev.resumeHistory, analysis],
      activities: [
        {
          id: `act-${Date.now()}`,
          title: 'AI Resume Analysis completed',
          detail: `${analysis.fileName} scored ${analysis.overallScore}/100 for ${analysis.targetRole}.`,
          timestamp: new Date().toISOString(),
          module: 'resume' as const,
          read: false,
        },
        ...prev.activities,
      ].slice(0, 20),
    }));
  };

  const setRoadmap = (roadmap: LearningRoadmap) => {
    setState((prev) => ({
      ...prev,
      roadmap,
      activities: [
        {
          id: `act-${Date.now()}`,
          title: 'Personalized learning roadmap generated',
          detail: `${roadmap.weeks.length}-week roadmap created for ${roadmap.targetRole}.`,
          timestamp: new Date().toISOString(),
          module: 'roadmap' as const,
          read: false,
        },
        ...prev.activities,
      ].slice(0, 20),
    }));
  };

  const toggleRoadmapTask = (weekNumber: number, taskId: string) => {
    setState((prev) => {
      let toggledTitle = '';
      let nowCompleted = false;

      const updatedWeeks = prev.roadmap.weeks.map((week) => {
        if (week.weekNumber !== weekNumber) return week;
        return {
          ...week,
          tasks: week.tasks.map((task) => {
            if (task.id !== taskId) return task;
            toggledTitle = task.title;
            nowCompleted = !task.completed;
            return { ...task, completed: nowCompleted };
          }),
        };
      });

      const updatedWeekly = prev.weeklyActivity.map((pt, idx) => {
        if (idx !== prev.weeklyActivity.length - 1) return pt;
        return {
          ...pt,
          tasksCompleted: Math.max(0, pt.tasksCompleted + (nowCompleted ? 1 : -1)),
          hoursStudied: Math.max(1, Number((pt.hoursStudied + (nowCompleted ? 1.5 : -1.5)).toFixed(1))),
        };
      });

      const newActivities =
        nowCompleted && toggledTitle
          ? [
              {
                id: `act-${Date.now()}`,
                title: 'Learning task completed',
                detail: `Week ${weekNumber}: ${toggledTitle}`,
                timestamp: new Date().toISOString(),
                module: 'roadmap' as const,
                read: false,
              },
              ...prev.activities,
            ].slice(0, 20)
          : prev.activities;

      return {
        ...prev,
        roadmap: { ...prev.roadmap, weeks: updatedWeeks },
        weeklyActivity: updatedWeekly,
        activities: newActivities,
      };
    });
  };

  const addInterviewSession = (session: InterviewSessionRecord) => {
    setState((prev) => {
      const updatedWeekly = prev.weeklyActivity.map((pt, idx) => {
        if (idx !== prev.weeklyActivity.length - 1) return pt;
        return {
          ...pt,
          practiceScore: Math.round((pt.practiceScore + session.overallScore) / 2),
        };
      });

      return {
        ...prev,
        interviewHistory: [...prev.interviewHistory, session],
        weeklyActivity: updatedWeekly,
        activities: [
          {
            id: `act-${Date.now()}`,
            title: `${session.category} completed`,
            detail: `Scored ${session.overallScore}/100 (${session.difficulty} difficulty).`,
            timestamp: new Date().toISOString(),
            module: 'interview' as const,
            read: false,
          },
          ...prev.activities,
        ].slice(0, 20),
      };
    });
  };

  const toggleSavedJob = (jobId: string) => {
    setState((prev) => {
      const exists = prev.savedJobIds.includes(jobId);
      const savedJobIds = exists
        ? prev.savedJobIds.filter((id) => id !== jobId)
        : [...prev.savedJobIds, jobId];
      return { ...prev, savedJobIds };
    });
  };

  const markAllActivitiesRead = () => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => ({ ...a, read: true })),
    }));
  };

  const resetDemoData = () => {
    const fresh: PersistedState = {
      theme: state.theme,
      profile: INITIAL_PROFILE,
      resumeHistory: INITIAL_RESUME_HISTORY,
      roadmap: INITIAL_ROADMAP,
      interviewHistory: INITIAL_INTERVIEW_HISTORY,
      savedJobIds: ['job-1', 'job-6'],
      activities: INITIAL_ACTIVITIES,
      weeklyActivity: INITIAL_WEEKLY_ACTIVITY,
    };
    setState(fresh);
  };

  const metrics = useMemo(() => {
    const latestResumeScore =
      state.resumeHistory.length > 0
        ? state.resumeHistory[state.resumeHistory.length - 1].overallScore
        : 0;

    const jobMatches = calculateJobMatches(SAMPLE_JOBS, state.profile.technicalSkills);
    const roleJobs = jobMatches.filter((j) => j.targetRole === state.profile.preferredRole);
    const topJobMatchPercentage =
      roleJobs.length > 0
        ? roleJobs[0].matchPercentage
        : jobMatches.length > 0
          ? jobMatches[0].matchPercentage
          : 0;
    const avgJobMatchPercentage =
      jobMatches.length > 0
        ? Math.round(jobMatches.reduce((acc, j) => acc + j.matchPercentage, 0) / jobMatches.length)
        : 0;

    const skillGap = calculateSkillGap(state.profile.preferredRole, state.profile.technicalSkills);
    const roadmapStats = calculateRoadmapCompletion(state.roadmap);

    const mockInterviewAverage =
      state.interviewHistory.length > 0
        ? Math.round(
            state.interviewHistory.reduce((sum, s) => sum + s.overallScore, 0) /
              state.interviewHistory.length
          )
        : 0;

    const unreadNotifications = state.activities.filter((a) => !a.read).length;

    return {
      latestResumeScore,
      topJobMatchPercentage,
      avgJobMatchPercentage,
      skillsCompletionPercentage: skillGap.coveragePercentage,
      roadmapCompletionPercentage: roadmapStats.percentage,
      completedRoadmapTasks: roadmapStats.completedTasks,
      totalRoadmapTasks: roadmapStats.totalTasks,
      mockInterviewAverage,
      unreadNotifications,
    };
  }, [state]);

  return (
    <AppContext.Provider
      value={{
        ...state,
        aiConfigured,
        isAuthenticated,
        rememberedEmail,
        loginAccount,
        registerAccount,
        logoutAccount,
        toggleTheme,
        updateProfile,
        addResumeAnalysis,
        setRoadmap,
        toggleRoadmapTask,
        addInterviewSession,
        toggleSavedJob,
        markAllActivitiesRead,
        resetDemoData,
        metrics,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
