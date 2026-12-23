import { Node, mergeAttributes, type NodeViewRendererProps } from "@tiptap/core";
import katex from "katex";

function renderLatex(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex || "", {
      throwOnError: false,
      displayMode,
    });
  } catch {
    return `<span class="math-error">${latex}</span>`;
  }
}

export const MathBlock = Node.create({
  name: "mathBlock",
  group: "block",
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      latex: { default: "" },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="mathBlock"]',
        getAttrs: (el) => ({
          latex: (el as HTMLElement).getAttribute("data-latex") ?? "",
        }),
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "mathBlock",
        "data-latex": node.attrs.latex as string,
        class: "md-math-block",
      }),
    ];
  },

  addNodeView() {
    return ({ node }: NodeViewRendererProps) => {
      const dom = document.createElement("div");
      const latex = String(node.attrs.latex ?? "");
      dom.className = "md-math-block";
      dom.setAttribute("data-type", "mathBlock");
      dom.setAttribute("data-latex", latex);
      dom.contentEditable = "false";
      dom.innerHTML = renderLatex(latex, true);
      return { dom };
    };
  },
});

export const MathInline = Node.create({
  name: "mathInline",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      latex: { default: "" },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-type="mathInline"]',
        getAttrs: (el) => ({
          latex: (el as HTMLElement).getAttribute("data-latex") ?? "",
        }),
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-type": "mathInline",
        "data-latex": node.attrs.latex as string,
        class: "md-inline-math",
      }),
    ];
  },

  addNodeView() {
    return ({ node }: NodeViewRendererProps) => {
      const dom = document.createElement("span");
      const latex = String(node.attrs.latex ?? "");
      dom.className = "md-inline-math";
      dom.setAttribute("data-type", "mathInline");
      dom.setAttribute("data-latex", latex);
      dom.contentEditable = "false";
      dom.innerHTML = renderLatex(latex, false);
      return { dom };
    };
  },
});

export const YamlFrontMatter = Node.create({
  name: "yamlFrontMatter",
  group: "block",
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      content: { default: "" },
    };
  },

  parseHTML() {
    return [
      {
        tag: "pre.md-meta-block",
        getAttrs: (el) => ({
          content: (el as HTMLElement).textContent ?? "",
        }),
      },
    ];
  },

  renderHTML({ node }) {
    return [
      "pre",
      {
        class: "md-meta-block",
        "data-type": "yaml",
      },
      String(node.attrs.content ?? ""),
    ];
  },
});
