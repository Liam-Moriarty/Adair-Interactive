/** Starts reading Simpro UAT as the server starts, since the first load takes
 * a while. A page that needs it waits for the same load. */
export async function register() {
  if (
    process.env.NEXT_RUNTIME !== 'nodejs' ||
    process.env.NODE_ENV !== 'development'
  )
    return;
  const { startLoader, uatData } = await import('@/lib/simpro/load');
  startLoader();
  try {
    // Not waited for: the server should answer in the meantime.
    uatData()?.catch(() => {});
  } catch {
    // A wrong address. The first page meets the same problem and shows it.
  }
}
