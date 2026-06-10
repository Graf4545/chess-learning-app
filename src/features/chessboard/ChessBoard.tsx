import { useState } from 'react';
import ChessSquare from './ChessSquare';
import type { Piece } from './types';
import {
  hasAnyLegalMove,
  isKingInCheck,
  isMoveLegal,
  isStalemate,
  initialBoard,
  type PromotionPiece,
  type Board,
} from '../chess/logic';
const files = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
function ChessBoard() {
  const [board, setBoard] = useState<Board>(initialBoard);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [currentTurn, setCurrentTurn] = useState<Piece['color']>('white');
  const [status, setStatus] = useState<string | null>(null);
  const [enPassantTarget, setEnPassantTarget] = useState<{ row: number; col: number } | null>(null);
  const [promotion, setPromotion] = useState<null | { fromRow: number; fromCol: number; toRow: number; toCol: number }>(null);

  const applyResolvedMove = (
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    promotionPiece?: PromotionPiece
  ) => {
    const movingPiece = board[fromRow]?.[fromCol] ?? null;
    if (!movingPiece) return;

    const moveResult = isMoveLegal(board, fromRow, fromCol, toRow, toCol, currentTurn, enPassantTarget, promotionPiece);
    if (!moveResult.ok || !moveResult.nextBoard) {
      return;
    }

    const nextBoard = moveResult.nextBoard;
    const nextTurn: Piece['color'] = currentTurn === 'white' ? 'black' : 'white';

    let nextEnPassant: { row: number; col: number } | null = null;
    if (movingPiece.type === 'pawn' && fromCol === toCol && Math.abs(toRow - fromRow) === 2) {
      const midRow = (fromRow + toRow) / 2;
      nextEnPassant = { row: midRow, col: fromCol };
    }

    const opponent = nextTurn;
    if (isKingInCheck(nextBoard, opponent) && !hasAnyLegalMove(nextBoard, opponent, nextEnPassant)) {
      setStatus(`Мат: выиграли ${currentTurn === 'white' ? 'белые' : 'чёрные'}`);
    } else if (isStalemate(nextBoard, opponent, nextEnPassant)) {
      setStatus('Пат: нет допустимых ходов');
    } else if (isKingInCheck(nextBoard, opponent)) {
      setStatus(`Шах ${opponent === 'white' ? 'белому' : 'чёрному'} королю`);
    } else {
      setStatus(null);
    }

    setBoard(nextBoard);
    setEnPassantTarget(nextEnPassant);
    setSelectedSquare(null);
    setCurrentTurn(nextTurn);
  };

  const handleSquareClick = (rowIndex: number, colIndex: number) => {
    const squareId = `${rowIndex}-${colIndex}`;
    const clickedPiece = board[rowIndex][colIndex];

    // Если ничего не выбрано — пробуем выбрать фигуру
    if (!selectedSquare) {
      if (clickedPiece) {
        // Разрешаем выбирать только фигуру текущего цвета
        if (clickedPiece.color === currentTurn) {
          setSelectedSquare(squareId);
        }
      }
      return;
    }

    // Если клик по уже выбранной клетке — снимаем выделение
    if (selectedSquare === squareId) {
      setSelectedSquare(null);
      return;
    }

    const [fromRow, fromCol] = selectedSquare.split('-').map(Number);
    const movingPiece = board[fromRow]?.[fromCol] ?? null;

    if (!movingPiece) {
      // На исходной клетке больше нет фигуры — просто сбросим выбор
      setSelectedSquare(null);
      return;
    }

    // Нельзя бить свою фигуру — тогда просто пере-выделяем другую
    if (clickedPiece && clickedPiece.color === movingPiece.color) {
      setSelectedSquare(squareId);
      return;
    }

    // Проверяем корректность хода по шахматным правилам (с учётом взятия на проходе)
    if (movingPiece.type === 'pawn' && (rowIndex === 0 || rowIndex === 7)) {
      setPromotion({ fromRow, fromCol, toRow: rowIndex, toCol: colIndex });
      return;
    }

    applyResolvedMove(fromRow, fromCol, rowIndex, colIndex);
  };

  const selectedLabel = selectedSquare
    ? `${files[Number(selectedSquare.split('-')[1])] ?? '?'}${ranks[Number(selectedSquare.split('-')[0])] ?? '?'}`
    : null;

  return (
    <div className="inline-block rounded-xl bg-gray-800/40 p-3 shadow-lg ring-1 ring-white/10">
      <div className="mb-2 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5 text-sm text-gray-200">
          <span>
            Ход:{' '}
            <span className="font-semibold text-white">
              {currentTurn === 'white' ? 'белых' : 'чёрных'}
            </span>
          </span>
          <span>
            Выбрано:{' '}
            <span className="font-semibold text-white">
              {selectedLabel ?? '—'}
            </span>
          </span>
          {status && (
            <span className="text-xs text-amber-300">
              {status}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedSquare(null);
            setBoard(initialBoard);
            setCurrentTurn('white');
            setStatus(null);
            setEnPassantTarget(null);
          }}
          className="text-sm text-gray-300 hover:text-white"
        >
          Сбросить
        </button>
      </div>

      <div className="grid grid-cols-9 overflow-hidden rounded-lg ring-1 ring-white/10">
        {/* Основная доска с цифрами слева */}
        {ranks.map((rank, rowIndex) => (
          <div key={rank} className="contents">
            <div className="flex items-center justify-center text-sm text-gray-300 bg-gray-900/40">
              {rank}
            </div>

            {Array.from({ length: 8 }, (_, colIndex) => {
              const isDark = (rowIndex + colIndex) % 2 === 1;
              const square = {
                id: `${rowIndex}-${colIndex}`,
                row: rowIndex,
                col: colIndex,
                color: isDark ? 'dark' : 'light',
              } as const;

              return (
                <ChessSquare
                  key={square.id}
                  square={square}
                  piece={board[rowIndex][colIndex]}
                  isSelected={square.id === selectedSquare}
                  isHighlighted={false}
                  onClick={() => handleSquareClick(rowIndex, colIndex)}
                />
              );
            })}
          </div>
        ))}
      </div>

      {promotion && (
        <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3">
          <div className="text-sm text-gray-200">Превращение пешки:</div>
          <div className="mt-2 flex flex-wrap gap-2">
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
                  applyResolvedMove(promotion.fromRow, promotion.fromCol, promotion.toRow, promotion.toCol, opt.type);
                  setPromotion(null);
                }}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-gray-200 transition hover:border-amber-500/50 hover:bg-white/10"
              >
                {opt.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPromotion(null)}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-gray-200 transition hover:bg-white/10"
            >
              Отмена
            </button>
          </div>
        </div>
      )}
      {/* Нижние буквы */}
      <div className="grid grid-cols-9 mt-2 text-gray-300">
        <div className="bg-gray-900/40 rounded-md" />
        {files.map((file) => (
          <div
            key={file}
            className="text-center text-sm bg-gray-900/40 rounded-md py-1"
          >
            {file}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ChessBoard;
