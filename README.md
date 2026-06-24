# 🧠 AI 퀴즈 플랫폼

> AI가 자동으로 문제를 생성하는 스마트 학습 퀴즈 시스템

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FF6D00?logo=firebase)](https://firebase.google.com)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-412991?logo=openai)](https://openai.com)

---

## 📸 화면 미리보기

<table>
  <tr>
    <td align="center"><b>홈 화면</b></td>
    <td align="center"><b>관리자 로그인</b></td>
  </tr>
  <tr>
    <td><img src="docs/screen-home.png" width="200"/></td>
    <td><img src="docs/screen-login.png" width="200"/></td>
  </tr>
  <tr>
    <td align="center"><b>관리자 대시보드</b></td>
    <td align="center"><b>퀴즈 세트 만들기</b></td>
  </tr>
  <tr>
    <td><img src="docs/screen-dashboard.png" width="200"/></td>
    <td><img src="docs/screen-create.png" width="200"/></td>
  </tr>
</table>

---

## ✨ 주요 기능

### 👨‍💼 관리자 기능
- **AI 문제 자동 생성** — 학습 주제, 텍스트, PDF를 입력하면 GPT-4o가 문제를 자동으로 만들어 줌
- **PDF 업로드 지원** — 교재·자료 PDF를 올리면 텍스트를 추출해 문제 생성
- **퀴즈 세트 관리** — 공개/비공개 전환, 6자리 세트 코드로 쉽게 공유
- **리더보드 확인** — 참여자 점수 및 순위 실시간 조회

### 👩‍💻 참여자 기능
- **닉네임으로 참여** — 별도 회원가입 없이 닉네임만 입력하면 바로 시작
- **실시간 타이머 퀴즈** — 문제별 제한 시간 내에 답변
- **즉시 결과 확인** — 퀴즈 완료 후 점수·정답률 바로 확인
- **리더보드** — 다른 참여자와 점수 비교

---

## 🛠 기술 스택

| 분류 | 기술 |
|------|------|
| 프론트엔드 | React 18, TypeScript, Vite |
| 스타일링 | Tailwind CSS v4 |
| 상태 관리 | Zustand |
| 라우팅 | React Router v6 |
| 백엔드/DB | Firebase Firestore, Firebase Storage |
| AI 엔진 | OpenAI GPT-4o |
| PDF 처리 | pdfjs-dist (브라우저 내 텍스트 추출) |

---

## 🚀 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하고 아래 값을 입력합니다.

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_OPENAI_API_KEY=sk-proj-...
VITE_ADMIN_PASSWORD=admin1234
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

---

## 📁 프로젝트 구조

```
src/
├── lib/
│   ├── firebase.ts        # Firebase 초기화
│   ├── firestoreService.ts # Firestore CRUD
│   ├── openaiService.ts   # OpenAI 문제 생성
│   └── pdfExtract.ts      # PDF 텍스트 추출
├── pages/
│   ├── HomePage.tsx        # 메인 화면
│   ├── AdminLoginPage.tsx  # 관리자 로그인
│   ├── AdminDashboardPage.tsx  # 관리자 대시보드
│   ├── CreateQuizPage.tsx  # 퀴즈 생성
│   ├── NicknamePage.tsx    # 닉네임 입력
│   ├── QuizListPage.tsx    # 퀴즈 목록
│   ├── QuizPlayPage.tsx    # 퀴즈 진행
│   ├── ResultPage.tsx      # 결과 화면
│   └── LeaderboardPage.tsx # 리더보드
├── store/
│   └── useStore.ts         # Zustand 전역 상태
└── types/
    └── index.ts            # TypeScript 타입 정의
```

---

## 🎮 사용 방법

### 관리자 (퀴즈 생성)

1. 홈 화면에서 **관리자 로그인** 클릭
2. 비밀번호 입력 (`admin1234`)
3. **+ 새 퀴즈 세트 만들기** 클릭
4. 아래 3가지 방식 중 하나로 입력:
   - **주제 입력** — 예: "개인정보보호법 이해하기"
   - **텍스트 붙여넣기** — 학습 자료 텍스트를 직접 붙여넣기
   - **PDF 업로드** — PDF 파일 선택 후 자동 텍스트 추출
5. 문제 수·난이도·유형 선택 후 **AI 문제 생성** 클릭
6. 생성 완료 후 **공개** 전환 → 6자리 코드를 참여자에게 공유

### 참여자 (퀴즈 참여)

1. 홈 화면에서 **퀴즈 참여하기** 클릭
2. 닉네임 입력
3. 관리자에게 받은 **세트 코드** 입력
4. 문제 풀기 → 결과 및 리더보드 확인

---

## 🔥 Firebase 설정

Firestore 보안 규칙 (`firestore.rules`) 은 이미 설정되어 있습니다.  
배포 전 아래 명령어로 규칙을 적용하세요.

```bash
firebase deploy --only firestore:rules
```

---

## 📝 라이선스

MIT License — 자유롭게 사용하고 수정할 수 있습니다.
