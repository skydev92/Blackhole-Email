/**
 * Email HTML for agents: scripts, styles, frames, forms, event handlers, javascript: links and
 * remote images removed, cut to `maxChars`. Agents read it as text; nothing here is rendered.
 */
export function sanitizeHtml(html, maxChars = 80000) {
  let out = String(html ?? "");
  out = out.replace(/<!--[\s\S]*?-->/g, "");
  out = out.replace(/<(script|style|iframe|frame|frameset|object|embed|applet|form|noscript|template|svg|math|link|meta|base)\b[\s\S]*?(<\/\1\s*>|$)/gi, "");
  out = out.replace(/<(script|style|iframe|frame|object|embed|applet|form|input|button|select|textarea|link|meta|base)\b[^>]*>/gi, "");
  out = out.replace(/\s(on[a-z]+|formaction|srcset|background|style)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  out = out.replace(/<img\b[^>]*>/gi, (tag) => (/\ssrc\s*=\s*["']?\s*(https?:|\/\/)/i.test(tag) ? "" : tag));
  out = out.replace(/\s(href|src)\s*=\s*("\s*(javascript|vbscript|data):[^"]*"|'\s*(javascript|vbscript|data):[^']*'|(javascript|vbscript|data):[^\s>]+)/gi, "");
  return out.length > maxChars ? out.slice(0, maxChars) : out;
}
