import type { ReactNode } from 'react';
import { NotificationsButton } from './notifications';
import { ProfileMenu } from './profile-menu';
import { PhoneMenu } from './sidebar';

/** The bar across the top of every page: where you are at the left; search,
 * notifications and your profile at the right. A page inside another shows a
 * way back instead of a title, and has its heading in the page. */
export function PageBar({
  title,
  subtitle,
  back,
  search,
}: {
  title?: string;
  subtitle?: ReactNode;
  back?: ReactNode;
  search?: ReactNode;
}) {
  return (
    <header className="z-20 flex print:hidden flex-wrap items-center gap-x-1 gap-y-2 border-b border-border bg-surface px-2 py-2 full-width md:sticky md:top-0 md:h-18 md:flex-nowrap md:gap-x-3 md:px-6 md:py-0 xl:px-8">
      <PhoneMenu />
      <div className="min-w-0 flex-1">
        {back}
        {title && (
          <h1 className="truncate font-display text-headline font-semibold">
            {title}
          </h1>
        )}
        {subtitle && (
          <div className="text-sm text-muted-foreground">{subtitle}</div>
        )}
      </div>
      {search && (
        <div className="order-last w-full px-2 pb-1 md:order-none md:w-auto md:p-0">
          {search}
        </div>
      )}
      <NotificationsButton />
      <ProfileMenu />
    </header>
  );
}
