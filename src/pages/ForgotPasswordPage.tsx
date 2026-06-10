import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { resetPassword } = useAuth();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isLoading) return;

    setError('');

    if (password.length < 6) {
      setError('Пароль должен быть не короче 6 символов.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Пароли не совпадают.');
      return;
    }

    setIsLoading(true);

    try {
      const ok = await resetPassword(email.trim(), password);
      if (ok) {
        setSuccess(true);
      } else {
        setError('Аккаунт с таким email не найден. Проверьте адрес или зарегистрируйтесь.');
      }
    } catch (err) {
      console.error(err);
      setError('Произошла ошибка. Попробуйте ещё раз.');
    } finally {
      setIsLoading(false);
    }
  }

  if (success) {
    return (
      <section className="mx-auto max-w-md">
        <h2 className="text-2xl font-semibold tracking-tight">Пароль изменён</h2>
        <p className="mt-2 text-gray-300">
          Новый пароль сохранён. Войдите в аккаунт с новым паролем.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-block w-full rounded-lg bg-amber-600 px-4 py-2 text-center font-medium text-white transition hover:bg-amber-500"
        >
          Войти
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md">
      <h2 className="text-2xl font-semibold tracking-tight">Восстановление пароля</h2>
      <p className="mt-1 text-sm text-gray-300">
        Укажите email вашего аккаунта и новый пароль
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
          <label htmlFor="new-password" className="block text-sm font-medium text-gray-300">
            Новый пароль
          </label>
          <input
            id="new-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            minLength={6}
            className="mt-1 w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-white focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div>
          <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-300">
            Повторите пароль
          </label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            minLength={6}
            className="mt-1 w-full rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-white focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-lg bg-amber-600 px-4 py-2 font-medium text-white transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? 'Сохраняем…' : 'Сохранить пароль'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-300">
        <Link to="/login" className="text-amber-400 hover:underline">
          ← Вернуться к входу
        </Link>
      </p>
    </section>
  );
}

export default ForgotPasswordPage;
