import openPuzzlesData from './openPuzzles.json';
import type { Board } from '../chess/logic';
import type { Piece } from '../chessboard/types';
import type { AdvancedTask } from './types';

type JsonPiece = { type: string; color: 'white' | 'black'; hasMoved?: boolean };
type JsonBoard = (JsonPiece | null)[][];

function normalizeBoard(jsonBoard: JsonBoard): Board {
  return jsonBoard.map((row) =>
    row.map((cell): Piece | null => {
      if (cell === null) return null;
      return {
        type: cell.type as Piece['type'],
        color: cell.color,
        hasMoved: cell.hasMoved ?? false,
      };
    })
  );
}

type JsonMateIn1 = {
  type: 'mate_in_1';
  id: string;
  title: string;
  instruction: string;
  initialBoard: JsonBoard;
  turn: 'white' | 'black';
  solution: { fromRow: number; fromCol: number; toRow: number; toCol: number };
  explanationCorrect: string;
  explanationWrong: string;
};

type JsonMateIn2 = {
  type: 'mate_in_2';
  id: string;
  title: string;
  instruction: string;
  initialBoard: JsonBoard;
  turn: 'white' | 'black';
  solution: Array<{ fromRow: number; fromCol: number; toRow: number; toCol: number }>;
  explanationCorrect: string;
  explanationWrong: string;
};

type JsonMateIn3 = Omit<JsonMateIn2, 'type'> & { type: 'mate_in_3' };

/** Определяем сторону, которая ставит мат, по фигуре в решении (чья фигура ходит — тот и ходит). */
function getTurnFromSolution(board: JsonBoard, solution: { fromRow: number; fromCol: number }): 'white' | 'black' {
  const piece = board[solution.fromRow]?.[solution.fromCol];
  if (piece?.color === 'black' || piece?.color === 'white') return piece.color;
  return 'white';
}

function toMateIn1Task(p: JsonMateIn1): AdvancedTask {
  const board = normalizeBoard(p.initialBoard);
  const turn = getTurnFromSolution(p.initialBoard, p.solution);
  const instruction =
    turn === 'white'
      ? 'Белые ставят мат в один ход. Сделайте ход.'
      : 'Чёрные ставят мат в один ход. Сделайте ход.';
  return {
    type: 'mate_in_1',
    id: p.id,
    title: p.title,
    instruction,
    initialBoard: board,
    turn,
    solution: p.solution,
    explanationCorrect: p.explanationCorrect,
    explanationWrong: p.explanationWrong,
    source: (p as unknown as { source?: { name: string; puzzleId?: string } }).source,
  };
}

function toMateIn2Task(p: JsonMateIn2): AdvancedTask {
  const board = normalizeBoard(p.initialBoard);
  const turn = getTurnFromSolution(p.initialBoard, p.solution[0]);
  const instruction =
    turn === 'white'
      ? 'Белые ставят мат в два хода. Сделайте первый ход.'
      : 'Чёрные ставят мат в два хода. Сделайте первый ход.';
  return {
    type: 'mate_in_2',
    id: p.id,
    title: p.title,
    instruction,
    initialBoard: board,
    turn,
    solution: [p.solution[0], p.solution[1], p.solution[2]],
    explanationCorrect: p.explanationCorrect,
    explanationWrong: p.explanationWrong,
    source: (p as unknown as { source?: { name: string; puzzleId?: string } }).source,
  };
}

function toMateIn3Task(p: JsonMateIn3): AdvancedTask {
  const board = normalizeBoard(p.initialBoard);
  const turn = getTurnFromSolution(p.initialBoard, p.solution[0]);
  const instruction =
    turn === 'white'
      ? 'Белые ставят мат в три хода. Сделайте первый ход.'
      : 'Чёрные ставят мат в три хода. Сделайте первый ход.';
  return {
    type: 'mate_in_3',
    id: p.id,
    title: p.title,
    instruction,
    initialBoard: board,
    turn,
    solution: [p.solution[0], p.solution[1], p.solution[2], p.solution[3], p.solution[4]],
    explanationCorrect: p.explanationCorrect,
    explanationWrong: p.explanationWrong,
    source: (p as unknown as { source?: { name: string; puzzleId?: string } }).source,
  };
}

const data = openPuzzlesData as {
  mateIn1?: JsonMateIn1[];
  mateIn2?: JsonMateIn2[];
  mateIn3?: JsonMateIn3[];
};

const mateIn1Tasks: AdvancedTask[] = (data.mateIn1 ?? []).map(toMateIn1Task);
const mateIn2Tasks: AdvancedTask[] = (data.mateIn2 ?? []).map(toMateIn2Task);
const mateIn3Tasks: AdvancedTask[] = (data.mateIn3 ?? []).map(toMateIn3Task);

const openPuzzlesById = new Map<string, AdvancedTask>(
  [...mateIn1Tasks, ...mateIn2Tasks, ...mateIn3Tasks].map((t) => [t.id, t])
);

export function getOpenPuzzleTaskById(id: string): AdvancedTask | undefined {
  return openPuzzlesById.get(id);
}

export function getMateIn1Ids(): string[] {
  return mateIn1Tasks.map((t) => t.id);
}

export function getMateIn2Ids(): string[] {
  return mateIn2Tasks.map((t) => t.id);
}

export function getMateIn3Ids(): string[] {
  return mateIn3Tasks.map((t) => t.id);
}

export const mateIn1Count = mateIn1Tasks.length;
export const mateIn2Count = mateIn2Tasks.length;
export const mateIn3Count = mateIn3Tasks.length;
