import { Connection } from '@solana/web3.js';
import { loadConfig } from './config';
import { Jupiter } from './jupiter';
import { scoreToken } from './score';
import { runShield } from './shield';

// Usage: npm run check-token -- <MINT> [CREATOR_WALLET]
const [mint, creator = ''] = process.argv.slice(2);
if (!mint) {
  console.error('Usage: npm run check-token -- <MINT> [CREATOR_WALLET]');
  process.exit(1);
}

const cfg = loadConfig();
const conn = new Connection(cfg.rpcUrl, 'confirmed');
const result = await runShield(conn, new Jupiter(cfg), cfg, {
  mint,
  creator,
  source: 'pumpfun',
  signature: '',
  detectedAt: Date.now(),
});

console.log('\nMetrics:');
console.table(result.metrics);
if (!result.pass) {
  console.log(`\n❌ REJECTED: ${result.reasons.join(', ')}\n`);
} else {
  const { score, breakdown } = scoreToken(result.metrics);
  console.log('\nScore breakdown:');
  console.table(breakdown);
  console.log(`\n${score >= cfg.minScore ? '✅ WOULD BUY' : '⚠️ SCORE TOO LOW'}: score ${score} (min ${cfg.minScore})\n`);
}
if (!creator) console.log('(creator wallet not given: dev-holdings check skipped)\n');
