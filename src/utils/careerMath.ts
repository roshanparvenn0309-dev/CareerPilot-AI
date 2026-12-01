import {
  JobListing,
  JobMatchResult,
  LearningRoadmap,
  RoleSkillRequirement,
  SkillGapItem,
  SkillLevel,
  StudentSkill,
  TargetRole,
} from '../types';
import { ROLE_SKILL_MATRICES } from '../data/sampleData';

const LEVEL_WEIGHT: Record<SkillLevel, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

export function normalizeSkillName(skill: string): string {
  return skill.trim().toLowerCase();
}

export function calculateJobMatches(
  jobs: JobListing[],
  studentSkills: StudentSkill[]
): JobMatchResult[] {
  const ownedMap = new Map<string, StudentSkill>();
  studentSkills.forEach((s) => ownedMap.set(normalizeSkillName(s.name), s));

  return jobs
    .map((job) => {
      const matchedSkills: string[] = [];
      const missingSkills: string[] = [];

      job.requiredSkills.forEach((reqSkill) => {
        const key = normalizeSkillName(reqSkill);
        // Handle slight synonyms gracefully
        const found =
          ownedMap.has(key) ||
          (key === 'oop' && ownedMap.has('java')) ||
          (key === 'testing' && (ownedMap.has('junit') || ownedMap.has('pytest') || ownedMap.has('vitest')));

        if (found) {
          matchedSkills.push(reqSkill);
        } else {
          missingSkills.push(reqSkill);
        }
      });

      const matchPercentage =
        job.requiredSkills.length === 0
          ? 100
          : Math.round((matchedSkills.length / job.requiredSkills.length) * 100);

      const eligibilityRecommendations: string[] = [];
      if (missingSkills.length > 0) {
        eligibilityRecommendations.push(
          `Prioritize learning ${missingSkills.slice(0, 2).join(' and ')} to raise eligibility above ${Math.min(95, matchPercentage + 25)}%.`
        );
      }
      if (job.niceToHaveSkills.length > 0) {
        const missingNice = job.niceToHaveSkills.filter((n) => !ownedMap.has(normalizeSkillName(n)));
        if (missingNice.length > 0) {
          eligibilityRecommendations.push(
            `Stand out from peer applicants by adding ${missingNice[0]} to one portfolio project.`
          );
        }
      }
      if (eligibilityRecommendations.length === 0) {
        eligibilityRecommendations.push(
          'Your core skill stack covers all primary requirements. Focus on timed mock interviews and project benchmarks.'
        );
      }

      return {
        ...job,
        matchPercentage,
        matchedSkills,
        missingSkills,
        eligibilityRecommendations,
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage);
}

export function calculateSkillGap(
  targetRole: TargetRole,
  studentSkills: StudentSkill[]
): {
  items: SkillGapItem[];
  coveragePercentage: number;
  totalMissingHours: number;
} {
  const matrix: RoleSkillRequirement[] = ROLE_SKILL_MATRICES[targetRole] ?? [];
  const ownedMap = new Map<string, StudentSkill>();
  studentSkills.forEach((s) => ownedMap.set(normalizeSkillName(s.name), s));

  let earnedPoints = 0;
  let maxPoints = 0;
  let totalMissingHours = 0;

  const items: SkillGapItem[] = matrix.map((req) => {
    const owned = ownedMap.get(normalizeSkillName(req.skill));
    const reqWeight = LEVEL_WEIGHT[req.requiredLevel];
    maxPoints += reqWeight;

    if (!owned) {
      totalMissingHours += req.estimatedHours;
      return {
        skill: req.skill,
        currentLevel: 'Missing',
        requiredLevel: req.requiredLevel,
        priority: req.priority,
        estimatedHours: req.estimatedHours,
        resourceTitle: req.resourceTitle,
        resourcePlatform: req.resourcePlatform,
        status: 'Missing',
      };
    }

    const curWeight = LEVEL_WEIGHT[owned.level];
    earnedPoints += Math.min(curWeight, reqWeight);

    if (curWeight < reqWeight) {
      const partialHours = Math.max(4, Math.round(req.estimatedHours * 0.5));
      totalMissingHours += partialHours;
      return {
        skill: req.skill,
        currentLevel: owned.level,
        requiredLevel: req.requiredLevel,
        priority: req.priority,
        estimatedHours: partialHours,
        resourceTitle: req.resourceTitle,
        resourcePlatform: req.resourcePlatform,
        status: 'Upgrade Needed',
      };
    }

    return {
      skill: req.skill,
      currentLevel: owned.level,
      requiredLevel: req.requiredLevel,
      priority: req.priority,
      estimatedHours: 0,
      resourceTitle: req.resourceTitle,
      resourcePlatform: req.resourcePlatform,
      status: 'Met',
    };
  });

  const coveragePercentage = maxPoints === 0 ? 0 : Math.round((earnedPoints / maxPoints) * 100);

  return {
    items,
    coveragePercentage,
    totalMissingHours,
  };
}

export function calculateRoadmapCompletion(roadmap: LearningRoadmap): {
  completedTasks: number;
  totalTasks: number;
  percentage: number;
} {
  let completedTasks = 0;
  let totalTasks = 0;
  roadmap.weeks.forEach((week) => {
    week.tasks.forEach((task) => {
      totalTasks += 1;
      if (task.completed) completedTasks += 1;
    });
  });

  return {
    completedTasks,
    totalTasks,
    percentage: totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100),
  };
}

export function skillLevelToScore(level: SkillLevel | 'Missing'): number {
  if (level === 'Missing') return 0;
  if (level === 'Beginner') return 38;
  if (level === 'Intermediate') return 72;
  return 95;
}
