import type { Piece } from '../chessboard/types';
import type { Board, Move } from '../chess/logic';

export type PracticeLevel = 'basic' | 'advanced';

/** Базовое: поставить фигуру на правильную клетку */
export interface BasicPlacementTask {
  type: 'placement';
  id: string;
  title: string;
  instruction: string;
  /** Начальная доска (без искомой фигуры на целевой клетке) */
  initialBoard: Board;
  /** Какую фигуру нужно поставить */
  pieceToPlace: Piece;
  /** Правильная клетка (row, col) */
  correctRow: number;
  correctCol: number;
  explanationCorrect: string;
  explanationWrong: string;
}

/** Базовое: выбрать клетку, на которую может пойти фигура */
export interface BasicMoveTargetTask {
  type: 'move_target';
  id: string;
  title: string;
  instruction: string;
  initialBoard: Board;
  /** Клетка фигуры, которой ходим */
  pieceRow: number;
  pieceCol: number;
  /** Список правильных клеток назначения (хотя бы одна) */
  correctSquares: { row: number; col: number }[];
  explanationCorrect: string;
  explanationWrong: string;
}

/** Базовое: сделать правильный ход (например, рокировку) */
export interface BasicPlayMoveTask {
  type: 'play_move';
  id: string;
  title: string;
  instruction: string;
  initialBoard: Board;
  turn: Piece['color'];
  /** Правильный ход */
  solution: Move;
  explanationCorrect: string;
  explanationWrong: string;
}

/** Базовое: сделать любой легальный ход указанной фигурой */
export interface BasicFreeMoveTask {
  type: 'free_move';
  id: string;
  title: string;
  instruction: string;
  initialBoard: Board;
  turn: Piece['color'];
  pieceRow: number;
  pieceCol: number;
  pieceType: Piece['type'];
  explanationCorrect: string;
  explanationWrong: string;
}

/** Продвинутое: мат в 1 ход */
export interface MateIn1Task {
  type: 'mate_in_1';
  id: string;
  title: string;
  instruction: string;
  initialBoard: Board;
  turn: Piece['color'];
  solution: Move;
  explanationCorrect: string;
  explanationWrong: string;
  source?: { name: string; puzzleId?: string };
}

/** Продвинутое: мат в 2 хода (ход белых — ответ чёрных — матующий ход белых) */
export interface MateIn2Task {
  type: 'mate_in_2';
  id: string;
  title: string;
  instruction: string;
  initialBoard: Board;
  turn: Piece['color'];
  solution: [Move, Move, Move]; // [white1, black, white2]
  explanationCorrect: string;
  explanationWrong: string;
  source?: { name: string; puzzleId?: string };
}

/** Продвинутое: мат в 3 хода (ход белых — ответ чёрных — ... — матующий ход) */
export interface MateIn3Task {
  type: 'mate_in_3';
  id: string;
  title: string;
  instruction: string;
  initialBoard: Board;
  turn: Piece['color'];
  solution: [Move, Move, Move, Move, Move]; // [white1, black1, white2, black2, white3]
  explanationCorrect: string;
  explanationWrong: string;
  source?: { name: string; puzzleId?: string };
}

export type BasicTask = BasicPlacementTask | BasicMoveTargetTask | BasicPlayMoveTask | BasicFreeMoveTask;
export type AdvancedTask = MateIn1Task | MateIn2Task | MateIn3Task;
export type PracticeTask = BasicTask | AdvancedTask;

export type TaskResult = { correct: boolean; taskId: string };
