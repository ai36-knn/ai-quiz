import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { subscribeLeaderboard } from '../lib/firestoreService';
import type { LeaderboardEntry } from '../types';

export default function LeaderboardPage() {
  const { setId } = useParams<{ setId: string }>();
  const navigate = useNavigate();
  const { participant, currentQuizSet, isAdmin } = useStore();
  const [rankings, setRankings] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    if (!setId) return;
    const unsub = subscribeLeaderboard(setId, setRankings);
    return unsub;
  }, [setId]);

  const myNickname = participant?.nickname;
  const title = currentQuizSet?.title ?? '리더보드';

  const rankIcon = (rank: number) => rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : String(rank);
  const formatTime = (ms: number) => { const s = Math.round(ms/1000); return `${Math.floor(s/60)}분 ${s%60}초`; };

  return (
    <div className="min-h-screen bg-gray-50 max-w-2xl mx-auto">
      <div className="bg-gradient-to-br from-yellow-400 to-orange-500 px-4 py-8 text-center text-white">
        <div className="text-4xl mb-2">🏆</div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-yellow-100 text-sm mt-1">실시간 리더보드</p>
      </div>
      <div className="p-4">
        {rankings.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-4xl mb-3">📊</div>
            <p>아직 참여자가 없습니다.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {rankings.map((entry) => {
              const isMe = entry.nickname === myNickname;
              return (
                <div key={entry.nickname + entry.rank} className={`flex items-center gap-4 px-4 py-3 rounded-2xl ${isMe ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white shadow-sm'}`}>
                  <div className="w-10 text-center font-bold text-lg flex-shrink-0">{rankIcon(entry.rank)}</div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-bold truncate ${isMe ? 'text-white' : 'text-gray-800'}`}>{entry.nickname} {isMe && <span className="text-xs font-normal opacity-80">(나)</span>}</p>
                    {entry.department && <p className={`text-xs ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>{entry.department}</p>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`font-bold ${isMe ? 'text-white' : 'text-gray-800'}`}>{entry.score}점</p>
                    <p className={`text-xs ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>{formatTime(entry.totalTimeMs)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div className="mt-6 flex flex-col gap-3">
          {!isAdmin && <button onClick={() => navigate('/join')} className="w-full py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700">다른 퀴즈 참여하기</button>}
          <button onClick={() => isAdmin ? navigate('/admin') : navigate('/')} className="w-full py-3 border-2 border-gray-200 text-gray-600 rounded-2xl font-medium">{isAdmin ? '대시보드로' : '홈으로'}</button>
        </div>
      </div>
    </div>
  );
}
