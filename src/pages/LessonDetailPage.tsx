import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ChessBoard from '../features/chessboard/ChessBoard';
import PieceDemoBoard from '../features/chessboard/PieceDemoBoard';
import type { PieceType } from '../features/chessboard/types';
type LessonMeta = {
  title: string;
  description: string;
  content: string[];
  demoPiece?: { type: PieceType; color: 'white' | 'black' };
};

const lessonContent: Record<number, LessonMeta> = {
  1: {
    title: 'Шахматная доска и расстановка фигур',
    description: 'Изучите клетки доски и начальную расстановку',
    content: [
      'Шахматная доска состоит из 64 клеток: 8 горизонталей и 8 вертикалей.',
      'Клетки чередуются по цвету (светлые и тёмные).',
      'В начале игры фигуры расставляются на двух крайних горизонталях у каждого игрока.',
      'Пешки стоят на второй горизонтали.',
    ],
  },
  2: {
    title: 'Ходы пешек',
    description: 'Правила движения пешек',
    content: [
      'Пешка ходит на одну клетку вперёд.',
      'Из начальной позиции пешка может сходить на 2 клетки вперёд.',
      'Бьёт пешка по диагонали на одну клетку вперёд.',
    ],
    demoPiece: { type: 'pawn', color: 'white' },
  },
  3: {
    title: 'Ходы ладьи',
    description: 'Ладья ходит по прямым линиям',
    content: [
      'Ладья ходит по горизонтали и вертикали.',
      'Может двигаться на любое количество свободных клеток.',
      'Не может перепрыгивать через другие фигуры.',
    ],
    demoPiece: { type: 'rook', color: 'white' },
  },
  4: {
    title: 'Ходы коня',
    description: 'Конь ходит буквой «Г»',
    content: [
      'Конь ходит на 2 клетки в одном направлении и 1 в перпендикулярном.',
      'Единственная фигура, которая может перепрыгивать через другие.',
      'Может «перепрыгнуть» через свои и чужие фигуры.',
    ],
    demoPiece: { type: 'knight', color: 'white' },
  },
  5: {
    title: 'Ходы слона',
    description: 'Слон ходит по диагонали',
    content: [
      'Слон ходит только по диагонали.',
      'Может двигаться на любое количество свободных клеток.',
      'У каждого игрока один слон на светлых полях, другой — на тёмных.',
    ],
    demoPiece: { type: 'bishop', color: 'white' },
  },
  6: {
    title: 'Ходы ферзя',
    description: 'Самая сильная фигура',
    content: [
      'Ферзь объединяет ходы ладьи и слона.',
      'Ходит по горизонтали, вертикали и диагонали на любое количество клеток.',
      'Не может перепрыгивать через другие фигуры.',
    ],
    demoPiece: { type: 'queen', color: 'white' },
  },
  7: {
    title: 'Ходы короля',
    description: 'Главная фигура',
    content: [
      'Король ходит на одну клетку в любом направлении (включая по диагонали).',
      'Короля нельзя ставить под удар (в шах).',
      'Игра заканчивается матом, когда королю некуда уйти от шаха.',
    ],
    demoPiece: { type: 'king', color: 'white' },
  },
};

function LessonDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const lessonId = id ? parseInt(id, 10) : 0;
  const lesson = lessonContent[lessonId];

  if (!lesson) {
    return (
      <section className="mx-auto max-w-3xl text-center">
        <h2 className="text-2xl font-semibold">Урок не найден</h2>
        <Link to="/lessons" className="mt-4 inline-block text-amber-400 hover:underline">
          Вернуться к урокам
        </Link>
      </section>
    );
  }

  function markComplete() {
    if (user) {
      const progress = JSON.parse(
        localStorage.getItem(`chess_progress_${user.id}`) ?? '{}'
      );
      progress[`lesson_${lessonId}`] = true;
      localStorage.setItem(`chess_progress_${user.id}`, JSON.stringify(progress));
      navigate('/progress');
    }
  }

  return (
    <section className="mx-auto max-w-3xl">
      <Link
        to="/lessons"
        className="text-sm text-amber-400 hover:underline"
      >
        ← К списку уроков
      </Link>

      <h2 className="mt-4 text-2xl font-semibold tracking-tight">
        Урок {lessonId}. {lesson.title}
      </h2>
      <p className="mt-1 text-gray-300">{lesson.description}</p>

      <ul className="mt-6 space-y-2">
        {lesson.content.map((item, i) => (
          <li key={i} className="flex gap-2 text-gray-300">
            <span className="text-amber-400">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        <h3 className="text-lg font-medium">Визуализация ходов на доске</h3>
        {lesson.demoPiece ? (
          <p className="mt-1 text-sm text-gray-400">
            Кликайте по зелёным клеткам, чтобы передвинуть фигуру.
          </p>
        ) : (
          <p className="mt-1 text-sm text-gray-400">
            Выберите фигуру и сделайте ход. Можно играть обеими сторонами.
          </p>
        )}
        <div className="mt-4 flex justify-center">
          {lesson.demoPiece ? (
            <PieceDemoBoard piece={lesson.demoPiece} />
          ) : (
            <ChessBoard />
          )}
        </div>
      </div>

      {lesson.demoPiece && (
        <div className="mt-8">
          <h3 className="text-lg font-medium">Практика на полной доске</h3>
          <p className="mt-1 text-sm text-gray-400">
            Выберите фигуру и сделайте ход. Можно играть обеими сторонами.
          </p>
          <div className="mt-4 flex justify-center">
            <ChessBoard />
          </div>
        </div>
      )}

      {isAuthenticated && user && (
        <div className="mt-8">
          <button
            onClick={markComplete}
            className="rounded-lg bg-amber-600 px-4 py-2 font-medium text-white transition hover:bg-amber-500"
          >
            Отметить урок пройденным
          </button>
        </div>
      )}
    </section>
  );
}

export default LessonDetailPage;
