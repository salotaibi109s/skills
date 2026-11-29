import type { Config } from './config';

export interface Quote {
  inAmount: bigint;
  outAmount: bigint;
  /** Price impact as a percentage (1.5 = 1.5%) */
  priceImpactPct: number;
  /** Which DEXes the route goes through, e.g. ["Pump.fun AMM"] */
  route: string[];
}

/** Result of asking for a quote: either a quote, or the reason there is none. */
export type QuoteResult = { ok: true; quote: Quote } | { ok: false; reason: string };

interface RawQuote {
  inAmount: string;
  outAmount: string;
  priceImpactPct?: string;
  routePlan?: { swapInfo?: { label?: string } }[];
}

export function parseQuote(raw: RawQuote): Quote {
  return {
    inAmount: BigInt(raw.inAmount),
    outAmount: BigInt(raw.outAmount),
    // Jupiter returns a fraction as a string ("0.0123" = 1.23%)
    priceImpactPct: Number(raw.priceImpactPct ?? 0) * 100,
    route: (raw.routePlan ?? []).map((r) => r.swapInfo?.label ?? '?'),
  };
}

export class Jupiter {
  private nextSlot = 0;

  constructor(private readonly cfg: Config) {}

  /** Spaces requests out so we stay under the API's rate limit. */
  private async waitTurn(): Promise<void> {
    const now = Date.now();
    const at = Math.max(now, this.nextSlot);
    this.nextSlot = at + this.cfg.jupiterMinIntervalMs;
    if (at > now) await new Promise((r) => setTimeout(r, at - now));
  }

  async quote(inputMint: string, outputMint: string, amount: bigint): Promise<QuoteResult> {
    if (amount <= 0n) return { ok: false, reason: 'zero-amount' };
    const params = new URLSearchParams({
      inputMint,
      outputMint,
      amount: amount.toString(),
      slippageBps: String(this.cfg.slippageBps),
    });
    const headers: Record<string, string> = {};
    if (this.cfg.jupiterApiKey) headers['x-api-key'] = this.cfg.jupiterApiKey;

    for (let attempt = 0; attempt < 3; attempt++) {
      await this.waitTurn();
      let res: Response;
      try {
        res = await fetch(`${this.cfg.jupiterBaseUrl}/quote?${params}`, {
          headers,
          signal: AbortSignal.timeout(8000),
        });
      } catch (err) {
        if (attempt === 2) return { ok: false, reason: `network: ${(err as Error).message}` };
        continue;
      }
      if (res.status === 429) {
        // Rate limited: back off and retry
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
        continue;
      }
      const body = (await res.json().catch(() => ({}))) as RawQuote & { error?: string; errorCode?: string };
      if (!res.ok || !body.outAmount) {
        return { ok: false, reason: body.errorCode ?? body.error ?? `http-${res.status}` };
      }
      return { ok: true, quote: parseQuote(body) };
    }
    return { ok: false, reason: 'rate-limited' };
  }
}
