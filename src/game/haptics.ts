// Mobile haptic feedback via navigator.vibrate() with graceful feature detection

function vibrate(pattern: number | number[]): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore on browsers that restrict or disallow vibration
  }
}

export function triggerTouchDropHaptic(): void {
  vibrate(12);
}

export function triggerLineClearHaptic(linesCleared: number): void {
  if (linesCleared >= 2) {
    vibrate([18, 25, 32, 25, 42]);
  } else if (linesCleared === 1) {
    vibrate([15, 25, 24]);
  }
}
