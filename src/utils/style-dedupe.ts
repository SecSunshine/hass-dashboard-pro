/**
 * Style Deduplication Utility
 *
 * Extracts and deduplicates `<style>` blocks across multi-section HTML views
 * so shared CSS (domain control cards, entity cards, area drawers) is emitted
 * once at the top of the monolithic shell instead of repeating per area × domain.
 */

const STYLE_TAG_RE = /<style(?:\s+[^>]*)?>([\s\S]*?)<\/style>/gi;

export interface DedupeStyleResult {
  html: string;
  liftedCSS: string[];
}

export function dedupeStyleBlocks(
  html: string,
  seenStyles: Set<string> = new Set<string>(),
): DedupeStyleResult {
  const liftedCSS: string[] = [];
  const cleaned = html.replace(STYLE_TAG_RE, (_match, css: string) => {
    const normalized = css.trim();
    if (!normalized) return '';
    if (seenStyles.has(normalized)) return '';
    seenStyles.add(normalized);
    liftedCSS.push(normalized);
    return '';
  });
  return { html: cleaned, liftedCSS };
}

/**
 * Deduplicate `<style>` blocks inside a standalone HTML fragment while keeping
 * one consolidated `<style>` block at the top so standalone callers retain CSS.
 */
export function dedupeInlineStyles(html: string): string {
  const { html: stripped, liftedCSS } = dedupeStyleBlocks(html);
  if (!liftedCSS.length) return html;
  const styleTags = liftedCSS.map(css => `<style>\n${css}\n</style>`).join('\n');
  return `${styleTags}\n${stripped.trimStart()}`;
}
