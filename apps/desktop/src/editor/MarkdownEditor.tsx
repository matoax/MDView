import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import { htmlToMarkdown, markdownToHtml } from "@mdview/markdown";
import { createExtensions } from "./extensions";
import "katex/dist/katex.min.css";

export interface MarkdownEditorHandle {
  editor: Editor | null;
  focus: () => void;
  insertImage: (src: string, alt?: string) => void;
  insertTable: (rows?: number, cols?: number) => void;
  insertMathBlock: () => void;
  runCommand: (fn: (editor: Editor) => void) => void;
}

interface Props {
  markdown: string;
  editable?: boolean;
  placeholder?: string;
  onChange: (markdown: string) => void;
  focusMode?: boolean;
}

export const MarkdownEditor = forwardRef<MarkdownEditorHandle, Props>(
  function MarkdownEditor(
    {
      markdown,
      editable = true,
      placeholder = "",
      onChange,
      focusMode = false,
    },
    ref,
  ) {
    const lastEmitted = useRef(markdown);

    const editor = useEditor({
      extensions: createExtensions(placeholder),
      content: markdownToHtml(markdown),
      editable,
      editorProps: {
        attributes: {
          id: "write",
          class: "md-write ProseMirror",
          spellcheck: "false",
        },
      },
      onUpdate: ({ editor: ed }) => {
        const next = htmlToMarkdown(ed.getHTML());
        lastEmitted.current = next;
        onChange(next);
      },
    });

    useImperativeHandle(
      ref,
      () => ({
        editor,
        focus: () => editor?.commands.focus(),
        insertImage: (src, alt = "") => {
          editor?.chain().focus().setImage({ src, alt }).run();
        },
        insertTable: (rows = 3, cols = 3) => {
          editor
            ?.chain()
            .focus()
            .insertTable({ rows, cols, withHeaderRow: true })
            .run();
        },
        insertMathBlock: () => {
          const latex = window.prompt("TeX 公式", "E = mc^2");
          if (latex == null) return;
          editor
            ?.chain()
            .focus()
            .insertContent({
              type: "mathBlock",
              attrs: { latex },
            })
            .run();
        },
        runCommand: (fn) => {
          if (editor) fn(editor);
        },
      }),
      [editor],
    );

    useEffect(() => {
      if (!editor) return;
      if (markdown === lastEmitted.current) return;
      lastEmitted.current = markdown;
      editor.commands.setContent(markdownToHtml(markdown), {
        emitUpdate: false,
      });
    }, [editor, markdown]);

    useEffect(() => {
      if (!editor) return;
      editor.setEditable(editable);
    }, [editor, editable]);

    useEffect(() => {
      const el = document.getElementById("write");
      if (!el) return;
      el.classList.toggle("on-focus-mode", !!focusMode);
      document.body.classList.toggle("on-focus-mode", !!focusMode);
    }, [focusMode, editor]);

    return <EditorContent editor={editor} />;
  },
);
