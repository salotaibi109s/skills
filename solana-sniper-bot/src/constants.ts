import type { Source } from './config';

export const LAMPORTS_PER_SOL = 1_000_000_000;
export const WSOL_MINT = 'So11111111111111111111111111111111111111112';

/** Mints that are never "the new token" in a launch transaction. */
export const QUOTE_MINTS = new Set([
  WSOL_MINT,
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // USDT
]);

/**
 * Launch sources the radar can watch.
 * `programId` is the on-chain program; `logMatch` is text that appears in the
 * program's logs only when a new token / pool is created.
 * Program IDs and log names can change when a platform upgrades; check them
 * on solscan.io if the radar goes quiet.
 */
export const SOURCES: Record<Source, { programId: string; logMatch: string }> = {
  pumpfun: { programId: '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P', logMatch: 'Instruction: Create' },
  pumpswap: { programId: 'pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA', logMatch: 'Instruction: CreatePool' },
  raydium_v4: { programId: '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8', logMatch: 'initialize2' },
  raydium_cpmm: { programId: 'CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C', logMatch: 'Instruction: Initialize' },
};

/** Token-2022 extensions that let the creator take, block or tax your tokens. */
export const DANGEROUS_EXTENSIONS = new Set([
  'permanentDelegate', // creator can move tokens out of your wallet
  'transferHook', // custom code runs on every transfer (can block sells)
  'nonTransferable', // you could never sell
  'defaultAccountState', // new accounts can start frozen
  'pausableConfig', // creator can pause all transfers
]);
