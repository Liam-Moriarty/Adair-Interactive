import type { Metadata } from 'next';
import { AccountView } from '@/features/account/components/account-view';

export const metadata: Metadata = { title: 'My account · Adair Interactive' };

export default function MyAccountPage() {
  return <AccountView />;
}
