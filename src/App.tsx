import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, Flame, Moon, RotateCcw, Sun, Trophy, Undo2, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from './game/audio';
import { triggerLineClearHaptic, triggerTouchDropHaptic } from './game/haptics';
import {
  applyPiecePlacement,
  BLOCK_COLORS,
  BlockColor,
  BoardGrid,
  canPlaceShape,
  canShapeFitAnywhere,
  clearCenter3x3,
  cloneBoard,
  createFreshModeRun,
  DAILY_TARGET_SCORE,
  DailyMeta,
  dealDailyTray,
  dealSmartTray,
  findClearingLines,
  GameMode,
  getGridSizeForMode,
  getTodayDateKey,
  hasAnyValidMove,
  loadBestScoreForMode,
  loadDailyMeta,
  loadModeRun,
  markDailyCompleted,
  ModeRunState,
  saveBestScoreForMode,
  saveModeRun,
  TrayPiece,
  UndoSnapshot,
} from './game/engine';
import { PiecePreview } from './components/PiecePreview';
import { BelowFoldContent } from './components/BelowFoldContent';
import { GameOverModal, LegalModal, LegalModalType } from './components/InfoModals';

interface FloatingPopup {
  id: number;
  title: string;
  subtitle?: string;
  topPercent: number;
  leftPercent: number;
}

interface ClearingCell {
  key: string;
  color: BlockColor;
}

interface DragSession {
  slotIndex: number;
  piece: TrayPiece;
  pointerId: number;
  pointerType: string;
  offsetY: number;
  boardCellSize: number;
  boardGap: number;
  pieceWidth: number;
  pieceHeight: number;
}

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark';
  const params = new URLSearchParams(window.location.search);
  const urlTheme = params.get('theme');
  if (urlTheme === 'dark' || urlTheme === 'light') return urlTheme;
  try {
    const saved = localStorage.getItem('pureblocks_theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

function getInitialMode(): GameMode {
  if (typeof window === 'undefined') return 'classic';
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  if (mode === '10x10') return '10x10';
  if (mode === 'daily') return 'daily';
  return 'classic';
}

function getInitialRunForMode(mode: GameMode): ModeRunState {
  const saved = loadModeRun(mode);
  if (saved && saved.tray.some(Boolean)) {
    return saved;
  }
  return createFreshModeRun(mode);
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [mode, setMode] = useState<GameMode>(getInitialMode);

  const initialRun = useMemo(() => getInitialRunForMode(mode), []); // initial mount

  const [board, setBoard] = useState<BoardGrid>(initialRun.board);
  const [tray, setTray] = useState<(TrayPiece | null)[]>(initialRun.tray);
  const [score, setScore] = useState<number>(initialRun.score);
  const [bestScore, setBestScore] = useState<number>(() => loadBestScoreForMode(mode));
  const [streak, setStreak] = useState<number>(initialRun.streak);
  const [graceMoves, setGraceMoves] = useState<number>(initialRun.graceMoves);
  const [secondChanceUsed, setSecondChanceUsed] = useState<boolean>(
    initialRun.secondChanceUsed
  );
  const [undoUsed, setUndoUsed] = useState<boolean>(Boolean(initialRun.undoUsed));
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(
    initialRun.undoSnapshot ?? null
  );
  const [dailyDealStep, setDailyDealStep] = useState<number>(
    initialRun.dailyDealStep ?? 0
  );
  const [dailyBadgeEarned, setDailyBadgeEarned] = useState<boolean>(
    Boolean(initialRun.dailyBadgeEarned)
  );
  const [dailyMeta, setDailyMeta] = useState<DailyMeta>(() => loadDailyMeta());

  const [isGameOver, setIsGameOver] = useState<boolean>(() =>
    !hasAnyValidMove(initialRun.board, initialRun.tray)
  );

  // Visual animations
  const [clearingVisuals, setClearingVisuals] = useState<Map<string, ClearingCell>>(
    () => new Map()
  );
  const [justPlacedKeys, setJustPlacedKeys] = useState<Set<string>>(() => new Set());
  const [boardBounceActive, setBoardBounceActive] = useState<boolean>(false);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const popupIdRef = useRef<number>(1);
  const clearTimerRef = useRef<number | null>(null);
  const placeTimerRef = useRef<number | null>(null);
  const bounceTimerRef = useRef<number | null>(null);
  const gameOverTimerRef = useRef<number | null>(null);

  // Responsive viewport width for chunky tray sizing
  const [isCompactWidth, setIsCompactWidth] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 400 : false
  );

  // Dragging state
  const gridRef = useRef<HTMLDivElement | null>(null);
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const dragSessionRef = useRef<DragSession | null>(null);
  const hoverTargetRef = useRef<{ row: number; col: number } | null>(null);

  const [activeDrag, setActiveDrag] = useState<DragSession | null>(null);
  const [hoverTarget, setHoverTarget] = useState<{ row: number; col: number } | null>(null);

  // Modals
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  const gridSize = getGridSizeForMode(mode);

  // Unlock Web Audio API on first user tap, click, or keypress
  useEffect(() => {
    const unlockAudio = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    window.addEventListener('touchstart', unlockAudio, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  useEffect(() => {
    const onResize = () => setIsCompactWidth(window.innerWidth < 400);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Sync theme to <html> class & meta theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('pureblocks_theme', theme);
    } catch {
      // ignore
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B1120' : '#F1F5F9');
    }
  }, [theme]);

  // Auto-save active mode run on every move
  useEffect(() => {
    saveModeRun(mode, {
      board,
      tray,
      score,
      streak,
      graceMoves,
      secondChanceUsed,
      undoUsed,
      undoSnapshot,
      dailyDateKey: mode === 'daily' ? getTodayDateKey() : undefined,
      dailyDealStep: mode === 'daily' ? dailyDealStep : undefined,
      dailyBadgeEarned: mode === 'daily' ? dailyBadgeEarned : undefined,
    });
  }, [
    mode,
    board,
    tray,
    score,
    streak,
    graceMoves,
    secondChanceUsed,
    undoUsed,
    undoSnapshot,
    dailyDealStep,
    dailyBadgeEarned,
  ]);

  const spawnPopup = useCallback(
    (title: string, subtitle: string | undefined, row: number, col: number, size: number) => {
      const id = popupIdRef.current++;
      const topPercent = Math.min(Math.max(((row + 0.5) / size) * 100, 16), 82);
      const leftPercent = Math.min(Math.max(((col + 0.5) / size) * 100, 20), 80);
      setPopups((prev) => [...prev, { id, title, subtitle, topPercent, leftPercent }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 1000);
    },
    []
  );

  const handleSwitchMode = useCallback(
    (nextMode: GameMode) => {
      if (nextMode === mode) return;

      dragSessionRef.current = null;
      hoverTargetRef.current = null;
      if (gameOverTimerRef.current) {
        window.clearTimeout(gameOverTimerRef.current);
        gameOverTimerRef.current = null;
      }
      setActiveDrag(null);
      setHoverTarget(null);
      setClearingVisuals(new Map());
      setJustPlacedKeys(new Set());
      setBoardBounceActive(false);
      setPopups([]);

      const loadedRun = getInitialRunForMode(nextMode);
      const nextBest = loadBestScoreForMode(nextMode);
      const updatedDailyMeta = loadDailyMeta();

      setMode(nextMode);
      setBoard(loadedRun.board);
      setTray(loadedRun.tray);
      setScore(loadedRun.score);
      setBestScore(nextBest);
      setStreak(loadedRun.streak);
      setGraceMoves(loadedRun.graceMoves);
      setSecondChanceUsed(loadedRun.secondChanceUsed);
      setUndoUsed(Boolean(loadedRun.undoUsed));
      setUndoSnapshot(loadedRun.undoSnapshot ?? null);
      setDailyDealStep(loadedRun.dailyDealStep ?? 0);
      setDailyBadgeEarned(
        Boolean(loadedRun.dailyBadgeEarned) ||
          updatedDailyMeta.lastCompletedDate === getTodayDateKey()
      );
      setDailyMeta(updatedDailyMeta);
      setIsGameOver(!hasAnyValidMove(loadedRun.board, loadedRun.tray));
      soundEngine.playPickup();

      try {
        const url = new URL(window.location.href);
        url.searchParams.set('mode', nextMode);
        window.history.replaceState({}, '', url.toString());
      } catch {
        // ignore
      }
    },
    [mode]
  );

  const trayFittable = useMemo(() => {
    return tray.map((piece) => (piece ? canShapeFitAnywhere(board, piece.shape) : false));
  }, [board, tray]);

  const previewState = useMemo(() => {
    if (!activeDrag || !hoverTarget) {
      return {
        valid: false,
        ghostKeys: new Set<string>(),
        clearingRows: new Set<number>(),
        clearingCols: new Set<number>(),
      };
    }

    const { piece } = activeDrag;
    const { row, col } = hoverTarget;

    if (!canPlaceShape(board, piece.shape, row, col)) {
      return {
        valid: false,
        ghostKeys: new Set<string>(),
        clearingRows: new Set<number>(),
        clearingCols: new Set<number>(),
      };
    }

    const ghostKeys = new Set<string>();
    for (const [dr, dc] of piece.shape.cells) {
      ghostKeys.add(`${row + dr},${col + dc}`);
    }

    const { rows, cols } = findClearingLines(board, piece.shape, row, col);
    return {
      valid: true,
      ghostKeys,
      clearingRows: new Set<number>(rows),
      clearingCols: new Set<number>(cols),
    };
  }, [activeDrag, hoverTarget, board]);

  const handleRestart = useCallback(() => {
    if (gameOverTimerRef.current) {
      window.clearTimeout(gameOverTimerRef.current);
      gameOverTimerRef.current = null;
    }
    const fresh = createFreshModeRun(mode);
    setBoard(fresh.board);
    setTray(fresh.tray);
    setScore(0);
    setStreak(0);
    setGraceMoves(0);
    setSecondChanceUsed(false);
    setUndoUsed(false);
    setUndoSnapshot(null);
    setDailyDealStep(fresh.dailyDealStep ?? 0);
    setIsGameOver(false);
    setClearingVisuals(new Map());
    setJustPlacedKeys(new Set());
    setBoardBounceActive(false);
    setPopups([]);
    soundEngine.playPickup();
  }, [mode]);

  const canUndo = !undoUsed && undoSnapshot !== null && !isGameOver;

  const handleUndo = useCallback(() => {
    if (undoUsed || !undoSnapshot || isGameOver) return;

    if (gameOverTimerRef.current) {
      window.clearTimeout(gameOverTimerRef.current);
      gameOverTimerRef.current = null;
    }
    if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    if (placeTimerRef.current) window.clearTimeout(placeTimerRef.current);
    if (bounceTimerRef.current) window.clearTimeout(bounceTimerRef.current);

    setBoard(cloneBoard(undoSnapshot.board));
    setTray([...undoSnapshot.tray]);
    setScore(undoSnapshot.score);
    setStreak(undoSnapshot.streak);
    setGraceMoves(undoSnapshot.graceMoves);
    if (typeof undoSnapshot.dailyDealStep === 'number') {
      setDailyDealStep(undoSnapshot.dailyDealStep);
    }
    if (typeof undoSnapshot.dailyBadgeEarned === 'boolean') {
      setDailyBadgeEarned(undoSnapshot.dailyBadgeEarned);
    }
    setUndoUsed(true);
    setUndoSnapshot(null);
    setClearingVisuals(new Map());
    setJustPlacedKeys(new Set());
    setBoardBounceActive(false);
    setPopups([]);
    soundEngine.playPickup();
  }, [undoUsed, undoSnapshot, isGameOver]);

  const handleSecondChance = useCallback(() => {
    if (secondChanceUsed) return;

    const { nextBoard, clearedCells } = clearCenter3x3(board, tray);

    if (clearedCells.length > 0) {
      const animMap = new Map<string, ClearingCell>();
      for (const [r, c] of clearedCells) {
        const col = board[r][c];
        if (col) {
          animMap.set(`${r},${c}`, { key: `${r},${c}`, color: col });
        }
      }
      setClearingVisuals(animMap);
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = window.setTimeout(() => {
        setClearingVisuals(new Map());
      }, 270);
    }

    setBoard(nextBoard);
    setSecondChanceUsed(true);
    setUndoSnapshot(null);
    setIsGameOver(!hasAnyValidMove(nextBoard, tray));
    soundEngine.playSecondChance();
  }, [board, tray, secondChanceUsed]);

  const commitDrop = useCallback(
    (session: DragSession, row: number, col: number) => {
      const { piece, slotIndex } = session;
      const currentSize = board.length;

      if (!canPlaceShape(board, piece.shape, row, col)) {
        soundEngine.playInvalid();
        return;
      }

      const outcome = applyPiecePlacement(board, piece, row, col);

      const placedSet = new Set<string>();
      for (const [r, c] of outcome.placedCells) {
        placedSet.add(`${r},${c}`);
      }
      setJustPlacedKeys(placedSet);
      if (placeTimerRef.current) window.clearTimeout(placeTimerRef.current);
      placeTimerRef.current = window.setTimeout(() => {
        setJustPlacedKeys(new Set());
      }, 210);

      if (outcome.clearedCells.length > 0) {
        const animMap = new Map<string, ClearingCell>();
        for (const [r, c] of outcome.clearedCells) {
          const prevColor = board[r][c] ?? piece.color;
          animMap.set(`${r},${c}`, { key: `${r},${c}`, color: prevColor });
        }
        setClearingVisuals(animMap);
        if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
        clearTimerRef.current = window.setTimeout(() => {
          setClearingVisuals(new Map());
        }, 270);

        if (outcome.linesCleared >= 2) {
          setBoardBounceActive(false);
          requestAnimationFrame(() => setBoardBounceActive(true));
          if (bounceTimerRef.current) window.clearTimeout(bounceTimerRef.current);
          bounceTimerRef.current = window.setTimeout(() => {
            setBoardBounceActive(false);
          }, 280);
        }
      }

      const placementPoints = piece.shape.cells.length;
      let nextStreak = streak;
      let nextGrace = graceMoves;
      let clearPoints = 0;

      if (outcome.linesCleared > 0) {
        nextStreak = streak + 1;
        nextGrace = 3;
        const baseLineScore = outcome.linesCleared * outcome.linesCleared * 10;
        const streakBonus =
          nextStreak > 1 ? (nextStreak - 1) * 15 * outcome.linesCleared : 0;
        clearPoints = baseLineScore + streakBonus;

        soundEngine.playClear(outcome.linesCleared, nextStreak);
        if (session.pointerType === 'touch') {
          triggerLineClearHaptic(outcome.linesCleared);
        }
        const centerRow = row + piece.shape.rows / 2;
        const centerCol = col + piece.shape.cols / 2;
        const totalGained = placementPoints + clearPoints;

        let celebrationText: string | undefined;
        if (outcome.linesCleared >= 3) {
          celebrationText = nextStreak >= 2 ? `Blast! ×${nextStreak}` : 'Blast!';
        } else if (outcome.linesCleared === 2) {
          celebrationText = nextStreak >= 2 ? `Awesome! ×${nextStreak}` : 'Awesome!';
        } else if (nextStreak >= 2) {
          celebrationText = `Combo ×${nextStreak}!`;
        }

        spawnPopup(`+${totalGained}`, celebrationText, centerRow, centerCol, currentSize);
      } else {
        nextGrace = Math.max(0, graceMoves - 1);
        if (nextGrace === 0) {
          nextStreak = 0;
        }
        soundEngine.playDrop();
        if (session.pointerType === 'touch') {
          triggerTouchDropHaptic();
        }
      }

      const nextScore = score + placementPoints + clearPoints;
      const updatedBest = Math.max(bestScore, nextScore);
      if (updatedBest > bestScore) {
        saveBestScoreForMode(mode, updatedBest);
      }

      if (mode === 'daily' && nextScore >= DAILY_TARGET_SCORE && !dailyBadgeEarned) {
        setDailyBadgeEarned(true);
        const nextDailyMeta = markDailyCompleted(updatedBest);
        setDailyMeta(nextDailyMeta);
        soundEngine.playDailyBadge();
      } else if (mode === 'daily' && updatedBest > dailyMeta.bestScore) {
        setDailyMeta({ ...dailyMeta, bestScore: updatedBest });
      }

      const nextTray = tray.map((item, idx) => (idx === slotIndex ? null : item));
      const allUsed = nextTray.every((item) => item === null);

      let finalTray = nextTray;
      let nextDealStep = dailyDealStep;
      if (allUsed) {
        if (mode === 'daily') {
          nextDealStep = dailyDealStep + 1;
          finalTray = dealDailyTray(getTodayDateKey(), nextDealStep);
        } else {
          finalTray = dealSmartTray(outcome.nextBoard);
        }
      }

      // Capture snapshot before applying move (if 1-time Undo is still unused)
      const nextSnapshot: UndoSnapshot | null = undoUsed
        ? null
        : {
            board: cloneBoard(board),
            tray: [...tray],
            score,
            streak,
            graceMoves,
            dailyDealStep: mode === 'daily' ? dailyDealStep : undefined,
            dailyBadgeEarned: mode === 'daily' ? dailyBadgeEarned : undefined,
          };

      const stuck = !hasAnyValidMove(outcome.nextBoard, finalTray);

      setBoard(outcome.nextBoard);
      setTray(finalTray);
      setDailyDealStep(nextDealStep);
      setScore(nextScore);
      setBestScore(updatedBest);
      setStreak(nextStreak);
      setGraceMoves(nextGrace);
      if (!undoUsed) {
        setUndoSnapshot(nextSnapshot);
      }

      if (stuck) {
        if (gameOverTimerRef.current) window.clearTimeout(gameOverTimerRef.current);
        gameOverTimerRef.current = window.setTimeout(() => {
          setIsGameOver(true);
          soundEngine.playGameOver();
        }, 290);
      }
    },
    [
      board,
      tray,
      score,
      bestScore,
      streak,
      graceMoves,
      mode,
      undoUsed,
      dailyDealStep,
      dailyBadgeEarned,
      dailyMeta,
      spawnPopup,
    ]
  );

  // Global pointer listeners while dragging
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session || e.pointerId !== session.pointerId) return;
      e.preventDefault();

      const floatingEl = floatingRef.current;
      const centerX = e.clientX;
      const centerY = e.clientY + session.offsetY;
      const pieceLeft = centerX - session.pieceWidth / 2;
      const pieceTop = centerY - session.pieceHeight / 2;

      if (floatingEl) {
        floatingEl.style.transform = `translate3d(${pieceLeft}px, ${pieceTop}px, 0)`;
      }

      const gridEl = gridRef.current;
      if (!gridEl) return;
      const rect = gridEl.getBoundingClientRect();
      const pitch = session.boardCellSize + session.boardGap;

      const overBoard =
        pieceLeft + session.pieceWidth > rect.left - session.boardCellSize * 0.6 &&
        pieceLeft < rect.right + session.boardCellSize * 0.6 &&
        pieceTop + session.pieceHeight > rect.top - session.boardCellSize * 0.6 &&
        pieceTop < rect.bottom + session.boardCellSize * 0.6;

      if (!overBoard) {
        if (hoverTargetRef.current !== null) {
          hoverTargetRef.current = null;
          setHoverTarget(null);
        }
        return;
      }

      const col = Math.round((pieceLeft - rect.left) / pitch);
      const row = Math.round((pieceTop - rect.top) / pitch);

      const prev = hoverTargetRef.current;
      if (!prev || prev.row !== row || prev.col !== col) {
        hoverTargetRef.current = { row, col };
        setHoverTarget({ row, col });
      }
    };

    const endDrag = (e: PointerEvent, cancelled: boolean) => {
      const session = dragSessionRef.current;
      if (!session || e.pointerId !== session.pointerId) return;

      const target = hoverTargetRef.current;
      dragSessionRef.current = null;
      hoverTargetRef.current = null;
      setActiveDrag(null);
      setHoverTarget(null);

      if (!cancelled && target) {
        commitDrop(session, target.row, target.col);
      } else if (!cancelled) {
        soundEngine.playInvalid();
      }
    };

    const onUp = (e: PointerEvent) => endDrag(e, false);
    const onCancel = (e: PointerEvent) => endDrag(e, true);

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [commitDrop]);

  const handleTrayPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    slotIndex: number,
    piece: TrayPiece | null
  ) => {
    if (!piece || isGameOver || dragSessionRef.current) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.preventDefault();
    soundEngine.unlock();

    const gridEl = gridRef.current;
    if (!gridEl) return;

    const currentGridSize = board.length;
    const rect = gridEl.getBoundingClientRect();
    const computedGap = parseFloat(window.getComputedStyle(gridEl).columnGap) || 4;
    const boardCellSize =
      (rect.width - computedGap * (currentGridSize - 1)) / currentGridSize;

    const offsetY = e.pointerType === 'touch' ? -55 : 0;

    const pieceWidth =
      piece.shape.cols * boardCellSize +
      Math.max(0, piece.shape.cols - 1) * computedGap;
    const pieceHeight =
      piece.shape.rows * boardCellSize +
      Math.max(0, piece.shape.rows - 1) * computedGap;

    const session: DragSession = {
      slotIndex,
      piece,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      offsetY,
      boardCellSize,
      boardGap: computedGap,
      pieceWidth,
      pieceHeight,
    };

    dragSessionRef.current = session;
    setActiveDrag(session);
    soundEngine.playPickup();

    const pieceLeft = e.clientX - pieceWidth / 2;
    const pieceTop = e.clientY + offsetY - pieceHeight / 2;
    requestAnimationFrame(() => {
      if (floatingRef.current && dragSessionRef.current?.pointerId === e.pointerId) {
        floatingRef.current.style.transform = `translate3d(${pieceLeft}px, ${pieceTop}px, 0)`;
      }
    });
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleSound = () => {
    setMuted(soundEngine.toggleMute());
  };

  const getTrayPieceMetrics = (piece: TrayPiece) => {
    const maxDim = Math.max(piece.shape.rows, piece.shape.cols);
    if (gridSize === 10) {
      return {
        cellSize: isCompactWidth && maxDim >= 5 ? 17 : 20,
        gap: 2.5,
      };
    }
    return {
      cellSize: isCompactWidth && maxDim >= 5 ? 19 : 22,
      gap: 3,
    };
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-[#F1F5F9] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Distraction-Free Game Viewport (100dvh, >=48px bottom buffer) */}
      <main
        className="min-h-[100dvh] w-full max-w-lg mx-auto px-4 pt-3 sm:pt-4 flex flex-col justify-between select-none"
        style={{ paddingBottom: 'calc(3rem + env(safe-area-inset-bottom))' }}
      >
        {/* Icon-Only Top Bar + Mode Switcher */}
        <header className="w-full flex flex-col gap-2.5">
          <div className="w-full flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 shrink-0">
              <span aria-hidden="true" className="grid grid-cols-2 gap-0.5 w-5 h-5">
                <span className="rounded-[3px] bg-[#0D9488]" />
                <span className="rounded-[3px] bg-[#0EA5E9]" />
                <span className="rounded-[3px] bg-[#F59E0B]" />
                <span className="rounded-[3px] bg-[#6366F1]" />
              </span>
              <span className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
                Block Blast Online
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Light theme' : 'Dark theme'}
                className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800/80 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={toggleSound}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800/80 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 cursor-pointer"
              >
                {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo}
                aria-label="Undo last move"
                className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  canUndo
                    ? 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800/80 active:scale-95 cursor-pointer'
                    : 'text-slate-400 dark:text-slate-600 opacity-40 cursor-not-allowed'
                }`}
              >
                <Undo2 className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleRestart}
                aria-label="Restart"
                className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800/80 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          </div>

          <nav
            aria-label="Game modes"
            className="w-full max-w-[270px] mx-auto grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-[#1E293B] border border-slate-300/60 dark:border-slate-700/60"
          >
            {(
              [
                { id: 'classic', label: '8×8' },
                { id: '10x10', label: '10×10' },
                { id: 'daily', label: 'Daily' },
              ] as { id: GameMode; label: string }[]
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSwitchMode(tab.id)}
                  aria-pressed={active}
                  className={`min-h-[30px] px-2 py-1 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                    active
                      ? 'bg-white dark:bg-[#334155] text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Balanced, Symmetrical Score HUD */}
        <section
          aria-label="Score"
          className="w-full max-w-[420px] mx-auto grid grid-cols-3 items-center px-1 py-1"
        >
          <div className="justify-self-start inline-flex items-center gap-1.5 rounded-xl bg-slate-200/80 dark:bg-[#1E293B] border border-slate-300/60 dark:border-slate-700/60 px-2.5 py-1.5">
            <Trophy className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
            <span className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100">
              {bestScore.toLocaleString()}
            </span>
          </div>

          <div className="justify-self-center text-4xl sm:text-[42px] font-extrabold tracking-tight tabular-nums leading-none text-slate-900 dark:text-slate-50">
            {score.toLocaleString()}
          </div>

          <div className="justify-self-end flex items-center justify-end gap-2">
            {streak >= 2 && (
              <span className="text-sm font-extrabold tabular-nums text-amber-500 dark:text-amber-400">
                ×{streak}
              </span>
            )}
            {mode === 'daily' && dailyBadgeEarned && (
              <Award className="w-4 h-4 text-emerald-500 shrink-0" aria-label="Daily completed" />
            )}
            {mode === 'daily' && dailyMeta.streak > 0 && (
              <span className="inline-flex items-center gap-0.5 text-xs font-bold tabular-nums text-orange-500">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                {dailyMeta.streak}
              </span>
            )}
          </div>
        </section>

        {/* High-Contrast Tactile Grid Board */}
        <section
          aria-label={`${gridSize} by ${gridSize} board`}
          className="w-full flex items-center justify-center my-0.5"
        >
          <div
            className={`relative aspect-square w-full max-w-[min(380px,49dvh)] sm:max-w-[min(420px,53dvh)] mx-auto rounded-2xl bg-[#E2E8F0] dark:bg-[#1E293B] border border-slate-300/90 dark:border-slate-700/75 p-2.5 sm:p-3 shadow-[0_10px_28px_rgba(15,23,42,0.08)] dark:shadow-[0_16px_36px_rgba(2,6,23,0.55)] touch-none ${
              boardBounceActive ? 'animate-board-bounce' : ''
            }`}
          >
            <div
              ref={gridRef}
              className={`grid w-full h-full touch-none ${
                gridSize === 10
                  ? 'grid-cols-10 grid-rows-10 gap-[3px] sm:gap-1'
                  : 'grid-cols-8 grid-rows-8 gap-1 sm:gap-1.5'
              }`}
            >
              {board.map((rowArr, r) =>
                rowArr.map((cellColor, c) => {
                  const key = `${r},${c}`;
                  const isGhost = previewState.ghostKeys.has(key);
                  const isClearingLineGlow =
                    previewState.clearingRows.has(r) || previewState.clearingCols.has(c);
                  const clearingOverlay = clearingVisuals.get(key);
                  const isPlacedBounce = justPlacedKeys.has(key);
                  const activePieceColor = activeDrag?.piece.color;
                  const cellRadius = gridSize === 10 ? 'rounded-[5px] sm:rounded-md' : 'rounded-lg';

                  return (
                    <div
                      key={key}
                      className={`relative ${cellRadius} transition-colors duration-100 ${
                        cellColor
                          ? `${BLOCK_COLORS[cellColor].bgClass} ring-1 ring-inset ring-white/20 shadow-[inset_0_2px_0_rgba(255,255,255,0.42),inset_0_-3px_0_rgba(15,23,42,0.28)] ${
                              isPlacedBounce ? 'animate-cell-place' : ''
                            }`
                          : isGhost && activePieceColor
                            ? BLOCK_COLORS[activePieceColor].ghostClass
                            : 'bg-[#CBD5E1] dark:bg-[#334155] shadow-[inset_0_2px_4px_rgba(15,23,42,0.14)] dark:shadow-[inset_0_2px_4px_rgba(2,6,23,0.48)]'
                      } ${
                        isClearingLineGlow
                          ? 'ring-2 ring-inset ring-amber-400/95 dark:ring-amber-300/85 brightness-110'
                          : ''
                      }`}
                    >
                      {clearingOverlay && (
                        <>
                          <div
                            className={`absolute inset-0 ${cellRadius} ${BLOCK_COLORS[clearingOverlay.color].bgClass} animate-cell-clear pointer-events-none`}
                          />
                          <div
                            className={`absolute inset-0 ${cellRadius} bg-white/55 animate-line-flash pointer-events-none`}
                          />
                        </>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Floating Score & Combo Popups */}
            {popups.map((popup) => (
              <div
                key={popup.id}
                className="pointer-events-none absolute z-20 animate-score-float text-center"
                style={{
                  top: `${popup.topPercent}%`,
                  left: `${popup.leftPercent}%`,
                }}
              >
                <div className="text-xl sm:text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.95)] dark:drop-shadow-[0_2px_10px_rgba(2,6,23,0.95)]">
                  {popup.title}
                </div>
                {popup.subtitle && (
                  <div className="text-xs sm:text-sm font-bold whitespace-nowrap text-amber-600 dark:text-amber-300 drop-shadow-[0_1px_6px_rgba(255,255,255,0.95)] dark:drop-shadow-[0_1px_8px_rgba(2,6,23,0.95)]">
                    {popup.subtitle}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Unified Open Piece Dock (No Separate Cards, ~35% Larger Chunky Blocks) */}
        <section
          aria-label="Piece tray"
          className="w-full max-w-[420px] mx-auto grid grid-cols-3 items-center min-h-[118px] sm:min-h-[128px] pt-2 pb-1 touch-none"
        >
          {tray.map((piece, idx) => {
            const isBeingDragged = activeDrag?.slotIndex === idx;
            const canFit = trayFittable[idx];
            const metrics = piece ? getTrayPieceMetrics(piece) : null;

            return (
              <div
                key={piece ? piece.uid : `empty-${idx}`}
                onPointerDown={(e) => handleTrayPointerDown(e, idx, piece)}
                aria-label={piece ? `Piece ${idx + 1}` : `Empty slot ${idx + 1}`}
                className={`h-full min-h-[112px] flex items-center justify-center touch-none select-none transition-transform duration-150 ${
                  piece && !isGameOver
                    ? 'cursor-grab active:cursor-grabbing hover:scale-105'
                    : 'cursor-default'
                }`}
              >
                {piece && metrics && !isBeingDragged && (
                  <PiecePreview
                    shape={piece.shape}
                    color={piece.color}
                    cellSize={metrics.cellSize}
                    gap={metrics.gap}
                    dimmed={!canFit}
                  />
                )}
              </div>
            );
          })}
        </section>
      </main>

      {/* Floating Dragging Piece Layer */}
      {activeDrag && (
        <div
          ref={floatingRef}
          className="fixed top-0 left-0 z-40 pointer-events-none will-change-transform"
          style={{ transform: 'translate3d(-9999px, -9999px, 0)' }}
        >
          <PiecePreview
            shape={activeDrag.piece.shape}
            color={activeDrag.piece.color}
            cellSize={activeDrag.boardCellSize}
            gap={activeDrag.boardGap}
            isFloating
          />
        </div>
      )}

      {/* Below-the-Fold AdSense-Compliant Editorial Content & Semantic Footer */}
      <BelowFoldContent onOpenModal={(m) => setLegalModal(m)} />

      {/* Clean Game Over Modal */}
      <GameOverModal
        isOpen={isGameOver}
        score={score}
        secondChanceAvailable={!secondChanceUsed}
        onPlayAgain={handleRestart}
        onSecondChance={handleSecondChance}
      />

      {/* Trust & Contact Modals */}
      <LegalModal activeModal={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}
