'use client';

import Link from 'next/link';
import { ChevronDown, LogOut, UserRound } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar } from '@/features/account/components/avatar';
import { useAccount } from '@/features/account/store';
import { fullName } from '@/features/managers/logic';
import { ACCOUNT_HREF, LOG_OUT_HREF } from './links';

const ITEM = 'min-h-11 gap-3 px-3 md:min-h-10';

export function ProfileMenu() {
  const { account } = useAccount();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-surface p-1 text-sm font-medium hover:bg-muted lg:pr-3">
        <Avatar account={account} className="size-8 text-xs" />
        <span className="sr-only lg:not-sr-only lg:max-w-48 lg:truncate">
          {fullName(account)}
        </span>
        <ChevronDown
          className="hidden size-4 text-muted-foreground lg:block"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="mb-1 border-b border-border px-3 py-2 text-sm">
          <p className="font-medium">{fullName(account)}</p>
          <p className="text-muted-foreground">{account.role}</p>
        </div>
        <DropdownMenuItem
          className={ITEM}
          render={<Link href={ACCOUNT_HREF} />}
        >
          <UserRound strokeWidth={1.75} aria-hidden="true" />
          My account
        </DropdownMenuItem>
        <DropdownMenuItem
          className={ITEM}
          render={<Link href={LOG_OUT_HREF} />}
        >
          <LogOut strokeWidth={1.75} aria-hidden="true" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
