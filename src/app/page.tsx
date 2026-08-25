import { Editor } from "@/components/Editor";
import { FileText } from "lucide-react";

export default function Home() {
  return (
    <div className="flex h-dvh flex-col bg-neutral-950">
      <header className="flex shrink-0 items-center gap-2 border-b border-white/10 px-4 py-3">
        <FileText className="size-4 text-sky-400" />
        <span className="font-mono text-xs tracking-wider text-sky-400/90">MARKDOWN</span>
        <span className="ml-2 text-xs text-neutral-500">
          Hand-written parser + highlighter, no editor library. Scroll either pane.
        </span>
      </header>
      <main className="min-h-0 flex-1">
        <Editor />
      </main>
    </div>
  );
}
