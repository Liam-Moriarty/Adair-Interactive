import { HardHat, MapPinned, Siren, UsersRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { TopicKey } from '@/lib/data/articles';

export const TOPIC_ICONS: Record<TopicKey, LucideIcon> = {
  teams: UsersRound,
  roles: HardHat,
  alarm: Siren,
  diagrams: MapPinned,
};
