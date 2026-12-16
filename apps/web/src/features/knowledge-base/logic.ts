import { ARTICLES, type Article, type Block } from '@/lib/data/articles';

function blockText(block: Block): string[] {
  switch (block.kind) {
    case 'text':
    case 'note':
      return [block.text];
    case 'list':
    case 'steps':
      return block.items;
    case 'facts':
      return block.items.map((f) => `${f.value}: ${f.label}`);
    case 'drawing':
      return [];
  }
}

const passages = (article: Article): string[] => [
  article.short,
  ...article.body.flatMap(blockText),
];

export const articleText = (article: Article): string =>
  passages(article).join('\n');

export type Excerpt = { before: string; match: string; after: string };
export type Found = { article: Article; excerpt: Excerpt };

/** Articles with the words in their title first, then those with them in the
 * text, each with the sentence they are in. */
export function searchArticles(query: string): Found[] {
  const q = query.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!q) return [];
  const found = ARTICLES.flatMap((article) => {
    const inTitle = article.title.toLowerCase().includes(q);
    const passage = passages(article).find((p) => p.toLowerCase().includes(q));
    if (!inTitle && !passage) return [];
    const text = passage ?? article.short;
    const at = passage ? text.toLowerCase().indexOf(q) : text.length;
    const end = at + (passage ? q.length : 0);
    const excerpt = {
      before: text.slice(0, at),
      match: text.slice(at, end),
      after: text.slice(end),
    };
    return [{ article, excerpt, inTitle }];
  });
  return found
    .sort((a, b) => Number(b.inTitle) - Number(a.inTitle))
    .map(({ article, excerpt }) => ({ article, excerpt }));
}
