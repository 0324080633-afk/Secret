/* ==========================================================================
   UTC (Ghana Time) Unlock & Countdown Utilities
   ========================================================================== */

export function getUnlockMs(chapter) {
  return Date.parse(chapter.unlockUtc);
}

/**
 * Cumulative UTC check: once midnight UTC on the chapter's 2026 date passes,
 * the chapter stays unlocked permanently.
 */
export function isChapterUnlocked(chapter, nowMs = Date.now()) {
  const targetMs = getUnlockMs(chapter);
  if (Number.isNaN(targetMs)) return false;
  return nowMs >= targetMs;
}

export function formatCountdown(remainingMs) {
  const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const pad = (n) => String(n).padStart(2, '0');
  return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

/**
 * Starts a 1-second UTC countdown for `chapter` inside `el`.
 * Calls `onUnlock()` once the target timestamp is reached.
 */
export function startChapterCountdown(chapter, el, onUnlock) {
  const targetMs = getUnlockMs(chapter);
  if (Number.isNaN(targetMs) || !el) return () => {};

  let timerId = 0;
  let finished = false;

  const stop = () => {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = 0;
    }
  };

  const tick = () => {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      stop();
      el.textContent = '0d 00h 00m 00s';
      if (!finished) {
        finished = true;
        if (typeof onUnlock === 'function') onUnlock();
      }
      return;
    }
    el.textContent = formatCountdown(diff);
  };

  tick();
  if (!finished) {
    timerId = window.setInterval(tick, 1000);
  }
  return stop;
}
