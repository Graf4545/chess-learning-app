import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const PROJECT_ROOT = path.resolve(process.cwd());
const CSV_PATH = path.join(PROJECT_ROOT, 'scripts', 'lichess_db_puzzle.csv');
const OUT_PATH = path.join(
  PROJECT_ROOT,
  'src',
  'features',
  'practice',
  'openPuzzles.json'
);

const LIMITS = {
  mateIn1: 30,
  mateIn2: 30,
  mateIn3: 30,
};

const FILE_TO_COL = {
  a: 0,
  b: 1,
  c: 2,
  d: 3,
  e: 4,
  f: 5,
  g: 6,
  h: 7,
};

function squareToCoords(square) {
  const file = square[0];
  const rank = square[1];
  const col = FILE_TO_COL[file];
  const row = 8 - Number(rank);
  return { row, col };
}

function uciToMove(uci) {
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promo = uci.length >= 5 ? uci[4] : null;
  const { row: fromRow, col: fromCol } = squareToCoords(from);
  const { row: toRow, col: toRowCol } = squareToCoords(to);
  const move = { fromRow, fromCol, toRow, toCol: toRowCol };
  if (promo) {
    const map = { q: 'queen', r: 'rook', b: 'bishop', n: 'knight' };
    if (map[promo]) move.promotion = map[promo];
  }
  return move;
}

function createEmptyBoard() {
  return Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => null));
}

function fenCharToPiece(ch) {
  const isUpper = ch === ch.toUpperCase();
  const color = isUpper ? 'white' : 'black';
  const lower = ch.toLowerCase();
  const map = {
    p: 'pawn',
    r: 'rook',
    n: 'knight',
    b: 'bishop',
    q: 'queen',
    k: 'king',
  };
  const type = map[lower];
  if (!type) return null;
  return { type, color, hasMoved: false };
}

function parseFEN(fen) {
  const [placement, activeColor] = fen.split(' ');
  const rows = placement.split('/');
  if (rows.length !== 8) throw new Error('Invalid FEN');
  const board = createEmptyBoard();
  for (let r = 0; r < 8; r += 1) {
    let c = 0;
    for (const ch of rows[r]) {
      if (c > 7) break;
      if (ch >= '1' && ch <= '8') {
        c += Number(ch);
      } else {
        board[r][c] = fenCharToPiece(ch);
        c += 1;
      }
    }
  }
  const turn = activeColor === 'b' ? 'black' : 'white';
  return { board, turn };
}

/** Применить ход к доске (копия). Упрощённо: рокировка — король на 2 клетки, ладья переносится. */
function applyMove(board, move) {
  const next = board.map((row) => row.slice());
  const { fromRow, fromCol, toRow, toCol } = move;
  const piece = next[fromRow][fromCol];
  if (!piece) return next;
  next[toRow][toCol] = { ...piece, hasMoved: true };
  next[fromRow][fromCol] = null;
  // Рокировка: король сдвинулся на 2 по горизонтали — двигаем ладью
  if (piece.type === 'king' && Math.abs(toCol - fromCol) === 2) {
    const rookCol = toCol === 6 ? 7 : 0;
    const rookToCol = toCol === 6 ? 5 : 3;
    next[fromRow][rookToCol] = next[fromRow][rookCol];
    next[fromRow][rookCol] = null;
    if (next[fromRow][rookToCol]) next[fromRow][rookToCol] = { ...next[fromRow][rookToCol], hasMoved: true };
  }
  return next;
}

function splitCsvLine(line) {
  const out = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === ',' && !inQuotes) {
      out.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  out.push(current);
  return out;
}

function pickTheme(themes) {
  if (themes.includes('mateIn1')) return 'mateIn1';
  if (themes.includes('mateIn2')) return 'mateIn2';
  if (themes.includes('mateIn3')) return 'mateIn3';
  return null;
}

async function main() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error(`Не найден файл: ${CSV_PATH}`);
    console.error('Скачай lichess_db_puzzle.csv с https://database.lichess.org/#puzzles и положи в папку scripts/.');
    process.exit(1);
  }

  const rl = readline.createInterface({
    input: fs.createReadStream(CSV_PATH, { encoding: 'utf8' }),
    crlfDelay: Infinity,
  });

  const acc = {
    mateIn1: [],
    mateIn2: [],
    mateIn3: [],
  };

  let isFirst = true;

  for await (const line of rl) {
    if (isFirst) {
      isFirst = false;
      continue;
    }

    if (
      acc.mateIn1.length >= LIMITS.mateIn1 &&
      acc.mateIn2.length >= LIMITS.mateIn2 &&
      acc.mateIn3.length >= LIMITS.mateIn3
    ) {
      break;
    }

    const cols = splitCsvLine(line);
    if (cols.length < 8) continue;

    const puzzleId = cols[0];
    const fen = cols[1];
    const movesUci = cols[2];
    const themes = cols[7] ?? '';

    const theme = pickTheme(themes);
    if (!theme) continue;

    const key = theme;
    if (key === 'mateIn1' && acc.mateIn1.length >= LIMITS.mateIn1) continue;
    if (key === 'mateIn2' && acc.mateIn2.length >= LIMITS.mateIn2) continue;
    if (key === 'mateIn3' && acc.mateIn3.length >= LIMITS.mateIn3) continue;

    let parsed;
    try {
      parsed = parseFEN(fen);
    } catch {
      continue;
    }

    const moves = movesUci.trim().split(' ').filter(Boolean);
    // По документации Lichess: FEN = до хода противника. 1-й ход в Moves = ход противника.
    // Позицию игроку показываем ПОСЛЕ первого хода. Решение = со 2-го хода.
    const needPlies = theme === 'mateIn1' ? 2 : theme === 'mateIn2' ? 4 : 6;
    if (moves.length < needPlies) continue;

    const opponentMove = uciToMove(moves[0]);
    const initialBoard = applyMove(parsed.board, opponentMove);
    const turn = parsed.turn === 'white' ? 'black' : 'white'; // после хода противника ходит решающий

    const solutionMoves =
      theme === 'mateIn1'
        ? [uciToMove(moves[1])]
        : theme === 'mateIn2'
          ? moves.slice(1, 4).map(uciToMove)
          : moves.slice(1, 6).map(uciToMove);

    const item = {
      type:
        theme === 'mateIn1'
          ? 'mate_in_1'
          : theme === 'mateIn2'
            ? 'mate_in_2'
            : 'mate_in_3',
      id: `${theme}-${puzzleId}`,
      title:
        theme === 'mateIn1'
          ? 'Мат в 1 ход'
          : theme === 'mateIn2'
            ? 'Мат в 2 хода'
            : 'Мат в 3 хода',
      instruction:
        theme === 'mateIn1'
          ? `${turn === 'white' ? 'Белые' : 'Чёрные'} ставят мат в один ход. Сделайте ход.`
          : theme === 'mateIn2'
            ? `${turn === 'white' ? 'Белые' : 'Чёрные'} дают мат в два хода. Сделайте первый ход.`
            : `${turn === 'white' ? 'Белые' : 'Чёрные'} дают мат в три хода. Сделайте первый ход.`,
      initialBoard,
      turn,
      solution: theme === 'mateIn1' ? solutionMoves[0] : solutionMoves,
      explanationCorrect: 'Верно!',
      explanationWrong: 'Попробуйте другой ход.',
      source: {
        name: 'Lichess Puzzles',
        puzzleId,
      },
    };

    if (theme === 'mateIn1') acc.mateIn1.push(item);
    if (theme === 'mateIn2') acc.mateIn2.push(item);
    if (theme === 'mateIn3') acc.mateIn3.push(item);
  }

  const out = {
    source: {
      name: 'Lichess Puzzles (local import)',
      url: 'https://database.lichess.org/#puzzles',
      note: 'Generated locally from lichess_db_puzzle.csv using scripts/generate-open-puzzles.mjs',
    },
    mateIn1: acc.mateIn1,
    mateIn2: acc.mateIn2,
    mateIn3: acc.mateIn3,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + '\n', 'utf8');

  console.log(`Готово: записано ${OUT_PATH}`);
  console.log(`mateIn1: ${acc.mateIn1.length}, mateIn2: ${acc.mateIn2.length}, mateIn3: ${acc.mateIn3.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
