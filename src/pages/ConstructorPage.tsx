import { useState } from 'react';
import BoardConstructor from '../features/constructor/BoardConstructor';
import ChessSquare from '../features/chessboard/ChessSquare';
import type { Square } from '../features/chessboard/types';
import {
  createEmptyBoard,
  makePiece,
  cloneBoard,
  getLegalMoves,
  type Board,
} from '../features/chess/logic';

type Example = {
  id: string;
  title: string;
  description: string;
  board: Board;
  explanation: string;
};

const EXAMPLES: Example[] = [
  {
    id: 'check',
    title: 'Шах',
    description: 'Король под атакой, но может защититься',
    board: (() => {
      const b = createEmptyBoard();
      b[7][4] = makePiece('king', 'white');
      b[0][4] = makePiece('king', 'black');
      b[3][4] = makePiece('queen', 'white');
      return b;
    })(),
    explanation:
      'Белый ферзь на e5 атакует чёрного короля по вертикали e — это шах. Чёрные могут защититься: увести короля, прикрыть ферзём или взять ферзя.',
  },
  {
    id: 'mate',
    title: 'Мат',
    description: 'Король под атакой и не может защититься',
    board: (() => {
      const b = createEmptyBoard();
      // Классический мат ферзём и королём: чёрный король в углу a8, ферзь на c8, белый король поддерживает
      b[0][0] = makePiece('king', 'black');
      b[0][2] = makePiece('queen', 'white');
      b[2][1] = makePiece('king', 'white');
      return b;
    })(),
    explanation:
      'Чёрный король в углу a8 атакован белым ферзём на c8. Уйти некуда — все поля вокруг контролируются ферзём и белым королём. Это мат. Партия окончена.',
  },
  {
    id: 'stalemate',
    title: 'Пат',
    description: 'Король не под атакой, но нет допустимых ходов',
    board: (() => {
      const b = createEmptyBoard();
      // Пат: чёрный король на a8 не под шахом, но все соседние поля (b8, a7, b7) атакованы белыми
      b[0][0] = makePiece('king', 'black');
      b[1][2] = makePiece('queen', 'white');
      b[0][2] = makePiece('king', 'white');
      return b;
    })(),
    explanation:
      'Чёрный король на a8 не под шахом, но все клетки вокруг него (b8, a7, b7) атакованы белым ферзём и королём. Допустимых ходов нет — это пат. Партия заканчивается ничьей.',
  },
];

function ConstructorPage() {
  const [selectedExample, setSelectedExample] = useState<Example | null>(null);

  return (
    <section className="mx-auto max-w-5xl">
      <h2 className="text-2xl font-semibold tracking-tight">Конструктор доски</h2>
      <p className="mt-2 text-gray-300">
        Свободно расставляйте фигуры на доске, изучайте их ходы и визуализируйте базовые понятия.
      </p>

      <div className="mt-6">
        <h3 className="text-lg font-medium text-amber-200/90">Примеры позиций</h3>
        <p className="mt-1 text-sm text-gray-400">
          Изучите примеры шах, мат и пат на готовых позициях
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {EXAMPLES.map((example) => (
            <button
              key={example.id}
              type="button"
              onClick={() => setSelectedExample(example)}
              className={`rounded-xl border px-4 py-3 text-left transition ${
                selectedExample?.id === example.id
                  ? 'border-amber-500/50 bg-amber-500/10'
                  : 'border-white/10 bg-white/5 hover:border-amber-500/30 hover:bg-white/10'
              }`}
            >
              <span className="font-medium text-white">{example.title}</span>
              <p className="mt-1 text-xs text-gray-400">{example.description}</p>
            </button>
          ))}
        </div>
      </div>

      {selectedExample && (
        <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
          <div className="mb-3 flex items-start justify-between">
            <div>
              <h4 className="font-medium text-amber-200">{selectedExample.title}</h4>
              <p className="mt-1 text-sm text-gray-300">{selectedExample.explanation}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedExample(null)}
              className="text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="flex justify-center">
            <ExampleBoard key={selectedExample.id} board={selectedExample.board} />
          </div>
        </div>
      )}

      <div className="mt-8">
        <h3 className="text-lg font-medium text-amber-200/90">Свободная расстановка</h3>
        <p className="mt-1 text-sm text-gray-400">
          Используйте палитру фигур для создания собственных позиций. Кликните на фигуру на доске,
          чтобы увидеть её возможные ходы.
        </p>
        <div className="mt-4">
          <BoardConstructor showMoves={true} showStatus={true} />
        </div>
      </div>
    </section>
  );
}

function ExampleBoard({ board }: { board: Board }) {
  const [currentBoard] = useState<Board>(() => cloneBoard(board));
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [highlightedMoves, setHighlightedMoves] = useState<Set<string>>(new Set());

  const FILES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

  const handleSquareClick = (row: number, col: number) => {
    const squareId = `${row}-${col}`;
    const piece = currentBoard[row][col];

    if (piece) {
      if (selectedSquare === squareId) {
        setSelectedSquare(null);
        setHighlightedMoves(new Set());
      } else {
        setSelectedSquare(squareId);
        const moves = getLegalMoves(currentBoard, piece.color);
        const pieceMoves = moves.filter(
          (m) => m.fromRow === row && m.fromCol === col
        );
        const moveSquares = new Set(
          pieceMoves.map((m) => `${m.toRow}-${m.toCol}`)
        );
        setHighlightedMoves(moveSquares);
      }
    }
  };

  return (
    <div className="inline-block rounded-xl bg-gray-800/40 p-3 shadow-lg ring-1 ring-white/10">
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
              const piece = currentBoard[rowIndex][colIndex];
              const isSelected = square.id === selectedSquare;
              const isHighlighted = highlightedMoves.has(square.id);

              return (
                <ChessSquare
                  key={square.id}
                  square={square}
                  piece={piece}
                  isSelected={isSelected}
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

export default ConstructorPage;
