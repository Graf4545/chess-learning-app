import { Link } from 'react-router-dom';
import ChessBoard from '../features/chessboard/ChessBoard';

function HomePage() {
  return (
    <section className="flex flex-col items-center gap-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight">Обучение шахматам</h2>
        <p className="mt-2 text-sm text-gray-300">
          Изучайте правила, проходите уроки и отслеживайте прогресс
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-4">
          <Link
            to="/lessons"
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-500"
          >
            Уроки
          </Link>
          <Link
            to="/rules"
            className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium transition hover:border-amber-500/50"
          >
            Правила
          </Link>
          <Link
            to="/progress"
            className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium transition hover:border-amber-500/50"
          >
            Прогресс
          </Link>
        </div>
      </div>

      <div className="w-full max-w-xl">
        <h3 className="text-center text-lg font-medium">Шахматная доска</h3>
        <p className="mt-1 text-center text-sm text-gray-300">
          Нажимай на клетки, чтобы выделять их
        </p>
        <div className="mt-4 flex justify-center">
          <ChessBoard />
        </div>
      </div>
    </section>
  );
}

export default HomePage;
