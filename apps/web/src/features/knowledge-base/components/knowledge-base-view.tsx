'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { ARTICLES, TOPICS } from '@/lib/data/articles';
import { useAddress } from '@/features/portal/use-address';
import { PageBar } from '@/features/portal/page-bar';
import { SearchField } from '@/features/sites/components/toolbar';
import { searchArticles, type Found } from '../logic';
import { TOPIC_ICONS } from './topics';

const count = (n: number) => `${n} ${n === 1 ? 'article' : 'articles'}`;

export function KnowledgeBaseView({ initialQuery }: { initialQuery: string }) {
  const address = useAddress();
  const [query, setQuery] = useState(address?.get('q') ?? initialQuery);
  const searching = query.trim() !== '';
  const found = searchArticles(query);

  // Keep the search in the address, so going back from an article returns to
  // the results.
  useEffect(() => {
    const search = query ? `?${new URLSearchParams({ q: query })}` : '';
    if (window.location.search !== search)
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${search}`
      );
  }, [query]);

  return (
    <>
      <PageBar
        title="Knowledge base"
        subtitle={
          <p aria-live="polite" className="md:truncate">
            {searching
              ? `${count(found.length)} found`
              : 'Emergency planning, explained simply'}
          </p>
        }
        search={
          <SearchField
            value={query}
            onChange={setQuery}
            label="Search the knowledge base"
            placeholder="Search for a word"
          />
        }
      />
      <div className="pt-6 pb-12">
        {!searching ? (
          <Topics />
        ) : found.length ? (
          <Results found={found} />
        ) : (
          <div className="rounded-lg border border-border bg-surface px-6 py-8">
            <h2 className="font-display text-headline font-semibold">
              No articles match
            </h2>
            <p className="mt-2 max-w-prose text-muted-foreground">
              Try a single word, such as “warden” or “diagram”. You can also ask
              Adair on{' '}
              <a
                href="tel:1300213000"
                className="font-medium whitespace-nowrap text-primary underline-offset-2 hover:underline"
              >
                1300 213 000
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 h-11 rounded-md border border-input bg-surface px-4 text-sm font-medium hover:bg-muted md:h-10"
            >
              Clear search
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function Topics() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      {TOPICS.map((topic) => {
        const Icon = TOPIC_ICONS[topic.key];
        return (
          <section
            key={topic.key}
            aria-labelledby={`topic-${topic.key}`}
            className="overflow-hidden rounded-lg border border-border bg-surface"
          >
            <div className="flex items-center gap-4 px-5 pt-5 pb-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon
                  className="size-5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <h2
                  id={`topic-${topic.key}`}
                  className="font-display text-headline font-semibold"
                >
                  {topic.name}
                </h2>
                <p className="text-sm text-muted-foreground">{topic.about}</p>
              </div>
            </div>
            <ul className="border-t border-border">
              {ARTICLES.filter((a) => a.topic === topic.key).map((a) => (
                <li
                  key={a.slug}
                  className="border-b border-border last:border-b-0"
                >
                  <Link
                    href={`/knowledge-base/${a.slug}`}
                    className="flex min-h-12 items-center justify-between gap-4 px-5 py-3 font-medium -outline-offset-2 hover:bg-background hover:text-primary"
                  >
                    {a.title}
                    <ChevronRight
                      className="size-4 shrink-0 text-muted-foreground"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function Results({ found }: { found: Found[] }) {
  return (
    <ul
      aria-label="Results"
      className="max-w-4xl overflow-hidden rounded-lg border border-border bg-surface"
    >
      {found.map(({ article, excerpt }) => (
        <li
          key={article.slug}
          className="relative border-b border-border px-5 py-4 last:border-b-0 hover:bg-background"
        >
          <Link
            href={`/knowledge-base/${article.slug}`}
            className="font-medium after:absolute after:inset-0 hover:underline"
          >
            {article.title}
          </Link>
          <p className="mt-1 text-sm text-muted-foreground">
            {excerpt.before}
            {excerpt.match && (
              <mark className="rounded-sm bg-attention-soft font-medium text-foreground">
                {excerpt.match}
              </mark>
            )}
            {excerpt.after}
          </p>
        </li>
      ))}
    </ul>
  );
}
