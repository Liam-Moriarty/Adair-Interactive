'use client';

import Link from 'next/link';
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Bell } from 'lucide-react';
import type { Notification } from '@/lib/data/notifications';
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import { formatDate } from '@/features/site/format';

type Store = {
  notifications: Notification[];
  unread: number;
  markRead: () => void;
};

const Context = createContext<Store>({
  notifications: [],
  unread: 0,
  markRead: () => {},
});

/** Sits in the portal layout, so notifications stay read from page to page.
 * They are new again on reload: there is no backend yet. */
export function NotificationsProvider({
  notifications,
  children,
}: {
  notifications: Notification[];
  children: ReactNode;
}) {
  const [read, setRead] = useState(false);
  const value = useMemo(
    () => ({
      notifications,
      unread: read ? 0 : notifications.length,
      markRead: () => setRead(true),
    }),
    [notifications, read]
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function NotificationsButton() {
  const { notifications, unread, markRead } = useContext(Context);
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) markRead();
      }}
    >
      <PopoverTrigger
        aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'}
        className="relative flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground md:size-10"
      >
        <Bell className="size-5" strokeWidth={1.75} aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-xs font-medium text-primary-foreground tabular-nums">
            {unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 gap-0 p-0">
        <PopoverTitle className="border-b border-border px-4 py-3 font-medium">
          Notifications
        </PopoverTitle>
        {notifications.length ? (
          <ul className="divide-y divide-border">
            {notifications.map((n) => (
              <li key={n.id}>
                <Link
                  href={`/sites/${n.siteId}/training`}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 text-sm -outline-offset-2 hover:bg-background"
                >
                  <span className="block font-medium">
                    {n.kind} on {formatDate(n.date)}
                  </span>
                  <span className="block text-muted-foreground">
                    {n.siteName}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-6 text-sm text-muted-foreground">
            No notifications.
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
