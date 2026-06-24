import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { getQuizSetByCode } from '../lib/firestoreService';

export default function NicknamePage() {
  const [nickname, setNickname] = useState('');
  const [department, setDepartment] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setParticipant = useStore((s) => s.setParticipant);
  const setCurrentQuizSet = useStore((s) => s.setCurrentQuizSet);
  const navigate = useNavigate();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (trimmed.length < 2) return setError('닉네임은 최소 2자 이상이어야 합니다.');
    if (trimmed.length > 10) return setError('닉네임은 최대 10자까지 가능합니다.');
    if (!code.trim()) return setError('세트 코드를 입력해주세요.');
    setLoading(true);
    setError('');
    try {
      const quizSet = await getQuizSetByCode(code.trim());
      if (!quizSet) return setError('존재하지 않는 세트 코드입니다.');
      if (quizSet.status !== 'active') return setError('현재 참여할 수 없는 퀴즈입니다.');
      setParticipant({ nickname: trimmed, department: department.trim() || null });
      setCurrentQuizSet(quizSet);
      navigate(`/quiz/${quizSet.id}/play`);
    } catch {
      setError('오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">👤</div>
          <h1 className="text-2xl font-bold text-gray-800">참여 정보 입력</h1>
          <p className="text-gray-500 text-sm mt-1">닉네임과 세트 코드를 입력하세요</p>
        </div>
        <form onSubmit={handleJoin} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">닉네임 *</label>
            <input value={nickname} onChange={(e) => { setNickname(e.target.value); setError(''); }} placeholder="2~10자 닉네임" maxLength={10} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 outline-none" autoFocus />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">부서/팀 (선택)</label>
            <input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="예: 인사팀, 개발팀" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">세트 코드 *</label>
            <input value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }} placeholder="6자리 코드" maxLength={6} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 outline-none font-mono tracking-widest text-center text-lg" />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors">
            {loading ? '확인 중...' : '퀴즈 시작하기 →'}
          </button>
        </form>
        <button onClick={() => navigate('/')} className="w-full mt-4 py-2 text-gray-500 text-sm hover:text-gray-700">← 홈으로</button>
      </div>
    </div>
  );
}
