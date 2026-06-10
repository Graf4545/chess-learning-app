import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="border-b border-white/10 bg-gray-950/60 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <div>
          <Link to="/" className="block">
            <h1 className="text-xl font-bold tracking-tight">Обучение шахматам</h1>
            <p className="text-sm text-gray-300">
              Практика на доске и изучение правил
            </p>
          </Link>
        </div>

        <nav className="flex items-center gap-2 sm:gap-4">
          <Link
            to="/lessons"
            className="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/5 hover:text-white"
          >
            Уроки
          </Link>
          <Link
            to="/rules"
            className="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/5 hover:text-white"
          >
            Правила
          </Link>
          <Link
            to="/practice"
            className="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/5 hover:text-white"
          >
            Практика
          </Link>
          <Link
            to="/constructor"
            className="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/5 hover:text-white"
          >
            Конструктор
          </Link>
          <Link
            to="/progress"
            className="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/5 hover:text-white"
          >
            Прогресс
          </Link>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2 border-l border-white/10 pl-4">
              <span className="hidden text-sm text-gray-400 sm:inline">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-400 transition hover:bg-white/5 hover:text-red-400"
              >
                Выход
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 border-l border-white/10 pl-4">
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-400 transition hover:bg-white/5 hover:text-white"
              >
                Вход
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-amber-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-amber-500"
              >
                Регистрация
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
