import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sites · Adair Interactive',
};

// Holds the route until the Sites page described in
// docs/superpowers/specs/2026-12-14-sites-page-design.md is built.
export default function SitesPage() {
  return (
    <main className="mx-auto max-w-360 px-4 py-8 md:px-6 xl:px-8">
      <h1 className="font-display text-display font-semibold">Sites</h1>
      <p className="mt-2 text-muted-foreground">
        The Sites page is being built.
      </p>
    </main>
  );
}
