import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { getQuestions, submitQuiz } from '../lib/firestoreService';
import type { Question } from '../types';

export default function QuizPlayPage() {
  const { setId } = useParams<{ setId: string }>();
  const navigate = useNavigate();
  const { participant, currentQuizSet, quizSession, setCurrentQuestions, startQuizSession, recordAnswer, setLastSubmission } = useStore();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showTimeout, setShowTimeout] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const questionStartTime = useRef<number>(Date.now());

  const currentIndex = quizSession?.currentQuestionIndex ?? 0;
  const currentQuestion: Question | undefined = questions[currentIndex];
  const timerSeconds = currentQuizSet?.settings?.timerSeconds ?? 30;

  useEffect(() => {
    if (!participant || !setId) { navigate('/join'); return; }
    getQuestions(setId).then((qs) => {
      setQuestions(qs);
      setCurrentQuestions(qs);
      startQuizSession();
      setLoading(false);
    });
  }, [setId]);

  const handleNext = useCallback((answer: string, timeSpent: number) => {
    if (!currentQuestion) return;
    recordAnswer(currentQuestion.id, answer, timeSpent);
    setSelected(null);
    setShowTimeout(false);
  }, [currentQuestion, recordAnswer]);

  const advanceTimer = useCallback(() => {
    const timeSpent = Date.now() - questionStartTime.current;
    setShowTimeout(true);
    if (timerRef.current) clearInterval(timerRef.current);
    setTimeout(() => handleNext('', timeSpent), 500);
  }, [handleNext]);

  useEffect(() => {
    if (loading || !currentQuestion) return;
    setTimeLeft(timerSeconds);
    questionStartTime.current = Date.now();
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          advanceTimer();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [currentIndex, loading, timerSeconds, currentQuestion]);

  useEffect(() => {
    if (!quizSession || questions.length === 0) return;
    if (quizSession.currentQuestionIndex >= questions.length && !submitting) {
      setSubmitting(true);
      submitQuiz(setId!, participant!.nickname, participant!.department, quizSession.answers, questions).then((result) => {
        setLastSubmission({
          result: {
            id: result.submissionId, nickname: participant!.nickname, department: participant!.department,
            score: result.score, totalQuestions: questions.length, totalTimeMs: result.totalTimeMs,
            submittedAt: new Date(),
            answers: quizSession.answers.map((a) => ({
              questionId: a.questionId, selectedAnswer: a.selectedAnswer,
              isCorrect: result.results.find((r) => r.questionId === a.questionId)?.isCorrect ?? false,
              timeSpentMs: a.timeSpentMs,
            })),
            results: result.results, rank: result.rank,
          },
        });
        navigate(`/quiz/${setId}/result`);
      });
    }
  }, [quizSession?.currentQuestionIndex, questions.length]);

  const handleSelect = (opt: string) => {
    if (selected) return;
    setSelected(opt);
    if (timerRef.current) clearInterval(timerRef.current);
    const timeSpent = Date.now() - questionStartTime.current;
    setTimeout(() => handleNext(opt, timeSpent), 300);
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center"><div className="text-4xl mb-3 animate-bounce">⏳</div><p className="text-gray-500">문제를 불러오는 중...</p></div>
    </div>
  );

  if (submitting) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center"><div className="text-4xl mb-3">⏳</div><p className="text-gray-500">결과를 집계하는 중...</p></div>
    </div>
  );

  if (!currentQuestion) return null;

  const pct = timeLeft / timerSeconds;
  const isRed = pct < 0.1;
  const isYellow = pct >= 0.1 && pct < 0.5;
  const timerColor = isRed ? '#EF4444' : isYellow ? '#EAB308' : '#22C55E';
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const dash = circumference * pct;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-2xl mx-auto">
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">문제</p>
          <p className="font-bold text-gray-800">{currentIndex+1} / {questions.length}</p>
        </div>
        <div className={isRed ? 'animate-[wiggle_0.3s_ease-in-out_infinite]' : ''}>
          <svg width="72" height="72" viewBox="0 0 88 88">
            <circle cx="44" cy="44" r={r} fill="none" stroke="#e5e7eb" strokeWidth="6" />
            <circle cx="44" cy="44" r={r} fill="none" stroke={timerColor} strokeWidth="6" strokeDasharray={`${dash} ${circumference}`} strokeLinecap="round" transform="rotate(-90 44 44)" style={{ transition: 'stroke-dasharray 1s linear' }} />
            <text x="44" y="49" textAnchor="middle" fontSize="18" fontWeight="bold" fill={timerColor}>{timeLeft}</text>
          </svg>
        </div>
      </div>
      <div className="h-1.5 bg-gray-100">
        <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${(currentIndex/questions.length)*100}%` }} />
      </div>
      {showTimeout && <div className="bg-red-500 text-white text-center py-2 font-bold text-sm">⏰ 시간 초과!</div>}
      <div className="flex-1 p-4 flex flex-col">
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-4">
          <span className="text-xs font-medium text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">
            {currentQuestion.type === 'multiple' ? '객관식' : '단답형'}
          </span>
          <p className="mt-3 text-lg font-medium text-gray-800 leading-relaxed">{currentQuestion.question}</p>
        </div>
        {currentQuestion.type === 'multiple' ? (
          <div className="grid grid-cols-1 gap-3">
            {currentQuestion.options.map((opt, i) => {
              const isSelected = selected === opt;
              return (
                <button key={i} onClick={() => handleSelect(opt)} disabled={!!selected}
                  className={`w-full text-left px-4 py-4 rounded-2xl border-2 font-medium transition-all ${isSelected ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 bg-white text-gray-700 hover:border-indigo-300'}`}>
                  <span className="inline-flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-full text-sm font-bold flex items-center justify-center flex-shrink-0 ${isSelected?'bg-indigo-500 text-white':'bg-gray-100 text-gray-500'}`}>{String.fromCharCode(65+i)}</span>
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>
        ) : <ShortAnswerInput onSubmit={(ans) => handleSelect(ans)} disabled={!!selected} />}
      </div>
    </div>
  );
}

function ShortAnswerInput({ onSubmit, disabled }: { onSubmit: (v: string) => void; disabled: boolean }) {
  const [val, setVal] = useState('');
  return (
    <div className="flex gap-2">
      <input value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key==='Enter' && val.trim()) onSubmit(val.trim()); }} placeholder="답변을 입력하세요" disabled={disabled} className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 outline-none" autoFocus />
      <button onClick={() => val.trim() && onSubmit(val.trim())} disabled={disabled||!val.trim()} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-50">
        제출
      </button>
    </div>
  );
}
