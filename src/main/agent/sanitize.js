/** Removed with everything inside them. */
const DROPPED = /<(script|style|iframe|frame|frameset|object|embed|applet|form|noscript|template|svg|math|head|title|textarea|select)\b(?:"[^"]*"|'[^']*'|[^'">])*>[\s\S]*?(?:<\/\1\s*>|$)/gi;
/** A start or end tag, quoted values kept whole so a `>` inside one doesn't end it. */
const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
/** One attribute; HTML separates them by whitespace or `/`. */
const ATTRIBUTE = /([^\s"'>/=]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g;

const TAGS = new Set(
  "a abbr b blockquote br caption center code col colgroup dd del div dl dt em font h1 h2 h3 h4 h5 h6 hr i img ins kbd li mark ol p pre q s small span strike strong sub sup table tbody td tfoot th thead tr tt u ul".split(" ")
);
const ATTRIBUTES = new Set("alt title width height colspan rowspan align valign dir lang border cellpadding cellspacing color face size".split(" "));
/** The only URL attributes kept, and the URLs they may hold: links out, and inline (cid:) images. */
const URLS = { a: { href: /^(https?:|mailto:|tel:|#)/ }, img: { src: /^cid:/ } };

/**
 * Email HTML for agents, rebuilt from an allowlist: only the tags and attributes above survive, so
 * scripts, styles, frames, forms, media, event handlers, `javascript:` links and remote images
 * are gone however they are spelled. Cut to `maxChars`. Agents read it as text; nothing here is
 * rendered.
 */
export function sanitizeHtml(html, maxChars = 80000) {
  let out = String(html ?? "").replace(/<!--[\s\S]*?(?:-->|$)/g, "").replace(/<![\s\S]*?>/g, "");
  for (let before = null; before !== out; ) {
    before = out;
    out = out.replace(DROPPED, "");
  }
  let clean = "";
  let at = 0;
  for (const tag of out.matchAll(TAG)) {
    clean += text(out.slice(at, tag.index)) + rebuild(tag);
    at = tag.index + tag[0].length;
  }
  clean += text(out.slice(at));
  return clean.length > maxChars ? clean.slice(0, maxChars) : clean;
}

const text = (s) => s.replace(/</g, "&lt;");

function rebuild([, closing, rawName, rest]) {
  const name = rawName.toLowerCase();
  if (!TAGS.has(name)) return "";
  if (closing) return `</${name}>`;
  let kept = "";
  for (const [, rawAttr, rawValue = ""] of rest.matchAll(ATTRIBUTE)) {
    const attr = rawAttr.toLowerCase();
    const value = rawValue.replace(/^(["'])([\s\S]*)\1$/, "$2");
    const url = URLS[name]?.[attr];
    if (url ? !url.test(urlOf(value)) : !ATTRIBUTES.has(attr)) continue;
    kept += ` ${attr}="${value.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}"`;
  }
  return `<${name}${kept}>`;
}

/** A URL as a browser would read its scheme: character references decoded, blanks and controls gone. */
function urlOf(value) {
  try {
    return value
      .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
      .replace(/&#(\d+);?/g, (_, dec) => String.fromCodePoint(Number(dec)))
      .replace(/&colon;/gi, ":")
      .replace(/&(tab|newline);/gi, "")
      .replace(/[\u0000- \u007f-\u009f]/g, "")
      .toLowerCase();
  } catch {
    return "";
  }
}
