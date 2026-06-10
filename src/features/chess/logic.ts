import type { Piece } from '../chessboard/types';

export type Board = (Piece | null)[][];

export const cloneBoard = (board: Board): Board => board.map((row) => row.slice());

export const makePiece = (
  type: Piece['type'],
  color: Piece['color'],
  hasMoved: boolean = false
): Piece => ({ type, color, hasMoved });

export const isOnBoard = (row: number, col: number) =>
  row >= 0 && row < 8 && col >= 0 && col < 8;

export const findKingPosition = (board: Board, color: Piece['color']) => {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = board[r][c];
      if (piece?.type === 'king' && piece.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
};

export const isPathClear = (
  board: Board,
  fromRow: number,
  fromCol: number,
  toRow: number,
  toCol: number
) => {
  const dRow = Math.sign(toRow - fromRow);
  const dCol = Math.sign(toCol - fromCol);
  let r = fromRow + dRow;
  let c = fromCol + dCol;
  while (r !== toRow || c !== toCol) {
    if (board[r][c] !== null) return false;
    r += dRow;
    c += dCol;
  }
  return true;
};

export const isSquareAttacked = (
  board: Board,
  row: number,
  col: number,
  byColor: Piece['color']
) => {
  const enemy = byColor;
  // To test whether (row,col) is attacked by pawns of `enemy`, we need to look
  // for enemy pawns on the squares one rank *behind* the target (relative to pawn movement).
  const pawnDir = enemy === 'white' ? 1 : -1;
  const pawnAttackRows = row + pawnDir;
  for (const pc of [col - 1, col + 1]) {
    if (isOnBoard(pawnAttackRows, pc)) {
      const p = board[pawnAttackRows][pc];
      if (p && p.color === enemy && p.type === 'pawn') return true;
    }
  }
  const knightJumps = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightJumps) {
    const nr = row + dr;
    const nc = col + dc;
    if (!isOnBoard(nr, nc)) continue;
    const piece = board[nr][nc];
    if (piece && piece.color === enemy && piece.type === 'knight') return true;
  }
  const rookDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of rookDirs) {
    let nr = row + dr;
    let nc = col + dc;
    while (isOnBoard(nr, nc)) {
      const piece = board[nr][nc];
      if (piece) {
        if (piece.color === enemy && (piece.type === 'rook' || piece.type === 'queen')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }
  const bishopDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of bishopDirs) {
    let nr = row + dr;
    let nc = col + dc;
    while (isOnBoard(nr, nc)) {
      const piece = board[nr][nc];
      if (piece) {
        if (piece.color === enemy && (piece.type === 'bishop' || piece.type === 'queen')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (!isOnBoard(nr, nc)) continue;
      const piece = board[nr][nc];
      if (piece && piece.color === enemy && piece.type === 'king') return true;
    }
  }
  return false;
};

export const isKingInCheck = (board: Board, color: Piece['color']) => {
  const king = findKingPosition(board, color);
  if (!king) return false;
  const opponent: Piece['color'] = color === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, king.row, king.col, opponent);
};

export const applyMove = (
  board: Board,
  fromRow: number,
  fromCol: number,
  toRow: number,
  toCol: number,
  isCastlingRookMove?: { rookFromCol: number; rookToCol: number },
  enPassantCapture?: { row: number; col: number },
  promotion?: PromotionPiece
): Board => {
  const next = cloneBoard(board);
  const movingPiece = next[fromRow][fromCol];
  next[fromRow][fromCol] = null;
  if (enPassantCapture) {
    next[enPassantCapture.row][enPassantCapture.col] = null;
  }
  if (movingPiece?.type === 'pawn' && (toRow === 0 || toRow === 7)) {
    next[toRow][toCol] = {
      type: promotion ?? 'queen',
      color: movingPiece.color,
      hasMoved: true,
    };
  } else {
    next[toRow][toCol] = movingPiece ? { ...movingPiece, hasMoved: true } : null;
  }
  if (movingPiece?.type === 'king' && isCastlingRookMove) {
    const { rookFromCol, rookToCol } = isCastlingRookMove;
    const rook = next[fromRow][rookFromCol];
    next[fromRow][rookFromCol] = null;
    next[fromRow][rookToCol] = rook ? { ...rook, hasMoved: true } : null;
  }
  return next;
};

type MoveLegality = {
  ok: boolean;
  castling?: { rookFromCol: number; rookToCol: number };
  enPassantCapture?: { row: number; col: number };
};

export const isBasicMoveLegalForPiece = (
  board: Board,
  fromRow: number,
  fromCol: number,
  toRow: number,
  toCol: number,
  color: Piece['color'],
  enPassantTarget: { row: number; col: number } | null
): MoveLegality => {
  const piece = board[fromRow][fromCol];
  if (!piece || piece.color !== color) return { ok: false };
  const target = board[toRow][toCol];
  if (target && target.color === color) return { ok: false };
  const dRow = toRow - fromRow;
  const dCol = toCol - fromCol;
  const absRow = Math.abs(dRow);
  const absCol = Math.abs(dCol);

  switch (piece.type) {
    case 'pawn': {
      const dir = piece.color === 'white' ? -1 : 1;
      const startRow = piece.color === 'white' ? 6 : 1;
      if (dCol === 0) {
        if (dRow === dir && !target) return { ok: true };
        if (fromRow === startRow && dRow === 2 * dir) {
          const betweenRow = fromRow + dir;
          if (!board[betweenRow][fromCol] && !target) return { ok: true };
        }
        return { ok: false };
      }
      if (absCol === 1 && dRow === dir && target && target.color !== piece.color) return { ok: true };
      if (
        absCol === 1 &&
        dRow === dir &&
        !target &&
        enPassantTarget &&
        enPassantTarget.row === toRow &&
        enPassantTarget.col === toCol
      ) {
        const capturedRow = fromRow;
        const capturedCol = toCol;
        const captured = board[capturedRow][capturedCol];
        if (captured && captured.type === 'pawn' && captured.color !== piece.color) {
          return { ok: true, enPassantCapture: { row: capturedRow, col: capturedCol } };
        }
      }
      return { ok: false };
    }
    case 'rook': {
      if (fromRow !== toRow && fromCol !== toCol) return { ok: false };
      if (!isPathClear(board, fromRow, fromCol, toRow, toCol)) return { ok: false };
      return { ok: true };
    }
    case 'bishop': {
      if (absRow !== absCol) return { ok: false };
      if (!isPathClear(board, fromRow, fromCol, toRow, toCol)) return { ok: false };
      return { ok: true };
    }
    case 'queen': {
      const isDiagonal = absRow === absCol;
      const isStraight = fromRow === toRow || fromCol === toCol;
      if (!isDiagonal && !isStraight) return { ok: false };
      if (!isPathClear(board, fromRow, fromCol, toRow, toCol)) return { ok: false };
      return { ok: true };
    }
    case 'knight': {
      if ((absRow === 2 && absCol === 1) || (absRow === 1 && absCol === 2)) return { ok: true };
      return { ok: false };
    }
    case 'king': {
      if (absRow <= 1 && absCol <= 1) return { ok: true };
      if (absRow === 0 && absCol === 2) {
        const isWhite = piece.color === 'white';
        const homeRow = isWhite ? 7 : 0;
        if (fromRow !== homeRow || fromCol !== 4) return { ok: false };
        if (!(toCol === 6 || toCol === 2) || toRow !== homeRow) return { ok: false };
        if (piece.hasMoved) return { ok: false };
        const row = fromRow;
        const isShort = toCol > fromCol;
        const rookFromCol = isShort ? 7 : 0;
        const rookToCol = isShort ? toCol - 1 : toCol + 1;
        const rook = board[row][rookFromCol];
        if (!rook || rook.type !== 'rook' || rook.color !== piece.color) return { ok: false };
        if (rook.hasMoved) return { ok: false };
        const step = isShort ? 1 : -1;
        for (let c = fromCol + step; c !== rookFromCol; c += step) {
          if (board[row][c]) return { ok: false };
        }
        const opponent: Piece['color'] = piece.color === 'white' ? 'black' : 'white';
        if (isSquareAttacked(board, row, fromCol, opponent)) return { ok: false };
        for (const c of [fromCol + step, toCol]) {
          const tempBoard = applyMove(board, fromRow, fromCol, row, c);
          if (isKingInCheck(tempBoard, piece.color)) return { ok: false };
        }
        return { ok: true, castling: { rookFromCol, rookToCol } };
      }
      return { ok: false };
    }
    default:
      return { ok: false };
  }
};

const emptyEnPassant = null as { row: number; col: number } | null;

export const isMoveLegal = (
  board: Board,
  fromRow: number,
  fromCol: number,
  toRow: number,
  toCol: number,
  color: Piece['color'],
  enPassantTarget: { row: number; col: number } | null = emptyEnPassant,
  promotion?: PromotionPiece
): { ok: boolean; nextBoard?: Board } => {
  const { ok, castling, enPassantCapture } = isBasicMoveLegalForPiece(
    board,
    fromRow,
    fromCol,
    toRow,
    toCol,
    color,
    enPassantTarget
  );
  if (!ok) return { ok: false };
  const nextBoard = applyMove(board, fromRow, fromCol, toRow, toCol, castling, enPassantCapture, promotion);
  if (isKingInCheck(nextBoard, color)) return { ok: false };
  return { ok: true, nextBoard };
};

export const hasAnyLegalMove = (
  board: Board,
  color: Piece['color'],
  enPassantTarget: { row: number; col: number } | null = emptyEnPassant
) => {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = board[r][c];
      if (!piece || piece.color !== color) continue;
      for (let rr = 0; rr < 8; rr += 1) {
        for (let cc = 0; cc < 8; cc += 1) {
          const res = isMoveLegal(board, r, c, rr, cc, color, enPassantTarget);
          if (res.ok) return true;
        }
      }
    }
  }
  return false;
};

export type PromotionPiece = 'queen' | 'rook' | 'bishop' | 'knight';

export type Move = {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  promotion?: PromotionPiece;
};

export const getLegalMoves = (
  board: Board,
  color: Piece['color'],
  enPassantTarget: { row: number; col: number } | null = emptyEnPassant
): Move[] => {
  const moves: Move[] = [];
  for (let fromRow = 0; fromRow < 8; fromRow += 1) {
    for (let fromCol = 0; fromCol < 8; fromCol += 1) {
      const piece = board[fromRow][fromCol];
      if (!piece || piece.color !== color) continue;
      for (let toRow = 0; toRow < 8; toRow += 1) {
        for (let toCol = 0; toCol < 8; toCol += 1) {
          const isPromotionMove = piece.type === 'pawn' && (toRow === 0 || toRow === 7);
          if (isPromotionMove) {
            const promotions: PromotionPiece[] = ['queen', 'rook', 'bishop', 'knight'];
            for (const p of promotions) {
              const res = isMoveLegal(board, fromRow, fromCol, toRow, toCol, color, enPassantTarget, p);
              if (res.ok) moves.push({ fromRow, fromCol, toRow, toCol, promotion: p });
            }
            continue;
          }

          const res = isMoveLegal(board, fromRow, fromCol, toRow, toCol, color, enPassantTarget);
          if (res.ok) moves.push({ fromRow, fromCol, toRow, toCol });
        }
      }
    }
  }
  return moves;
};

export const isCheckmate = (
  board: Board,
  color: Piece['color'],
  enPassantTarget: { row: number; col: number } | null = emptyEnPassant
) => isKingInCheck(board, color) && !hasAnyLegalMove(board, color, enPassantTarget);

/** Пат: сторона color не под шахом, но не имеет ни одного легального хода */
export const isStalemate = (
  board: Board,
  color: Piece['color'],
  enPassantTarget: { row: number; col: number } | null = emptyEnPassant
) => !isKingInCheck(board, color) && !hasAnyLegalMove(board, color, enPassantTarget);

export const createEmptyBoard = (): Board =>
  Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => null));

export const initialBoard: Board = [
  [
    makePiece('rook', 'black'),
    makePiece('knight', 'black'),
    makePiece('bishop', 'black'),
    makePiece('queen', 'black'),
    makePiece('king', 'black'),
    makePiece('bishop', 'black'),
    makePiece('knight', 'black'),
    makePiece('rook', 'black'),
  ],
  Array.from({ length: 8 }, () => makePiece('pawn', 'black')),
  ...Array.from({ length: 4 }, () => Array.from({ length: 8 }, () => null)),
  Array.from({ length: 8 }, () => makePiece('pawn', 'white')),
  [
    makePiece('rook', 'white'),
    makePiece('knight', 'white'),
    makePiece('bishop', 'white'),
    makePiece('queen', 'white'),
    makePiece('king', 'white'),
    makePiece('bishop', 'white'),
    makePiece('knight', 'white'),
    makePiece('rook', 'white'),
  ],
];

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export const moveToNotation = (m: Move): string => {
  const from = `${FILES[m.fromCol]}${RANKS[m.fromRow]}`;
  const to = `${FILES[m.toCol]}${RANKS[m.toRow]}`;
  return `${from}-${to}`;
};

export const notationToMove = (s: string): Move | null => {
  if (s.length !== 5 || s[2] !== '-') return null;
  const fromCol = FILES.indexOf(s[0]);
  const fromRow = RANKS.indexOf(s[1]);
  const toCol = FILES.indexOf(s[3]);
  const toRow = RANKS.indexOf(s[4]);
  if (fromCol < 0 || fromRow < 0 || toCol < 0 || toRow < 0) return null;
  return { fromRow, fromCol, toRow, toCol };
};
