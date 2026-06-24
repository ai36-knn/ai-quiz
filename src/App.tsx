import { Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';

import HomePage from './pages/HomePage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import CreateQuizPage from './pages/CreateQuizPage';
import NicknamePage from './pages/NicknamePage';
import QuizListPage from './pages/QuizListPage';
import QuizPlayPage from './pages/QuizPlayPage';
import ResultPage from './pages/ResultPage';
import LeaderboardPage from './pages/LeaderboardPage';

function AdminRoute({ children }: { children: React.ReactNode }) {
  const isAdmin = useStore((s) => s.isAdmin);
  return isAdmin ? <>{children}</> : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
        <Route path="/admin/create" element={<AdminRoute><CreateQuizPage /></AdminRoute>} />
        <Route path="/join" element={<NicknamePage />} />
        <Route path="/quizzes" element={<QuizListPage />} />
        <Route path="/quiz/:setId/play" element={<QuizPlayPage />} />
        <Route path="/quiz/:setId/result" element={<ResultPage />} />
        <Route path="/quiz/:setId/leaderboard" element={<LeaderboardPage />} />
      </Routes>
    </div>
  );
}
