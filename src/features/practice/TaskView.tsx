import { useState, useCallback, useEffect } from 'react';
import PracticeBoard from './PracticeBoard';
import {
  getTaskById,
  verifyBasicPlacement,
  verifyMoveTarget,
  verifyFreeMove,
  verifyMateIn1,
  verifyPlayMove,
} from './tasks';
import { cloneBoard, isCheckmate, isMoveLegal, applyMove, type PromotionPiece } from '../chess/logic';
import { useAuth } from '../../contexts/AuthContext';

type Feedback = { correct: boolean; message: string };

function recordTaskResult(userId: string, correct: boolean) {
  try {
    const raw = localStorage.getItem(`chess_tasks_${userId}`) ?? '{"total":0,"success":0}';
    const data = JSON.parse(raw) as { total: number; success: number };
    data.total += 1;
    if (correct) data.success += 1;
    localStorage.setItem(`chess_tasks_${userId}`, JSON.stringify(data));
  } catch {
    // ignore
  }
}

type TaskViewProps = {
  taskId: string;
  taskIds?: string[];
  onBack: () => void;
  onNavigate?: (taskId: string) => void;
};

export default function TaskView({ taskId, taskIds, onBack, onNavigate }: TaskViewProps) {
  const { user } = useAuth();
  const task = getTaskById(taskId);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [freeMoveOk, setFreeMoveOk] = useState(false);
  const [playMoveLocked, setPlayMoveLocked] = useState(false);
  const [promotion, setPromotion] = useState<
    | null
    | {
        fromRow: number;
        fromCol: number;
        toRow: number;
        toCol: number;
        color: 'white' | 'black';
      }
  >(null);

  const [board, setBoard] = useState(() =>
    task ? cloneBoard(task.initialBoard) : null
  );
  const [mate2Step, setMate2Step] = useState<1 | 2>(1);
  const [mate3Step, setMate3Step] = useState<1 | 2 | 3>(1);
  const [moveTargetChosen, setMoveTargetChosen] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [lastMove, setLastMove] = useState<{
    fromRow: number;
    fromCol: number;
    toRow: number;
    toCol: number;
  } | null>(null);
  const [enPassantTarget, setEnPassantTarget] = useState<{ row: number; col: number } | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!task) {
      setBoard(null);
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    // React автоматически батчит эти setState вызовы в одном рендере
    setBoard(cloneBoard(task.initialBoard));
    setMate2Step(1);
    setMate3Step(1);
    setMoveTargetChosen(null);
    setLastMove(null);
    setEnPassantTarget(null);
    setFeedback(null);
    setFreeMoveOk(false);
    setPlayMoveLocked(false);
    setPromotion(null);
  }, [taskId]);

  const handlePlace = useCallback(
    (row: number, col: number) => {
      if (!task || task.type !== 'placement' || !board) return;
      const next = cloneBoard(board);
      next[row][col] = task.pieceToPlace;
      setBoard(next);
      setFeedback(null);
    },
    [task, board]
  );

  const handleMoveTargetChoose = useCallback((row: number, col: number) => {
    setMoveTargetChosen({ row, col });
    setFeedback(null);
  }, []);

  const handleMateMove = useCallback(
    (move: { fromRow: number; fromCol: number; toRow: number; toCol: number }) => {
      if (!task || !board) return;
      if (task.type === 'free_move' || task.type === 'play_move' || task.type === 'mate_in_1') {
        if (task.type === 'free_move' || task.type === 'play_move' || task.type === 'mate_in_1') {
          const pieceAtFrom = board[move.fromRow]?.[move.fromCol];
          const isPawnPromotionSquare =
            pieceAtFrom?.type === 'pawn' &&
            ((pieceAtFrom.color === 'white' && move.toRow === 0) ||
              (pieceAtFrom.color === 'black' && move.toRow === 7));

          if ((task.type === 'free_move' || task.type === 'mate_in_1') && isPawnPromotionSquare && pieceAtFrom) {
            // Pause and ask user for promotion choice
            setPromotion({
              fromRow: move.fromRow,
              fromCol: move.fromCol,
              toRow: move.toRow,
              toCol: move.toCol,
              color: pieceAtFrom.color,
            });
            setLastMove(move);
            setFeedback(null);
            return;
          }

          const res = isMoveLegal(
            board,
            move.fromRow,
            move.fromCol,
            move.toRow,
            move.toCol,
            task.turn,
            enPassantTarget
          );
          if (!res.ok || !res.nextBoard) return;

          let nextEnPassant: { row: number; col: number } | null = null;
          if (
            pieceAtFrom?.type === 'pawn' &&
            move.fromCol === move.toCol &&
            Math.abs(move.toRow - move.fromRow) === 2
          ) {
            nextEnPassant = { row: (move.fromRow + move.toRow) / 2, col: move.fromCol };
          }
          setEnPassantTarget(nextEnPassant);
          setBoard(res.nextBoard);
          if (task.type === 'free_move') setFreeMoveOk(true);
          if (task.type === 'play_move') setPlayMoveLocked(true);
        }
        setLastMove(move);
        setFeedback(null);
        return;
      }
      if (task.type === 'mate_in_2') {
        if (mate2Step === 1) {
          setLastMove(move);
          setFeedback(null);
        } else {
          setLastMove(move);
          setFeedback(null);
        }
      }
      if (task.type === 'mate_in_3') {
        setLastMove(move);
        setFeedback(null);
      }
    },
    [task, board, mate2Step, enPassantTarget]
  );

  const handleCheck = useCallback(() => {
    if (!task) return;
    let result: Feedback;

    if (task.type === 'placement') {
      if (!board) return;
      result = verifyBasicPlacement(task, board);
    } else if (task.type === 'move_target') {
      if (moveTargetChosen === null) {
        setFeedback({ correct: false, message: 'Выберите клетку на доске.' });
        return;
      }
      result = verifyMoveTarget(task, moveTargetChosen.row, moveTargetChosen.col);
    } else if (task.type === 'free_move') {
      if (lastMove === null) {
        setFeedback({ correct: false, message: 'Сделайте ход на доске.' });
        return;
      }
      result = freeMoveOk
        ? { correct: true, message: task.explanationCorrect }
        : verifyFreeMove(task, lastMove);
    } else if (task.type === 'play_move') {
      if (lastMove === null) {
        setFeedback({ correct: false, message: 'Сделайте ход на доске.' });
        return;
      }
      result = verifyPlayMove(task, lastMove);
    } else if (task.type === 'mate_in_1') {
      if (lastMove === null) {
        setFeedback({ correct: false, message: 'Сделайте ход на доске.' });
        return;
      }
      result = verifyMateIn1(task, lastMove);
    } else if (task.type === 'mate_in_2') {
      if (mate2Step === 1) {
        if (lastMove === null) {
          setFeedback({ correct: false, message: 'Сделайте первый ход белых.' });
          return;
        }
        const [white1] = task.solution;
        const match =
          lastMove.fromRow === white1.fromRow &&
          lastMove.fromCol === white1.fromCol &&
          lastMove.toRow === white1.toRow &&
          lastMove.toCol === white1.toCol;
        if (!match) {
          result = { correct: false, message: task.explanationWrong };
        } else {
          result = { correct: true, message: task.explanationCorrect };
          const [, blackMove] = task.solution;
          const afterWhite = applyMove(
            board!,
            lastMove.fromRow,
            lastMove.fromCol,
            lastMove.toRow,
            lastMove.toCol
          );
          const afterBlack = applyMove(
            afterWhite,
            blackMove.fromRow,
            blackMove.fromCol,
            blackMove.toRow,
            blackMove.toCol
          );
          let nextEp: { row: number; col: number } | null = null;
          if (
            blackMove.fromCol === blackMove.toCol &&
            Math.abs(blackMove.toRow - blackMove.fromRow) === 2
          ) {
            nextEp = { row: (blackMove.fromRow + blackMove.toRow) / 2, col: blackMove.fromCol };
          }
          setEnPassantTarget(nextEp);
          setBoard(afterBlack);
          setMate2Step(2);
          setLastMove(null);
          setFeedback(result);
          if (user) recordTaskResult(user.id, true);
          return;
        }
      } else {
        if (lastMove === null) {
          setFeedback({ correct: false, message: 'Сделайте матующий ход.' });
          return;
        }
        const nextBoard = applyMove(
          board!,
          lastMove.fromRow,
          lastMove.fromCol,
          lastMove.toRow,
          lastMove.toCol
        );
        let nextEnPassant: { row: number; col: number } | null = null;
        const pieceAtFrom = board?.[lastMove.fromRow]?.[lastMove.fromCol];
        if (
          pieceAtFrom?.type === 'pawn' &&
          lastMove.fromCol === lastMove.toCol &&
          Math.abs(lastMove.toRow - lastMove.fromRow) === 2
        ) {
          nextEnPassant = { row: (lastMove.fromRow + lastMove.toRow) / 2, col: lastMove.fromCol };
        }
        const opponent: 'white' | 'black' = task.turn === 'white' ? 'black' : 'white';
        const mate = isCheckmate(nextBoard, opponent, nextEnPassant);
        result = {
          correct: mate,
          message: mate ? task.explanationCorrect : task.explanationWrong,
        };
      }
    } else if (task.type === 'mate_in_3') {
      if (!board) return;
      if (lastMove === null) {
        setFeedback({ correct: false, message: 'Сделайте ход на доске.' });
        return;
      }

      const [white1, black1, white2, black2, white3] = task.solution;

      if (mate3Step === 1) {
        const match =
          lastMove.fromRow === white1.fromRow &&
          lastMove.fromCol === white1.fromCol &&
          lastMove.toRow === white1.toRow &&
          lastMove.toCol === white1.toCol;
        if (!match) {
          result = { correct: false, message: task.explanationWrong };
        } else {
          const afterWhite = applyMove(board, lastMove.fromRow, lastMove.fromCol, lastMove.toRow, lastMove.toCol);
          const afterBlack = applyMove(afterWhite, black1.fromRow, black1.fromCol, black1.toRow, black1.toCol);
          let nextEp: { row: number; col: number } | null = null;
          if (black1.fromCol === black1.toCol && Math.abs(black1.toRow - black1.fromRow) === 2) {
            nextEp = { row: (black1.fromRow + black1.toRow) / 2, col: black1.fromCol };
          }
          setEnPassantTarget(nextEp);
          setBoard(afterBlack);
          setMate3Step(2);
          setLastMove(null);
          result = { correct: true, message: task.explanationCorrect };
          setFeedback(result);
          if (user) recordTaskResult(user.id, true);
          return;
        }
      } else if (mate3Step === 2) {
        const match =
          lastMove.fromRow === white2.fromRow &&
          lastMove.fromCol === white2.fromCol &&
          lastMove.toRow === white2.toRow &&
          lastMove.toCol === white2.toCol;
        if (!match) {
          result = { correct: false, message: task.explanationWrong };
        } else {
          const afterWhite = applyMove(board, lastMove.fromRow, lastMove.fromCol, lastMove.toRow, lastMove.toCol);
          const afterBlack = applyMove(afterWhite, black2.fromRow, black2.fromCol, black2.toRow, black2.toCol);
          let nextEp: { row: number; col: number } | null = null;
          if (black2.fromCol === black2.toCol && Math.abs(black2.toRow - black2.fromRow) === 2) {
            nextEp = { row: (black2.fromRow + black2.toRow) / 2, col: black2.fromCol };
          }
          setEnPassantTarget(nextEp);
          setBoard(afterBlack);
          setMate3Step(3);
          setLastMove(null);
          result = { correct: true, message: task.explanationCorrect };
          setFeedback(result);
          if (user) recordTaskResult(user.id, true);
          return;
        }
      } else {
        const nextBoard = applyMove(board, lastMove.fromRow, lastMove.fromCol, lastMove.toRow, lastMove.toCol);
        let nextEnPassant: { row: number; col: number } | null = null;
        const pieceAtFrom = board[lastMove.fromRow]?.[lastMove.fromCol];
        if (
          pieceAtFrom?.type === 'pawn' &&
          lastMove.fromCol === lastMove.toCol &&
          Math.abs(lastMove.toRow - lastMove.fromRow) === 2
        ) {
          nextEnPassant = { row: (lastMove.fromRow + lastMove.toRow) / 2, col: lastMove.fromCol };
        }
        const opponent: 'white' | 'black' = task.turn === 'white' ? 'black' : 'white';
        const mate = isCheckmate(nextBoard, opponent, nextEnPassant);
        const match =
          lastMove.fromRow === white3.fromRow &&
          lastMove.fromCol === white3.fromCol &&
          lastMove.toRow === white3.toRow &&
          lastMove.toCol === white3.toCol;
        result = {
          correct: mate && match,
          message: mate && match ? task.explanationCorrect : task.explanationWrong,
        };
      }
    } else {
      result = { correct: false, message: 'Неизвестный тип задания.' };
    }

    setFeedback(result);
    if (user) recordTaskResult(user.id, result.correct);

    if (
      result.correct &&
      onNavigate &&
      taskIds &&
      (task.type === 'mate_in_1' || task.type === 'mate_in_2' || task.type === 'mate_in_3')
    ) {
      const idx = taskIds.indexOf(taskId);
      const nextId = idx >= 0 ? taskIds[idx + 1] : undefined;
      if (nextId) onNavigate(nextId);
    }
  }, [
    task,
    board,
    moveTargetChosen,
    lastMove,
    mate2Step,
    mate3Step,
    freeMoveOk,
    user,
    onNavigate,
    taskIds,
    taskId,
  ]);

  const navIdx = taskIds ? taskIds.indexOf(taskId) : -1;
  const prevId = navIdx > 0 && taskIds ? taskIds[navIdx - 1] : null;
  const nextId = navIdx >= 0 && taskIds ? taskIds[navIdx + 1] : null;

  const turnLabel = task && 'turn' in task ? (task.turn === 'white' ? 'белые' : 'чёрные') : '';

  if (!task || !board) {
    return (
      <section className="mx-auto max-w-3xl">
        <p className="text-gray-300">Задание не найдено.</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 text-amber-400 hover:underline"
        >
          ← Назад к списку
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-amber-400 hover:underline"
      >
        ← Назад к списку заданий
      </button>
      <h2 className="mt-4 text-2xl font-semibold tracking-tight">{task.title}</h2>
      <p className="mt-2 text-gray-300">{task.instruction}</p>
      {(task.type === 'mate_in_1' || task.type === 'mate_in_2' || task.type === 'mate_in_3') && (
        <p className="mt-2 flex items-center gap-2">
          <span className="text-sm text-gray-400">Сейчас ход:</span>
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-sm font-medium ${
              task.turn === 'white'
                ? 'bg-slate-100 text-slate-800'
                : 'bg-slate-700 text-slate-100'
            }`}
          >
            {task.turn === 'white' ? 'Белые' : 'Чёрные'}
          </span>
        </p>
      )}
      {task.type === 'mate_in_2' && (
        <p className="mt-1 text-sm text-amber-200/90">
          {mate2Step === 1
            ? `Шаг 1: сделайте первый ход (${turnLabel}).`
            : 'Шаг 2: дайте мат вторым ходом.'}
        </p>
      )}
      {task.type === 'mate_in_3' && (
        <p className="mt-1 text-sm text-amber-200/90">
          {mate3Step === 1
            ? 'Шаг 1: сделайте первый ход.'
            : mate3Step === 2
              ? 'Шаг 2: сделайте второй ход.'
              : 'Шаг 3: дайте мат третьим ходом.'}
        </p>
      )}

      <div className="mt-6 flex justify-center">
        {task.type === 'placement' && (
          <PracticeBoard
            board={board}
            mode="placement"
            pieceToPlace={task.pieceToPlace}
            onPlace={handlePlace}
          />
        )}
        {task.type === 'move_target' && (
          <PracticeBoard
            board={board}
            mode="move_target"
            pieceRow={task.pieceRow}
            pieceCol={task.pieceCol}
            highlightSquares={task.correctSquares}
            onChoose={handleMoveTargetChoose}
          />
        )}
        {task.type === 'free_move' && (
          <PracticeBoard
            board={board}
            mode="free_move"
            turn={task.turn}
            onMove={handleMateMove}
          />
        )}
        {(task.type === 'play_move' || task.type === 'mate_in_1' || task.type === 'mate_in_2' || task.type === 'mate_in_3') && (
          <PracticeBoard
            board={board}
            mode={task.type}
            turn={task.turn}
            onMove={handleMateMove}
            disabled={task.type === 'play_move' ? playMoveLocked : false}
          />
        )}
      </div>

      {promotion && (
        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-sm text-gray-200">Выберите, в какую фигуру превратить пешку:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {([
              { type: 'queen', label: 'Ферзь' },
              { type: 'rook', label: 'Ладья' },
              { type: 'bishop', label: 'Слон' },
              { type: 'knight', label: 'Конь' },
            ] as const).map((opt) => (
              <button
                key={opt.type}
                type="button"
                onClick={() => {
                  if (!board) return;
                  const res = isMoveLegal(
                    board,
                    promotion.fromRow,
                    promotion.fromCol,
                    promotion.toRow,
                    promotion.toCol,
                    promotion.color,
                    enPassantTarget,
                    opt.type as PromotionPiece
                  );
                  if (!res.ok || !res.nextBoard) return;
                  setBoard(res.nextBoard);
                  setPromotion(null);
                  setFreeMoveOk(true);
                }}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-gray-200 transition hover:border-amber-500/50 hover:bg-white/10"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={handleCheck}
          className="rounded-lg bg-amber-600 px-4 py-2 font-medium text-white transition hover:bg-amber-500"
        >
          Проверить
        </button>

        {onNavigate && prevId && (
          <button
            type="button"
            onClick={() => onNavigate(prevId)}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 font-medium text-white transition hover:border-amber-500/50 hover:bg-white/10"
          >
            ← Предыдущая
          </button>
        )}
        {onNavigate && nextId && (
          <button
            type="button"
            onClick={() => onNavigate(nextId)}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 font-medium text-white transition hover:border-amber-500/50 hover:bg-white/10"
          >
            Следующая →
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`mt-4 rounded-xl border p-4 ${
            feedback.correct
              ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
              : 'border-red-500/50 bg-red-500/10 text-red-200'
          }`}
        >
          <p className="font-medium">
            {feedback.correct ? 'Правильно!' : 'Неправильно'}
          </p>
          <p className="mt-1 text-sm opacity-95">{feedback.message}</p>
        </div>
      )}
    </section>
  );
}
