// Per-1M-token USD list prices (input, output, cacheRead, cacheWrite = 5-minute cache write,
// cacheWrite1h = 1-hour cache write). First match wins, so specific model versions come first.
// Claude rows: Anthropic first-party list prices (checked against the costUSD Claude Code itself
// records in its transcripts' cost-state lines). Cache writes are 1.25x input (5 min) / 2x input (1 h).
const PRICING_TABLE = [
  { match: /(fable|mythos)-5-2/i, input: 8.0, output: 40.0, cacheRead: 0.2, cacheWrite: 10.0, cacheWrite1h: 16.0 },
  { match: /fable|mythos/i, input: 10.0, output: 50.0, cacheRead: 1.0, cacheWrite: 12.5, cacheWrite1h: 20.0 },
  { match: /opus-5-5/i, input: 4.0, output: 20.0, cacheRead: 0.2, cacheWrite: 5.0, cacheWrite1h: 8.0 },
  { match: /opus-(5|4-[5-9])/i, input: 5.0, output: 25.0, cacheRead: 0.5, cacheWrite: 6.25, cacheWrite1h: 10.0 },
  { match: /opus/i, input: 15.0, output: 75.0, cacheRead: 1.5, cacheWrite: 18.75, cacheWrite1h: 30.0 },
  { match: /sonnet-5-5/i, input: 2.0, output: 10.0, cacheRead: 0.1, cacheWrite: 2.5, cacheWrite1h: 4.0 },
  { match: /sonnet-5/i, input: 2.0, output: 10.0, cacheRead: 0.2, cacheWrite: 2.5, cacheWrite1h: 4.0 },
  { match: /sonnet/i, input: 3.0, output: 15.0, cacheRead: 0.3, cacheWrite: 3.75, cacheWrite1h: 6.0 },
  { match: /haiku-5-5/i, input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125, cacheWrite1h: 0.2 },
  { match: /haiku-4-5/i, input: 1.0, output: 5.0, cacheRead: 0.1, cacheWrite: 1.25, cacheWrite1h: 2.0 },
  { match: /haiku/i, input: 0.8, output: 4.0, cacheRead: 0.08, cacheWrite: 1.0, cacheWrite1h: 1.6 },
  { match: /gpt-5|codex/i, input: 2.5, output: 10.0, cacheRead: 0.25, cacheWrite: 2.5 },
  { match: /o3|o4|o1/i, input: 10.0, output: 40.0, cacheRead: 2.5, cacheWrite: 10.0 },
  { match: /gpt-4o-mini/i, input: 0.15, output: 0.6, cacheRead: 0.075, cacheWrite: 0.15 },
  { match: /gpt-4/i, input: 2.5, output: 10.0, cacheRead: 1.25, cacheWrite: 2.5 },
  { match: /gemini.*(pro|neon|ultra)/i, input: 1.25, output: 10.0, cacheRead: 0.31, cacheWrite: 1.25 },
  { match: /gemini.*flash/i, input: 0.15, output: 0.6, cacheRead: 0.0375, cacheWrite: 0.15 },
  { match: /deepseek/i, input: 0.27, output: 1.1, cacheRead: 0.07, cacheWrite: 0.27 },
];

const DEFAULT_PRICING = { input: 2.0, output: 8.0, cacheRead: 0.2, cacheWrite: 2.0 };

export function getModelPricing(modelName = '') {
  for (const row of PRICING_TABLE) {
    if (row.match.test(modelName)) return row;
  }
  return DEFAULT_PRICING;
}

export function estimateUsageCost(modelName, usage) {
  const p = getModelPricing(modelName);
  const input = (usage.inputTokens || 0) / 1_000_000;
  const output = (usage.outputTokens || 0) / 1_000_000;
  const cacheRead = (usage.cacheReadTokens || 0) / 1_000_000;
  const cacheWriteAll = (usage.cacheWriteTokens || 0) / 1_000_000;
  const cacheWrite1h = Math.min(cacheWriteAll, (usage.cacheWrite1hTokens || 0) / 1_000_000);
  const cacheWrite5m = cacheWriteAll - cacheWrite1h;

  const cost =
    input * p.input +
    output * p.output +
    cacheRead * p.cacheRead +
    cacheWrite5m * p.cacheWrite +
    cacheWrite1h * (p.cacheWrite1h ?? p.cacheWrite);

  const cacheSavings = Math.max(0, cacheRead * (p.input - p.cacheRead));
  return { cost, cacheSavings };
}
