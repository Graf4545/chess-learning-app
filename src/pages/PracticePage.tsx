import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import TaskView from '../features/practice/TaskView';
import { allBasicTasks, getTaskById } from '../features/practice/tasks';
import {
  getMateIn1Ids,
  getMateIn2Ids,
  getMateIn3Ids,
  mateIn1Count,
  mateIn2Count,
  mateIn3Count,
} from '../features/practice/openPuzzlesLoader';
import type { BasicTask } from '../features/practice/types';

type View = 'list' | { taskId: string };

function PracticePage() {
  const { isAuthenticated } = useAuth();
  const [view, setView] = useState<View>('list');
  const mateIn1Ids = getMateIn1Ids();
  const mateIn2Ids = getMateIn2Ids();
  const mateIn3Ids = getMateIn3Ids();

  if (view !== 'list') {
    const allBasicIds = allBasicTasks.map((t) => t.id);
    const current = getTaskById(view.taskId);
    const isBasic = allBasicIds.includes(view.taskId);

    const advancedCategoryIds =
      current && !isBasic && (current.type === 'mate_in_1' || current.type === 'mate_in_2' || current.type === 'mate_in_3')
        ? current.type === 'mate_in_1'
          ? mateIn1Ids
          : current.type === 'mate_in_2'
            ? mateIn2Ids
            : mateIn3Ids
        : [];

    const taskIds = isBasic ? allBasicIds : advancedCategoryIds;

    return (
      <TaskView
        taskId={view.taskId}
        taskIds={taskIds.length > 0 ? taskIds : undefined}
        onBack={() => setView('list')}
        onNavigate={(taskId: string) => setView({ taskId })}
      />
    );
  }

  return (
    <section className="mx-auto max-w-3xl">
      <h2 className="text-2xl font-semibold tracking-tight">Практика</h2>
      <p className="mt-2 text-gray-300">
        Базовый уровень: изучение ходов фигур и спецходов (включая рокировку). Практический уровень: задачи из сборников — мат в 1, 2 и 3 хода.
      </p>

      {!isAuthenticated && (
        <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/5 px-4 py-3 text-sm text-amber-200">
          Чтобы сохранять результаты и видеть статистику в разделе «Прогресс»,{' '}
          <Link to="/login" className="font-medium underline">
            войдите
          </Link>{' '}
          или{' '}
          <Link to="/register" className="font-medium underline">
            зарегистрируйтесь
          </Link>
          .
        </div>
      )}

      <div className="mt-8">
        <h3 className="text-lg font-medium text-amber-200/90">Базовый уровень</h3>
        <p className="mt-1 text-sm text-gray-400">
          Изучение ходов фигур и выполнение простых ходов на доске.
        </p>
        <ul className="mt-3 space-y-2">
          {allBasicTasks.map((task: BasicTask) => (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => setView({ taskId: task.id })}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:border-amber-500/50 hover:bg-white/10"
              >
                <span className="font-medium text-white">{task.title}</span>
                <span className="mt-1 block text-sm text-gray-400">
                  {task.instruction}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10">
        <h3 className="text-lg font-medium text-amber-200/90">Практический уровень</h3>
        <p className="mt-1 text-sm text-gray-400">
          Мат в 1, 2 и 3 хода. Сделайте ход на доске и нажмите «Проверить». В каждой задаче указано, кто ходит первым — белые или чёрные.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => mateIn1Ids[0] && setView({ taskId: mateIn1Ids[0] })}
            disabled={mateIn1Ids.length === 0}
            className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-amber-500/50 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="font-medium text-white">Мат в 1 ход</span>
            <span className="mt-1 block text-sm text-gray-400">
              {mateIn1Count} {mateIn1Count === 1 ? 'задача' : mateIn1Count < 5 ? 'задачи' : 'задач'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => mateIn2Ids[0] && setView({ taskId: mateIn2Ids[0] })}
            disabled={mateIn2Ids.length === 0}
            className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-amber-500/50 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="font-medium text-white">Мат в 2 хода</span>
            <span className="mt-1 block text-sm text-gray-400">
              {mateIn2Count} {mateIn2Count === 1 ? 'задача' : mateIn2Count < 5 ? 'задачи' : 'задач'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => mateIn3Ids[0] && setView({ taskId: mateIn3Ids[0] })}
            disabled={mateIn3Ids.length === 0}
            className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-amber-500/50 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="font-medium text-white">Мат в 3 хода</span>
            <span className="mt-1 block text-sm text-gray-400">
              {mateIn3Count} {mateIn3Count === 1 ? 'задача' : mateIn3Count < 5 ? 'задачи' : 'задач'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default PracticePage;
