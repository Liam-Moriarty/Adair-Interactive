'use client';

import { Info } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import { StatusMark } from './marks';

/** What the three marks mean, behind an info button. It opens on hover, and
 * on press for touch and keyboard. */
export function MarksKey() {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={100}
        aria-label="What the marks mean"
        className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground md:size-7"
      >
        <Info className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto gap-2 p-4">
        <PopoverTitle className="text-sm font-medium">
          What the marks mean
        </PopoverTitle>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <StatusMark status="met" label="" /> Met
          </li>
          <li className="flex items-center gap-2">
            <StatusMark status="missing" label="" /> Missing or out of date
          </li>
          <li className="flex items-center gap-2">
            <StatusMark status={null} label="" /> No data
          </li>
        </ul>
      </PopoverContent>
    </Popover>
  );
}
