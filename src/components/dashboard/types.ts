import type { SessionStatus } from "@/components/types";

export type DashboardSessionItem = {
  id: string;
  status: SessionStatus;
  eventTypeId: string;
  eventTypeLabel: string;
  roleLabel: string;
  themeLabel: string;
  createdAt: string;
  totalScore: number | null;
  contentVersion: string;
};

export type ResumableSession = {
  id: string;
  status: SessionStatus;
  stageLabel: string;
  createdAt: string;
  qaAnsweredCount?: number;
  qaTargetCount?: number;
};

export type LatestScoreData = {
  sessionId: string;
  score: number;
  roleLabel: string;
  themeLabel: string;
  eventTypeLabel: string;
  createdAt: string;
  deltaFromPrevious: number | null;
};

export type QuotaData = {
  usedLast24h: number;
  dailyLimit: number;
  resetsAt: string | null;
};

export type ImprovementAspect = {
  aspectId: string;
  label: string;
  score: number;
  isEstimate: boolean;
};

export type DashboardData = {
  displayName: string | null;
  quota: QuotaData;
  resumableSession: ResumableSession | null;
  latestScore: LatestScoreData | null;
  improvementAspects: ImprovementAspect[];
  recentSessions: DashboardSessionItem[];
  hasAnySession: boolean;
};
