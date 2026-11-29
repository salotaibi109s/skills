import 'dotenv/config';

export type Source = 'pumpfun' | 'pumpswap' | 'raydium_v4' | 'raydium_cpmm';
const ALL_SOURCES: Source[] = ['pumpfun', 'pumpswap', 'raydium_v4', 'raydium_cpmm'];

export interface TakeProfitLevel {
  /** Profit on remaining cost, as a fraction (0.5 = +50%) */
  at: number;
  /** Fraction of the remaining tokens to sell (0.5 = half) */
  sell: number;
}

export interface Config {
  rpcUrl: string;
  wsUrl: string;
  jupiterBaseUrl: string;
  jupiterApiKey: string;
  jupiterMinIntervalMs: number;

  sources: Source[];
  analyzeDelaySec: number;
  maxPending: number;
  analyzeConcurrency: number;

  requireMintRevoked: boolean;
  requireFreezeRevoked: boolean;
  maxTop10Pct: number;
  maxSingleHolderPct: number;
  maxDevPct: number;
  maxPriceImpactPct: number;
  maxRoundTripLossPct: number;
  minHolders: number;

  minScore: number;

  mode: 'paper';
  paperStartBalanceSol: number;
  tradeSizeSol: number;
  slippageBps: number;
  feePerTxSol: number;
  paperFillPenaltyPct: number;

  stopLossPct: number;
  takeProfitLevels: TakeProfitLevel[];
  trailingStopPct: number;
  maxHoldMin: number;
  exitCheckSec: number;
  rugFails: number;

  maxOpenPositions: number;
  maxDailyLossSol: number;

  telegramBotToken: string;
  telegramChatId: string;
  /** Send a summary every N minutes (0 = off) */
  telegramSummaryMin: number;
}

type Env = Record<string, string | undefined>;

function str(env: Env, key: string, def: string): string {
  const v = env[key]?.trim();
  return v ? v : def;
}

function num(env: Env, key: string, def: number, min = 0): number {
  const raw = env[key]?.trim();
  if (!raw) return def;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < min) throw new Error(`Setting ${key}="${raw}" must be a number >= ${min}`);
  return n;
}

function bool(env: Env, key: string, def: boolean): boolean {
  const raw = env[key]?.trim().toLowerCase();
  if (!raw) return def;
  if (['true', '1', 'yes'].includes(raw)) return true;
  if (['false', '0', 'no'].includes(raw)) return false;
  throw new Error(`Setting ${key}="${raw}" must be true or false`);
}

export function parseTakeProfit(raw: string): TakeProfitLevel[] {
  if (!raw.trim()) return [];
  const levels = raw.split(',').map((pair) => {
    const [at, sell] = pair.split(':').map((s) => Number(s.trim()));
    if (at === undefined || sell === undefined || !(at > 0) || !(sell > 0 && sell <= 100)) {
      throw new Error(`TAKE_PROFIT_LEVELS entry "${pair}" must look like 50:50 (profit%:sell%)`);
    }
    return { at: at / 100, sell: sell / 100 };
  });
  return levels.sort((a, b) => a.at - b.at);
}

export function loadConfig(env: Env = process.env): Config {
  const mode = str(env, 'MODE', 'paper');
  if (mode !== 'paper') {
    throw new Error('Only MODE=paper exists. Live trading is intentionally not implemented in this version.');
  }

  const sources = str(env, 'SOURCES', 'pumpfun,pumpswap,raydium_v4')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean) as Source[];
  for (const s of sources) {
    if (!ALL_SOURCES.includes(s)) throw new Error(`Unknown source "${s}". Use: ${ALL_SOURCES.join(', ')}`);
  }

  const rpcUrl = str(env, 'RPC_URL', 'https://api.mainnet-beta.solana.com');
  const wsUrl = str(env, 'WS_URL', rpcUrl.replace(/^http/, 'ws'));

  return {
    rpcUrl,
    wsUrl,
    jupiterBaseUrl: str(env, 'JUPITER_BASE_URL', 'https://lite-api.jup.ag/swap/v1').replace(/\/$/, ''),
    jupiterApiKey: str(env, 'JUPITER_API_KEY', ''),
    jupiterMinIntervalMs: num(env, 'JUPITER_MIN_INTERVAL_MS', 1100),

    sources,
    analyzeDelaySec: num(env, 'ANALYZE_DELAY_SEC', 90),
    maxPending: num(env, 'MAX_PENDING', 50, 1),
    analyzeConcurrency: num(env, 'ANALYZE_CONCURRENCY', 2, 1),

    requireMintRevoked: bool(env, 'REQUIRE_MINT_REVOKED', true),
    requireFreezeRevoked: bool(env, 'REQUIRE_FREEZE_REVOKED', true),
    maxTop10Pct: num(env, 'MAX_TOP10_PCT', 30),
    maxSingleHolderPct: num(env, 'MAX_SINGLE_HOLDER_PCT', 10),
    maxDevPct: num(env, 'MAX_DEV_PCT', 10),
    maxPriceImpactPct: num(env, 'MAX_PRICE_IMPACT_PCT', 3),
    maxRoundTripLossPct: num(env, 'MAX_ROUND_TRIP_LOSS_PCT', 8),
    minHolders: num(env, 'MIN_HOLDERS', 8),

    minScore: num(env, 'MIN_SCORE', 60),

    mode: 'paper',
    paperStartBalanceSol: num(env, 'PAPER_START_BALANCE_SOL', 1),
    tradeSizeSol: num(env, 'TRADE_SIZE_SOL', 0.05, 0.000001),
    slippageBps: num(env, 'SLIPPAGE_BPS', 300, 1),
    feePerTxSol: num(env, 'FEE_PER_TX_SOL', 0.0002),
    paperFillPenaltyPct: num(env, 'PAPER_FILL_PENALTY_PCT', 1),

    stopLossPct: num(env, 'STOP_LOSS_PCT', 25),
    takeProfitLevels: parseTakeProfit(str(env, 'TAKE_PROFIT_LEVELS', '50:50,100:50')),
    trailingStopPct: num(env, 'TRAILING_STOP_PCT', 20),
    maxHoldMin: num(env, 'MAX_HOLD_MIN', 20),
    exitCheckSec: num(env, 'EXIT_CHECK_SEC', 10, 1),
    rugFails: num(env, 'RUG_FAILS', 3, 1),

    maxOpenPositions: num(env, 'MAX_OPEN_POSITIONS', 3, 1),
    maxDailyLossSol: num(env, 'MAX_DAILY_LOSS_SOL', 0.2),

    telegramBotToken: str(env, 'TELEGRAM_BOT_TOKEN', ''),
    telegramChatId: str(env, 'TELEGRAM_CHAT_ID', ''),
    telegramSummaryMin: num(env, 'TELEGRAM_SUMMARY_MIN', 60),
  };
}
