import Link from 'next/link';
import { ArrowLeft, Info } from 'lucide-react';
import {
  ARTICLES,
  TOPICS,
  type Article,
  type Block,
} from '@/lib/data/articles';
import { PageBar } from '@/features/portal/page-bar';
import { EcoDrawing, HeightDrawing } from './drawings';
import { TOPIC_ICONS } from './topics';

export function ArticleView({ article }: { article: Article }) {
  const topic = TOPICS.find((t) => t.key === article.topic)!;
  const Icon = TOPIC_ICONS[topic.key];
  return (
    <>
      <PageBar
        back={
          <Link
            href="/knowledge-base"
            className="-ml-2 inline-flex h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-primary hover:bg-muted md:h-10"
          >
            <ArrowLeft
              className="size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Knowledge base
          </Link>
        }
      />
      <div className="grid items-start gap-6 pt-6 pb-12 lg:article-layout">
        <article className="rounded-lg border border-border bg-surface px-5 py-6 md:px-10 md:py-10">
          <div className="mx-auto max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
              <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
              {topic.name}
            </p>
            <h1 className="mt-2 font-display text-display font-semibold text-balance">
              {article.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed">{article.short}</p>
            {article.body.length > 0 && (
              <div className="mt-8 space-y-8">
                {article.body.map((block, i) => (
                  <ArticleBlock key={i} block={block} />
                ))}
              </div>
            )}
          </div>
        </article>

        <nav
          aria-label={topic.name}
          className="rounded-lg border border-border bg-surface p-3 lg:sticky lg:top-22"
        >
          <p className="px-3 pt-2 pb-2 font-display text-key font-semibold text-muted-foreground uppercase">
            {topic.name}
          </p>
          <ul className="space-y-0.5">
            {ARTICLES.filter((a) => a.topic === topic.key).map((a) => {
              const current = a.slug === article.slug;
              return (
                <li key={a.slug}>
                  <Link
                    href={`/knowledge-base/${a.slug}`}
                    aria-current={current ? 'page' : undefined}
                    className={
                      current
                        ? 'flex min-h-11 items-center rounded-md bg-muted px-3 py-2 text-sm font-medium'
                        : 'flex min-h-11 items-center rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-background hover:text-foreground'
                    }
                  >
                    {a.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
}

const Title = ({ children }: { children: string }) => (
  <h2 className="mb-3 font-display text-headline font-semibold">{children}</h2>
);

function ArticleBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case 'text':
      return <p className="leading-relaxed">{block.text}</p>;
    case 'list':
      return (
        <section>
          {block.title && <Title>{block.title}</Title>}
          <ul className="list-disc space-y-2 pl-5 leading-relaxed marker:text-primary">
            {block.items.map((item) => (
              <li key={item} className="pl-1">
                {item}
              </li>
            ))}
          </ul>
        </section>
      );
    case 'steps':
      return (
        <section>
          {block.title && <Title>{block.title}</Title>}
          <ol aria-label={block.title ?? 'Steps'} className="space-y-4">
            {block.items.map((item, i) => (
              <li key={item} className="flex gap-4 leading-relaxed">
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground tabular-nums"
                >
                  {i + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </section>
      );
    case 'facts':
      return (
        <dl className="grid gap-3 sm:auto-cols-fr sm:grid-flow-col">
          {block.items.map((fact) => (
            <div
              key={fact.label}
              className="flex flex-col-reverse justify-end rounded-lg bg-background px-4 py-4"
            >
              <dt className="mt-1 text-sm text-muted-foreground">
                {fact.label}
              </dt>
              <dd className="font-display text-figure font-semibold text-primary">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      );
    case 'note':
      return (
        <p className="flex gap-3 rounded-lg bg-attention-soft px-4 py-3 leading-relaxed">
          <Info
            className="mt-0.5 size-5 shrink-0 text-attention-ink"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {block.text}
        </p>
      );
    case 'drawing':
      return block.drawing === 'eco' ? <EcoDrawing /> : <HeightDrawing />;
  }
}
