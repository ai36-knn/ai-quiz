// Runtime sentinel so the module is never empty after esbuild strips interfaces
export const __types = true;

export interface Question {
  id: string;
  order: number;
  type: 'multiple' | 'short';
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface QuizSettings {
  questionCount: number;
  difficulty: 'easy' | 'medium' | 'hard';
  questionType: 'multiple' | 'short' | 'mixed';
  timerSeconds: number;
  retryLimit: number | null;
}

export interface QuizSet {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'active' | 'closed';
  settings: QuizSettings;
  accessCode: string;
  createdAt: Date;
  startDate: Date | null;
  endDate: Date | null;
}

export interface SubmissionAnswer {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  timeSpentMs: number;
}

export interface Submission {
  id: string;
  nickname: string;
  department: string | null;
  score: number;
  totalQuestions: number;
  totalTimeMs: number;
  submittedAt: Date;
  answers: SubmissionAnswer[];
}

export interface LeaderboardEntry {
  rank: number;
  nickname: string;
  department: string | null;
  score: number;
  totalTimeMs: number;
  submittedAt: Date;
}

export interface QuizResult {
  questionId: string;
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
}
