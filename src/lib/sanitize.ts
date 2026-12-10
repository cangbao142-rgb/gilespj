import sanitizeHtml from "sanitize-html";

// 文章正文消毒：白名单与后台编辑器工具栏产出的 HTML 对齐。
// 使用纯 JS 的 sanitize-html（不依赖 jsdom），在 Vercel serverless 服务端稳定运行。
const ALLOWED_TAGS = [
  "b", "strong", "i", "em", "u", "s", "p", "br", "hr",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "ul", "ol", "li",
  "a", "img",
  "blockquote", "code", "pre",
  "table", "thead", "tbody", "tr", "th", "td",
  "span", "div",
];

const ALLOWED_ATTR = [
  "href", "src", "alt", "title", "target", "rel",
  "style", "class", "width", "height",
];

export function sanitizeArticleHtml(html: string): string {
  if (!html) return "";
  try {
    return sanitizeHtml(html, {
      allowedTags: ALLOWED_TAGS,
      allowedAttributes: { "*": ALLOWED_ATTR },
    });
  } catch {
    // 极端降级：至少剥离脚本，避免整页 500
    return html.replace(/<script[\s\S]*?<\/script>/gi, "");
  }
}
