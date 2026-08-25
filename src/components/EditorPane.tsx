"use client";

import { forwardRef, useRef } from "react";
import { highlightMarkdown } from "@/lib/highlight";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onScroll: (el: HTMLElement) => void;
}

const SHARED_TEXT_STYLE: React.CSSProperties = {
  fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
  fontSize: "13.5px",
  lineHeight: "1.65",
  padding: "20px 22px",
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
};

/**
 * A transparent, real <textarea> stacked exactly on top of a highlighted
 * <pre> backdrop — same font metrics, same padding, same line-height —
 * so typing/selection/caret behavior is native while what's visible is
 * the syntax-highlighted version underneath. The backdrop's own scroll
 * position just follows the textarea's; it's never independently
 * scrollable itself.
 */
export const EditorPane = forwardRef<HTMLTextAreaElement, Props>(function EditorPane(
  { value, onChange, onScroll },
  ref
) {
  const backdropRef = useRef<HTMLPreElement>(null);

  function handleScroll(e: React.UIEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget;
    if (backdropRef.current) {
      backdropRef.current.scrollTop = el.scrollTop;
      backdropRef.current.scrollLeft = el.scrollLeft;
    }
    onScroll(el);
  }

  return (
    <div className="relative h-full overflow-hidden bg-neutral-950">
      <pre
        ref={backdropRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 m-0 overflow-hidden text-neutral-300"
        style={SHARED_TEXT_STYLE}
        dangerouslySetInnerHTML={{ __html: highlightMarkdown(value) + "\n" }}
      />
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={handleScroll}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        className="absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent text-transparent caret-neutral-100 outline-none"
        style={SHARED_TEXT_STYLE}
      />
    </div>
  );
});
