'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { SAMPLE_ACCOUNT, type Account } from '@/lib/data/account';
import { todayIso } from '@/features/site/format';

type AccountStore = {
  account: Account;
  update: (
    changes: Partial<
      Pick<Account, 'firstName' | 'lastName' | 'phone' | 'username' | 'photo'>
    >
  ) => void;
};

// The top bar shows the account on every page, so it has one to show even
// where no provider is above it.
const Context = createContext<AccountStore>({
  account: SAMPLE_ACCOUNT,
  update: () => {},
});

/** Holds the session's account for the top bar and the My account page.
 * Changes are gone on reload: there is no backend yet. */
export function AccountProvider({
  initial,
  children,
}: {
  initial: Account;
  children: ReactNode;
}) {
  const [account, setAccount] = useState(initial);
  const update = useCallback<AccountStore['update']>(
    (changes) =>
      setAccount((a) => ({ ...a, ...changes, updatedOn: todayIso() })),
    []
  );
  const value = useMemo(() => ({ account, update }), [account, update]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useAccount = () => useContext(Context);
