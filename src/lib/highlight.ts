/**
 * Syntax highlighting for the raw editor pane — no CodeMirror/Prism, just
 * a small tokenizer that wraps markdown syntax in styled spans. Paired
 * with a transparent <textarea> stacked exactly on top of this rendered
 * <pre> (same font, same line-height, same padding) in EditorPane: the
 * textarea handles real typing/selection/caret, and what you *see* is
 * this highlighted backdrop showing through underneath it.
 */

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const span = (cls: string, text: string) => `<span class="${cls}">${text}</span>`;

function highlightInline(escaped: string): string {
  let text = escaped;

  text = text.replace(/`[^`]+`/g, (m) => span("tok-code", m));
  text = text.replace(/\*\*[^*]+\*\*|__[^_]+__/g, (m) => span("tok-bold", m));
  text = text.replace(/~~[^~]+~~/g, (m) => span("tok-strike", m));
  text = text.replace(/(?<!\*)\*[^*]+\*(?!\*)|(?<![A-Za-z0-9_])_[^_]+_(?![A-Za-z0-9_])/g, (m) => span("tok-italic", m));
  text = text.replace(/!?\[[^\]]*\]\([^)]*\)/g, (m) => span("tok-link", m));

  return text;
}

export function highlightMarkdown(source: string): string {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let inFence = false;

  for (const rawLine of lines) {
    const line = escapeHtml(rawLine);

    if (/^```/.test(rawLine)) {
      inFence = !inFence;
      out.push(span("tok-fence-marker", line));
      continue;
    }
    if (inFence) {
      out.push(span("tok-fence", line));
      continue;
    }
    if (/^#{1,6}\s/.test(rawLine)) {
      out.push(span("tok-heading", line));
      continue;
    }
    if (/^>\s?/.test(rawLine)) {
      out.push(span("tok-quote", line));
      continue;
    }
    if (/^([-*+]|\d+[.)])\s/.test(rawLine)) {
      const m = line.match(/^(([-*+]|\d+[.)])\s)(.*)$/)!;
      out.push(span("tok-marker", m[1]) + highlightInline(m[3]));
      continue;
    }
    out.push(highlightInline(line));
  }

  // Join with real newlines — the backdrop is a <pre>, so whitespace is preserved.
  return out.join("\n");
}
