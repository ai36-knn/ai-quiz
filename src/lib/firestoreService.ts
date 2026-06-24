import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import type { QuizSet, Question, Submission, LeaderboardEntry, QuizResult } from '../types';

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

// ?? Quiz Sets ??

export async function getActiveQuizSets(): Promise<QuizSet[]> {
  const q = query(collection(db, 'quizSets'), where('status', '==', 'active'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as QuizSet));
}

export async function getAllQuizSets(): Promise<QuizSet[]> {
  const snap = await getDocs(collection(db, 'quizSets'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as QuizSet));
}

export async function getQuizSetByCode(code: string): Promise<QuizSet | null> {
  const q = query(collection(db, 'quizSets'), where('accessCode', '==', code.toUpperCase()));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as QuizSet;
}

export async function createQuizSet(
  title: string,
  description: string,
  settings: QuizSet['settings'],
  questions: Omit<Question, 'id'>[]
): Promise<string> {
  const accessCode = generateCode();
  const setRef = await addDoc(collection(db, 'quizSets'), {
    title,
    description,
    status: 'draft',
    settings,
    accessCode,
    createdAt: Timestamp.now(),
    startDate: null,
    endDate: null,
  });

  const batch = writeBatch(db);
  questions.forEach((q, i) => {
    const qRef = doc(collection(db, 'quizSets', setRef.id, 'questions'));
    batch.set(qRef, { ...q, order: i + 1, createdAt: Timestamp.now() });
  });
  await batch.commit();

  return setRef.id;
}

export async function updateQuizSetStatus(setId: string, status: 'draft' | 'active' | 'closed') {
  await updateDoc(doc(db, 'quizSets', setId), { status });
}

export async function getQuestions(setId: string): Promise<Question[]> {
  const snap = await getDocs(
    query(collection(db, 'quizSets', setId, 'questions'), orderBy('order'))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Question));
}

// ?? Submissions / Scoring ??

export async function submitQuiz(
  setId: string,
  nickname: string,
  department: string | null,
  answers: Array<{ questionId: string; selectedAnswer: string; timeSpentMs: number }>,
  questions: Question[]
): Promise<{ submissionId: string; score: number; totalTimeMs: number; rank: number; results: QuizResult[] }> {
  const results: QuizResult[] = questions.map((q) => {
    const a = answers.find((ans) => ans.questionId === q.id);
    const isCorrect = a ? a.selectedAnswer.trim() === q.answer.trim() : false;
    return { questionId: q.id, isCorrect, correctAnswer: q.answer, explanation: q.explanation };
  });

  const score = results.filter((r) => r.isCorrect).length;
  const totalTimeMs = answers.reduce((sum, a) => sum + a.timeSpentMs, 0);

  const submissionAnswers = questions.map((q) => {
    const a = answers.find((ans) => ans.questionId === q.id);
    const res = results.find((r) => r.questionId === q.id)!;
    return {
      questionId: q.id,
      selectedAnswer: a?.selectedAnswer ?? '',
      isCorrect: res.isCorrect,
      timeSpentMs: a?.timeSpentMs ?? 0,
    };
  });

  const subRef = await addDoc(collection(db, 'quizSets', setId, 'submissions'), {
    nickname,
    department,
    score,
    totalQuestions: questions.length,
    totalTimeMs,
    submittedAt: Timestamp.now(),
    answers: submissionAnswers,
  });

  // Update leaderboard
  const rank = await updateLeaderboard(setId, {
    nickname,
    department,
    score,
    totalTimeMs,
    submittedAt: new Date(),
  });

  return { submissionId: subRef.id, score, totalTimeMs, rank, results };
}

async function updateLeaderboard(
  setId: string,
  entry: Omit<LeaderboardEntry, 'rank'>
): Promise<number> {
  const lbRef = doc(db, 'leaderboards', setId);
  const lbSnap = await getDoc(lbRef);
  let rankings: LeaderboardEntry[] = lbSnap.exists() ? lbSnap.data().rankings ?? [] : [];

  // Remove existing entry from same nickname
  rankings = rankings.filter((r) => r.nickname !== entry.nickname);
  rankings.push({ ...entry, rank: 0 });

  // Sort: score desc, time asc
  rankings.sort((a, b) => b.score - a.score || a.totalTimeMs - b.totalTimeMs);
  rankings = rankings.slice(0, 50).map((r, i) => ({ ...r, rank: i + 1 }));

  await setDoc(lbRef, { rankings, updatedAt: Timestamp.now() });

  const rank = rankings.findIndex((r) => r.nickname === entry.nickname) + 1;
  return rank;
}

export function subscribeLeaderboard(setId: string, cb: (entries: LeaderboardEntry[]) => void) {
  return onSnapshot(doc(db, 'leaderboards', setId), (snap) => {
    if (snap.exists()) cb(snap.data().rankings ?? []);
    else cb([]);
  });
}

export async function getQuizStats(setId: string) {
  const snap = await getDocs(collection(db, 'quizSets', setId, 'submissions'));
  const subs = snap.docs.map((d) => d.data());
  const total = subs.length;
  const avgScore = total ? subs.reduce((s, d) => s + d.score, 0) / total : 0;
  const completed = subs.filter((d) => d.score !== undefined).length;
  return { total, avgScore: Math.round(avgScore * 10) / 10, completed };
}
