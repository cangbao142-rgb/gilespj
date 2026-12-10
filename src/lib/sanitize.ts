import DOMPurify from "isomorphic-dompurify";

// 文章正文消毒：白名单与后台编辑器工具栏产出的 HTML 对齐。
// 即使管理员账号泄露，也能阻止 <script>/<iframe>/事件属性等存储型 XSS。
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
  return DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR });
}
