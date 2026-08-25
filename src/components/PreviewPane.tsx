"use client";

import { forwardRef } from "react";
import { parseMarkdown } from "@/lib/markdown";

interface Props {
  value: string;
  onScroll: (el: HTMLElement) => void;
}

export const PreviewPane = forwardRef<HTMLDivElement, Props>(function PreviewPane({ value, onScroll }, ref) {
  return (
    <div
      ref={ref}
      onScroll={(e) => onScroll(e.currentTarget)}
      className="markdown-preview h-full overflow-auto bg-neutral-950 px-6 py-5 text-neutral-200"
      dangerouslySetInnerHTML={{ __html: parseMarkdown(value) }}
    />
  );
});
