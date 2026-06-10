export type SquareColor = 'light' | 'dark';

export interface Square {
  row: number;
  col: number;
  color: SquareColor;
  id: string;
}

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type PieceColor = 'white' | 'black';

export type Piece = {
  type: PieceType;
  color: PieceColor;
  hasMoved?: boolean;
};