'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Download, EllipsisVertical, Printer, Trash2 } from 'lucide-react';
import { ConfirmContent } from '@/components/confirm-dialog';
import { AlertDialog } from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Report } from '@/lib/data/reports';
import { useManagers } from '@/features/managers/store';
import { useUat } from '@/features/portal/data-mode';
import { useSiteEdits } from '@/features/site/edits';
import { formatDate } from '@/features/site/format';
import { exportReport } from '../export';
import { useReports } from '../store';
import { DELETE_REPORT } from './delete-words';

const ITEM = 'min-h-11 gap-3 px-3 md:min-h-10';

/** The ⋮ menu at the end of a report's row. */
export function ReportActions({ report }: { report: Report }) {
  const { managers } = useManagers();
  const { edits } = useSiteEdits();
  const uat = useUat();
  const { remove } = useReports();
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <>
      <DropdownMenu>
        {/* The date tells apart reports with the same title. */}
        <DropdownMenuTrigger
          ref={button}
          aria-label={`Actions for ${report.title}, ${formatDate(report.createdOn)}`}
          className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground md:size-9"
        >
          <EllipsisVertical
            className="size-5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem
            className={ITEM}
            onClick={() => router.push(`/reports/${report.id}?print=1`)}
          >
            <Printer strokeWidth={1.75} aria-hidden="true" />
            Print or save as PDF
          </DropdownMenuItem>
          <DropdownMenuItem
            className={ITEM}
            onClick={() => exportReport(report, managers, edits, uat)}
          >
            <Download strokeWidth={1.75} aria-hidden="true" />
            Download CSV
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            className={ITEM}
            onClick={() => setAsking(true)}
          >
            <Trash2 strokeWidth={1.75} aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <ConfirmContent
          {...DELETE_REPORT}
          title={`Delete “${report.title}” from ${formatDate(report.createdOn)}?`}
          finalFocus={button}
          onConfirm={() => remove(report.id)}
        />
      </AlertDialog>
    </>
  );
}
