import { useEffect, useMemo, useState } from "react";

/** Timing estimates for recordings without word-level captions. */
export function liaWordWeights(text: string): number[] {
  return (text.match(/\S+/gu) || []).map(word =>
    Math.max(1, word.replace(/[^\p{L}\p{N}]/gu, "").length / 4) +
    (/[.!?]$/.test(word) ? 1.2 : /[,;:]$/.test(word) ? 0.45 : 0)
  );
}

export function liaActiveWord(weights: number[], currentTime: number, duration: number): number {
  if (!weights.length || !Number.isFinite(duration) || duration <= 0 ||
      !Number.isFinite(currentTime) || currentTime < 0 || currentTime >= duration) return -1;
  let remaining = currentTime / duration * weights.reduce((sum, weight) => sum + weight, 0);
  let index = 0;
  while (index < weights.length - 1 && remaining >= weights[index]) remaining -= weights[index++];
  return index;
}

export function useLiaHighlight(text: string, speaking: boolean, audio: HTMLAudioElement | null): number {
  const weights = useMemo(() => liaWordWeights(text), [text]);
  const [activeWord, setActiveWord] = useState(-1);
  useEffect(() => {
    if (!speaking || !audio) { setActiveWord(-1); return; }
    const tick = () => setActiveWord(audio.paused || audio.ended || audio.seeking
      ? -1 : liaActiveWord(weights, audio.currentTime, audio.duration));
    tick();
    const events = ["playing", "pause", "timeupdate", "seeking", "seeked", "loadedmetadata", "ended", "error"];
    events.forEach(event => audio.addEventListener(event, tick));
    const timer = window.setInterval(tick, 60);
    return () => {
      window.clearInterval(timer);
      events.forEach(event => audio.removeEventListener(event, tick));
    };
  }, [speaking, audio, weights]);
  return speaking ? activeWord : -1;
}
