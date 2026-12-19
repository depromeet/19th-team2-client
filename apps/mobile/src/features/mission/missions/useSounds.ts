import { type AudioPlayer, type AudioSource, createAudioPlayer } from "expo-audio";
import { useEffect, useRef, useState } from "react";

type Voices = { players: AudioPlayer[]; next: number };

/**
 * 미션 효과음. 핸드오프는 Web Audio로 그때그때 합성했지만, 앱은 같은 식으로 미리 만든 파일을 튼다
 * (assets/missions/sounds). 빠르게 겹쳐 울리는 소리는 voices만큼 플레이어를 돌려 쓴다.
 * sources·voices는 모듈에 둔 상수를 넘긴다 (처음 값으로만 플레이어를 만든다).
 */
export function useSounds<K extends string>(
  sources: Record<K, AudioSource>,
  voices: Partial<Record<K, number>> = {},
) {
  const bank = useRef<Map<K, Voices> | null>(null);
  const init = useRef({ sources, voices });

  useEffect(() => {
    const { sources: src, voices: count } = init.current;
    const map = new Map<K, Voices>();
    for (const key of Object.keys(src) as K[]) {
      const n = count[key] ?? 1;
      map.set(key, {
        players: Array.from({ length: n }, () => createAudioPlayer(src[key])),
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
    const play = (key: K, volume = 1) => {
      const entry = bank.current?.get(key);
      const player = entry?.players[entry.next];
      if (!entry || !player) return;
      entry.next = (entry.next + 1) % entry.players.length;
      player.volume = volume;
      void player.seekTo(0);
      player.play();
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

    const stopAll = () => {
      for (const { players } of bank.current?.values() ?? []) for (const p of players) p.pause();
    };
    return { play, setLoop, stopAll };
  });
  return api;
}
