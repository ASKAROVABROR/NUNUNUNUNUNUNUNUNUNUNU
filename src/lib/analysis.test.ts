import { describe, expect, it, vi } from 'vitest';
import { refundOnAnalysisFailure } from './analysis';

describe('AI analysis quota refund', () => {
  it('refunds one request when AI analysis fails', async () => {
    const refund = vi.fn().mockResolvedValue(undefined);

    await expect(
      refundOnAnalysisFailure(async () => {
        throw new Error('AI unavailable');
      }, refund),
    ).rejects.toThrow('AI unavailable');
    expect(refund).toHaveBeenCalledTimes(1);
  });

  it('does not refund a successful AI analysis', async () => {
    const refund = vi.fn().mockResolvedValue(undefined);

    await expect(refundOnAnalysisFailure(async () => 'result', refund)).resolves.toBe('result');
    expect(refund).not.toHaveBeenCalled();
  });

  it('keeps the original analysis error if the refund also fails', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const refund = vi.fn().mockRejectedValue(new Error('refund unavailable'));

    await expect(
      refundOnAnalysisFailure(async () => {
        throw new Error('AI unavailable');
      }, refund),
    ).rejects.toThrow('AI unavailable');
    expect(refund).toHaveBeenCalledTimes(1);
    consoleError.mockRestore();
  });
});
