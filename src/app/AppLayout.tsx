import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import Header from '../components/layout/Header';
import HomePage from '../pages/HomePage';
import LessonsPage from '../pages/LessonsPage';
import RulesPage from '../pages/RulesPage';
import ProgressPage from '../pages/ProgressPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage.tsx';
import LessonDetailPage from '../pages/LessonDetailPage';
import PracticePage from '../pages/PracticePage';
import ConstructorPage from '../pages/ConstructorPage';

function AppLayout() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-950 text-white">
          <Header />
          <main className="mx-auto w-full max-w-5xl px-4 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/lessons" element={<LessonsPage />} />
              <Route path="/lessons/:id" element={<LessonDetailPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/constructor" element={<ConstructorPage />} />
              <Route path="/rules" element={<RulesPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default AppLayout;
