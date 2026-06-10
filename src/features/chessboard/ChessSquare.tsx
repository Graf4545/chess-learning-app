import type { Piece, Square } from './types';

type Props = {
  square: Square;
  piece: Piece | null;
  isSelected: boolean;
  isHighlighted?: boolean;
  onClick: () => void;
};

const PIECE_TO_CHAR: Record<Piece['type'], Record<Piece['color'], string>> = {
  pawn: { white: '♙', black: '♟' },
  rook: { white: '♖', black: '♜' },
  knight: { white: '♘', black: '♞' },
  bishop: { white: '♗', black: '♝' },
  queen: { white: '♕', black: '♛' },
  king: { white: '♔', black: '♚' },
};

const PIECE_FONT =
  '"Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", "Noto Sans Symbols", "Symbola", sans-serif';

function ChessSquare({ square, piece, isSelected, isHighlighted, onClick }: Props) {
  // Контурный стиль: круглые значки, белые — светлый круг и тёмный контур, чёрные — тёмный круг и светлый контур
  const pieceStyles =
    piece?.color === 'white'
      ? 'bg-gradient-to-b from-slate-100 to-slate-300 text-slate-900 border border-slate-400 shadow-[0_2px_4px_rgba(15,23,42,0.45)]'
      : 'bg-gradient-to-b from-slate-800 to-slate-950 text-slate-50 border border-slate-600 shadow-[0_2px_6px_rgba(0,0,0,0.65)]';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`Square ${square.id}${piece ? `, ${piece.color} ${piece.type}` : ''}`}
      className={`
        aspect-square
        w-[clamp(2.25rem,8vw,4rem)]
        flex items-center justify-center cursor-pointer select-none
        transition-colors duration-150
        focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900
        ${square.color === 'dark' ? 'bg-[#769656]' : 'bg-[#f0d9b5]'}
        ${isSelected ? 'ring-2 ring-amber-400 ring-inset' : ''}
        ${isHighlighted ? 'relative' : ''}
      `}
      style={
        // Яркая подсветка возможных ходов в уроках: заливка + толстая рамка
        isHighlighted
          ? {
              backgroundColor: square.color === 'dark' ? 'rgba(34, 197, 94, 0.5)' : 'rgba(134, 239, 172, 0.55)',
              boxShadow: 'inset 0 0 0 4px rgba(22, 163, 74, 1)',
            }
          : undefined
      }
    >
      {piece && (
        <span
          className={`
            flex items-center justify-center
            h-[clamp(1.9rem,4.4vw,2.6rem)]
            w-[clamp(1.9rem,4.4vw,2.6rem)]
            rounded-full
            text-[clamp(1.35rem,4vw,2.05rem)] font-medium leading-none antialiased
            ${pieceStyles}
          `}
          style={{
            fontFamily: PIECE_FONT,
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
          }}
        >
          {PIECE_TO_CHAR[piece.type][piece.color]}
        </span>
      )}
    </button>
  );
}
export default ChessSquare;
