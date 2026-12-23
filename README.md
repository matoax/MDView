# MDView

轻量级所见即所得 Markdown 编辑器（体验对标 Typora，壳层使用 Tauri 2）。

- Gitee: https://gitee.com/matoax/mdview
- GitHub: https://github.com/matoax/MDView
- 站点: https://www.mataox.com

## 开发

前置：Node ≥ 20、pnpm ≥ 9、Rust（rustup）、Windows WebView2。

```bash
pnpm install
pnpm dev
```

## 打包安装程序（Windows NSIS）

```bash
pnpm build
```

安装包输出：

- 便捷副本：`dist/MDView_0.1.1_x64-setup.exe`
- 构建原路径：`apps/desktop/src-tauri/target/release/bundle/nsis/`（或本机 Cargo target 目录下同名文件）

安装程序会注册 `.md` / `.markdown` 等扩展，使 MDView 出现在「打开方式」和「默认应用」列表中。Windows 10/11 需用户在系统设置中手动选为默认：

**设置 → 应用 → 默认应用 → MDView**，或右键 `.md` → 打开方式 → 始终使用 MDView。

也可在应用内：**文件 → 设为默认打开方式…** / **偏好设置 → 通用**。

## 结构

- `apps/desktop` — Tauri + React 桌面应用
- `packages/*` — 共享包（i18n、markdown、editor-core…）
