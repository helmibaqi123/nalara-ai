import type { SessionStatus } from "@/components/types";

export type HistoryFilter = "all" | "completed" | "unfinished";

export type HistorySessionItem = {
  id: string;
  status: SessionStatus;
  eventTypeId: string;
  eventTypeLabel: string;
  roleLabel: string;
  themeLabel: string;
  createdAt: string;
  totalScore: number | null;
  stageLabel: string;
  qaAnsweredCount?: number;
  qaTargetCount?: number;
};
