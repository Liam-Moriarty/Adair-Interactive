import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ARTICLES, TOPICS } from '@/lib/data/articles';
import { ArticleView } from './article-view';
import { KnowledgeBaseView } from './knowledge-base-view';

const address = vi.hoisted(() => ({ search: '' }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/knowledge-base',
  useSearchParams: () => new URLSearchParams(address.search),
}));

afterEach(() => {
  address.search = '';
  window.history.replaceState(null, '', '/');
});

const article = (slug: string) => ARTICLES.find((a) => a.slug === slug)!;

describe('the knowledge base home', () => {
  it('shows every question under its topic, with nothing hidden', () => {
    render(<KnowledgeBaseView initialQuery="" />);
    for (const t of TOPICS) {
      const topic = screen.getByRole('region', { name: t.name });
      const links = within(topic).getAllByRole('link');
      expect(links.map((l) => l.textContent)).toEqual(
        ARTICLES.filter((a) => a.topic === t.key).map((a) => a.title)
      );
    }
  });

  it('swaps the topics for results while searching', async () => {
    const user = userEvent.setup();
    render(<KnowledgeBaseView initialQuery="" />);
    await user.type(
      screen.getByRole('searchbox', { name: 'Search the knowledge base' }),
      'lift lobby'
    );
    const results = screen.getByRole('list', { name: 'Results' });
    const link = within(results).getByRole('link');
    expect(link.getAttribute('href')).toBe('/knowledge-base/how-many-diagrams');
    expect(results.querySelector('mark')!.textContent).toBe('lift lobby');
    expect(screen.queryByRole('region', { name: TOPICS[0]!.name })).toBeNull();
    expect(window.location.search).toBe('?q=lift+lobby');
  });

  it('keeps the search on the way back from an article', () => {
    // The page's own copy is from before anything was typed.
    address.search = 'q=floor';
    render(<KnowledgeBaseView initialQuery="" />);
    expect(screen.getByRole('list', { name: 'Results' })).toBeDefined();
    expect(screen.getByRole<HTMLInputElement>('searchbox').value).toBe('floor');
  });

  it('points to Adair when nothing matches', async () => {
    const user = userEvent.setup();
    address.search = 'q=zebra';
    render(<KnowledgeBaseView initialQuery="zebra" />);
    expect(screen.getByText('No articles match')).toBeDefined();
    const clear = screen.getAllByRole('button', { name: 'Clear search' });
    await user.click(clear.at(-1)!);
    expect(screen.getByRole('region', { name: TOPICS[0]!.name })).toBeDefined();
  });
});

describe('an article', () => {
  it('gives the short answer, then the steps in order', () => {
    render(<ArticleView article={article('warden-on-alert')} />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'What does a warden do on the alert tone?',
      })
    ).toBeDefined();
    const steps = screen.getByRole('list', { name: 'Steps' });
    expect(steps.tagName).toBe('OL');
    expect(within(steps).getAllByRole('listitem')).toHaveLength(3);
  });

  it('links to the rest of its topic and marks itself', () => {
    render(<ArticleView article={article('diagram-size')} />);
    const more = screen.getByRole('navigation', {
      name: 'Evacuation diagrams',
    });
    expect(within(more).getAllByRole('link')).toHaveLength(4);
    expect(
      within(more)
        .getByRole('link', { name: article('diagram-size').title })
        .getAttribute('aria-current')
    ).toBe('page');
  });

  it('says in words what its drawing shows', () => {
    render(<ArticleView article={article('diagram-height')} />);
    expect(
      screen.getByRole('img', { name: /1200 mm and 1600 mm/ })
    ).toBeDefined();
  });
});
