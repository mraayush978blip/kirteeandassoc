import React from 'react';
import type { LegalPageContent } from '@/lib/legal-pages';

/**
 * Plain text to page: blank line = new paragraph, "# " = heading, "- " = bullet.
 * Everything is rendered as text (never as HTML).
 */
function renderBlocks(content: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let paragraph: string[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (paragraph.length) out.push(<p key={out.length}>{paragraph.join('\n')}</p>);
    if (bullets.length) {
      out.push(
        <ul key={out.length}>
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      );
    }
    paragraph = [];
    bullets = [];
  };
  for (const raw of content.split('\n')) {
    const line = raw.trim();
    if (!line) flush();
    else if (line.startsWith('# ')) {
      flush();
      out.push(<h2 key={out.length}>{line.slice(2)}</h2>);
    } else if (line.startsWith('- ')) {
      if (paragraph.length) flush();
      bullets.push(line.slice(2));
    } else {
      if (bullets.length) flush();
      paragraph.push(line);
    }
  }
  flush();
  return out;
}

export const LegalPage: React.FC<{ page: LegalPageContent }> = ({ page }) => (
  <div className="legal-page">
    <article className="legal-body">
      <h1>{page.title}</h1>
      {page.content.trim() ? renderBlocks(page.content) : <p>Content will be added soon.</p>}
    </article>
  </div>
);
