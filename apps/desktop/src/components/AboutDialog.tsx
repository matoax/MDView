import type { ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Commands, APP_VERSION } from "@mdview/shared";
import { CHANGELOG } from "../lib/changelog";

export type InfoDialogKind =
  | "about"
  | "welcome"
  | "markdown"
  | "shortcut"
  | "changelog";

interface Props {
  open: boolean;
  kind: InfoDialogKind;
  onClose: () => void;
}

const COPY: Record<
  Exclude<InfoDialogKind, "changelog">,
  { title: string; body: ReactNode; showVersion?: boolean; showSite?: boolean }
> = {
  about: {
    title: "MDView for Windows (x64)",
    showVersion: true,
    showSite: true,
    body: (
      <>
        <p className="about-made">轻量级所见即所得 Markdown 编辑器</p>
        <p className="about-links">体验对齐 Typora · 本地优先</p>
      </>
    ),
  },
  welcome: {
    title: "欢迎使用 MDView",
    body: (
      <>
        <p className="about-made">直接输入即可开始写作。</p>
        <p className="about-links">
          Ctrl+S 保存 · Ctrl+, 偏好设置 · Ctrl+/ 源代码模式
        </p>
      </>
    ),
  },
  markdown: {
    title: "Markdown 参考",
    body: (
      <p className="about-made about-body-text">
        支持 GFM：标题、列表、任务列表、表格、代码块、引用、公式、YAML Front
        Matter、高亮、上下标等。
      </p>
    ),
  },
  shortcut: {
    title: "快捷键",
    body: (
      <ul className="about-shortcut-list">
        <li>Ctrl+S 保存</li>
        <li>Ctrl+O 打开</li>
        <li>Ctrl+P 快速打开</li>
        <li>Ctrl+, 偏好设置</li>
        <li>Ctrl+/ 源代码模式</li>
        <li>Ctrl+F 查找</li>
        <li>F8 专注模式</li>
      </ul>
    ),
  },
};

export function AboutDialog({ open, kind, onClose }: Props) {
  if (!open) return null;

  if (kind === "changelog") {
    return (
      <div
        className="md-modal-backdrop about-backdrop"
        role="presentation"
        onClick={onClose}
      >
        <div
          className="about-dialog about-dialog-wide"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-dialog-title"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 id="about-dialog-title" className="about-changelog-title">
            版本更新
          </h2>
          <div className="about-changelog">
            {CHANGELOG.map((entry) => (
              <section key={entry.version} className="about-changelog-entry">
                <h3>
                  v{entry.version}{" "}
                  <span className="about-changelog-date">{entry.date}</span>
                </h3>
                <ul>
                  {entry.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <div className="about-footer">
            <button type="button" className="about-close" onClick={onClose}>
              关闭
            </button>
          </div>
        </div>
      </div>
    );
  }

  const copy = COPY[kind];

  return (
    <div
      className="md-modal-backdrop about-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="about-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="about-hero">
          <img
            className="about-icon"
            src="/icon.svg"
            alt=""
            width={72}
            height={72}
          />
          <div className="about-hero-text">
            <h2 id="about-dialog-title">{copy.title}</h2>
            {copy.showVersion ? (
              <p className="about-version">version {APP_VERSION}</p>
            ) : null}
          </div>
        </div>
        <div className="about-body">{copy.body}</div>
        {copy.showSite ? (
          <div className="about-site-links">
            <button
              type="button"
              className="about-site"
              onClick={() => {
                void invoke(Commands.openAuthorSite).catch(() => {
                  window.open("https://www.mataox.com", "_blank");
                });
              }}
            >
              www.mataox.com
            </button>
            <button
              type="button"
              className="about-site"
              onClick={() => {
                window.open("https://gitee.com/matoax/mdview", "_blank");
              }}
            >
              Gitee
            </button>
            <button
              type="button"
              className="about-site"
              onClick={() => {
                window.open("https://github.com/matoax/MDView", "_blank");
              }}
            >
              GitHub
            </button>
          </div>
        ) : null}
        <div className="about-footer">
          <button type="button" className="about-close" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
