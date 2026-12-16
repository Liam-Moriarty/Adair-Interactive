export type UatSettings = {
  url: string;
  key: string;
  companyId: number;
  customerId: number;
};

const wholeNumber = (text: string | undefined) =>
  text && /^[1-9]\d*$/.test(text) ? Number(text) : null;

/**
 * The private settings for reading Simpro UAT, or null when the app runs on
 * invented data.
 *
 * Only in development: there is no sign-in yet, so a build that others can
 * open must never hold client data, even if the settings reach it.
 */
export function uatSettings(
  env: Readonly<Record<string, string | undefined>> = process.env
): UatSettings | null {
  if (env.NODE_ENV !== 'development') return null;
  const url = env.SIMPRO_UAT_MCP_URL;
  const key = env.SIMPRO_UAT_MCP_KEY;
  const companyId = wholeNumber(env.SIMPRO_UAT_COMPANY_ID);
  const customerId = wholeNumber(env.SIMPRO_UAT_CUSTOMER_ID);
  if (!url || !key || companyId === null || customerId === null) return null;
  // The same key can open live systems. This keeps the app off them.
  const address = URL.canParse(url) ? new URL(url) : null;
  if (
    address?.protocol !== 'https:' ||
    !address.pathname.startsWith('/simprouat/')
  )
    throw new Error('SIMPRO_UAT_MCP_URL is not the Simpro UAT address.');
  return { url, key, companyId, customerId };
}
