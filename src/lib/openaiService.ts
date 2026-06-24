const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export interface GeneratedQuestion {
  order: number;
  type: 'multiple' | 'short';
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export async function generateQuestions(
  content: string,
  settings: { questionCount: number; difficulty: 'easy' | 'medium' | 'hard'; questionType: 'multiple' | 'short' | 'mixed'; }
): Promise<GeneratedQuestion[]> {
  const diffKo = { easy: '쉬움', medium: '보통', hard: '어려움' }[settings.difficulty];
  const typeKo = { multiple: '객관식 4지선다', short: '단답형', mixed: '혼합' }[settings.questionType];

  const prompt = `당신은 기업 교육용 퀴즈 문제를 생성하는 전문가입니다.

[입력 내용]
${content}

[요구사항]
- 문제 수: ${settings.questionCount}개
- 난이도: ${diffKo}
- 유형: ${typeKo}
- 언어: 한국어

[출력 형식] JSON 배열만 출력하세요. 다른 텍스트 없이.
[
  {
    "order": 1,
    "type": "multiple",
    "question": "문제 내용",
    "options": ["보긼1", "보긼2", "보긼3", "보긼4"],
    "answer": "정답",
    "explanation": "해설 (2-3문장)"
  }
]

[주의사항]
- 정답이 항상 특정 위치에 오지 않도록 무작위 배치
- 오답 보기는 그럴듯하게 작성
- 해설은 왜 정답인지, 왜 다른 보기가 틀렸는지 포함
- 단답형은 options 배열을 빈 배열로`;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_API_KEY}` },
    body: JSON.stringify({ model: 'gpt-4o', messages: [{ role: 'user', content: prompt }], max_tokens: 4000, temperature: 0.7, response_format: { type: 'json_object' } }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message ?? `OpenAI 오류: ${res.status}`);
  }

  const data = await res.json();
  const text: string = data.choices[0].message.content;
  let parsed: GeneratedQuestion[];
  try {
    const obj = JSON.parse(text);
    parsed = Array.isArray(obj) ? obj : obj.questions ?? obj[Object.keys(obj)[0]];
  } catch {
    throw new Error('AI 응답 파싱 실패. 다시 시도해주세요.');
  }
  return parsed.map((q, i) => ({ ...q, order: i+1, options: q.options ?? [] }));
}
