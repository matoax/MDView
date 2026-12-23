import { useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Commands } from "@mdview/shared";
import type { AppSettings, PrefsSection, ThemeId } from "../settings/defaults";
import { clearRecentFiles } from "../lib/recent";
import { RiIcon } from "./RiIcon";

interface Props {
  open: boolean;
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  onClose: () => void;
}

const SECTIONS: { id: PrefsSection; label: string }[] = [
  { id: "file", label: "文件" },
  { id: "editor", label: "编辑器" },
  { id: "image", label: "图像" },
  { id: "markdown", label: "Markdown" },
  { id: "export", label: "导出" },
  { id: "appearance", label: "外观" },
  { id: "general", label: "通用" },
];

const EXPORT_FORMATS = [
  "通用",
  "PDF",
  "HTML",
  "HTML (without Styles)",
  "Image",
  "Word (.docx)",
  "OpenOffice",
  "RTF",
  "Epub",
  "LaTeX",
  "Media Wiki",
  "reStructuredText",
  "Textile",
  "OPML",
];

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="prefs-row">
      <div className="prefs-label">
        <div>{label}</div>
        {hint ? <div className="prefs-hint">{hint}</div> : null}
      </div>
      <div className="prefs-control">{children}</div>
    </div>
  );
}

export function Preferences({ open, settings, onChange, onClose }: Props) {
  const [section, setSection] = useState<PrefsSection>("file");
  const [exportFmt, setExportFmt] = useState("通用");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.filter((s) => s.label.toLowerCase().includes(q));
  }, [query]);

  if (!open) return null;

  const patch = <K extends keyof AppSettings>(
    key: K,
    value: Partial<AppSettings[K]>,
  ) => {
    onChange({ ...settings, [key]: { ...settings[key], ...value } });
  };

  return (
    <div className="prefs-overlay">
      <div className="prefs-window">
        <header className="prefs-header">
          <h2>偏好设置</h2>
          <button
            type="button"
            className="prefs-close"
            onClick={onClose}
            title="关闭"
            aria-label="关闭"
          >
            <RiIcon name="close-line" />
          </button>
        </header>
        <div className="prefs-body">
          <aside className="prefs-nav">
            <input
              className="prefs-search"
              placeholder="查找..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <nav>
              {filtered.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={section === s.id ? "active" : ""}
                  onClick={() => setSection(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </nav>
          </aside>

          <main className="prefs-main">
            {section === "file" && (
              <>
                <h3>文件</h3>
                <Row label="启动选项">
                  <select
                    value={settings.file.startup}
                    onChange={(e) =>
                      patch("file", {
                        startup: e.target.value as AppSettings["file"]["startup"],
                      })
                    }
                  >
                    <option value="new">打开新文件</option>
                    <option value="recent">打开最近文件</option>
                    <option value="folder">打开文件夹</option>
                  </select>
                </Row>
                <Row label="大纲">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.file.collapsibleOutline}
                      onChange={(e) =>
                        patch("file", { collapsibleOutline: e.target.checked })
                      }
                    />
                    允许折叠和展开侧边栏的大纲视图
                  </label>
                </Row>
                <Row label="默认文件类型 / 扩展名">
                  <select
                    value={settings.file.defaultExt}
                    onChange={(e) =>
                      patch("file", {
                        defaultExt: e.target
                          .value as AppSettings["file"]["defaultExt"],
                      })
                    }
                  >
                    <option value="md">Markdown (.md)</option>
                    <option value="markdown">Markdown (.markdown)</option>
                    <option value="txt">纯文本 (.txt)</option>
                  </select>
                </Row>
                <Row label="保存 & 恢复">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.file.autoSave}
                      onChange={(e) =>
                        patch("file", { autoSave: e.target.checked })
                      }
                    />
                    自动保存
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.file.autoSaveOnSwitch}
                      onChange={(e) =>
                        patch("file", { autoSaveOnSwitch: e.target.checked })
                      }
                    />
                    切换文件时自动保存对上个文件的更改
                  </label>
                </Row>
                <Row label="最近使用的目录">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.file.rememberHistory}
                      onChange={(e) =>
                        patch("file", { rememberHistory: e.target.checked })
                      }
                    />
                    记录历史文件和文件夹
                  </label>
                  <button
                    type="button"
                    className="prefs-btn"
                    onClick={() => {
                      clearRecentFiles();
                      window.alert("已清除历史文件记录");
                    }}
                  >
                    清除历史文件记录
                  </button>
                </Row>
                <Row label="文件树 / 文件库">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.file.showHiddenFiles}
                      onChange={(e) =>
                        patch("file", { showHiddenFiles: e.target.checked })
                      }
                    />
                    显示隐藏的文件夹 / 文件
                  </label>
                  <select
                    value={settings.file.treeFilter}
                    onChange={(e) =>
                      patch("file", {
                        treeFilter: e.target
                          .value as AppSettings["file"]["treeFilter"],
                      })
                    }
                  >
                    <option value="supported">
                      支持的文件 (Markdown 和纯文本)
                    </option>
                    <option value="all">全部文件</option>
                  </select>
                </Row>
              </>
            )}

            {section === "editor" && (
              <>
                <h3>
                  编辑器{" "}
                  <span className="prefs-hint">
                    (一些选项需要重启 MDView 后生效)
                  </span>
                </h3>
                <Row
                  label="默认缩进"
                  hint="只对通过菜单栏或快捷键生成的引用和列表有效"
                >
                  <select
                    value={settings.editor.indentSize}
                    onChange={(e) =>
                      patch("editor", {
                        indentSize: Number(e.target.value) as 2 | 4,
                      })
                    }
                  >
                    <option value={2}>2</option>
                    <option value={4}>4</option>
                  </select>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.editor.alignIndent}
                      onChange={(e) =>
                        patch("editor", { alignIndent: e.target.checked })
                      }
                    />
                    对齐缩进
                  </label>
                </Row>
                <Row label="使用成对的符号">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.editor.autoPair}
                      onChange={(e) =>
                        patch("editor", { autoPair: e.target.checked })
                      }
                    />
                    匹配括号和引号
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.editor.autoPairMarkdown}
                      onChange={(e) =>
                        patch("editor", { autoPairMarkdown: e.target.checked })
                      }
                    />
                    匹配 Markdown 字符
                  </label>
                </Row>
                <Row label="自动补全">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.editor.emojiComplete}
                      onChange={(e) =>
                        patch("editor", { emojiComplete: e.target.checked })
                      }
                    />
                    开启 Emoji 自动补全
                  </label>
                </Row>
                <Row label="即时渲染">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.editor.showBlockSource}
                      onChange={(e) =>
                        patch("editor", { showBlockSource: e.target.checked })
                      }
                    />
                    显示当前块元素的 Markdown 源码（支持标题等块元素）
                  </label>
                </Row>
                <Row label="默认复制行为" hint="(ctrl+c)">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.editor.copyMarkdownAsPlain}
                      onChange={(e) =>
                        patch("editor", {
                          copyMarkdownAsPlain: e.target.checked,
                        })
                      }
                    />
                    当复制纯文本时复制 Markdown 源码
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.editor.copyWholeLine}
                      onChange={(e) =>
                        patch("editor", { copyWholeLine: e.target.checked })
                      }
                    />
                    复制或剪切时，若没有文字被选中，则复制或剪切光标所在的一整行
                  </label>
                </Row>
                <Row label="默认换行符" hint="新文件的默认换行符">
                  <label>
                    <input
                      type="radio"
                      name="le"
                      checked={settings.editor.lineEnding === "lf"}
                      onChange={() => patch("editor", { lineEnding: "lf" })}
                    />
                    LF (Unix Style)
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="le"
                      checked={settings.editor.lineEnding === "crlf"}
                      onChange={() => patch("editor", { lineEnding: "crlf" })}
                    />
                    CRLF (Windows Style)
                  </label>
                </Row>
              </>
            )}

            {section === "image" && (
              <>
                <h3>图像</h3>
                <Row label="插入图片时...">
                  <select
                    value={settings.image.insertAction}
                    onChange={(e) =>
                      patch("image", {
                        insertAction: e.target
                          .value as AppSettings["image"]["insertAction"],
                      })
                    }
                  >
                    <option value="none">无特殊操作</option>
                    <option value="copy">复制到 ./assets</option>
                    <option value="relative">使用相对路径</option>
                    <option value="upload">上传图片</option>
                  </select>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.image.applyLocal}
                      onChange={(e) =>
                        patch("image", { applyLocal: e.target.checked })
                      }
                    />
                    对本地位置的图片应用上述规则
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.image.applyRemote}
                      onChange={(e) =>
                        patch("image", { applyRemote: e.target.checked })
                      }
                    />
                    对网络位置的图片应用上述规则
                  </label>
                </Row>
                <Row label="图片语法偏好">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.image.preferRelative}
                      onChange={(e) =>
                        patch("image", { preferRelative: e.target.checked })
                      }
                    />
                    优先使用相对路径
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.image.autoEscapeUrl}
                      onChange={(e) =>
                        patch("image", { autoEscapeUrl: e.target.checked })
                      }
                    />
                    插入时自动转义图片 URL
                  </label>
                </Row>
                <Row label="上传服务设定">
                  <select defaultValue="none">
                    <option value="none">无</option>
                  </select>
                </Row>
              </>
            )}

            {section === "markdown" && (
              <>
                <h3>Markdown</h3>
                <Row
                  label="Markdown 语法偏好"
                  hint="(下面选项将在 MDView 重启后生效)"
                >
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.markdown.strictMode}
                      onChange={(e) =>
                        patch("markdown", { strictMode: e.target.checked })
                      }
                    />
                    严格模式
                  </label>
                  <label>
                    标题样式{" "}
                    <select
                      value={settings.markdown.headingStyle}
                      onChange={(e) =>
                        patch("markdown", {
                          headingStyle: e.target.value as "atx" | "setext",
                        })
                      }
                    >
                      <option value="atx">atx (#)</option>
                      <option value="setext">setext</option>
                    </select>
                  </label>
                  <label>
                    无序列表{" "}
                    <select
                      value={settings.markdown.bullet}
                      onChange={(e) =>
                        patch("markdown", {
                          bullet: e.target.value as "-" | "*" | "+",
                        })
                      }
                    >
                      <option value="-">-</option>
                      <option value="*">*</option>
                      <option value="+">+</option>
                    </select>
                  </label>
                </Row>
                <Row label="Markdown 扩展语法">
                  {(
                    [
                      ["autoLink", "自动识别链接"],
                      ["inlineMath", "内联公式"],
                      ["subscript", "下标"],
                      ["superscript", "上标"],
                      ["highlight", "高亮"],
                      ["alerts", "Github 风格警报框"],
                      ["diagrams", "图表"],
                    ] as const
                  ).map(([k, text]) => (
                    <label key={k}>
                      <input
                        type="checkbox"
                        checked={settings.markdown[k]}
                        onChange={(e) =>
                          patch("markdown", { [k]: e.target.checked })
                        }
                      />
                      {text}
                    </label>
                  ))}
                </Row>
                <Row label="代码块">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.markdown.codeLineNumbers}
                      onChange={(e) =>
                        patch("markdown", {
                          codeLineNumbers: e.target.checked,
                        })
                      }
                    />
                    显示行号
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.markdown.codeWrap}
                      onChange={(e) =>
                        patch("markdown", { codeWrap: e.target.checked })
                      }
                    />
                    代码块自动换行
                  </label>
                  <label>
                    代码缩进{" "}
                    <select
                      value={settings.markdown.codeIndent}
                      onChange={(e) =>
                        patch("markdown", {
                          codeIndent: Number(e.target.value) as 2 | 4,
                        })
                      }
                    >
                      <option value={2}>2</option>
                      <option value={4}>4</option>
                    </select>
                  </label>
                </Row>
                <Row label="空格与换行">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.markdown.firstLineIndent}
                      onChange={(e) =>
                        patch("markdown", {
                          firstLineIndent: e.target.checked,
                        })
                      }
                    />
                    首行缩进
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.markdown.showBr}
                      onChange={(e) =>
                        patch("markdown", { showBr: e.target.checked })
                      }
                    />
                    显示 &lt;br&gt;
                  </label>
                </Row>
              </>
            )}

            {section === "export" && (
              <>
                <h3>导出</h3>
                <div className="prefs-export">
                  <div className="prefs-export-list">
                    {EXPORT_FORMATS.map((f) => (
                      <button
                        key={f}
                        type="button"
                        className={exportFmt === f ? "active" : ""}
                        onClick={() => setExportFmt(f)}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <div className="prefs-export-detail">
                    {exportFmt === "通用" && (
                      <>
                        <Row label="默认的导出文件夹">
                          <select
                            value={settings.export.defaultFolder}
                            onChange={(e) =>
                              patch("export", {
                                defaultFolder: e.target.value as
                                  | "auto"
                                  | "ask",
                              })
                            }
                          >
                            <option value="auto">自动</option>
                            <option value="ask">每次询问</option>
                          </select>
                        </Row>
                        <Row label="Pandoc 路径">
                          <input
                            value={settings.export.pandocPath}
                            placeholder="(自动检测)"
                            onChange={(e) =>
                              patch("export", { pandocPath: e.target.value })
                            }
                          />
                        </Row>
                        <Row label="导出后">
                          <label>
                            <input
                              type="checkbox"
                              checked={settings.export.openFolderAfterExport}
                              onChange={(e) =>
                                patch("export", {
                                  openFolderAfterExport: e.target.checked,
                                })
                              }
                            />
                            打开导出文件所在目录
                          </label>
                        </Row>
                      </>
                    )}
                    {exportFmt === "HTML" && (
                      <Row label="HTML">
                        <label>
                          <input
                            type="checkbox"
                            checked={settings.export.htmlWithStyles}
                            onChange={(e) =>
                              patch("export", {
                                htmlWithStyles: e.target.checked,
                              })
                            }
                          />
                          导出时包含主题样式
                        </label>
                      </Row>
                    )}
                    {exportFmt === "PDF" && (
                      <p className="prefs-hint">
                        PDF 导出使用系统打印引擎生成，可在「文件 → 导出 →
                        PDF」使用。
                      </p>
                    )}
                    {!["通用", "HTML", "PDF"].includes(exportFmt) && (
                      <p className="prefs-hint">
                        {exportFmt}{" "}
                        需安装 Pandoc（≥2.0）后可用。路径可在「通用」导出设置中配置。
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}

            {section === "appearance" && (
              <>
                <h3>外观</h3>
                <Row label="窗口样式" hint="(重启 MDView 后生效)">
                  <label>
                    <input
                      type="radio"
                      name="ws"
                      checked={settings.appearance.windowStyle === "classic"}
                      onChange={() =>
                        patch("appearance", { windowStyle: "classic" })
                      }
                    />
                    经典
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="ws"
                      checked={settings.appearance.windowStyle === "unibody"}
                      onChange={() =>
                        patch("appearance", { windowStyle: "unibody" })
                      }
                    />
                    一体化
                  </label>
                </Row>
                <Row label="字体大小">
                  <label>
                    <input
                      type="radio"
                      name="fs"
                      checked={settings.appearance.fontSizeMode === "auto"}
                      onChange={() =>
                        patch("appearance", { fontSizeMode: "auto" })
                      }
                    />
                    自动 (推荐)
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="fs"
                      checked={settings.appearance.fontSizeMode === "custom"}
                      onChange={() =>
                        patch("appearance", { fontSizeMode: "custom" })
                      }
                    />
                    自定义
                  </label>
                </Row>
                <Row label="缩放">
                  <select
                    value={settings.appearance.zoom}
                    onChange={(e) =>
                      patch("appearance", { zoom: Number(e.target.value) })
                    }
                  >
                    {[75, 90, 100, 110, 125, 150, 175, 200].map((z) => (
                      <option key={z} value={z}>
                        {z}%
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="prefs-btn"
                    onClick={() => patch("appearance", { zoom: 100 })}
                  >
                    重置
                  </button>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.appearance.ctrlWheelZoom}
                      onChange={(e) =>
                        patch("appearance", {
                          ctrlWheelZoom: e.target.checked,
                        })
                      }
                    />
                    按住 Ctrl 时使用鼠标滑轮缩放
                  </label>
                </Row>
                <Row label="状态栏">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.appearance.showStatusBar}
                      onChange={(e) =>
                        patch("appearance", {
                          showStatusBar: e.target.checked,
                        })
                      }
                    />
                    显示状态栏
                  </label>
                </Row>
                <Row label="字数统计">
                  阅读速度:{" "}
                  <input
                    type="number"
                    style={{ width: 72 }}
                    value={settings.appearance.readingSpeed}
                    onChange={(e) =>
                      patch("appearance", {
                        readingSpeed: Number(e.target.value) || 382,
                      })
                    }
                  />{" "}
                  词每分钟
                </Row>
                <Row label="工具栏">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.appearance.showToolbar}
                      onChange={(e) =>
                        patch("appearance", { showToolbar: e.target.checked })
                      }
                    />
                    显示编辑器工具栏
                  </label>
                </Row>
                <Row label="主题">
                  <select
                    value={settings.appearance.theme}
                    onChange={(e) =>
                      patch("appearance", {
                        theme: e.target.value as ThemeId,
                      })
                    }
                  >
                    <option value="github">Github</option>
                    <option value="newsprint">Newsprint</option>
                    <option value="night">Night</option>
                    <option value="pixyll">Pixyll</option>
                    <option value="whitey">Whitey</option>
                  </select>
                </Row>
              </>
            )}

            {section === "general" && (
              <>
                <h3>通用</h3>
                <Row label="语言" hint="(重启 MDView 后生效)">
                  <select
                    value={settings.general.locale}
                    onChange={(e) =>
                      patch("general", {
                        locale: e.target
                          .value as AppSettings["general"]["locale"],
                      })
                    }
                  >
                    <option value="system">系统语言</option>
                    <option value="zh-CN">简体中文</option>
                    <option value="en-US">English</option>
                  </select>
                </Row>
                <Row label="默认打开方式" hint="安装后可在系统设置中选择 MDView">
                  <button
                    type="button"
                    className="prefs-btn"
                    onClick={() => {
                      void invoke(Commands.openDefaultAppsSettings).catch(() =>
                        window.alert("无法打开系统默认应用设置"),
                      );
                    }}
                  >
                    打开系统默认应用设置…
                  </button>
                </Row>
                <Row label="最近文件">
                  <button
                    type="button"
                    className="prefs-btn"
                    onClick={() => {
                      clearRecentFiles();
                      window.alert("已清空最近文件列表");
                    }}
                  >
                    清空最近文件
                  </button>
                </Row>
                <Row label="高级设置">
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.general.debugMode}
                      onChange={(e) =>
                        patch("general", { debugMode: e.target.checked })
                      }
                    />
                    开启调试模式
                  </label>
                </Row>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
