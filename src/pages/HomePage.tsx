import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex flex-col items-center justify-center p-4">
      <div className="text-center mb-12">
        <div className="text-6xl mb-4">🧠</div>
        <h1 className="text-4xl font-bold text-white mb-3">AI 퀴즈</h1>
        <p className="text-indigo-100 text-lg">AI가 생성하는 스마트 학습 퀴즈</p>
      </div>
      <div className="flex flex-col gap-4 w-full max-w-sm">
        <button onClick={() => navigate('/join')} className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
          퀴즈 참여하기
        </button>
        <button onClick={() => navigate('/admin/login')} className="w-full py-4 bg-white/20 text-white border-2 border-white/40 rounded-2xl font-bold text-lg hover:bg-white/30 transition-all">
          관리자 로그인
        </button>
      </div>
      <p className="mt-8 text-indigo-200 text-sm">세트 코드가 있으면 퀴즈 참여하기를 눌러주세요</p>
    </div>
  );
}
