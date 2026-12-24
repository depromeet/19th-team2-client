import { useEffect, useRef } from "react";
import { AppState } from "react-native";

const TICK_MS = 100;
/** 이탈 이벤트 없이 앱이 멈췄다 깨어나도 멈춘 시간을 세지 않게, 한 번에 더하는 시간을 묶는다 */
const MAX_STEP_MS = 500;

/** 미션 화면을 보고 있던 시간(ms)만 센다. 다른 앱에 다녀오면 멈췄던 시간부터 이어진다 (2.2.3) */
export function useWatchedTime(running: boolean, onTick: (elapsed: number) => void) {
  const elapsed = useRef(0);
  const latest = useRef(onTick);
  useEffect(() => {
    latest.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      if (AppState.currentState === "active") {
        elapsed.current += Math.min(now - last, MAX_STEP_MS);
        latest.current(elapsed.current);
      }
      last = now;
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [running]);
}
