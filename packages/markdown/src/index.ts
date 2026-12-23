import { marked } from "marked";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

marked.setOptions({
  gfm: true,
  breaks: false,
});

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
  emDelimiter: "*",
  strongDelimiter: "**",
});
turndown.use(gfm);

turndown.addRule("underline", {
  filter: ["u"],
  replacement: (content) => `<u>${content}</u>`,
});

turndown.addRule("highlight", {
  filter: (node) =>
    node.nodeName === "MARK" ||
    (node as HTMLElement).getAttribute?.("data-color") != null,
  replacement: (content) => `==${content}==`,
});

turndown.addRule("superscript", {
  filter: ["sup"],
  replacement: (content) => `<sup>${content}</sup>`,
});

turndown.addRule("subscript", {
  filter: ["sub"],
  replacement: (content) => `<sub>${content}</sub>`,
});

turndown.addRule("mathBlock", {
  filter: (node) =>
    (node as HTMLElement).getAttribute?.("data-type") === "mathBlock",
  replacement: (_content, node) => {
    const latex = (node as HTMLElement).getAttribute("data-latex") ?? "";
    return `\n$$\n${latex}\n$$\n`;
  },
});

turndown.addRule("mathInline", {
  filter: (node) =>
    (node as HTMLElement).getAttribute?.("data-type") === "mathInline",
  replacement: (_content, node) => {
    const latex = (node as HTMLElement).getAttribute("data-latex") ?? "";
    return `$${latex}$`;
  },
});

/** Convert ==highlight== before marked parse */
function preprocessMarkdown(source: string): string {
  let text = source.replace(/^---\n([\s\S]*?)\n---\n/, (_m, yaml) => {
    return `<pre class="md-meta-block" data-type="yaml">${escapeHtml(yaml)}</pre>\n`;
  });

  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_m, latex) => {
    return `<div data-type="mathBlock" data-latex="${escapeAttr(latex.trim())}"></div>`;
  });

  text = text.replace(
    /(^|[^$])\$([^$\n]+?)\$([^$]|$)/g,
    (_m, a, latex, b) =>
      `${a}<span data-type="mathInline" data-latex="${escapeAttr(latex)}"></span>${b}`,
  );

  text = text.replace(/==([^=]+?)==/g, "<mark>$1</mark>");
  return text;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(s: string): string {
  return escapeHtml(s).replace(/"/g, "&quot;");
}

export function markdownToHtml(source: string): string {
  return marked.parse(preprocessMarkdown(source || ""), {
    async: false,
  }) as string;
}

export function htmlToMarkdown(html: string): string {
  // Restore YAML meta block
  const wrapped = html.replace(
    /<pre[^>]*data-type="yaml"[^>]*>([\s\S]*?)<\/pre>/gi,
    (_m, yaml) => {
      const decoded = yaml
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
      return `---\n${decoded.trim()}\n---\n`;
    },
  );
  return turndown.turndown(wrapped || "").trimEnd() + (html ? "\n" : "");
}

export interface OutlineItem {
  id: string;
  level: number;
  text: string;
  line: number;
}

export function extractOutline(source: string): OutlineItem[] {
  const items: OutlineItem[] = [];
  const lines = source.split(/\r?\n/);
  let inFence = false;
  let inYaml = false;

  lines.forEach((line, index) => {
    if (index === 0 && line.trim() === "---") {
      inYaml = true;
      return;
    }
    if (inYaml) {
      if (line.trim() === "---") inYaml = false;
      return;
    }
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      return;
    }
    if (inFence) return;
    const match = /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (!match) return;
    items.push({
      id: `h-${index}-${match[1].length}`,
      level: match[1].length,
      text: match[2].replace(/#+\s*$/, "").trim(),
      line: index,
    });
  });

  return items;
}

export function countWords(source: string): {
  chars: number;
  charsNoSpaces: number;
  words: number;
  lines: number;
  paragraphs: number;
} {
  const lines = source.length === 0 ? 0 : source.split(/\r?\n/).length;
  const chars = [...source].length;
  const charsNoSpaces = [...source.replace(/\s/g, "")].length;
  const words = source.trim()
    ? source.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const paragraphs = source
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean).length;
  return { chars, charsNoSpaces, words, lines, paragraphs };
}

export function parseMarkdown(source: string): { source: string; html: string } {
  return { source, html: markdownToHtml(source) };
}

export function serializeMarkdown(doc: {
  html?: string;
  source?: string;
}): string {
  if (doc.html != null) return htmlToMarkdown(doc.html);
  return doc.source ?? "";
}
