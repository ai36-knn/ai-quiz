import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateQuestions } from '../lib/openaiService';
import type { GeneratedQuestion } from '../lib/openaiService';
import { createQuizSet } from '../lib/firestoreService';
import { extractTextFromPdf } from '../lib/pdfExtract';

type Difficulty = 'easy' | 'medium' | 'hard';
type QuestionType = 'multiple' | 'short' | 'mixed';
type InputType = 'topic' | 'text' | 'pdf';

export default function CreateQuizPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'setup' | 'review' | 'done'>('setup');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [inputType, setInputType] = useState<InputType>('topic');
  const [content, setContent] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfName, setPdfName] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [questionType, setQuestionType] = useState<QuestionType>('multiple');
  const [timerSeconds, setTimerSeconds] = useState(30);
  const [retryLimit, setRetryLimit] = useState<number | null>(null);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [generating, setGenerating] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedCode, setSavedCode] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePdfChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setError('PDF 파일만 업로드 가능합니다.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('PDF 파일은 10MB 이하만 가능합니다.');
      return;
    }
    setPdfFile(file);
    setPdfName(file.name);
    setError('');
    setExtracting(true);
    try {
      const text = await extractTextFromPdf(file);
      if (!text || text.length < 50) {
        setError('PDF에서 텍스트를 추출할 수 없습니다. 이미지 형식 PDF는 지원되지 않습니다.');
        setPdfFile(null);
        setPdfName('');
        return;
      }
      setContent(text);
    } catch {
      setError('PDF 로드 실패. 다시 시도해주세요.');
    } finally {
      setExtracting(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError('세트 제목을 입력해주세요.');
    if (inputType === 'pdf' && !content) return setError('PDF를 먼저 업로드해주세요.');
    if (inputType !== 'pdf' && !content.trim()) return setError('내용을 입력해주세요.');
    setError('');
    setGenerating(true);
    try {
      const qs = await generateQuestions(content, { questionCount, difficulty, questionType });
      setQuestions(qs);
      setStep('review');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '문제 생성 실패');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const setId = await createQuizSet(title, description, { questionCount: questions.length, difficulty, questionType, timerSeconds, retryLimit }, questions);
      const { getDoc, doc } = await import('firebase/firestore');
      const { db } = await import('../lib/firebase');
      const snap = await getDoc(doc(db, 'quizSets', setId));
      setSavedCode(snap.data()?.accessCode ?? '');
      setStep('done');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '저장 실패');
    } finally {
      setSaving(false);
    }
  };

  if (step === 'done') return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-sm text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">퀴즈 세트 생성 완료!</h2>
        <p className="text-gray-500 mb-6">임직원에게 아래 코드를 공유하세요.</p>
        <div className="bg-indigo-50 rounded-2xl p-6 mb-6">
          <p className="text-sm text-indigo-500 mb-1">세트 코드</p>
          <p className="text-4xl font-bold font-mono text-indigo-700 tracking-widest">{savedCode}</p>
        </div>
        <button onClick={() => navigate('/admin')} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700">
          대시보드로 이동
        </button>
      </div>
    </div>
  );

  if (step === 'review') return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-4 py-4 max-w-2xl mx-auto flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-800">문제 검토</h1>
        <span className="text-sm text-gray-500">{questions.length}개 문제</span>
      </header>
      <div className="max-w-2xl mx-auto p-4">
        <div className="flex flex-col gap-4 mb-6">
          {questions.map((q, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">Q{i+1}</span>
                <span className="text-xs text-gray-400">{q.type === 'multiple' ? '객관식' : '단답형'}</span>
              </div>
              <p className="font-medium text-gray-800 mb-3">{q.question}</p>
              {q.options.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {q.options.map((opt, j) => (
                    <div key={j} className={`px-3 py-2 rounded-xl text-sm ${opt === q.answer ? 'bg-green-100 text-green-700 font-medium' : 'bg-gray-100 text-gray-600'}`}>
                      {String.fromCharCode(65+j)}. {opt}
                    </div>
                  ))}
                </div>
              )}
              <div className="bg-blue-50 rounded-xl p-3">
                <p className="text-xs text-blue-600 font-medium mb-1">정답: {q.answer}</p>
                <p className="text-xs text-gray-600">{q.explanation}</p>
              </div>
            </div>
          ))}
        </div>
        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
        <div className="flex gap-3">
          <button onClick={() => setStep('setup')} className="flex-1 py-3 border-2 border-gray-200 rounded-xl font-medium text-gray-600">다시 생성</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50">
            {saving ? '저장 중...' : '저장 & 공개'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-4 py-4 max-w-2xl mx-auto flex items-center gap-3">
        <button onClick={() => navigate('/admin')} className="text-gray-500">←</button>
        <h1 className="text-lg font-bold text-gray-800">새 퀴즈 세트 만들기</h1>
      </header>
      <form onSubmit={handleGenerate} className="max-w-2xl mx-auto p-4 flex flex-col gap-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">세트 제목 *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예: 개인정보보호법 이해하기" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">설명 (선택)</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="퀴즈에 대한 간단한 설명" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 outline-none" />
        </div>

        {/* Input type tabs */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">입력 방식</label>
          <div className="flex gap-2">
            {([['topic', '하우지에 주제 입력', '💬'], ['text', '텍스트 붙여넣기', '📝'], ['pdf', 'PDF 업로드', '📄']] as [InputType, string, string][]).map(([t, l, icon]) => (
              <button key={t} type="button" onClick={() => { setInputType(t); setContent(''); setPdfFile(null); setPdfName(''); setError(''); }}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium flex flex-col items-center gap-1 transition-colors ${inputType === t ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                <span>{icon}</span>
                <span>{l}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Input content */}
        {inputType === 'topic' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">학습 주제 *</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="예: 개인정보보호법의 주요 내용과 위반 사례" rows={3} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 outline-none resize-none" />
          </div>
        )}
        {inputType === 'text' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">학습 내용 *</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="학습 자료 내용을 여기에 붙여넣으세요..." rows={6} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 outline-none resize-none" />
          </div>
        )}
        {inputType === 'pdf' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">PDF 파일 업로드 *</label>
            <input ref={fileInputRef} type="file" accept="application/pdf" onChange={handlePdfChange} className="hidden" />
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`w-full border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${pdfName ? 'border-indigo-400 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50/30'}`}
            >
              {extracting ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="text-3xl animate-spin">⌛</div>
                  <p className="text-sm text-indigo-600 font-medium">PDF 텍스트 추출 중...</p>
                </div>
              ) : pdfName ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="text-3xl">📄</div>
                  <p className="text-sm font-bold text-indigo-700">{pdfName}</p>
                  <p className="text-xs text-green-600">✓ 텍스트 추출 완료 ({content.length.toLocaleString()}자)</p>
                  <p className="text-xs text-gray-400 mt-1">클릭하여 다른 파일로 변경</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="text-4xl">📁</div>
                  <p className="text-sm font-medium text-gray-700">PDF 파일을 클릭하여 선택</p>
                  <p className="text-xs text-gray-400">최대 10MB · PDF 형식만 지원</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Settings */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-4">
          <h3 className="font-medium text-gray-800">퀴즈 설정</h3>
          <div>
            <label className="block text-xs text-gray-500 mb-2">문제 수</label>
            <div className="flex gap-2">
              {[5,10,20].map((n) => (<button key={n} type="button" onClick={() => setQuestionCount(n)} className={`flex-1 py-2 rounded-xl text-sm font-medium ${questionCount===n?'bg-indigo-600 text-white':'bg-gray-100 text-gray-600'}`}>{n}문제</button>))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-2">난이도</label>
            <div className="flex gap-2">
              {([['easy','쉬움'],['medium','보통'],['hard','어려움']] as [Difficulty,string][]).map(([v,l]) => (<button key={v} type="button" onClick={() => setDifficulty(v)} className={`flex-1 py-2 rounded-xl text-sm font-medium ${difficulty===v?'bg-indigo-600 text-white':'bg-gray-100 text-gray-600'}`}>{l}</button>))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-2">문제 유형</label>
            <div className="flex gap-2">
              {([['multiple','객관식'],['short','단답형'],['mixed','혼합']] as [QuestionType,string][]).map(([v,l]) => (<button key={v} type="button" onClick={() => setQuestionType(v)} className={`flex-1 py-2 rounded-xl text-sm font-medium ${questionType===v?'bg-indigo-600 text-white':'bg-gray-100 text-gray-600'}`}>{l}</button>))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-2">문제당 타이머</label>
            <div className="flex gap-2 flex-wrap">
              {[15,30,60,90].map((s) => (<button key={s} type="button" onClick={() => setTimerSeconds(s)} className={`px-4 py-2 rounded-xl text-sm font-medium ${timerSeconds===s?'bg-indigo-600 text-white':'bg-gray-100 text-gray-600'}`}>{s}초</button>))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-2">재도전 허용</label>
            <div className="flex gap-2">
              {([[null,'무제한'],[1,'1회'],[3,'3회']] as [number|null,string][]).map(([v,l]) => (<button key={String(v)} type="button" onClick={() => setRetryLimit(v)} className={`flex-1 py-2 rounded-xl text-sm font-medium ${retryLimit===v?'bg-indigo-600 text-white':'bg-gray-100 text-gray-600'}`}>{l}</button>))}
            </div>
          </div>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button type="submit" disabled={generating || extracting} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors">
          {generating ? 'AI가 문제를 생성하는 중...' : 'AI로 문제 생성하기 →'}
        </button>
      </form>
    </div>
  );
}
