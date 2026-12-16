/** Starts reading Simpro UAT as the server starts, since the first load takes
 * a while. A page that needs it waits for the same load. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { uatData } = await import('@/lib/simpro/load');
  try {
    await Promise.race([uatData(), null]);
  } catch {
    // The first page meets the same problem and shows it.
  }
}
