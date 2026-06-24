import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { getActiveQuizSets } from '../lib/firestoreService';
import type { QuizSet } from '../types';

export default function QuizListPage() {
  const [quizSets, setQuizSets] = useState<QuizSet[]>([]);
  const [loading, setLoading] = useState(true);
  const participant = useStore((s) => s.participant);
  const setCurrentQuizSet = useStore((s) => s.setCurrentQuizSet);
  const navigate = useNavigate();

  useEffect(() => {
    if (!participant) { navigate('/join'); return; }
    getActiveQuizSets().then((sets) => { setQuizSets(sets); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-4 py-4 max-w-2xl mx-auto">
        <p className="text-sm text-gray-500">안녕하세요, <strong>{participant?.nickname}</strong>님!</p>
        <h1 className="text-xl font-bold text-gray-800">참여 가능한 퀴즈</h1>
      </header>
      <div className="max-w-2xl mx-auto p-4">
        {loading ? (
          <div className="text-center py-12 text-gray-400">불러오는 중...</div>
        ) : (
          <div className="flex flex-col gap-3">
            {quizSets.map((set) => (
              <div key={set.id} className="bg-white rounded-2xl p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => { setCurrentQuizSet(set); navigate(`/quiz/${set.id}/play`); }}>
                <h2 className="font-bold text-gray-800 mb-1">{set.title}</h2>
                <p className="text-sm text-gray-500 mb-3">{set.description}</p>
                <div className="flex gap-3 text-xs text-gray-400">
                  <span>문제 {set.settings?.questionCount}개</span>
                  <span>타이머 {set.settings?.timerSeconds}초</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
