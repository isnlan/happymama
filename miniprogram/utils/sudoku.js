export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const DIFFICULTIES = [
  { id: 'easy', label: '简单', blanks: 35 },
  { id: 'medium', label: '中等', blanks: 45 },
  { id: 'hard', label: '困难', blanks: 50 },
  { id: 'expert', label: '专家', blanks: 53 },
  { id: 'master', label: '大师', blanks: 55 },
  { id: 'extreme', label: '极限', blanks: 57 },
];

const ALL_DIGITS = 0b1111111110;
const POSITIONS = Array.from({ length: 81 }, (_, index) => index);
const FALLBACK_PUZZLE = '000500008000009300500200000041800005006491002009002080060007090400900020000000000';
const FALLBACK_SOLUTION = '693514278124789356578236149241873965856491732739652481365127894417968523982345617';
const rowOf = (index) => Math.floor(index / 9);
const columnOf = (index) => index % 9;
const boxOf = (index) => Math.floor(rowOf(index) / 3) * 3 + Math.floor(columnOf(index) / 3);

export function arePeers(first, second) {
  return (
    first !== second &&
    (rowOf(first) === rowOf(second) || columnOf(first) === columnOf(second) || boxOf(first) === boxOf(second))
  );
}

const PEERS = POSITIONS.map((index) => POSITIONS.filter((peer) => arePeers(index, peer)));

export function getCandidates(grid, index) {
  return DIGITS.filter((digit) => !PEERS[index].some((peer) => grid[peer] === digit));
}

export function getConflicts(grid) {
  return grid.map((digit, index) => Boolean(digit && PEERS[index].some((peer) => grid[peer] === digit)));
}

export function formatTime(elapsedMs) {
  const seconds = Math.floor(elapsedMs / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':');
}

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function searchSolutions(grid, limit) {
  const rows = Array(9).fill(0);
  const columns = Array(9).fill(0);
  const boxes = Array(9).fill(0);
  const working = [...grid];
  let solution = null;
  let count = 0;

  function updateMasks(index, digit, add) {
    const masks = [rows, columns, boxes];
    const groups = [rowOf(index), columnOf(index), boxOf(index)];
    const bit = 1 << digit;
    masks.forEach((mask, group) => {
      const slot = groups[group];
      mask[slot] = add ? mask[slot] | bit : mask[slot] & ~bit;
    });
  }

  working.forEach((digit, index) => {
    if (digit) updateMasks(index, digit, true);
  });

  function search() {
    let empty = -1;
    let options = DIGITS;
    for (let index = 0; index < working.length; index++) {
      if (working[index]) continue;
      const used = rows[rowOf(index)] | columns[columnOf(index)] | boxes[boxOf(index)];
      const available = ALL_DIGITS & ~used;
      if (!available) return;
      const candidates = DIGITS.filter((digit) => available & (1 << digit));
      if (empty < 0 || candidates.length < options.length) {
        empty = index;
        options = candidates;
        if (options.length === 1) break;
      }
    }
    if (empty < 0) {
      count += 1;
      if (!solution) solution = [...working];
      return;
    }
    for (let index = 0; index < options.length && count < limit; index++) {
      const digit = options[index];
      working[empty] = digit;
      updateMasks(empty, digit, true);
      search();
      updateMasks(empty, digit, false);
      working[empty] = 0;
    }
  }

  search();
  return { solution, count };
}

function createPuzzle(targetBlanks) {
  const firstRow = [...shuffle(DIGITS), ...Array(72).fill(0)];
  const { solution } = searchSolutions(firstRow, 1);
  const givens = [...solution];
  const order = shuffle(POSITIONS);
  let blanks = 0;

  for (let index = 0; index < order.length && blanks < targetBlanks; index++) {
    const position = order[index];
    givens[position] = 0;
    if (searchSolutions(givens, 2).count === 1) {
      blanks += 1;
    } else {
      givens[position] = solution[position];
    }
  }

  if (blanks === targetBlanks) return { givens, solution };

  const digits = [0, ...shuffle(DIGITS)];
  const fallbackGivens = Array.from(FALLBACK_PUZZLE, (digit) => digits[Number(digit)]);
  const fallbackSolution = Array.from(FALLBACK_SOLUTION, (digit) => digits[Number(digit)]);
  const empty = shuffle(POSITIONS.filter((index) => !fallbackGivens[index]));
  empty.slice(targetBlanks).forEach((index) => {
    fallbackGivens[index] = fallbackSolution[index];
  });
  return { givens: fallbackGivens, solution: fallbackSolution };
}

export function createRound(difficulty) {
  const level = DIFFICULTIES.find((item) => item.id === difficulty) || DIFFICULTIES[0];
  const { givens, solution } = createPuzzle(level.blanks);
  return {
    difficulty: level.id,
    givens,
    solution,
    grid: [...givens],
    moves: [],
    cursor: 0,
    elapsedMs: 0,
    started: false,
    paused: false,
    completed: false,
  };
}
