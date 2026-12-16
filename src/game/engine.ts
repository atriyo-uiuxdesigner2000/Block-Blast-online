export type GameMode = 'classic' | '10x10' | 'daily';

export const DAILY_TARGET_SCORE = 1200;

export type BlockColor = 'teal' | 'coral' | 'amber' | 'indigo' | 'emerald' | 'sky';

export interface ColorStyle {
  name: BlockColor;
  hex: string;
  bgClass: string;
  ghostClass: string;
}

export const BLOCK_COLORS: Record<BlockColor, ColorStyle> = {
  teal: {
    name: 'teal',
    hex: '#0D9488',
    bgClass: 'bg-gradient-to-br from-[#14B8A6] to-[#0D9488]',
    ghostClass: 'bg-[#0D9488]/35 ring-2 ring-inset ring-[#14B8A6]/70',
  },
  coral: {
    name: 'coral',
    hex: '#F43F5E',
    bgClass: 'bg-gradient-to-br from-[#FB7185] to-[#E11D48]',
    ghostClass: 'bg-[#F43F5E]/35 ring-2 ring-inset ring-[#FB7185]/70',
  },
  amber: {
    name: 'amber',
    hex: '#F59E0B',
    bgClass: 'bg-gradient-to-br from-[#FBBF24] to-[#D97706]',
    ghostClass: 'bg-[#F59E0B]/35 ring-2 ring-inset ring-[#FBBF24]/70',
  },
  indigo: {
    name: 'indigo',
    hex: '#6366F1',
    bgClass: 'bg-gradient-to-br from-[#818CF8] to-[#4F46E5]',
    ghostClass: 'bg-[#6366F1]/35 ring-2 ring-inset ring-[#818CF8]/70',
  },
  emerald: {
    name: 'emerald',
    hex: '#10B981',
    bgClass: 'bg-gradient-to-br from-[#34D399] to-[#059669]',
    ghostClass: 'bg-[#10B981]/35 ring-2 ring-inset ring-[#34D399]/70',
  },
  sky: {
    name: 'sky',
    hex: '#0EA5E9',
    bgClass: 'bg-gradient-to-br from-[#38BDF8] to-[#0284C7]',
    ghostClass: 'bg-[#0EA5E9]/35 ring-2 ring-inset ring-[#38BDF8]/70',
  },
};

export const COLOR_LIST: BlockColor[] = ['teal', 'coral', 'amber', 'indigo', 'emerald', 'sky'];

export interface ShapeDef {
  id: string;
  cells: [number, number][];
  rows: number;
  cols: number;
  weight: number;
}

function normalizeShape(id: string, matrix: number[][], weight: number): ShapeDef {
  const cells: [number, number][] = [];
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (matrix[r][c] === 1) {
        cells.push([r, c]);
      }
    }
  }
  return {
    id,
    cells,
    rows: matrix.length,
    cols: matrix[0].length,
    weight,
  };
}

export const PIECE_CATALOG: ShapeDef[] = [
  // 1x1
  normalizeShape('dot_1x1', [[1]], 1.0),

  // 1x2 & 2x1
  normalizeShape('line_1x2', [[1, 1]], 1.35),
  normalizeShape('line_2x1', [[1], [1]], 1.35),

  // 1x3 & 3x1
  normalizeShape('line_1x3', [[1, 1, 1]], 1.35),
  normalizeShape('line_3x1', [[1], [1], [1]], 1.35),

  // 1x4 & 4x1
  normalizeShape('line_1x4', [[1, 1, 1, 1]], 0.95),
  normalizeShape('line_4x1', [[1], [1], [1], [1]], 0.95),

  // 1x5 & 5x1
  normalizeShape('line_1x5', [[1, 1, 1, 1, 1]], 0.65),
  normalizeShape('line_5x1', [[1], [1], [1], [1], [1]], 0.65),

  // Squares 2x2 & 3x3
  normalizeShape(
    'sq_2x2',
    [
      [1, 1],
      [1, 1],
    ],
    1.5
  ),
  normalizeShape(
    'sq_3x3',
    [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ],
    0.6
  ),

  // Rectangles 2x3 & 3x2
  normalizeShape(
    'rect_2x3',
    [
      [1, 1, 1],
      [1, 1, 1],
    ],
    0.75
  ),
  normalizeShape(
    'rect_3x2',
    [
      [1, 1],
      [1, 1],
      [1, 1],
    ],
    0.75
  ),

  // Small 2x2 L-trominoes (4 orientations)
  normalizeShape(
    'l_small_1',
    [
      [1, 0],
      [1, 1],
    ],
    1.05
  ),
  normalizeShape(
    'l_small_2',
    [
      [0, 1],
      [1, 1],
    ],
    1.05
  ),
  normalizeShape(
    'l_small_3',
    [
      [1, 1],
      [1, 0],
    ],
    1.05
  ),
  normalizeShape(
    'l_small_4',
    [
      [1, 1],
      [0, 1],
    ],
    1.05
  ),

  // L-tetrominoes (4 orientations)
  normalizeShape(
    'l_med_1',
    [
      [1, 0],
      [1, 0],
      [1, 1],
    ],
    0.8
  ),
  normalizeShape(
    'l_med_2',
    [
      [1, 1, 1],
      [1, 0, 0],
    ],
    0.8
  ),
  normalizeShape(
    'l_med_3',
    [
      [1, 1],
      [0, 1],
      [0, 1],
    ],
    0.8
  ),
  normalizeShape(
    'l_med_4',
    [
      [0, 0, 1],
      [1, 1, 1],
    ],
    0.8
  ),

  // J-tetrominoes (4 orientations)
  normalizeShape(
    'j_med_1',
    [
      [0, 1],
      [0, 1],
      [1, 1],
    ],
    0.8
  ),
  normalizeShape(
    'j_med_2',
    [
      [1, 0, 0],
      [1, 1, 1],
    ],
    0.8
  ),
  normalizeShape(
    'j_med_3',
    [
      [1, 1],
      [1, 0],
      [1, 0],
    ],
    0.8
  ),
  normalizeShape(
    'j_med_4',
    [
      [1, 1, 1],
      [0, 0, 1],
    ],
    0.8
  ),

  // Large 3x3 Corner L-shapes (4 orientations)
  normalizeShape(
    'l_big_1',
    [
      [1, 0, 0],
      [1, 0, 0],
      [1, 1, 1],
    ],
    0.5
  ),
  normalizeShape(
    'l_big_2',
    [
      [1, 1, 1],
      [1, 0, 0],
      [1, 0, 0],
    ],
    0.5
  ),
  normalizeShape(
    'l_big_3',
    [
      [1, 1, 1],
      [0, 0, 1],
      [0, 0, 1],
    ],
    0.5
  ),
  normalizeShape(
    'l_big_4',
    [
      [0, 0, 1],
      [0, 0, 1],
      [1, 1, 1],
    ],
    0.5
  ),

  // T-shapes (4 orientations)
  normalizeShape(
    't_1',
    [
      [1, 1, 1],
      [0, 1, 0],
    ],
    0.85
  ),
  normalizeShape(
    't_2',
    [
      [0, 1, 0],
      [1, 1, 1],
    ],
    0.85
  ),
  normalizeShape(
    't_3',
    [
      [1, 0],
      [1, 1],
      [1, 0],
    ],
    0.85
  ),
  normalizeShape(
    't_4',
    [
      [0, 1],
      [1, 1],
      [0, 1],
    ],
    0.85
  ),

  // S & Z-shapes (4 orientations)
  normalizeShape(
    's_1',
    [
      [0, 1, 1],
      [1, 1, 0],
    ],
    0.75
  ),
  normalizeShape(
    's_2',
    [
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    0.75
  ),
  normalizeShape(
    'z_1',
    [
      [1, 1, 0],
      [0, 1, 1],
    ],
    0.75
  ),
  normalizeShape(
    'z_2',
    [
      [0, 1],
      [1, 1],
      [1, 0],
    ],
    0.75
  ),
];

export interface TrayPiece {
  uid: string;
  shape: ShapeDef;
  color: BlockColor;
}

export type BoardGrid = (BlockColor | null)[][];

export function getGridSizeForMode(mode: GameMode): number {
  return mode === '10x10' ? 10 : 8;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Seeded PRNG (FNV-1a hash + Mulberry32) for deterministic Daily Challenge blocks
function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createSeededRng(seedStr: string): () => number {
  let state = hashSeed(seedStr) || 1;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createEmptyBoard(size: number): BoardGrid {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => null)
  );
}

export function cloneBoard(board: BoardGrid): BoardGrid {
  return board.map((row) => [...row]);
}

export function canPlaceShape(
  board: BoardGrid,
  shape: ShapeDef,
  row: number,
  col: number
): boolean {
  const size = board.length;
  for (const [dr, dc] of shape.cells) {
    const r = row + dr;
    const c = col + dc;
    if (r < 0 || r >= size || c < 0 || c >= size) {
      return false;
    }
    if (board[r][c] !== null) {
      return false;
    }
  }
  return true;
}

export function canShapeFitAnywhere(board: BoardGrid, shape: ShapeDef): boolean {
  const size = board.length;
  for (let r = 0; r <= size - shape.rows; r++) {
    for (let c = 0; c <= size - shape.cols; c++) {
      if (canPlaceShape(board, shape, r, c)) {
        return true;
      }
    }
  }
  return false;
}

export function hasAnyValidMove(board: BoardGrid, tray: (TrayPiece | null)[]): boolean {
  for (const piece of tray) {
    if (piece && canShapeFitAnywhere(board, piece.shape)) {
      return true;
    }
  }
  return false;
}

export function findClearingLines(
  board: BoardGrid,
  shape: ShapeDef,
  row: number,
  col: number
): { rows: number[]; cols: number[] } {
  const size = board.length;
  const temp = cloneBoard(board);
  for (const [dr, dc] of shape.cells) {
    temp[row + dr][col + dc] = 'teal';
  }

  const rows: number[] = [];
  const cols: number[] = [];

  for (let r = 0; r < size; r++) {
    if (temp[r].every((cell) => cell !== null)) {
      rows.push(r);
    }
  }

  for (let c = 0; c < size; c++) {
    let full = true;
    for (let r = 0; r < size; r++) {
      if (temp[r][c] === null) {
        full = false;
        break;
      }
    }
    if (full) {
      cols.push(c);
    }
  }

  return { rows, cols };
}

export interface PlacementOutcome {
  nextBoard: BoardGrid;
  placedCells: [number, number][];
  clearedRows: number[];
  clearedCols: number[];
  clearedCells: [number, number][];
  linesCleared: number;
}

export function applyPiecePlacement(
  board: BoardGrid,
  piece: TrayPiece,
  row: number,
  col: number
): PlacementOutcome {
  const size = board.length;
  const placedBoard = cloneBoard(board);
  const placedCells: [number, number][] = [];

  for (const [dr, dc] of piece.shape.cells) {
    const r = row + dr;
    const c = col + dc;
    placedBoard[r][c] = piece.color;
    placedCells.push([r, c]);
  }

  const clearedRows: number[] = [];
  const clearedCols: number[] = [];

  for (let r = 0; r < size; r++) {
    if (placedBoard[r].every((cell) => cell !== null)) {
      clearedRows.push(r);
    }
  }

  for (let c = 0; c < size; c++) {
    let full = true;
    for (let r = 0; r < size; r++) {
      if (placedBoard[r][c] === null) {
        full = false;
        break;
      }
    }
    if (full) {
      clearedCols.push(c);
    }
  }

  const clearedSet = new Set<string>();
  const clearedCells: [number, number][] = [];

  for (const r of clearedRows) {
    for (let c = 0; c < size; c++) {
      const key = `${r},${c}`;
      if (!clearedSet.has(key)) {
        clearedSet.add(key);
        clearedCells.push([r, c]);
      }
    }
  }

  for (const c of clearedCols) {
    for (let r = 0; r < size; r++) {
      const key = `${r},${c}`;
      if (!clearedSet.has(key)) {
        clearedSet.add(key);
        clearedCells.push([r, c]);
      }
    }
  }

  const nextBoard = cloneBoard(placedBoard);
  for (const [r, c] of clearedCells) {
    nextBoard[r][c] = null;
  }

  return {
    nextBoard,
    placedCells,
    clearedRows,
    clearedCols,
    clearedCells,
    linesCleared: clearedRows.length + clearedCols.length,
  };
}

function pickWeightedShape(candidates: ShapeDef[], rng: () => number): ShapeDef {
  const totalWeight = candidates.reduce((sum, s) => sum + s.weight, 0);
  let r = rng() * totalWeight;
  for (const candidate of candidates) {
    r -= candidate.weight;
    if (r <= 0) {
      return candidate;
    }
  }
  return candidates[candidates.length - 1];
}

function randomColor(rng: () => number, exclude?: BlockColor[]): BlockColor {
  const pool =
    exclude && exclude.length < COLOR_LIST.length
      ? COLOR_LIST.filter((c) => !exclude.includes(c))
      : COLOR_LIST;
  return pool[Math.floor(rng() * pool.length)];
}

let pieceUidCounter = 1;
function createTrayPiece(shape: ShapeDef, color: BlockColor, uidPrefix = 'p'): TrayPiece {
  return {
    uid: `${uidPrefix}_${Date.now()}_${pieceUidCounter++}`,
    shape,
    color,
  };
}

/**
 * Deterministic Daily Challenge tray dealer:
 * Every player on date YYYY-MM-DD gets the exact same sequence of blocks for deal #step.
 */
export function dealDailyTray(dateKey: string, dealStep: number): TrayPiece[] {
  const rng = createSeededRng(`pureblocks-daily-${dateKey}-step-${dealStep}`);
  const usedColors: BlockColor[] = [];
  const pieces: TrayPiece[] = [];

  for (let i = 0; i < 3; i++) {
    const shape = pickWeightedShape(PIECE_CATALOG, rng);
    const color = randomColor(rng, usedColors);
    usedColors.push(color);
    pieces.push(createTrayPiece(shape, color, `d${dealStep}_${i}`));
  }

  return pieces;
}

/**
 * Smart Weighted Board-Aware Piece Dealer for Classic & 10x10:
 * Ensures at least 1-2 of the 3 dealt pieces can fit on the current board whenever space exists.
 */
export function dealSmartTray(board: BoardGrid): TrayPiece[] {
  const rng = Math.random;
  const size = board.length;
  const fittingShapes = PIECE_CATALOG.filter((shape) => canShapeFitAnywhere(board, shape));
  const usedColors: BlockColor[] = [];
  const chosenShapes: ShapeDef[] = [];

  if (fittingShapes.length > 0) {
    const first = pickWeightedShape(fittingShapes, rng);
    chosenShapes.push(first);

    let boardAfterFirst = board;
    outer: for (let r = 0; r <= size - first.rows; r++) {
      for (let c = 0; c <= size - first.cols; c++) {
        if (canPlaceShape(board, first, r, c)) {
          boardAfterFirst = applyPiecePlacement(
            board,
            createTrayPiece(first, 'teal'),
            r,
            c
          ).nextBoard;
          break outer;
        }
      }
    }

    const fittingSecond = PIECE_CATALOG.filter((s) =>
      canShapeFitAnywhere(boardAfterFirst, s)
    );
    if (fittingSecond.length > 0) {
      chosenShapes.push(pickWeightedShape(fittingSecond, rng));
    } else {
      chosenShapes.push(pickWeightedShape(fittingShapes, rng));
    }
  } else {
    chosenShapes.push(pickWeightedShape(PIECE_CATALOG, rng));
    chosenShapes.push(pickWeightedShape(PIECE_CATALOG, rng));
  }

  const occupiedCount = board.flat().filter(Boolean).length;
  const totalCells = size * size;
  if (occupiedCount / totalCells >= 0.65 && fittingShapes.length > 0 && rng() < 0.7) {
    chosenShapes.push(pickWeightedShape(fittingShapes, rng));
  } else {
    chosenShapes.push(pickWeightedShape(PIECE_CATALOG, rng));
  }

  for (let i = chosenShapes.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [chosenShapes[i], chosenShapes[j]] = [chosenShapes[j], chosenShapes[i]];
  }

  return chosenShapes.map((shape) => {
    const color = randomColor(rng, usedColors);
    usedColors.push(color);
    return createTrayPiece(shape, color);
  });
}

export function clearCenter3x3(
  board: BoardGrid,
  tray: (TrayPiece | null)[]
): { nextBoard: BoardGrid; clearedCells: [number, number][] } {
  const size = board.length;
  const mid = Math.floor((size - 3) / 2);
  const candidates: [number, number][] = [
    [mid, mid],
    [mid + 1, mid + 1],
    [mid, mid + 1],
    [mid + 1, mid],
  ];

  let chosenStart: [number, number] = [mid, mid];
  for (const [sr, sc] of candidates) {
    const testBoard = cloneBoard(board);
    for (let r = sr; r < sr + 3; r++) {
      for (let c = sc; c < sc + 3; c++) {
        testBoard[r][c] = null;
      }
    }
    if (hasAnyValidMove(testBoard, tray)) {
      chosenStart = [sr, sc];
      break;
    }
  }

  const nextBoard = cloneBoard(board);
  const clearedCells: [number, number][] = [];
  for (let r = chosenStart[0]; r < chosenStart[0] + 3; r++) {
    for (let c = chosenStart[1]; c < chosenStart[1] + 3; c++) {
      if (nextBoard[r][c] !== null) {
        clearedCells.push([r, c]);
      }
      nextBoard[r][c] = null;
    }
  }

  return { nextBoard, clearedCells };
}

export interface UndoSnapshot {
  board: BoardGrid;
  tray: (TrayPiece | null)[];
  score: number;
  streak: number;
  graceMoves: number;
  dailyDealStep?: number;
  dailyBadgeEarned?: boolean;
}

export interface ModeRunState {
  board: BoardGrid;
  tray: (TrayPiece | null)[];
  score: number;
  streak: number;
  graceMoves: number;
  secondChanceUsed: boolean;
  undoUsed?: boolean;
  undoSnapshot?: UndoSnapshot | null;
  dailyDateKey?: string;
  dailyDealStep?: number;
  dailyBadgeEarned?: boolean;
}

export interface DailyMeta {
  streak: number;
  lastCompletedDate: string | null;
  bestScore: number;
}

const BEST_SCORE_KEYS: Record<GameMode, string> = {
  classic: 'pureblocks_best_classic_v1',
  '10x10': 'pureblocks_best_10x10_v1',
  daily: 'pureblocks_best_daily_v1',
};

const DAILY_META_KEY = 'pureblocks_daily_meta_v1';

function getRunStorageKey(mode: GameMode): string {
  if (mode === 'daily') {
    return `pureblocks_run_daily_${getTodayDateKey()}_v1`;
  }
  return `pureblocks_run_${mode}_v1`;
}

export function loadBestScoreForMode(mode: GameMode): number {
  try {
    const raw =
      localStorage.getItem(BEST_SCORE_KEYS[mode]) ??
      (mode === 'classic' ? localStorage.getItem('pureblocks_best_score_v1') : null);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveBestScoreForMode(mode: GameMode, score: number): void {
  try {
    localStorage.setItem(BEST_SCORE_KEYS[mode], String(score));
  } catch {
    // ignore storage errors
  }
}

export function loadDailyMeta(): DailyMeta {
  try {
    const raw = localStorage.getItem(DAILY_META_KEY);
    if (!raw) {
      return {
        streak: 0,
        lastCompletedDate: null,
        bestScore: loadBestScoreForMode('daily'),
      };
    }
    const parsed = JSON.parse(raw) as DailyMeta;
    const today = getTodayDateKey();
    const yesterday = getYesterdayDateKey();
    const validStreak =
      parsed.lastCompletedDate === today || parsed.lastCompletedDate === yesterday
        ? parsed.streak || 0
        : 0;
    return {
      streak: validStreak,
      lastCompletedDate: parsed.lastCompletedDate || null,
      bestScore: Math.max(parsed.bestScore || 0, loadBestScoreForMode('daily')),
    };
  } catch {
    return { streak: 0, lastCompletedDate: null, bestScore: 0 };
  }
}

export function markDailyCompleted(score: number): DailyMeta {
  const current = loadDailyMeta();
  const today = getTodayDateKey();
  const yesterday = getYesterdayDateKey();

  let nextStreak = current.streak;
  if (current.lastCompletedDate !== today) {
    nextStreak = current.lastCompletedDate === yesterday ? current.streak + 1 : 1;
  }

  const nextMeta: DailyMeta = {
    streak: nextStreak,
    lastCompletedDate: today,
    bestScore: Math.max(current.bestScore, score),
  };

  try {
    localStorage.setItem(DAILY_META_KEY, JSON.stringify(nextMeta));
    saveBestScoreForMode('daily', nextMeta.bestScore);
  } catch {
    // ignore
  }
  return nextMeta;
}

export function loadModeRun(mode: GameMode): ModeRunState | null {
  try {
    const raw = localStorage.getItem(getRunStorageKey(mode));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ModeRunState;
    const expectedSize = getGridSizeForMode(mode);
    if (
      !Array.isArray(parsed.board) ||
      parsed.board.length !== expectedSize ||
      !Array.isArray(parsed.tray) ||
      parsed.tray.length !== 3
    ) {
      return null;
    }
    if (mode === 'daily' && parsed.dailyDateKey !== getTodayDateKey()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveModeRun(mode: GameMode, state: ModeRunState): void {
  try {
    localStorage.setItem(getRunStorageKey(mode), JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function createFreshModeRun(mode: GameMode): ModeRunState {
  const size = getGridSizeForMode(mode);
  const board = createEmptyBoard(size);
  if (mode === 'daily') {
    const dateKey = getTodayDateKey();
    const dailyMeta = loadDailyMeta();
    return {
      board,
      tray: dealDailyTray(dateKey, 0),
      score: 0,
      streak: 0,
      graceMoves: 0,
      secondChanceUsed: false,
      undoUsed: false,
      undoSnapshot: null,
      dailyDateKey: dateKey,
      dailyDealStep: 0,
      dailyBadgeEarned: dailyMeta.lastCompletedDate === dateKey,
    };
  }
  return {
    board,
    tray: dealSmartTray(board),
    score: 0,
    streak: 0,
    graceMoves: 0,
    secondChanceUsed: false,
    undoUsed: false,
    undoSnapshot: null,
  };
}
