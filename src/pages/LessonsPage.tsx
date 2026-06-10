import { Link } from 'react-router-dom';
import ChessBoard from '../features/chessboard/ChessBoard';

const lessons = [
  {
    id: 1,
    title: 'Шахматная доска и расстановка фигур',
    description: 'Изучите клетки доски, обозначения и начальную расстановку фигур.',
    href: '/lessons/1',
  },
  {
    id: 2,
    title: 'Ходы пешек',
    description: 'Пешки ходят вперёд на одну клетку, бьют по диагонали.',
    href: '/lessons/2',
  },
  {
    id: 3,
    title: 'Ходы ладьи',
    description: 'Ладья ходит по горизонтали и вертикали на любое количество клеток.',
    href: '/lessons/3',
  },
  {
    id: 4,
    title: 'Ходы коня',
    description: 'Конь ходит буквой «Г»: на 2 клетки в одном направлении и 1 в перпендикулярном.',
    href: '/lessons/4',
  },
  {
    id: 5,
    title: 'Ходы слона',
    description: 'Слон ходит по диагонали на любое количество клеток.',
    href: '/lessons/5',
  },
  {
    id: 6,
    title: 'Ходы ферзя',
    description: 'Ферзь объединяет ходы ладьи и слона: по горизонтали, вертикали и диагонали.',
    href: '/lessons/6',
  },
  {
    id: 7,
    title: 'Ходы короля',
    description: 'Король ходит на одну клетку в любом направлении.',
    href: '/lessons/7',
  },
];

function LessonsPage() {
  return (
    <section className="mx-auto max-w-3xl">
      <h2 className="text-2xl font-semibold tracking-tight">Уроки</h2>
      <p className="mt-2 text-gray-300">
        Пошаговое изучение правил шахмат. Пройдите уроки по порядку для лучшего результата.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {lessons.map((lesson) => (
          <Link
            key={lesson.id}
            to={lesson.href}
            className="group rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-amber-500/50 hover:bg-white/10"
          >
            <h3 className="font-medium text-white group-hover:text-amber-400">
              {lesson.id}. {lesson.title}
            </h3>
            <p className="mt-1 text-sm text-gray-400">{lesson.description}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10">
        <h3 className="text-lg font-medium">Практика на доске</h3>
        <p className="mt-1 text-sm text-gray-300">
          Используйте доску ниже для отработки ходов
        </p>
        <div className="mt-4 flex justify-center">
          <ChessBoard />
        </div>
      </div>
    </section>
  );
}

export default LessonsPage;
