import { loadConfig } from './config';
import { formatEvent } from './notifier';

// Usage: npm run telegram-test
//  - token only      -> finds your chat id (send your bot a message first)
//  - token + chat id -> sends a sample alert to check everything works
const cfg = loadConfig();
const token = cfg.telegramBotToken;
const api = (method: string) => `https://api.telegram.org/bot${token}/${method}`;
const redact = (s: string) => s.split(token).join('***');

if (!token) {
  console.log(`
1) Open Telegram and talk to @BotFather
2) Send /newbot and follow the steps
3) Copy the token it gives you into .env as TELEGRAM_BOT_TOKEN=...
4) Run this command again
`);
  process.exit(1);
}

try {
  if (!cfg.telegramChatId) {
    const res = await fetch(api('getUpdates'));
    const body = (await res.json()) as {
      ok: boolean;
      description?: string;
      result?: { message?: { chat: { id: number; type: string; title?: string; first_name?: string; username?: string } } }[];
    };
    if (!body.ok) {
      console.log(`Telegram refused the token: ${body.description}. Check TELEGRAM_BOT_TOKEN.`);
      process.exit(1);
    }
    const chats = new Map<number, string>();
    for (const u of body.result ?? []) {
      const c = u.message?.chat;
      if (c) chats.set(c.id, `${c.type} · ${c.title ?? c.first_name ?? ''} ${c.username ? '@' + c.username : ''}`);
    }
    if (chats.size === 0) {
      console.log('No messages found. Open your bot in Telegram, press Start or send "hi", then run this again.');
      process.exit(1);
    }
    console.log('\nChats that messaged your bot:');
    for (const [id, label] of chats) console.log(`  TELEGRAM_CHAT_ID=${id}    (${label})`);
    console.log('\nCopy the right line into .env, then run this command again to send a test alert.\n');
    process.exit(0);
  }

  const sample = formatEvent({
    type: 'close',
    mint: 'So11111111111111111111111111111111111111112',
    pnlSol: 0.0123,
    pnlPct: 24.4,
    holdMin: 6.5,
    reasons: ['take-profit-1', 'trailing-stop'],
    balanceSol: 1.0123,
  });
  const res = await fetch(api('sendMessage'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      chat_id: cfg.telegramChatId,
      text: '🧪 <b>رسالة تجريبية</b>. التنبيهات تعمل.\n\n' + sample,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  });
  const body = (await res.json()) as { ok: boolean; description?: string };
  console.log(body.ok ? '✅ Test message sent. Check Telegram.' : `❌ Telegram said: ${body.description}`);
  process.exit(body.ok ? 0 : 1);
} catch (err) {
  console.log(`Could not reach Telegram: ${redact(String(err))}`);
  process.exit(1);
}
