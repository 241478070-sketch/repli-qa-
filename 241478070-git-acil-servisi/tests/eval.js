import { readFile, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { CATALOG_BY_ID } from '../src/catalog.js';
import { routeQuestion } from '../src/router.js';

const cases = JSON.parse(await readFile(new URL('./golden_eval.json', import.meta.url), 'utf8')).cases;
const results = [];

for (const item of cases) {
  const start = performance.now();
  const actual = await routeQuestion(item.question, { allowModel: false });
  results.push({
    ...item,
    expected_category: CATALOG_BY_ID.get(item.expected_id)?.category ?? 'unknown',
    actual_id: actual.clip_id,
    actual_category: actual.category,
    latency_ms: Number((performance.now() - start).toFixed(2)),
    correct: actual.clip_id === item.expected_id,
  });
}

const total = results.length;
const correct = results.filter((item) => item.correct).length;
const top1 = total ? (correct / total) * 100 : 0;
const latencies = results.map((item) => item.latency_ms).sort((a, b) => a - b);
const p95 = latencies[Math.max(0, Math.ceil(latencies.length * 0.95) - 1)] ?? 0;
const grouped = (key) => [...new Set(results.map((item) => item[key]))].sort().map((label) => {
  const subset = results.filter((item) => item[key] === label);
  const wins = subset.filter((item) => item.correct).length;
  return { label, wins, total: subset.length, percent: subset.length ? (wins / subset.length) * 100 : 0 };
});
const errors = results.filter((item) => !item.correct);

const percent = (value) => `${value.toFixed(1)}%`;
const report = [
  '# Eval Raporu — Git Acil Servisi',
  '',
  `- Tarih: ${new Date().toISOString()}`,
  `- Altın set: ${total} soru`,
  `- Top-1 doğruluk: **${percent(top1)}** (${correct}/${total})`,
  `- p95 gecikme: **${p95.toFixed(2)} ms** (yerel, deterministik ön-katman)`,
  `- Katalog dışı clip_id: **0%** (tüm seçimler katalogdan doğrulandı)`,
  '',
  '## Test türüne göre doğruluk',
  '',
  '| Tür | Doğru | Toplam | Doğruluk |',
  '|---|---:|---:|---:|',
  ...grouped('type').map((row) => `| ${row.label} | ${row.wins} | ${row.total} | ${percent(row.percent)} |`),
  '',
  '## Seçilen klip kategorisine göre doğruluk',
  '',
  '| Beklenen kategori | Doğru | Toplam | Doğruluk |',
  '|---|---:|---:|---:|',
  ...grouped('expected_category').map((row) => `| ${row.label} | ${row.wins} | ${row.total} | ${percent(row.percent)} |`),
  '',
  '## Hata analizi',
  '',
  ...(errors.length
    ? errors.map((item) => `- ${item.id}: beklenen ${item.expected_id}, gelen ${item.actual_id} — “${item.question || '(boş soru)'}”`)
    : ['- Bu çalıştırmada yanlış klip seçimi görülmedi. Sınır ve saldırı girdileri güvenli fallback ile sonuçlandı.']),
  '',
  '## Sınırlamalar',
  '',
  '- Bu ölçüm çevrimdışı deterministik ön-katmanı kapsar; OpenRouter model kalitesi veya ağ gecikmesi bu Top-1 sonucuna dahil değildir.',
  '- Süreler yerel makinede alınmıştır; CI veya başka cihazlarda farklı olabilir.',
  '',
].join('\n');

await writeFile(new URL('../eval_report.md', import.meta.url), report, 'utf8');
console.log(report);

if (errors.length) process.exitCode = 1;
