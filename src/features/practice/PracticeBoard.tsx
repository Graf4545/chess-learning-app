import { useState } from 'react';
import ChessSquare from '../chessboard/ChessSquare';
import type { Piece, Square } from '../chessboard/types';
import type { Board } from '../chess/logic';
import { isMoveLegal } from '../chess/logic';

const FILES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

type PracticeMode = 'placement' | 'move_target' | 'free_move' | 'play_move' | 'mate_in_1' | 'mate_in_2' | 'mate_in_3';

type BaseProps = {
  board: Board;
  mode: PracticeMode;
};

type PlacementProps = BaseProps & {
  mode: 'placement';
  pieceToPlace: Piece;
  onPlace: (row: number, col: number) => void;
};

type MoveTargetProps = BaseProps & {
  mode: 'move_target';
  pieceRow: number;
  pieceCol: number;
  highlightSquares?: { row: number; col: number }[];
  onChoose: (row: number, col: number) => void;
};

type MateProps = BaseProps & {
  mode: 'free_move' | 'play_move' | 'mate_in_1' | 'mate_in_2' | 'mate_in_3';
  turn: Piece['color'];
  onMove: (move: { fromRow: number; fromCol: number; toRow: number; toCol: number }) => void;
  allowedFrom?: { row: number; col: number };
  disabled?: boolean;
};

export type PracticeBoardProps = PlacementProps | MoveTargetProps | MateProps;

function PracticeBoard(props: PracticeBoardProps) {
  const { board, mode } = props;
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);

  const handleClick = (row: number, col: number) => {
    const squareId = `${row}-${col}`;

    if (mode === 'placement') {
      if (board[row][col] === null) {
        props.onPlace(row, col);
      }
      return;
    }

    if (mode === 'move_target') {
      props.onChoose(row, col);
      return;
    }

    if (mode === 'free_move' || mode === 'play_move' || mode === 'mate_in_1' || mode === 'mate_in_2' || mode === 'mate_in_3') {
      if ((props as MateProps).disabled) return;
      const piece = board[row][col];
      if (!selectedSquare) {
        if (
          piece &&
          piece.color === props.turn &&
          (!props.allowedFrom || (props.allowedFrom.row === row && props.allowedFrom.col === col))
        ) {
          setSelectedSquare(squareId);
        }
        return;
      }
      if (selectedSquare === squareId) {
        setSelectedSquare(null);
        return;
      }
      const [fromRow, fromCol] = selectedSquare.split('-').map(Number);
      const movingPiece = board[fromRow][fromCol];
      if (piece && movingPiece && piece.color === movingPiece.color) {
        setSelectedSquare(squareId);
        return;
      }
      const result = isMoveLegal(
        board,
        fromRow,
        fromCol,
        row,
        col,
        props.turn
      );
      if (result.ok) {
        props.onMove({ fromRow, fromCol, toRow: row, toCol: col });
        setSelectedSquare(null);
      }
      return;
    }
  };

  const highlightSquares =
    mode === 'move_target' && 'highlightSquares' in props
      ? new Set(
          (props.highlightSquares ?? []).map((s) => `${s.row}-${s.col}`)
        )
      : null;

  return (
    <div className="inline-block rounded-xl bg-gray-800/40 p-3 shadow-lg ring-1 ring-white/10">
      <div className="mb-2 flex items-center justify-between gap-4">
        <span className="text-sm text-gray-200">
          {mode === 'placement' && 'Кликните по клетке, чтобы поставить фигуру'}
          {mode === 'move_target' && 'Выберите клетку, на которую может пойти фигура'}
          {(mode === 'free_move' || mode === 'play_move' || mode === 'mate_in_1' || mode === 'mate_in_2' || mode === 'mate_in_3') && (
            <>Ход: {(props as MateProps).turn === 'white' ? 'белые' : 'чёрные'}</>
          )}
        </span>
        {selectedSquare && (mode === 'free_move' || mode === 'play_move' || mode === 'mate_in_1' || mode === 'mate_in_2' || mode === 'mate_in_3') && (
          <span className="text-xs text-amber-300">
            Выбрано: {FILES[Number(selectedSquare.split('-')[1])]}
            {RANKS[Number(selectedSquare.split('-')[0])]}
          </span>
        )}
      </div>
      <div className="grid grid-cols-9 overflow-hidden rounded-lg ring-1 ring-white/10">
        {RANKS.map((rank, rowIndex) => (
          <div key={rank} className="contents">
            <div className="flex items-center justify-center bg-gray-900/40 text-sm text-gray-300">
              {rank}
            </div>
            {Array.from({ length: 8 }, (_, colIndex) => {
              const isDark = (rowIndex + colIndex) % 2 === 1;
              const square: Square = {
                id: `${rowIndex}-${colIndex}`,
                row: rowIndex,
                col: colIndex,
                color: isDark ? 'dark' : 'light',
              };
              const piece = board[rowIndex][colIndex];
              const isHighlighted =
                highlightSquares !== null &&
                highlightSquares.has(square.id);

              return (
                <ChessSquare
                  key={square.id}
                  square={square}
                  piece={piece}
                  isSelected={square.id === selectedSquare}
                  isHighlighted={isHighlighted}
                  onClick={() => handleClick(rowIndex, colIndex)}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-9 text-gray-300">
        <div className="rounded-md bg-gray-900/40" />
        {FILES.map((file) => (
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

export default PracticeBoard;
