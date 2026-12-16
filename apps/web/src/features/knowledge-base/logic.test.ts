import { describe, expect, it } from 'vitest';
import { ARTICLES, TOPICS } from '@/lib/data/articles';
import { articleText, searchArticles } from './logic';

describe('the articles', () => {
  it('are the current portal’s 17, each in a topic with its own address', () => {
    expect(ARTICLES).toHaveLength(17);
    expect(new Set(ARTICLES.map((a) => a.slug)).size).toBe(17);
    for (const t of TOPICS)
      expect(ARTICLES.some((a) => a.topic === t.key)).toBe(true);
  });

  // Safety figures, as read on the current portal on 16 Dec 2026.
  it.each([
    ['how-many-wardens', ['1 per 10', '1 per 25', '1 per floor']],
    ['how-many-diagrams', ['20–25 m', '1 per floor', '1 per exit']],
    ['diagram-height', ['1200 mm', '1600 mm']],
    ['diagram-size', ['200 × 150 mm', '30,000 mm²', '300 × 200 mm', '60,000']],
    ['what-is-the-epc', ['Once a year']],
  ])('keep the figures in %s', (slug, figures) => {
    const text = articleText(ARTICLES.find((a) => a.slug === slug)!);
    for (const f of figures) expect(text).toContain(f);
  });
});

describe('searchArticles', () => {
  it('finds nothing for an empty search', () => {
    expect(searchArticles('  ')).toEqual([]);
  });

  it('finds words inside an article, and shows where', () => {
    const [found] = searchArticles('LIFT lobby');
    expect(found!.article.slug).toBe('how-many-diagrams');
    expect(found!.excerpt.match).toBe('lift lobby');
    expect(found!.excerpt.before).toContain('usually in the ');
  });

  it('puts articles with the words in their title first', () => {
    const found = searchArticles('floor');
    const inTitle = found.map((f) => /floor/i.test(f.article.title));
    expect(inTitle.indexOf(false)).toBeGreaterThan(0);
    expect(inTitle.slice(inTitle.indexOf(false))).not.toContain(true);
  });

  it('shows the short answer when only the title matches', () => {
    const [found] = searchArticles('how high should');
    expect(found!.excerpt).toEqual({
      before: 'Between 1200 mm and 1600 mm from the floor.',
      match: '',
      after: '',
    });
  });

  it('treats symbols as plain text', () => {
    expect(searchArticles('(.*')).toEqual([]);
  });
});
