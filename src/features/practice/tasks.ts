import {
  createEmptyBoard,
  makePiece,
  isMoveLegal,
  isCheckmate,
  moveToNotation,
  type Board,
  type Move,
} from '../chess/logic';
import type { BasicTask, AdvancedTask } from './types';
import { getOpenPuzzleTaskById } from './openPuzzlesLoader';

function emptyBoard(): Board {
  return createEmptyBoard();
}

export function verifyFreeMove(
  task: Extract<BasicTask, { type: 'free_move' }>,
  move: Move
): { correct: boolean; message: string } {
  if (move.fromRow !== task.pieceRow || move.fromCol !== task.pieceCol) {
    return { correct: false, message: task.explanationWrong };
  }
  const piece = task.initialBoard[task.pieceRow][task.pieceCol];
  if (!piece || piece.type !== task.pieceType || piece.color !== task.turn) {
    return { correct: false, message: task.explanationWrong };
  }
  const res = isMoveLegal(
    task.initialBoard,
    move.fromRow,
    move.fromCol,
    move.toRow,
    move.toCol,
    task.turn
  );
  if (!res.ok) return { correct: false, message: task.explanationWrong };
  return { correct: true, message: task.explanationCorrect };
}

export function verifyPlayMove(
  task: Extract<BasicTask, { type: 'play_move' }>,
  move: Move
): { correct: boolean; message: string } {
  const res = isMoveLegal(
    task.initialBoard,
    move.fromRow,
    move.fromCol,
    move.toRow,
    move.toCol,
    task.turn
  );
  if (!res.ok) return { correct: false, message: task.explanationWrong };
  const match =
    move.fromRow === task.solution.fromRow &&
    move.fromCol === task.solution.fromCol &&
    move.toRow === task.solution.toRow &&
    move.toCol === task.solution.toCol;
  return {
    correct: match,
    message: match ? task.explanationCorrect : task.explanationWrong,
  };
}

// --- Базовый уровень: тренажёр ходов фигур ---

const basicTasks: BasicTask[] = [
  {
    type: 'free_move',
    id: 'free-pawn',
    title: 'Ходы пешки',
    instruction: 'Сделайте любой легальный ход белой пешкой.',
    initialBoard: (() => {
      const b = emptyBoard();
      b[6][4] = makePiece('pawn', 'white');
      return b;
    })(),
    turn: 'white',
    pieceRow: 6,
    pieceCol: 4,
    pieceType: 'pawn',
    explanationCorrect: 'Правильно! Пешка ходит вперёд на 1 клетку, а с начальной позиции может на 2 клетки (если свободно).',
    explanationWrong: 'Нужно сделать легальный ход пешкой с e2 (например, e2→e3 или e2→e4).',
  },
  {
    type: 'free_move',
    id: 'free-knight',
    title: 'Ходы коня',
    instruction: 'Сделайте любой легальный ход белым конём.',
    initialBoard: (() => {
      const b = emptyBoard();
      b[4][4] = makePiece('knight', 'white');
      return b;
    })(),
    turn: 'white',
    pieceRow: 4,
    pieceCol: 4,
    pieceType: 'knight',
    explanationCorrect: 'Верно! Конь ходит буквой «Г»: 2 клетки в одном направлении и 1 в перпендикулярном.',
    explanationWrong: 'Сделайте любой легальный ход конём с e4.',
  },
  {
    type: 'free_move',
    id: 'free-bishop',
    title: 'Ходы слона',
    instruction: 'Сделайте любой легальный ход белым слоном.',
    initialBoard: (() => {
      const b = emptyBoard();
      b[4][4] = makePiece('bishop', 'white');
      return b;
    })(),
    turn: 'white',
    pieceRow: 4,
    pieceCol: 4,
    pieceType: 'bishop',
    explanationCorrect: 'Правильно! Слон ходит по диагоналям на любое количество клеток.',
    explanationWrong: 'Сделайте любой легальный ход слоном с e4 по диагонали.',
  },
  {
    type: 'free_move',
    id: 'free-rook',
    title: 'Ходы ладьи',
    instruction: 'Сделайте любой легальный ход белой ладьёй.',
    initialBoard: (() => {
      const b = emptyBoard();
      b[4][4] = makePiece('rook', 'white');
      return b;
    })(),
    turn: 'white',
    pieceRow: 4,
    pieceCol: 4,
    pieceType: 'rook',
    explanationCorrect: 'Правильно! Ладья ходит по вертикали и горизонтали на любое количество клеток.',
    explanationWrong: 'Сделайте любой легальный ход ладьёй с e4 по вертикали или горизонтали.',
  },
  {
    type: 'free_move',
    id: 'free-queen',
    title: 'Ходы ферзя',
    instruction: 'Сделайте любой легальный ход белым ферзём.',
    initialBoard: (() => {
      const b = emptyBoard();
      b[4][4] = makePiece('queen', 'white');
      return b;
    })(),
    turn: 'white',
    pieceRow: 4,
    pieceCol: 4,
    pieceType: 'queen',
    explanationCorrect: 'Правильно! Ферзь ходит как ладья и как слон и как король.',
    explanationWrong: 'Сделайте любой легальный ход ферзём с e4.',
  },
  {
    type: 'free_move',
    id: 'free-king',
    title: 'Ходы короля',
    instruction: 'Сделайте любой легальный ход белым королём.',
    initialBoard: (() => {
      const b = emptyBoard();
      b[7][4] = makePiece('king', 'white');
      return b;
    })(),
    turn: 'white',
    pieceRow: 7,
    pieceCol: 4,
    pieceType: 'king',
    explanationCorrect: 'Верно! Король ходит на 1 клетку в любом направлении.',
    explanationWrong: 'Сделайте любой легальный ход королём с e1 на соседнюю клетку.',
  },
  {
    type: 'play_move',
    id: 'castle-white-short',
    title: 'Рокировка белых (короткая)',
    instruction: 'Сделайте короткую рокировку за белых (король e1 → g1).',
    initialBoard: (() => {
      const b = emptyBoard();
      b[7][4] = makePiece('king', 'white');
      b[7][7] = makePiece('rook', 'white');
      b[0][4] = makePiece('king', 'black');
      return b;
    })(),
    turn: 'white',
    solution: { fromRow: 7, fromCol: 4, toRow: 7, toCol: 6 },
    explanationCorrect: 'Верно! Короткая рокировка: король e1 → g1 (ладья h1 → f1).',
    explanationWrong: 'Нужно сделать рокировку: король e1 → g1.',
  },
  {
    type: 'play_move',
    id: 'castle-white-long',
    title: 'Рокировка белых (длинная)',
    instruction: 'Сделайте длинную рокировку за белых (король e1 → c1).',
    initialBoard: (() => {
      const b = emptyBoard();
      b[7][4] = makePiece('king', 'white');
      b[7][0] = makePiece('rook', 'white');
      b[0][4] = makePiece('king', 'black');
      return b;
    })(),
    turn: 'white',
    solution: { fromRow: 7, fromCol: 4, toRow: 7, toCol: 2 },
    explanationCorrect: 'Верно! Длинная рокировка: король e1 → c1 (ладья a1 → d1).',
    explanationWrong: 'Нужно сделать длинную рокировку: король e1 → c1.',
  },
];

const mateIn3Tasks: AdvancedTask[] = [
  {
    type: 'mate_in_3',
    id: 'mate3-1',
    title: 'Мат в 3 хода',
    instruction: 'Белые дают мат в три хода. Сделайте первый ход белых.',
    initialBoard: (() => {
      const b = emptyBoard();
      b[7][6] = makePiece('king', 'white');
      b[6][7] = makePiece('rook', 'white');
      b[6][5] = makePiece('queen', 'white');
      b[0][7] = makePiece('king', 'black');
      b[1][7] = makePiece('pawn', 'black');
      return b;
    })(),
    turn: 'white',
    solution: [
      { fromRow: 6, fromCol: 5, toRow: 5, toCol: 6 },
      { fromRow: 0, fromCol: 7, toRow: 0, toCol: 6 },
      { fromRow: 6, fromCol: 7, toRow: 6, toCol: 6 },
      { fromRow: 0, fromCol: 6, toRow: 0, toCol: 7 },
      { fromRow: 6, fromCol: 6, toRow: 0, toCol: 6 },
    ],
    explanationCorrect: 'Отлично! Серия точных ходов приводит к мату на третьем ходе белых.',
    explanationWrong: 'Нужна форсированная серия ходов. Попробуйте другой первый ход.',
  },
];

// --- Продвинутые: мат в 1 ход ---

const mateIn1Tasks: AdvancedTask[] = [
  {
    type: 'mate_in_1',
    id: 'mate1-1',
    title: 'Мат в 1 ход',
    instruction: 'Белые дают мат в один ход. Сделайте ход.',
    initialBoard: (() => {
      const b = emptyBoard();
      b[7][4] = makePiece('king', 'white');
      b[7][3] = makePiece('queen', 'white');
      b[0][4] = makePiece('king', 'black');
      return b;
    })(),
    turn: 'white',
    solution: { fromRow: 7, fromCol: 3, toRow: 1, toCol: 4 },
    explanationCorrect: 'Верно! Ферзь на e7 объявляет мат — король не может уйти и прикрыть себя.',
    explanationWrong: 'Решение: Qd8–e7#. Ферзь атакует короля по вертикали e, король не может ни уйти, ни прикрыться.',
  },
  {
    type: 'mate_in_1',
    id: 'mate1-2',
    title: 'Мат в 1 ход (ладья)',
    instruction: 'Белые дают мат в один ход.',
    initialBoard: (() => {
      const b = emptyBoard();
      b[7][4] = makePiece('king', 'white');
      b[5][5] = makePiece('rook', 'white');
      b[0][4] = makePiece('king', 'black');
      b[1][7] = makePiece('rook', 'black');
      return b;
    })(),
    turn: 'white',
    solution: { fromRow: 5, fromCol: 5, toRow: 5, toCol: 4 },
    explanationCorrect: 'Правильно! Ладья на e6 перекрывает королю отход по вертикали e — мат.',
    explanationWrong: 'Решение: Rf6–e6#. Ладья закрывает королю линию e и объявляет мат.',
  },
];

// --- Продвинутые: мат в 2 хода ---

const mateIn2Tasks: AdvancedTask[] = [
  {
    type: 'mate_in_2',
    id: 'mate2-1',
    title: 'Мат в 2 хода',
    instruction: 'Белые дают мат в два хода. Сделайте первый ход белых.',
    initialBoard: (() => {
      const b = emptyBoard();
      b[7][4] = makePiece('king', 'white');
      b[6][5] = makePiece('queen', 'white');
      b[0][4] = makePiece('king', 'black');
      b[1][3] = makePiece('pawn', 'black');
      return b;
    })(),
    turn: 'white',
    solution: [
      { fromRow: 6, fromCol: 5, toRow: 5, toCol: 5 },
      { fromRow: 0, fromCol: 4, toRow: 0, toCol: 3 },
      { fromRow: 5, fromCol: 5, toRow: 1, toCol: 5 },
    ],
    explanationCorrect: 'Отлично! После вашего хода чёрный король вынужден отступить, и следующий ход ферзём даёт мат.',
    explanationWrong: 'Идея: сначала ограничить короля (например, Qf6), после ответа чёрных — матующий ход ферзём.',
  },
];

export const allBasicTasks = basicTasks;
export const allAdvancedTasks = [...mateIn1Tasks, ...mateIn2Tasks, ...mateIn3Tasks];
export const allTasks: (BasicTask | AdvancedTask)[] = [...basicTasks, ...allAdvancedTasks];

export function getTaskById(id: string): (BasicTask | AdvancedTask) | undefined {
  const fromTasks = allTasks.find((t) => t.id === id);
  if (fromTasks) return fromTasks;
  return getOpenPuzzleTaskById(id);
}

export function verifyBasicPlacement(
  task: Extract<BasicTask, { type: 'placement' }>,
  board: Board
): { correct: boolean; message: string } {
  const piece = board[task.correctRow][task.correctCol];
  const correct =
    piece !== null &&
    piece.type === task.pieceToPlace.type &&
    piece.color === task.pieceToPlace.color;
  return {
    correct: !!correct,
    message: correct ? task.explanationCorrect : task.explanationWrong,
  };
}

export function verifyMoveTarget(
  task: Extract<BasicTask, { type: 'move_target' }>,
  chosenRow: number,
  chosenCol: number
): { correct: boolean; message: string } {
  const found = task.correctSquares.some(
    (s) => s.row === chosenRow && s.col === chosenCol
  );
  return {
    correct: found,
    message: found ? task.explanationCorrect : task.explanationWrong,
  };
}

export function verifyMateIn1(
  task: Extract<AdvancedTask, { type: 'mate_in_1' }>,
  move: Move
): { correct: boolean; message: string } {
  const res = isMoveLegal(
    task.initialBoard,
    move.fromRow,
    move.fromCol,
    move.toRow,
    move.toCol,
    task.turn
  );
  if (!res.ok || !res.nextBoard) {
    return { correct: false, message: task.explanationWrong };
  }
  const opponent: 'white' | 'black' = task.turn === 'white' ? 'black' : 'white';
  const isMate = isCheckmate(res.nextBoard, opponent);
  if (!isMate) {
    return { correct: false, message: task.explanationWrong };
  }
  const solutionMatch =
    move.fromRow === task.solution.fromRow &&
    move.fromCol === task.solution.fromCol &&
    move.toRow === task.solution.toRow &&
    move.toCol === task.solution.toCol;
  return {
    correct: true,
    message: task.explanationCorrect + (solutionMatch ? '' : ` (допустимый мат: ${moveToNotation(move)})`),
  };
}

export function verifyMateIn2(
  task: Extract<AdvancedTask, { type: 'mate_in_2' }>,
  firstMove: Move
): { correct: boolean; message: string } {
  const [white1] = task.solution;
  const moveMatch =
    firstMove.fromRow === white1.fromRow &&
    firstMove.fromCol === white1.fromCol &&
    firstMove.toRow === white1.toRow &&
    firstMove.toCol === white1.toCol;
  if (!moveMatch) {
    return { correct: false, message: task.explanationWrong };
  }
  return {
    correct: true,
    message: task.explanationCorrect,
  };
}
