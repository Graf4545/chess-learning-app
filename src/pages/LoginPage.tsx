import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isLoading) return;

    setError('');
    setIsLoading(true);

    try {
      const success = await login(email.trim(), password);

      if (success) {
        navigate('/', { replace: true });
      } else {
        setError('Неверный email или пароль. Проверьте данные и попробуйте снова.');
      }
    } catch (err) {
      console.error(err);
      setError('Произошла ошибка при входе. Попробуйте ещё раз позже.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-md">
      <h2 className="text-2xl font-semibold tracking-tight">Вход</h2>
      <p className="mt-1 text-sm text-gray-300">
        Войдите в аккаунт, чтобы сохранять прогресс
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {error && (
          <div className="rounded-lg bg-red-500/20 px-4 py-2 text-sm text-red-400">
            {error}
          </div>
        )}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-300">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="mt-1 w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-white focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-gray-300">
              Пароль
            </label>
            <Link
              to="/forgot-password"
              className="text-xs text-amber-400 hover:underline"
            >
              Забыли пароль?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            minLength={6}
            className="mt-1 w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-white focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-lg bg-amber-600 px-4 py-2 font-medium text-white transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? 'Входим…' : 'Войти'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-300">
        Нет аккаунта?{' '}
        <Link to="/register" className="text-amber-400 hover:underline">
          Зарегистрироваться
        </Link>
      </p>
    </section>
  );
}

export default LoginPage;
