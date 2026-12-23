import { markdownToHtml } from "@mdview/markdown";

const THEME_CSS: Record<string, string> = {
  github: `
    body{font-family:"Open Sans","Segoe UI","Microsoft YaHei",sans-serif;color:#333;line-height:1.6;max-width:860px;margin:40px auto;padding:0 30px}
    h1,h2{border-bottom:1px solid #eee;padding-bottom:.3em}
    a{color:#4183c4} code{background:#f3f4f4;padding:0 4px;border-radius:3px}
    pre{background:#f8f8f8;padding:12px;border-radius:3px;overflow:auto}
    blockquote{border-left:4px solid #dfe2e5;padding:0 15px;color:#777}
    table{border-collapse:collapse;width:100%} th,td{border:1px solid #dfe2e5;padding:6px 13px}
    tr:nth-child(2n){background:#f8f8f8}
  `,
  night: `
    body{font-family:sans-serif;background:#363848;color:#d4d4d4;max-width:860px;margin:40px auto;padding:0 30px;line-height:1.6}
    a{color:#7ac2ff} code,pre{background:#2b2b2b} blockquote{border-left:4px solid #666;color:#aaa;padding:0 15px}
  `,
  newsprint: `
    body{font-family:Georgia,serif;background:#f3f2ee;color:#1f1f1f;max-width:860px;margin:40px auto;padding:0 30px;line-height:1.7}
    a{color:#a71d16}
  `,
  pixyll: `
    body{font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;color:#404040;max-width:740px;margin:40px auto;padding:0 24px;line-height:1.7;letter-spacing:.01em}
    a{color:#268bd2} h1,h2,h3{font-weight:400}
  `,
  whitey: `
    body{font-family:Georgia,"Noto Serif SC",serif;color:#111;max-width:720px;margin:48px auto;padding:0 28px;line-height:1.75}
    a{color:#0b57d0} h1{font-size:2.2em}
  `,
};

export function printHtmlDocument(html: string): void {
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => document.body.removeChild(iframe), 500);
    }
  };
  // Some engines fire load before we assign onload
  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      /* ignore */
    }
  }, 250);
}

export function buildHtmlDocument(
  markdown: string,
  title: string,
  theme: string,
  withStyles: boolean,
): string {
  const body = markdownToHtml(markdown);
  const css = withStyles
    ? THEME_CSS[theme] ?? THEME_CSS.github
    : "body{font-family:sans-serif;max-width:860px;margin:40px auto;padding:0 24px}";
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<style>${css}</style>
</head>
<body>
${body}
</body>
</html>
`;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
