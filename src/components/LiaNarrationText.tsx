import { useEffect, useRef } from "react";
import { useLiaHighlight } from "@/lib/useLiaHighlight";
import "./liaNarration.css";

interface Props {
  text: string;
  speaking: boolean;
  audio: HTMLAudioElement | null;
  className?: string;
  paragraphClasses?: string[];
}

/** Keeps the original text readable and follows the currently narrated word. */
export default function LiaNarrationText({ text, speaking, audio, className = "", paragraphClasses = [] }: Props) {
  const activeWord = useLiaHighlight(text, speaking, audio);
  const wordRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const word = wordRef.current;
    if (!word || activeWord < 0) return;
    // Scroll only the existing reading panel, never the entire page.
    let panel = word.parentElement;
    while (panel && panel !== document.body && panel !== document.documentElement) {
      if (/auto|scroll/.test(getComputedStyle(panel).overflowY) && panel.scrollHeight > panel.clientHeight) {
        const bounds = panel.getBoundingClientRect();
        const rect = word.getBoundingClientRect();
        if (rect.top < bounds.top + 8 || rect.bottom > bounds.bottom - 8) {
          panel.scrollTop += rect.top - bounds.top - (panel.clientHeight - rect.height) / 2;
        }
        break;
      }
      panel = panel.parentElement;
    }
  }, [activeWord]);
  let wordIndex = -1;
  return <div className={`lia-narration-text whitespace-pre-line ${className}`}>
    {text.split(/\n\s*\n/).map((paragraph, p) => <p key={p} className={paragraphClasses[p] ?? (p ? "mt-2" : "")}>
      {paragraph.split(/(\s+)/).map((token, i) => {
        if (!token.trim()) return token;
        const current = ++wordIndex === activeWord;
        return <span key={i} ref={current ? wordRef : undefined} className={current ? "lia-word-active" : undefined}>{token}</span>;
      })}
    </p>)}
  </div>;
}
