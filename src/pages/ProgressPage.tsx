import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

function ProgressPage() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return (
      <section className="mx-auto max-w-md text-center">
        <h2 className="text-2xl font-semibold tracking-tight">Прогресс</h2>
        <p className="mt-4 text-gray-300">
          Войдите или зарегистрируйтесь, чтобы отслеживать свой прогресс в уроках.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            to="/login"
            className="rounded-lg bg-amber-600 px-4 py-2 font-medium text-white transition hover:bg-amber-500"
          >
            Войти
          </Link>
          <Link
            to="/register"
            className="rounded-lg border border-white/20 px-4 py-2 font-medium transition hover:border-amber-500/50 hover:text-amber-400"
          >
            Регистрация
          </Link>
        </div>
      </section>
    );
  }

  const lessonProgress = JSON.parse(
    localStorage.getItem(`chess_progress_${user.id}`) ?? '{}'
  );
  const completedLessons = Object.keys(lessonProgress).filter(
    (k) => k.startsWith('lesson_') && lessonProgress[k] === true
  ).length;
  const totalLessons = 7;

  const rawTaskStats =
    localStorage.getItem(`chess_tasks_${user.id}`) ?? '{"total":0,"success":0}';
  const taskStats = JSON.parse(rawTaskStats) as { total: number; success: number };
  const successRate =
    taskStats.total > 0 ? Math.round((taskStats.success / taskStats.total) * 100) : 0;

  return (
    <section className="mx-auto max-w-3xl">
      <h2 className="text-2xl font-semibold tracking-tight">Прогресс</h2>
      <p className="mt-2 text-gray-300">
        {user.name}, вот ваша статистика обучения
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/5 p-6">
          <h3 className="text-sm font-medium text-gray-400">Пройдено уроков</h3>
          <p className="mt-1 text-3xl font-bold text-amber-400">
            {completedLessons} / {totalLessons}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-6">
          <h3 className="text-sm font-medium text-gray-400">Процент выполнения</h3>
          <p className="mt-1 text-3xl font-bold text-amber-400">
            {Math.round((completedLessons / totalLessons) * 100)}%
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-6">
          <h3 className="text-sm font-medium text-gray-400">Решено задач</h3>
          <p className="mt-1 text-3xl font-bold text-amber-400">
            {taskStats.success} / {taskStats.total}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-6">
          <h3 className="text-sm font-medium text-gray-400">Успешность задач</h3>
          <p className="mt-1 text-3xl font-bold text-amber-400">{successRate}%</p>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-medium">Статус уроков</h3>
        <ul className="mt-4 space-y-2">
          {[1, 2, 3, 4, 5, 6, 7].map((id) => (
            <li
              key={id}
              className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-2"
            >
              <span>Урок {id}</span>
              <span
                className={
                  lessonProgress[`lesson_${id}`]
                    ? 'text-emerald-400'
                    : 'text-gray-500'
                }
              >
                {lessonProgress[`lesson_${id}`] ? 'Пройден' : 'Не пройден'}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default ProgressPage;
