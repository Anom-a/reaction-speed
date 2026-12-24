import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export const TOTAL_ATTEMPTS = 5;
const MIN_DELAY_MS = 1500;
const MAX_DELAY_MS = 4000;

export function useReactionGame({ onRoundComplete } = {}) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'waiting' | 'go' | 'result'
  const [times, setTimes] = useState([]);
  const [lastTime, setLastTime] = useState(null);
  const [falseStart, setFalseStart] = useState(false);

  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const rafRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Capture performance.now() after the 'go' color is painted
  useLayoutEffect(() => {
    if (phase !== 'go') {
      startTimeRef.current = null;
      return;
    }
    rafRef.current = requestAnimationFrame(() => {
      startTimeRef.current = performance.now();
    });
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [phase]);

  const startAttempt = useCallback(() => {
    clearTimers();
    setFalseStart(false);
    setPhase('waiting');
    const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setPhase('go');
    }, delay);
  }, [clearTimers]);

  const resetRound = useCallback(() => {
    clearTimers();
    setTimes([]);
    setLastTime(null);
    setFalseStart(false);
    setPhase('idle');
  }, [clearTimers]);

  const handleAction = useCallback(() => {
    if (phase === 'idle') {
      startAttempt();
      return;
    }

    if (phase === 'waiting') {
      clearTimers();
      setFalseStart(true);
      setPhase('idle');
      return;
    }

    if (phase === 'go') {
      const now = performance.now();
      const start = startTimeRef.current ?? now;
      const reactionMs = Math.max(1, Math.min(10000, Math.round(now - start)));
      const nextTimes = [...times, reactionMs];

      setLastTime(reactionMs);
      setTimes(nextTimes);

      if (nextTimes.length >= TOTAL_ATTEMPTS) {
        setPhase('result');
        onRoundComplete?.(nextTimes);
      } else {
        setPhase('idle');
      }
      return;
    }

    if (phase === 'result') {
      setTimes([]);
      setLastTime(null);
      setFalseStart(false);
      startAttempt();
    }
  }, [phase, times, clearTimers, startAttempt, onRoundComplete]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.code !== 'Space' || event.repeat) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') {
        return;
      }
      event.preventDefault();
      handleAction();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAction]);

  const averageMs =
    times.length > 0 ? Math.round(times.reduce((sum, t) => sum + t, 0) / times.length) : null;
  const bestMs = times.length > 0 ? Math.min(...times) : null;

  return {
    phase,
    times,
    lastTime,
    falseStart,
    averageMs,
    bestMs,
    currentAttempt: Math.min(times.length + 1, TOTAL_ATTEMPTS),
    handleAction,
    resetRound,
  };
}
