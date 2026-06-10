import { useMemo, useState } from 'react';
import ChessSquare from './ChessSquare';
import type { Piece, PieceColor, PieceType } from './types';

type DemoPieceConfig = {
  type: PieceType;
  color: PieceColor;
};

type Props = {
  piece: DemoPieceConfig;
};

type Board = (Piece | null)[][];

const createEmptyBoard = (): Board =>
  Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => null));

const isOnBoard = (row: number, col: number) => row >= 0 && row < 8 && col >= 0 && col < 8;

const files = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

const centerRow = 3;
const centerCol = 3;

function getMovesForPiece(type: PieceType, color: PieceColor, row: number, col: number) {
  const moves: { row: number; col: number }[] = [];

  switch (type) {
    case 'pawn': {
      const dir = color === 'white' ? -1 : 1;
      const oneStep = { row: row + dir, col };
      if (isOnBoard(oneStep.row, oneStep.col)) moves.push(oneStep);

      const twoStep = { row: row + 2 * dir, col };
      if (isOnBoard(twoStep.row, twoStep.col)) moves.push(twoStep);

      const captureLeft = { row: row + dir, col: col - 1 };
      const captureRight = { row: row + dir, col: col + 1 };
      if (isOnBoard(captureLeft.row, captureLeft.col)) moves.push(captureLeft);
      if (isOnBoard(captureRight.row, captureRight.col)) moves.push(captureRight);
      break;
    }
    case 'rook': {
      const directions = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      directions.forEach(([dr, dc]) => {
        let r = row + dr;
        let c = col + dc;
        while (isOnBoard(r, c)) {
          moves.push({ row: r, col: c });
          r += dr;
          c += dc;
        }
      });
      break;
    }
    case 'bishop': {
      const directions = [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ];
      directions.forEach(([dr, dc]) => {
        let r = row + dr;
        let c = col + dc;
        while (isOnBoard(r, c)) {
          moves.push({ row: r, col: c });
          r += dr;
          c += dc;
        }
      });
      break;
    }
    case 'queen': {
      const directions = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ];
      directions.forEach(([dr, dc]) => {
        let r = row + dr;
        let c = col + dc;
        while (isOnBoard(r, c)) {
          moves.push({ row: r, col: c });
          r += dr;
          c += dc;
        }
      });
      break;
    }
    case 'knight': {
      const jumps = [
        [-2, -1],
        [-2, 1],
        [-1, -2],
        [-1, 2],
        [1, -2],
        [1, 2],
        [2, -1],
        [2, 1],
      ];
      jumps.forEach(([dr, dc]) => {
        const r = row + dr;
        const c = col + dc;
        if (isOnBoard(r, c)) moves.push({ row: r, col: c });
      });
      break;
    }
    case 'king': {
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          if (dr === 0 && dc === 0) continue;
          const r = row + dr;
          const c = col + dc;
          if (isOnBoard(r, c)) moves.push({ row: r, col: c });
        }
      }
      break;
    }
    default:
      break;
  }

  return moves;
}

function PieceDemoBoard({ piece }: Props) {
  const [manualColor, setManualColor] = useState<PieceColor | null>(null);
  const [pieceRow, setPieceRow] = useState(centerRow);
  const [pieceCol, setPieceCol] = useState(centerCol);
  const color = manualColor ?? piece.color;

  const board = useMemo(() => {
    const next = createEmptyBoard();
    next[pieceRow][pieceCol] = { type: piece.type, color };
    return next;
  }, [piece.type, color, pieceRow, pieceCol]);

  const moves = useMemo(
    () => getMovesForPiece(piece.type, color, pieceRow, pieceCol),
    [piece.type, color, pieceRow, pieceCol],
  );

  const highlighted = new Set(moves.map((m) => `${m.row}-${m.col}`));

  const handleSquareClick = (rowIndex: number, colIndex: number) => {
    if (rowIndex === pieceRow && colIndex === pieceCol) return;
    if (highlighted.has(`${rowIndex}-${colIndex}`)) {
      setPieceRow(rowIndex);
      setPieceCol(colIndex);
    }
  };

  const handleResetPosition = () => {
    setPieceRow(centerRow);
    setPieceCol(centerCol);
  };

  return (
    <div className="inline-block rounded-xl bg-gray-800/40 p-3 shadow-lg ring-1 ring-white/10">
      <div className="mb-2 flex items-center justify-between gap-4">
        <div className="text-sm text-gray-200">
          Кликните по зелёной клетке, чтобы передвинуть фигуру.
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetPosition}
            className="text-sm text-gray-300 hover:text-white"
          >
            В центр
          </button>
          <div className="inline-flex rounded-lg bg-gray-900/60 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setManualColor('white')}
            className={`px-2 py-1 rounded-md transition ${
              color === 'white'
                ? 'bg-amber-500 text-gray-900'
                : 'text-gray-200 hover:text-white'
            }`}
          >
            Белые
          </button>
          <button
            type="button"
            onClick={() => setManualColor('black')}
            className={`px-2 py-1 rounded-md transition ${
              color === 'black'
                ? 'bg-amber-500 text-gray-900'
                : 'text-gray-200 hover:text-white'
            }`}
          >
            Чёрные
          </button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-9 overflow-hidden rounded-lg ring-1 ring-white/10">
        {ranks.map((rank, rowIndex) => (
          <div key={rank} className="contents">
            <div className="flex items-center justify-center bg-gray-900/40 text-sm text-gray-300">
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
              const pieceOnSquare = board[rowIndex][colIndex];
              const isHighlighted = highlighted.has(square.id);

              return (
                <ChessSquare
                  key={square.id}
                  square={square}
                  piece={pieceOnSquare}
                  isSelected={false}
                  isHighlighted={isHighlighted}
                  onClick={() => handleSquareClick(rowIndex, colIndex)}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-9 text-gray-300">
        <div className="rounded-md bg-gray-900/40" />
        {files.map((file) => (
          <div
            key={file}
            className="rounded-md bg-gray-900/40 py-1 text-center text-sm"
          >
            {file}
          </div>
        ))}
      </div>
    </div>
  );
}

export default PieceDemoBoard;

