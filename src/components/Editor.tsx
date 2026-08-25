"use client";

import { useEffect, useRef, useState } from "react";
import { EditorPane } from "./EditorPane";
import { PreviewPane } from "./PreviewPane";

const STORAGE_KEY = "md-editor:doc";

const STARTER = `# Split-pane markdown

Type on the **left**, read it rendered on the *right* — the two panes stay
scroll-synced as you go, and the raw pane is syntax-highlighted without
pulling in a heavy editor library.

## Why this exists

Most "build a markdown editor" tutorials wire up a textarea and a
\`dangerouslySetInnerHTML\`, call it done, and skip the two parts that
actually make it feel like a real editor:

1. Highlighting the raw markdown *as you type it* — this uses a
   transparent \`<textarea>\` stacked on a highlighted \`<pre>\` backdrop,
   not a whole embedded code-editor dependency.
2. Keeping scroll position lined up between the source and the
   rendered output, in both directions, without a feedback loop where
   each pane keeps re-triggering the other.

## Supported syntax

- **Bold**, *italic*, ~~strikethrough~~, and \`inline code\`
- [Links](https://example.com) and images
- > Blockquotes
- Ordered and unordered lists
- Fenced code blocks:

\`\`\`ts
function parseMarkdown(source: string): string {
  // a hand-written parser — no remark, no marked
  return render(source);
}
\`\`\`

---

Scroll this pane and watch the preview follow along.
`;

export function Editor() {
  const [value, setValue] = useState(STARTER);
  const [hydrated, setHydrated] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const syncingFrom = useRef<"editor" | "preview" | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) setValue(saved);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const id = setTimeout(() => localStorage.setItem(STORAGE_KEY, value), 250);
    return () => clearTimeout(id);
  }, [value, hydrated]);

  function syncScroll(source: "editor" | "preview", sourceEl: HTMLElement) {
    if (syncingFrom.current && syncingFrom.current !== source) {
      // This scroll event is the echo of our own programmatic set below — consume it.
      syncingFrom.current = null;
      return;
    }

    const targetEl = source === "editor" ? previewRef.current : editorRef.current;
    if (!targetEl) return;

    const sourceRange = sourceEl.scrollHeight - sourceEl.clientHeight;
    const ratio = sourceRange > 0 ? sourceEl.scrollTop / sourceRange : 0;
    const targetRange = targetEl.scrollHeight - targetEl.clientHeight;

    syncingFrom.current = source;
    targetEl.scrollTop = ratio * targetRange;
  }

  return (
    <div className={`grid h-full grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-x md:divide-y-0 ${hydrated ? "" : "invisible"}`}>
      <EditorPane
        ref={editorRef}
        value={value}
        onChange={setValue}
        onScroll={(el) => syncScroll("editor", el)}
      />
      <PreviewPane ref={previewRef} value={value} onScroll={(el) => syncScroll("preview", el)} />
    </div>
  );
}
