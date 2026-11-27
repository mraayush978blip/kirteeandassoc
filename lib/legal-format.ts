/**
 * Turns pasted plain text (including Markdown-style text) into page blocks.
 *   "# / ## Heading"  section heading        "### Heading"  smaller heading
 *   "- / * / •  item" bullet list            "1. item"      numbered list
 *   "**bold**"        bold words             empty line     new paragraph
 * A lone short numbered line such as "1. General Information" is treated as a heading.
 */
export type LegalBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul' | 'ol'; items: string[]; start?: number };

const HEADING = /^(#{1,6})\s*(.+?)\s*#*$/;
const BULLET = /^[-*•]\s+(.*)$/;
const NUMBERED = /^(\d{1,3})[.)]\s+(.*)$/;
const DIVIDER = /^([-*_])(\s*\1){2,}$/;

const unbold = (s: string) => s.replace(/\*\*/g, '').trim();

export function parseLegalText(content: string, pageTitle = ''): LegalBlock[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n').map((l) => l.trim());
  const blocks: LegalBlock[] = [];
  let paragraph: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[]; start?: number } | null = null;

  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join('\n') });
    if (list) blocks.push(list);
    paragraph = [];
    list = null;
  };

  lines.forEach((line, i) => {
    if (!line || DIVIDER.test(line)) return flush();

    const heading = HEADING.exec(line);
    if (heading) {
      flush();
      const text = unbold(heading[2]);
      blocks.push(heading[1].length >= 3 ? { type: 'h3', text } : { type: 'h2', text });
      return;
    }
    // A whole line in bold is a small heading
    if (/^\*\*[^*]+\*\*:?$/.test(line)) {
      flush();
      blocks.push({ type: 'h3', text: unbold(line) });
      return;
    }
    const bullet = BULLET.exec(line);
    if (bullet) {
      if (paragraph.length || list?.type === 'ol') flush();
      list = list || { type: 'ul', items: [] };
      list.items.push(bullet[1]);
      return;
    }
    const numbered = NUMBERED.exec(line);
    if (numbered) {
      const nextIsNumbered = NUMBERED.test(lines[i + 1] || '');
      if (!list && !nextIsNumbered && line.length <= 80 && !/[.;,]$/.test(line)) {
        flush();
        blocks.push({ type: 'h2', text: unbold(line) });
        return;
      }
      if (paragraph.length || list?.type === 'ul') flush();
      list = list || { type: 'ol', items: [], start: Number(numbered[1]) };
      list.items.push(numbered[2]);
      return;
    }
    if (list) flush();
    paragraph.push(line);
  });
  flush();

  // Pasted documents often repeat the page title as their first heading
  const first = blocks[0];
  if (first && (first.type === 'h2' || first.type === 'h3') && first.text.toLowerCase() === pageTitle.trim().toLowerCase()) {
    blocks.shift();
  }
  return blocks;
}
