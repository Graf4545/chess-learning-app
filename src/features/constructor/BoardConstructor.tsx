import { useState, useCallback } from 'react';
import ChessSquare from '../chessboard/ChessSquare';
import type { Piece, Square } from '../chessboard/types';
import {
  createEmptyBoard,
  cloneBoard,
  makePiece,
  getLegalMoves,
  isKingInCheck,
  isMoveLegal,
  isStalemate,
  isCheckmate,
  findKingPosition,
  type PromotionPiece,
  type Board,
} from '../chess/logic';

const FILES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

type PiecePaletteItem = {
  piece: Piece;
  label: string;
};

const PIECE_TO_CHAR: Record<Piece['type'], Record<Piece['color'], string>> = {
  pawn: { white: '♙', black: '♟' },
  rook: { white: '♖', black: '♜' },
  knight: { white: '♘', black: '♞' },
  bishop: { white: '♗', black: '♝' },
  queen: { white: '♕', black: '♛' },
  king: { white: '♔', black: '♚' },
};

const PIECE_PALETTE: PiecePaletteItem[] = [
  { piece: makePiece('pawn', 'white'), label: 'Пешка' },
  { piece: makePiece('rook', 'white'), label: 'Ладья' },
  { piece: makePiece('knight', 'white'), label: 'Конь' },
  { piece: makePiece('bishop', 'white'), label: 'Слон' },
  { piece: makePiece('queen', 'white'), label: 'Ферзь' },
  { piece: makePiece('king', 'white'), label: 'Король' },
  { piece: makePiece('pawn', 'black'), label: 'Пешка' },
  { piece: makePiece('rook', 'black'), label: 'Ладья' },
  { piece: makePiece('knight', 'black'), label: 'Конь' },
  { piece: makePiece('bishop', 'black'), label: 'Слон' },
  { piece: makePiece('queen', 'black'), label: 'Ферзь' },
  { piece: makePiece('king', 'black'), label: 'Король' },
];

/** Количество королей данного цвета на доске */
function countKings(board: Board, color: Piece['color']): number {
  let n = 0;
  for (let r = 0; r < 8; r += 1)
    for (let c = 0; c < 8; c += 1) {
      const p = board[r][c];
      if (p?.type === 'king' && p.color === color) n += 1;
    }
  return n;
}

/** Короли стоят на соседних клетках (по правилам так быть не может) */
function areKingsAdjacent(board: Board): boolean {
  const wk = findKingPosition(board, 'white');
  const bk = findKingPosition(board, 'black');
  if (!wk || !bk) return false;
  const dr = Math.abs(wk.row - bk.row);
  const dc = Math.abs(wk.col - bk.col);
  return dr <= 1 && dc <= 1 && (dr !== 0 || dc !== 0);
}

/** Позиция допустима для режима «Играть»: по одному королю, не рядом, не под шахом, пешки не на 1/8 линии */
function isBoardValidForPlay(board: Board): { ok: boolean; message?: string } {
  if (countKings(board, 'white') !== 1) {
    return { ok: false, message: 'Должен быть ровно один белый король.' };
  }
  if (countKings(board, 'black') !== 1) {
    return { ok: false, message: 'Должен быть ровно один чёрный король.' };
  }
  if (areKingsAdjacent(board)) {
    return { ok: false, message: 'Короли не могут стоять рядом.' };
  }
  for (let c = 0; c < 8; c += 1) {
    if (board[0][c]?.type === 'pawn' || board[7][c]?.type === 'pawn') {
      return { ok: false, message: 'Пешки не могут стоять на 1-й или 8-й горизонтали.' };
    }
  }
  if (isKingInCheck(board, 'white')) {
    return { ok: false, message: 'Белый король под шахом — защитите его или уберите лишние фигуры.' };
  }
  if (isKingInCheck(board, 'black')) {
    return { ok: false, message: 'Чёрный король под шахом — защитите его или уберите лишние фигуры.' };
  }
  return { ok: true };
}

type BoardConstructorProps = {
  showMoves?: boolean;
  showStatus?: boolean;
};

export default function BoardConstructor({
  showMoves = true,
  showStatus = true,
}: BoardConstructorProps) {
  const [board, setBoard] = useState<Board>(createEmptyBoard());
  const [selectedPiece, setSelectedPiece] = useState<Piece | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [highlightedMoves, setHighlightedMoves] = useState<Set<string>>(new Set());
  const [mode, setMode] = useState<'setup' | 'play'>('setup');
  const [turn, setTurn] = useState<Piece['color']>('white');
  const [enPassantTarget, setEnPassantTarget] = useState<{ row: number; col: number } | null>(null);
  const [promotion, setPromotion] = useState<null | { fromRow: number; fromCol: number; toRow: number; toCol: number }>(null);
  const [setupError, setSetupError] = useState<string | null>(null);

  const applyResolvedMove = useCallback(
    (
      fromRow: number,
      fromCol: number,
      toRow: number,
      toCol: number,
      promotionPiece?: PromotionPiece
    ) => {
      const movingPiece = board[fromRow]?.[fromCol] ?? null;
      if (!movingPiece) return;

      const result = isMoveLegal(board, fromRow, fromCol, toRow, toCol, turn, enPassantTarget, promotionPiece);
      if (!result.ok || !result.nextBoard) return;

      const nextBoard = result.nextBoard;

      let nextEnPassant: { row: number; col: number } | null = null;
      if (movingPiece.type === 'pawn' && fromCol === toCol && Math.abs(toRow - fromRow) === 2) {
        const midRow = (fromRow + toRow) / 2;
        nextEnPassant = { row: midRow, col: fromCol };
      }

      setBoard(nextBoard);
      setEnPassantTarget(nextEnPassant);
      setSelectedSquare(null);
      setHighlightedMoves(new Set());
      setTurn((t) => (t === 'white' ? 'black' : 'white'));
    },
    [board, enPassantTarget, turn]
  );

  const handlePaletteClick = useCallback((piece: Piece) => {
    if (mode !== 'setup') return;
    setSelectedPiece(piece);
    setSelectedSquare(null);
    setHighlightedMoves(new Set());
    setSetupError(null);
  }, [mode]);

  const handleSquareClick = useCallback(
    (row: number, col: number) => {
      const squareId = `${row}-${col}`;
      const pieceOnSquare = board[row][col];

      if (selectedPiece) {
        if (mode !== 'setup') return;
        const isRemoving = pieceOnSquare && pieceOnSquare.type === selectedPiece.type && pieceOnSquare.color === selectedPiece.color;
        if (isRemoving) {
          setSetupError(null);
          const next = cloneBoard(board);
          next[row][col] = null;
          setBoard(next);
          setSelectedSquare(null);
          setHighlightedMoves(new Set());
          return;
        }
        // Проверки при постановке фигуры
        if (selectedPiece.type === 'pawn' && (row === 0 || row === 7)) {
          setSetupError('Пешки нельзя ставить на 1-ю или 8-ю горизонталь.');
          return;
        }
        if (selectedPiece.type === 'king') {
          const sameColorKings = countKings(board, selectedPiece.color);
          if (sameColorKings >= 1) {
            setSetupError('У каждой стороны может быть только один король.');
            return;
          }
        }
        const next = cloneBoard(board);
        next[row][col] = makePiece(selectedPiece.type, selectedPiece.color);
        if (selectedPiece.type === 'king') {
          if (isKingInCheck(next, selectedPiece.color)) {
            setSetupError('Король не может стоять под шахом.');
            return;
          }
          if (areKingsAdjacent(next)) {
            setSetupError('Короли не могут стоять на соседних клетках.');
            return;
          }
        }
        setSetupError(null);
        setBoard(next);
        setSelectedSquare(null);
        setHighlightedMoves(new Set());
        return;
      }

      if (mode === 'play') {
        if (!selectedSquare) {
          if (pieceOnSquare && pieceOnSquare.color === turn) {
            setSelectedSquare(squareId);
            if (showMoves) {
              const moves = getLegalMoves(board, turn, enPassantTarget);
              const pieceMoves = moves.filter((m) => m.fromRow === row && m.fromCol === col);
              setHighlightedMoves(new Set(pieceMoves.map((m) => `${m.toRow}-${m.toCol}`)));
            }
          }
          return;
        }

        if (selectedSquare === squareId) {
          setSelectedSquare(null);
          setHighlightedMoves(new Set());
          return;
        }

        const [fromRow, fromCol] = selectedSquare.split('-').map(Number);
        const movingPiece = board[fromRow]?.[fromCol] ?? null;
        if (!movingPiece) {
          setSelectedSquare(null);
          setHighlightedMoves(new Set());
          return;
        }

        if (pieceOnSquare && pieceOnSquare.color === movingPiece.color) {
          if (pieceOnSquare.color === turn) {
            setSelectedSquare(squareId);
            if (showMoves) {
              const moves = getLegalMoves(board, turn, enPassantTarget);
              const pieceMoves = moves.filter((m) => m.fromRow === row && m.fromCol === col);
              setHighlightedMoves(new Set(pieceMoves.map((m) => `${m.toRow}-${m.toCol}`)));
            }
          }
          return;
        }

        if (movingPiece.type === 'pawn' && (row === 0 || row === 7)) {
          setPromotion({ fromRow, fromCol, toRow: row, toCol: col });
          return;
        }

        applyResolvedMove(fromRow, fromCol, row, col);
        return;
      }

      if (pieceOnSquare && showMoves) {
        if (selectedSquare === squareId) {
          setSelectedSquare(null);
          setHighlightedMoves(new Set());
        } else {
          setSelectedSquare(squareId);
          const moves = getLegalMoves(board, pieceOnSquare.color);
          const pieceMoves = moves.filter(
            (m) => m.fromRow === row && m.fromCol === col
          );
          const moveSquares = new Set(
            pieceMoves.map((m) => `${m.toRow}-${m.toCol}`)
          );
          setHighlightedMoves(moveSquares);
        }
      } else if (!pieceOnSquare) {
        setSelectedSquare(null);
        setHighlightedMoves(new Set());
      }
    },
    [board, enPassantTarget, mode, selectedPiece, selectedSquare, showMoves, turn, applyResolvedMove]
  );

  const handleClear = useCallback(() => {
    setBoard(createEmptyBoard());
    setSelectedSquare(null);
    setHighlightedMoves(new Set());
    setSelectedPiece(null);
    setMode('setup');
    setTurn('white');
    setEnPassantTarget(null);
    setSetupError(null);
  }, []);

  const getStatus = useCallback(() => {
    let hasWhiteKing = false;
    let hasBlackKing = false;
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const p = board[r][c];
        if (!p || p.type !== 'king') continue;
        if (p.color === 'white') hasWhiteKing = true;
        if (p.color === 'black') hasBlackKing = true;
      }
    }
    if (!hasWhiteKing || !hasBlackKing) return null;

    if (isCheckmate(board, 'white', enPassantTarget)) {
      return { type: 'mate', color: 'white', message: 'Мат белым' };
    }
    if (isCheckmate(board, 'black', enPassantTarget)) {
      return { type: 'mate', color: 'black', message: 'Мат чёрным' };
    }
    if (isStalemate(board, 'white', enPassantTarget)) {
      return { type: 'stalemate', color: 'white', message: 'Пат белым' };
    }
    if (isStalemate(board, 'black', enPassantTarget)) {
      return { type: 'stalemate', color: 'black', message: 'Пат чёрным' };
    }
    if (isKingInCheck(board, 'white')) {
      return { type: 'check', color: 'white', message: 'Шах белым' };
    }
    if (isKingInCheck(board, 'black')) {
      return { type: 'check', color: 'black', message: 'Шах чёрным' };
    }
    return null;
  }, [board, enPassantTarget]);

  const status = showStatus && mode === 'play' ? getStatus() : null;

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <div className="flex-shrink-0">
        <div className="rounded-xl bg-gray-800/40 p-3 shadow-lg ring-1 ring-white/10">
          <div className="mb-3">
            <h4 className="text-sm font-medium text-gray-200">Палитра фигур</h4>
            <p className="mt-1 text-xs text-gray-400">
              Выберите фигуру и кликните на доску, чтобы поставить её
            </p>
          </div>

          {mode === 'play' && promotion && (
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
          <div className="mb-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('setup');
                setSelectedSquare(null);
                setHighlightedMoves(new Set());
                setSelectedPiece(null);
                setTurn('white');
                setEnPassantTarget(null);
                setSetupError(null);
              }}
              className={`flex-1 rounded-lg border px-2 py-1.5 text-xs transition ${
                mode === 'setup'
                  ? 'border-amber-500 bg-amber-500/20 text-amber-200'
                  : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:bg-white/10'
              }`}
            >
              Редактировать
            </button>
            <button
              type="button"
              onClick={() => {
                const valid = isBoardValidForPlay(board);
                if (!valid.ok) {
                  setSetupError(valid.message ?? 'Недопустимая позиция для игры.');
                  return;
                }
                setSetupError(null);
                setMode('play');
                setSelectedSquare(null);
                setHighlightedMoves(new Set());
                setSelectedPiece(null);
                setTurn('white');
                setEnPassantTarget(null);
              }}
              className={`flex-1 rounded-lg border px-2 py-1.5 text-xs transition ${
                mode === 'play'
                  ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:bg-white/10'
              }`}
            >
              Играть
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PIECE_PALETTE.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePaletteClick(item.piece)}
                disabled={mode !== 'setup'}
                className={`rounded-lg border px-2 py-1.5 text-xs transition ${
                  selectedPiece &&
                  selectedPiece.type === item.piece.type &&
                  selectedPiece.color === item.piece.color
                    ? 'border-amber-500 bg-amber-500/20 text-amber-200'
                    : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:bg-white/10'
                } ${mode !== 'setup' ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span className="inline-flex items-center justify-center gap-1.5">
                  <span>{item.label}</span>
                  <span style={{ fontFamily: 'Segoe UI Symbol, Noto Sans Symbols, sans-serif' }}>
                    {PIECE_TO_CHAR[item.piece.type][item.piece.color]}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="mt-3 w-full rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200 transition hover:bg-red-500/20"
          >
            Очистить доску
          </button>
        </div>
      </div>

      <div className="flex-1">
        <div className="inline-block rounded-xl bg-gray-800/40 p-3 shadow-lg ring-1 ring-white/10">
          {status && (
            <div
              className={`mb-2 rounded-lg border px-3 py-2 text-sm ${
                status.type === 'mate'
                  ? 'border-red-500/50 bg-red-500/10 text-red-200'
                  : status.type === 'check'
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-200'
                    : 'border-yellow-500/50 bg-yellow-500/10 text-yellow-200'
              }`}
            >
              <span className="font-medium">{status.message}</span>
              {status.type === 'mate' && (
                <p className="mt-1 text-xs opacity-90">
                  Король под атакой и не может уйти — партия окончена.
                </p>
              )}
              {status.type === 'check' && (
                <p className="mt-1 text-xs opacity-90">
                  Король под атакой, но есть ходы для защиты.
                </p>
              )}
              {status.type === 'stalemate' && (
                <p className="mt-1 text-xs opacity-90">
                  Король не под атакой, но нет допустимых ходов — ничья.
                </p>
              )}
            </div>
          )}
          {setupError && mode === 'setup' && (
            <div className="mb-2 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
              {setupError}
            </div>
          )}
          <div className="mb-2 text-sm text-gray-200">
            {selectedPiece ? (
              <span>
                Выбрано: {selectedPiece.color === 'white' ? 'белая' : 'чёрная'}{' '}
                {selectedPiece.type === 'pawn' && 'пешка'}
                {selectedPiece.type === 'rook' && 'ладья'}
                {selectedPiece.type === 'knight' && 'конь'}
                {selectedPiece.type === 'bishop' && 'слон'}
                {selectedPiece.type === 'queen' && 'ферзь'}
                {selectedPiece.type === 'king' && 'король'}
              </span>
            ) : (
              <span>
                {mode === 'play'
                  ? `Ход: ${turn === 'white' ? 'белых' : 'чёрных'}`
                  : showMoves
                    ? 'Кликните на фигуру, чтобы увидеть её возможные ходы'
                    : 'Выберите фигуру из палитры и кликните на доску'}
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
      </div>
    </div>
  );
}
