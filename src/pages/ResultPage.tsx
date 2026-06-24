import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store/useStore';

export default function ResultPage() {
  const { setId } = useParams<{ setId: string }>();
  const navigate = useNavigate();
  const { lastSubmission, currentQuestions } = useStore();

  if (!lastSubmission) {
    navigate(`/quiz/${setId}/leaderboard`);
    return null;
  }

  const { result } = lastSubmission;
  const pct = Math.round((result.score / result.totalQuestions) * 100);
  const totalSec = Math.round(result.totalTimeMs / 1000);
  const emoji = pct >= 80 ? '🏆' : pct >= 60 ? '😊' : pct >= 40 ? '🙂' : '📚';
  const message = pct >= 80 ? '훌륭해요!' : pct >= 60 ? '잘했어요!' : pct >= 40 ? '더 노력해붐아요!' : '다시 도전해붐아요!';

  return (
    <div className="min-h-screen bg-gray-50 max-w-2xl mx-auto">
      <div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white px-4 py-10 text-center">
        <div className="text-5xl mb-3">{emoji}</div>
        <h1 className="text-3xl font-bold mb-1">{result.score} / {result.totalQuestions}</h1>
        <p className="text-indigo-200 text-lg">{pct}% 정답률 · {message}</p>
        <div className="mt-4 flex justify-center gap-6 text-sm">
          <div><p className="text-indigo-200">소요 시간</p><p className="font-bold">{Math.floor(totalSec/60)}분 {totalSec%60}초</p></div>
          <div><p className="text-indigo-200">순위</p><p className="font-bold">{result.rank}위</p></div>
        </div>
      </div>
      <div className="p-4">
        <h2 className="font-bold text-gray-800 mb-3">문제별 결과</h2>
        <div className="flex flex-col gap-3 mb-6">
          {currentQuestions.map((q, i) => {
            const res = result.results.find((r) => r.questionId === q.id);
            const myAns = result.answers.find((a) => a.questionId === q.id);
            const isCorrect = res?.isCorrect ?? false;
            return (
              <div key={q.id} className={`bg-white rounded-2xl p-4 shadow-sm border-l-4 ${isCorrect ? 'border-green-400' : 'border-red-400'}`}>
                <div className="flex items-start gap-2 mb-2">
                  <span className={`text-lg ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>{isCorrect ? '✓' : '✗'}</span>
                  <p className="font-medium text-gray-800 text-sm leading-relaxed">Q{i+1}. {q.question}</p>
                </div>
                {!isCorrect && myAns?.selectedAnswer && <p className="text-sm text-red-500 ml-6">내 답: {myAns.selectedAnswer}</p>}
                <p className="text-sm text-green-700 ml-6">정답: <strong>{res?.correctAnswer}</strong></p>
                <div className="ml-6 mt-2 bg-blue-50 rounded-xl p-3"><p className="text-xs text-gray-600">{res?.explanation}</p></div>
              </div>
            );
          })}
        </div>
        <div className="flex flex-col gap-3">
          <button onClick={() => navigate(`/quiz/${setId}/leaderboard`)} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-colors">
            리더보드 보기 🏅
          </button>
          <button onClick={() => navigate('/join')} className="w-full py-3 border-2 border-gray-200 text-gray-600 rounded-2xl font-medium hover:border-gray-300">
            다른 퀴즈 참여하기
          </button>
        </div>
      </div>
    </div>
  );
}
