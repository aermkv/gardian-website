/**
 * Product names never split over two lines at the hyphen ("Ty-" / "Gard®"), Anton 2026-12-28.
 * Pages: src/middleware.ts marks up every name at build time. Text set by scripts goes through setText().
 * The styles are in base.css. Custom elements, so rules written for `span` don't reach them; <g-text> holds the whole
 * run of text together, so a name inside a flex container doesn't become a flex item of its own.
 */
const NAME = /(?:Ty|Shock)-(?:Gard|Patch|Tool)(?:®|&reg;|&#174;)?/gi;

const mark = (text: string): string => {
  const marked = text.replace(NAME, '<g-name>$&</g-name>');
  return marked === text ? text : `<g-text>${marked}</g-text>`;
};

/** Elements whose text is not laid out as page text, or can't hold other elements. */
const SKIP = /^(?:head|script|style|textarea|select|svg|noscript|iframe)$/i;

/** Marks up the names in the text of an HTML page; tags, attributes, scripts and SVG are left as they are. */
export function keepNamesTogether(html: string): string {
  let skipping = '';
  return html
    .split(/(<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<\/?[a-z](?:"[^"]*"|'[^']*'|[^'">])*>)/gi)
    .map((part, i) => {
      if (i % 2 === 0) return skipping ? part : mark(part);
      const tag = /^<(\/?)([a-z][\w-]*)/i.exec(part);
      if (!tag || /^<(?:script|style)\b/i.test(part)) return part;
      const name = tag[2]!.toLowerCase();
      if (skipping) {
        if (tag[1] && name === skipping) skipping = '';
      } else if (!tag[1] && !part.endsWith('/>') && SKIP.test(name)) skipping = name;
      return part;
    })
    .join('');
}

const escape = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** textContent for text set by scripts, with the product names kept together. */
export function setText(element: Element, text: string): void {
  element.innerHTML = mark(escape(text));
}
