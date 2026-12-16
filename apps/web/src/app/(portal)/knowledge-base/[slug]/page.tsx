import type { Metadata } from 'next';
import Link from 'next/link';
import { ARTICLES } from '@/lib/data/articles';
import { ArticleView } from '@/features/knowledge-base/components/article-view';
import { PageBar } from '@/features/portal/page-bar';

type Props = { params: Promise<{ slug: string }> };

const find = async (params: Props['params']) => {
  const { slug } = await params;
  return ARTICLES.find((a) => a.slug === slug);
};

export const generateStaticParams = () =>
  ARTICLES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await find(params);
  return {
    title: `${article?.title ?? 'Article not found'} · Adair Interactive`,
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = await find(params);
  if (article) return <ArticleView article={article} />;
  return (
    <>
      <PageBar title="Article not found" />
      <div className="pt-6 pb-12">
        <p className="text-muted-foreground">
          There is no article at this address.
        </p>
        <Link
          href="/knowledge-base"
          className="mt-4 inline-flex h-11 items-center text-sm font-medium text-primary hover:underline md:h-10"
        >
          Go to the knowledge base
        </Link>
      </div>
    </>
  );
}
