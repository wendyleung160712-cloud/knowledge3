export type StageId = 'g3' | 'g7';

export type RouteState =
  | { name: 'home' }
  | { name: 'stage'; stageId: StageId }
  | { name: 'diagnose'; stageId: StageId }
  | { name: 'vocab'; stageId: StageId }
  | { name: 'archive'; stageId: StageId };

export interface StageMeta {
  id: string;
  label: string;
  coreGrade: number;
  nextGrade: number;
  topicCount: number;
  coreCount: number;
  ancestorCount: number;
  depCount: number;
  questionCount: number;
  pavingEdgeCount: number;
  subjects: string[];
  source: string;
  license: string;
}

export interface Topic {
  id: string;
  name: string;
  subject: string;
  domain: string;
  grade: number;
  semester: string;
  chapter: string;
  description: string;
  mastery_criteria: string[];
  isCore: boolean;
  pavesToNext: { id: string; name: string; grade: number }[];
}

export interface Dependency {
  topicId: string;
  prerequisiteId: string;
  strength?: string;
  reason?: string;
}

export interface QuestionChoice {
  key: string;
  text: string;
}

export interface Question {
  id: string;
  topicId: string;
  difficulty: 'basic' | 'standard' | 'advanced' | 'challenge' | string;
  type: 'numeric' | 'choice' | 'short' | 'self' | string;
  prompt: string;
  answer: string;
  explanation?: string;
  choices?: QuestionChoice[];
  accept?: string[];
  figure?: string;
  hideChoiceText?: boolean;
}

export interface StagePack {
  meta: StageMeta;
  topics: Topic[];
  dependencies: Dependency[];
  questions: Question[];
}

export type VocabMode = 'en2zh' | 'zh2en' | 'spell';

export interface VocabWord {
  id: string;
  word: string;
  meaning: string;
  ipa?: string;
  pos?: string;
  unit: number;
  stageId: StageId;
}

export interface DiagnoseWeakPoint {
  topicId: string;
  name: string;
  grade: number;
  subject: string;
  reason: string;
}

export interface DiagnoseResult {
  targetId: string;
  targetName: string;
  finishedAt: string;
  weakPoints: DiagnoseWeakPoint[];
  path: { topicId: string; name: string; grade: number; outcome: 'pass' | 'fail' | 'root' }[];
  wrongQuestionIds: string[];
}

export interface VocabAttempt {
  wordId: string;
  ok: boolean;
  at: string;
}

export interface ArchiveState {
  diagnoseHistory: DiagnoseResult[];
  wrongBook: { questionId: string; topicId: string; prompt: string; answer: string; at: string }[];
  vocab: {
    missedIds: string[];
    masteredIds: string[];
    dailyGoal: number;
    todayCount: number;
    todayKey: string;
    roundSize: 5 | 10 | 15;
    /** 近段答题记录，用来画记忆曲线 */
    attempts: VocabAttempt[];
    operatorName: string;
  };
}
