import type { SiteDetail } from '@/lib/data/site-detail';
import type { CheckStatus } from '@/lib/data/types';
import { StatusMark } from '@/features/sites/components/marks';
import { describeDocument, describeTraining } from '../format';

const STATUS_WORD = { met: 'met', missing: 'missing', none: 'no data' };

type Line = { name: string; status: CheckStatus | null; text: string };

/** The four check lines: diagram, manual, training, exercise. The exercise
 * line is shown but, as on the current portal, not counted in the score. */
export function checkLines(detail: SiteDetail, today: string): Line[] {
  const { site, compliance } = detail;
  if (!site.checks) {
    return [
      'Evacuation diagram',
      'Emergency manual',
      'Training',
      'Exercise',
    ].map((name) => ({ name, status: null, text: 'No data' }));
  }
  const doc = (kind: 'diagram' | 'manual') =>
    compliance.documents.find((d) => d.kind === kind);
  const row = (kind: 'training' | 'exercise') =>
    compliance.trainings.find((t) => t.kind === kind);
  const exercise = row('exercise');
  const exerciseMet = Boolean(exercise?.nextDue && exercise.nextDue >= today);
  return [
    {
      name: 'Evacuation diagram',
      status: site.checks.diagram,
      text: describeDocument(doc('diagram'), 'diagram', today),
    },
    {
      name: 'Emergency manual',
      status: site.checks.manual,
      text: describeDocument(doc('manual'), 'manual', today),
    },
    {
      name: 'Training',
      status: site.checks.training,
      text: describeTraining(row('training'), 'training'),
    },
    {
      name: 'Exercise',
      status: exerciseMet ? 'met' : 'missing',
      text: describeTraining(exercise, 'exercise'),
    },
  ];
}

export function CheckList({
  detail,
  today,
}: {
  detail: SiteDetail;
  today: string;
}) {
  return (
    <ul className="divide-y divide-border">
      {checkLines(detail, today).map((line) => (
        <li
          key={line.name}
          className="flex flex-col gap-1 py-3 md:flex-row md:items-center md:justify-between md:gap-4"
        >
          <span className="flex items-center gap-3 font-medium">
            <StatusMark status={line.status} label="" />
            <span>
              {line.name}
              <span className="sr-only">
                , {STATUS_WORD[line.status ?? 'none']}
              </span>
            </span>
          </span>
          <span
            className={
              line.status === 'missing'
                ? 'pl-8 text-sm font-medium text-attention-ink md:pl-0'
                : 'pl-8 text-sm text-muted-foreground md:pl-0'
            }
          >
            {line.text}
          </span>
        </li>
      ))}
    </ul>
  );
}
