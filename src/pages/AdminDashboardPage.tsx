import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { getAllQuizSets, updateQuizSetStatus } from '../lib/firestoreService';
import type { QuizSet } from '../types';

export default function AdminDashboardPage() {
  const [quizSets, setQuizSets] = useState<QuizSet[]>([]);
  const [loading, setLoading] = useState(true);
  const setAdmin = useStore((s) => s.setAdmin);
  const navigate = useNavigate();

  useEffect(() => {
    getAllQuizSets().then((sets) => {
      setQuizSets(sets);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const toggleStatus = async (set: QuizSet) => {
    const newStatus = set.status === 'active' ? 'closed' : 'active';
    await updateQuizSetStatus(set.id, newStatus);
    setQuizSets((prev) => prev.map((s) => s.id === set.id ? { ...s, status: newStatus } : s));
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      draft: 'bg-gray-100 text-gray-600',
      active: 'bg-green-100 text-green-700',
      closed: 'bg-red-100 text-red-600',
    };
    const labels: Record<string, string> = { draft: '초안', active: '공개', closed: '종료' };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>{labels[status]}</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between max-w-2xl mx-auto">
        <h1 className="text-xl font-bold text-gray-800">관리자 대시보드</h1>
        <button onClick={() => { setAdmin(false); navigate('/'); }} className="text-sm text-gray-500 hover:text-red-500">로그아웃</button>
      </header>
      <div className="max-w-2xl mx-auto p-4">
        <button onClick={() => navigate('/admin/create')} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg mb-6 hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2">
          <span>+</span> 새 퀴즈 세트 만들기
        </button>
        {loading ? (
          <div className="text-center py-12 text-gray-400">불러오는 중...</div>
        ) : quizSets.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-4xl mb-3">📝</div>
            <p>아직 퀴즈 세트가 없습니다.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {quizSets.map((set) => (
              <div key={set.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h2 className="font-bold text-gray-800">{set.title}</h2>
                    <p className="text-sm text-gray-500 mt-0.5">{set.description}</p>
                  </div>
                  {statusBadge(set.status)}
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                  <span>코드: <strong className="text-indigo-600 font-mono">{set.accessCode}</strong></span>
                  <span>문제 {set.settings?.questionCount}개</span>
                  <span>타이머 {set.settings?.timerSeconds}초</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => toggleStatus(set)} className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${set.status === 'active' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
                    {set.status === 'active' ? '비공개로 전환' : '공개하기'}
                  </button>
                  <button onClick={() => navigate(`/quiz/${set.id}/leaderboard`)} className="flex-1 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-sm font-medium hover:bg-indigo-100 transition-colors">
                    리더보드 보기
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
