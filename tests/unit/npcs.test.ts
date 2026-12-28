import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GROUP_GREETING, NPCS, type Talk } from '../../src/data/npcs';
import { CHOICE_CHROME, DIALOGUE_MAX_LINES, DIALOGUE_TEXT_WIDTH } from '../../src/ui/dialogueBox';
import { buildFont } from './fakeFont';

const design = readFileSync(new URL('../../GAME_DESIGN.md', import.meta.url), 'utf8');
const talks = NPCS.flatMap(({ talk }) => (talk ? [talk] : []));

/** Trecho do documento em que cada fala está aprovada para aquele nome. */
function approvedText(name: string): string {
  const row = design.split('\n').find((text) => text.startsWith(`| ${name} |`));
  const sections = design.split('\n## ');
  return (
    row ??
    sections.find((text) => text.startsWith(`${name}\n`)) ??
    sections.find((text) => text.includes(`Texto final da **${name}**`)) ??
    ''
  );
}

describe('falas', () => {
  it.each(talks)('de $name: iguais às de GAME_DESIGN.md', ({ name, line, more = [], choices }: Talk) => {
    for (const text of [line, ...more, ...choices]) {
      expect(approvedText(name)).toContain(`"${text}"`);
    }
  });

  it('só Luiz Felipe e a vendedora da Boa estão sem fala', () => {
    const silent = NPCS.filter(({ talk }) => !talk).map(({ id }) => id);
    expect(silent).toEqual(['luiz_felipe', 'vendedora_boa']);
  });

  it('só a Caipirinha da Momo tem escolhas, e são duas', () => {
    expect(talks.filter(({ choices }) => choices.length > 0)).toMatchObject([
      { name: 'Caipirinha da Momo', choices: { length: 2 } },
    ]);
  });

  it('os quatro amigos dizem o "Oi!" aprovado', () => {
    expect(design).toContain(`todos dizem "${GROUP_GREETING}"`);
    const friends = NPCS.filter(({ greets }) => greets).map(({ id }) => id);
    expect(friends).toEqual(['maria_gabriela', 'beatriz_lorena', 'isabele', 'wesley']);
  });
});

describe('caixa de conversa', () => {
  const { chars } = buildFont();
  const widthOf = (text: string): number =>
    [...text].reduce((sum, char) => sum + (chars[char.charCodeAt(0)]?.xAdvance ?? 0), 0);

  it.each(talks)('as falas de $name cabem', ({ line, more = [], choices }) => {
    for (const text of [line, ...more]) {
      let lines = 1;
      let used = 0;
      for (const word of text.split(' ')) {
        const width = widthOf(`${word} `);
        if (used + width > DIALOGUE_TEXT_WIDTH) {
          lines++;
          used = 0;
        }
        used += width;
      }
      expect(lines, text).toBeLessThanOrEqual(DIALOGUE_MAX_LINES);
    }

    const row = choices.reduce((sum, choice) => sum + widthOf(choice) + CHOICE_CHROME, 0);
    expect(row).toBeLessThanOrEqual(DIALOGUE_TEXT_WIDTH);
  });
});
