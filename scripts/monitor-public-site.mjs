import { readFile, writeFile } from 'node:fs/promises';

const base = process.env.SFT_MONITOR_URL || 'https://www.sapienzafoilingteam.com';
const paths = ['/', '/contact', '/blog', '/privacy-policy'];
const stateFile = '.sft-monitor-state.json';
const slowThresholdMs = 5000;

async function check(path) {
  const started = performance.now();
  try {
    const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(12000) });
    await response.body?.cancel();
    const ms = Math.round(performance.now() - started);
    return { path, status: response.status, ms, healthy: response.ok && ms <= slowThresholdMs };
  } catch {
    return { path, status: 'unavailable', ms: Math.round(performance.now() - started), healthy: false };
  }
}

async function previousState() {
  try {
    return JSON.parse(await readFile(stateFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return { healthy: true };
    throw error;
  }
}

async function notify(healthy, results) {
  const { RESEND_API_KEY, SFT_MONITOR_FROM, SFT_MONITOR_TO } = process.env;
  if (!RESEND_API_KEY || !SFT_MONITOR_FROM || !SFT_MONITOR_TO) {
    throw new Error('Configure RESEND_API_KEY, SFT_MONITOR_FROM and SFT_MONITOR_TO.');
  }
  const subject = healthy ? 'SFT · Sito ripristinato' : 'SFT · Problema di disponibilità o latenza';
  const lines = results.map(({ path, status, ms }) => `${path} · HTTP ${status} · ${ms} ms`);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: SFT_MONITOR_FROM, to: [SFT_MONITOR_TO], subject, text: [base, ...lines].join('\n') }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`Resend rejected the monitor alert with status ${response.status}.`);
}

const first = await Promise.all(paths.map(check));
// Confirm unhealthy results to avoid alerts on a single transient failure.
const results = await Promise.all(first.map(result => result.healthy ? result : check(result.path)));
const healthy = results.every(result => result.healthy);
console.table(results);

if (process.argv.includes('--check-only')) {
  process.exitCode = healthy ? 0 : 1;
} else {
  const previous = await previousState();
  if (previous.healthy !== healthy) await notify(healthy, results);
  await writeFile(stateFile, JSON.stringify({ healthy }) + '\n');
}
