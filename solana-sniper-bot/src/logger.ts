import { appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const DATA_DIR = process.env.DATA_DIR ?? 'data';
mkdirSync(DATA_DIR, { recursive: true });

const COLORS: Record<string, string> = {
  info: '\x1b[36m',
  buy: '\x1b[32m',
  sell: '\x1b[33m',
  reject: '\x1b[90m',
  warn: '\x1b[35m',
  error: '\x1b[31m',
};

/** Append one JSON object per line. Easy to read back for reports. */
export function appendJsonl(file: string, record: object): void {
  appendFileSync(join(DATA_DIR, file), JSON.stringify(record) + '\n');
}

export function log(kind: keyof typeof COLORS, message: string, data: object = {}): void {
  const time = new Date().toISOString().slice(11, 19);
  const color = COLORS[kind] ?? '';
  const extra = Object.keys(data).length ? ' ' + JSON.stringify(data) : '';
  console.log(`${color}${time} ${kind.toUpperCase().padEnd(6)}\x1b[0m ${message}${extra}`);
  appendJsonl('events.jsonl', { t: Date.now(), kind, message, ...data });
}
