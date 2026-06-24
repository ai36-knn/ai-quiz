import { create } from 'zustand';
import type { Question, QuizSet, Submission, LeaderboardEntry, QuizResult } from '../types';

interface ParticipantSession {
  nickname: string;
  department: string | null;
}

interface QuizSession {
  currentQuestionIndex: number;
  answers: Array<{ questionId: string; selectedAnswer: string; timeSpentMs: number }>;
  startTime: number;
}

interface AppState {
  isAdmin: boolean;
  participant: ParticipantSession | null;
  currentQuizSet: QuizSet | null;
  currentQuestions: Question[];
  quizSession: QuizSession | null;
  lastSubmission: { result: Submission & { results: QuizResult[]; rank: number } } | null;

  setAdmin: (v: boolean) => void;
  setParticipant: (p: ParticipantSession | null) => void;
  setCurrentQuizSet: (qs: QuizSet | null) => void;
  setCurrentQuestions: (q: Question[]) => void;
  startQuizSession: () => void;
  recordAnswer: (questionId: string, selectedAnswer: string, timeSpentMs: number) => void;
  setLastSubmission: (s: AppState['lastSubmission']) => void;
  resetQuizSession: () => void;
}

export const useStore = create<AppState>((set) => ({
  isAdmin: sessionStorage.getItem('isAdmin') === 'true',
  participant: null,
  currentQuizSet: null,
  currentQuestions: [],
  quizSession: null,
  lastSubmission: null,

  setAdmin: (v) => {
    sessionStorage.setItem('isAdmin', v ? 'true' : 'false');
    set({ isAdmin: v });
  },
  setParticipant: (p) => set({ participant: p }),
  setCurrentQuizSet: (qs) => set({ currentQuizSet: qs }),
  setCurrentQuestions: (q) => set({ currentQuestions: q }),
  startQuizSession: () =>
    set({
      quizSession: { currentQuestionIndex: 0, answers: [], startTime: Date.now() },
    }),
  recordAnswer: (questionId, selectedAnswer, timeSpentMs) =>
    set((state) => ({
      quizSession: state.quizSession
        ? {
            ...state.quizSession,
            answers: [...state.quizSession.answers, { questionId, selectedAnswer, timeSpentMs }],
            currentQuestionIndex: state.quizSession.currentQuestionIndex + 1,
          }
        : null,
    })),
  setLastSubmission: (s) => set({ lastSubmission: s }),
  resetQuizSession: () => set({ quizSession: null, lastSubmission: null }),
}));
