import React from 'react';
import type { LegalPageContent } from '@/lib/legal-pages';
import { parseLegalText } from '@/lib/legal-format';

/** "**bold**" parts become bold. Everything stays text (never HTML). */
const rich = (text: string) =>
  text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    /^\*\*[^*]+\*\*$/.test(part) ? <strong key={i}>{part.slice(2, -2)}</strong> : part
  );

export const LegalPage: React.FC<{ page: LegalPageContent }> = ({ page }) => {
  const blocks = parseLegalText(page.content, page.title);
  const sections = blocks.flatMap((b, i) => (b.type === 'h2' ? [{ id: `section-${i}`, text: b.text }] : []));
  const showContents = sections.length >= 3;

  return (
    <div className="legal-page">
      <div className="legal-container">
        <header className="legal-header">
          <h1>{page.title}</h1>
        </header>

        <div className={showContents ? 'legal-layout legal-with-contents' : 'legal-layout'}>
          {showContents && (
            <nav className="legal-contents" aria-label="On this page">
              <span>On this page</span>
              <ul>
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{s.text}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <article className="legal-body">
            {blocks.length === 0 && <p>Content will be added soon.</p>}
            {blocks.map((b, i) => {
              if (b.type === 'h2') return <h2 key={i} id={`section-${i}`}>{rich(b.text)}</h2>;
              if (b.type === 'h3') return <h3 key={i}>{rich(b.text)}</h3>;
              if (b.type === 'p') return <p key={i}>{rich(b.text)}</p>;
              const items = b.items.map((item, n) => <li key={n}>{rich(item)}</li>);
              return b.type === 'ol' ? <ol key={i} start={b.start}>{items}</ol> : <ul key={i}>{items}</ul>;
            })}
          </article>
        </div>
      </div>
    </div>
  );
};
