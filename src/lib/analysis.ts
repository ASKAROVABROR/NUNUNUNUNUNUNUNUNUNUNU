export async function refundOnAnalysisFailure<T>(
  analyze: () => Promise<T>,
  refund: () => Promise<void>,
): Promise<T> {
  try {
    return await analyze();
  } catch (error) {
    try {
      await refund();
    } catch (refundError) {
      console.error(
        'Nutria analysis refund failed',
        refundError instanceof Error ? refundError.name : 'unknown',
      );
    }
    throw error;
  }
}
