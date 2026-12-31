import {
  type AudioPlayer,
  type AudioSource,
  createAudioPlayer,
  setAudioModeAsync,
} from "expo-audio";
import { useEffect, useRef, useState } from "react";

/** 다시 칠 때 앞소리를 끄는 시간. 바로 끊으면 "틱" 소리가 난다 */
const CUT_FADE_MS = 80;
const CUT_FADE_STEPS = 4;

type Voices = { players: AudioPlayer[]; next: number };

/**
 * 미션 효과음. 핸드오프는 Web Audio로 그때그때 합성했지만, 앱은 같은 식으로 미리 만든 파일을 튼다
 * (assets/missions/sounds). 빠르게 겹쳐 울리는 소리는 voices만큼 플레이어를 돌려 쓴다.
 * 음원은 1초보다 길어야 한다. Android는 출력 버퍼보다 짧은 소리를 재생 전에 다 채우고 닫아 버려
 * 첫 재생이 무음이 된다. 그래서 짧은 효과음은 끝에 무음을 붙여 뒀다.
 * sources·voices는 모듈에 둔 상수를 넘긴다 (처음 값으로만 플레이어를 만든다).
 */
export function useSounds<K extends string>(
  sources: Record<K, AudioSource>,
  voices: Partial<Record<K, number>> = {},
) {
  const bank = useRef<Map<K, Voices> | null>(null);
  const init = useRef({ sources, voices });

  useEffect(() => {
    // iOS는 이 설정을 한 번 적용해야 무음 스위치가 켜져 있어도 소리가 난다. 듣던 음악은 끊지 않는다
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers" }).catch(
      () => {},
    );
    const { sources: src, voices: count } = init.current;
    const map = new Map<K, Voices>();
    for (const key of Object.keys(src) as K[]) {
      const n = count[key] ?? 1;
      map.set(key, {
        players: Array.from({ length: n }, () =>
          // 소리가 끝날 때마다 iOS 오디오 세션이 꺼졌다 켜지면 다음 소리가 늦는다
          createAudioPlayer(src[key], { keepAudioSessionActive: true }),
        ),
        next: 0,
      });
    }
    bank.current = map;
    return () => {
      bank.current = null;
      for (const { players } of map.values()) for (const player of players) player.remove();
    };
  }, []);

  const [api] = useState(() => {
    /** 처음부터 다시 튼다 */
    const play = (key: K) => {
      const entry = bank.current?.get(key);
      const player = entry?.players[entry.next];
      if (!entry || !player) return;
      entry.next = (entry.next + 1) % entry.players.length;
      if (player.currentTime === 0) {
        player.play();
        return;
      }
      // iOS는 play가 seekTo보다 먼저 실행돼, 기다리지 않으면 끝까지 튼 소리가 다시 나지 않는다
      player
        .seekTo(0)
        .then(() => {
          if (bank.current) player.play();
        })
        .catch(() => {});
    };

    /** 울리던 소리를 짧게 줄여 끄고 처음부터 다시 튼다. voices가 2 이상이어야 한다 */
    const restart = (key: K) => {
      const entry = bank.current?.get(key);
      if (!entry) return;
      const current = entry.players[entry.next];
      for (const player of entry.players) {
        if (player === current || !player.playing) continue;
        for (let step = 1; step <= CUT_FADE_STEPS; step++) {
          setTimeout(
            () => {
              // 그 사이 화면을 나갔거나, 빠르게 다시 쳐서 이 플레이어가 새 소리를 맡았으면 건드리지 않는다
              const latest = entry.players.at(entry.next - 1);
              if (!bank.current || latest === player) return;
              if (step < CUT_FADE_STEPS) player.volume = 1 - step / CUT_FADE_STEPS;
              else player.pause();
            },
            (CUT_FADE_MS / CUT_FADE_STEPS) * step,
          );
        }
      }
      if (current) current.volume = 1;
      play(key);
    };

    /** 계속 도는 소리(골골송 등)의 음량을 바꾼다. 0이면 멈춘다 */
    const setLoop = (key: K, volume: number) => {
      const player = bank.current?.get(key)?.players[0];
      if (!player) return;
      if (volume <= 0.001) {
        if (player.playing) player.pause();
        return;
      }
      player.loop = true;
      player.volume = Math.min(1, volume);
      if (!player.playing) player.play();
    };

    return { play, restart, setLoop };
  });
  return api;
}
