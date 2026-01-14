export interface Skill {
  name: string;
  level: number; // 0 to 100
  required?: number;
}

export interface ResumeCorrection {
  section: string;
  issue: string;
  suggestion: string;
  impact: 'High' | 'Medium' | 'Low';
}

export interface JobMatch {
  title: string;
  company: string;
  matchPercentage: number;
  missingSkills: string[];
  description: string;
  location: string;
  suitabilityReason: string;
}

export interface ScoreCriterion {
  label: string;
  score: number;
  weight: number;
}

export interface ATSAnalysis {
  overallScore: number;
  readability: number;
  keywordOptimization: number;
  formatting: number;
  suggestions: string[];
  topSkills: Skill[];
  matchedKeywords: string[];
  missingKeywords: string[];
  criteriaBreakdown: ScoreCriterion[];
}

export interface SkillGapData {
  skill: string;
  current: number;
  required: number;
}

export interface IdealAnswerBlueprint {
  interviewerGoal: string;
  recommendedFramework: string;
  keyPoints: string[];
  sampleAnswer: string;
}

export interface AnalysisResult {
  ats: ATSAnalysis;
  skillGaps: SkillGapData[];
  jobMatches: JobMatch[];
  resumeCorrections: ResumeCorrection[];
  insights: string;
  suggestedTargetRole: string;
}

export interface InterviewFeedback {
  score: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  sampleAnswer: string;
}

export enum AppSection {
  DASHBOARD = 'DASHBOARD',
  ANALYSIS = 'ANALYSIS',
  INTERVIEW = 'INTERVIEW',
  JOBS = 'JOBS'
}