import { test } from '@playwright/test';
import { openTestScreen, recordFrames } from './helpers';

// Só mede e mostra: o tempo depende da máquina, então não reprova.
test('medição de quadros com o marcador andando (informativa)', async ({ page }) => {
  await openTestScreen(page);
  const recording = recordFrames(page, 4000);
  await page.keyboard.down('ArrowRight');
  const frames = await recording;
  await page.keyboard.up('ArrowRight');

  const intervals = frames
    .slice(1)
    .map(({ time }, index) => time - (frames[index]?.time ?? time))
    .sort((a, b) => a - b);
  const total = intervals.reduce((sum, value) => sum + value, 0);
  const at = (share: number): string =>
    (intervals[Math.floor((intervals.length - 1) * share)] ?? 0).toFixed(1);
  const distance = (frames.at(-1)?.marker.x ?? 0) - (frames[0]?.marker.x ?? 0);
  const fps = ((intervals.length * 1000) / total).toFixed(1);
  const report = `${fps} quadros/s; intervalo mediano ${at(0.5)} ms, p95 ${at(0.95)} ms, máximo ${at(1)} ms; ${distance} px percorridos`;

  test.info().annotations.push({ type: 'desempenho', description: report });
  console.log(`Desempenho: ${report}`);
});
