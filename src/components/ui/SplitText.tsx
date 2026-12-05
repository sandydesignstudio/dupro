import { createElement, type ElementType } from "react";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  wordClassName?: string;
  /** Characters instead of words (for short display lines). */
  by?: "word" | "char";
};

/**
 * Renders text wrapped in overflow masks so GSAP can slide each word up.
 * Visible by default; animation sets the initial state, so reduced-motion
 * users and crawlers always get readable text.
 */
export default function SplitText({ text, as = "span", className, wordClassName = "", by = "word" }: Props) {
  const words = text.split(" ");
  return createElement(
    as,
    { className, "aria-label": text },
    words.map((w, i) => (
      <span key={i} aria-hidden="true" className="line-mask">
        {by === "word" ? (
          <span className={`split-word ${wordClassName}`}>{w}</span>
        ) : (
          w.split("").map((c, j) => (
            <span key={j} className={`split-word ${wordClassName}`}>
              {c}
            </span>
          ))
        )}
        {i < words.length - 1 ? " " : null}
      </span>
    )),
  );
}
