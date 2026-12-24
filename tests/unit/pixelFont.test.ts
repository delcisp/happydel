import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildFont } from './fakeFont';

const { chars, drawn } = buildFont();

/** Caracteres sem largura de avanço ou sem nenhum pixel desenhado (o espaço só precisa avançar). */
function findMissing(text: string): string[] {
  return [...new Set(text)].filter((char) => {
    const glyph = chars[char.charCodeAt(0)];
    if (!glyph || glyph.xAdvance <= 0) {
      return true;
    }
    if (char === ' ') {
      return false;
    }
    for (let y = glyph.y; y < glyph.y + glyph.height; y++) {
      for (let x = glyph.x; x < glyph.x + glyph.width; x++) {
        if (drawn.has(`${x},${y}`)) {
          return false;
        }
      }
    }
    return true;
  });
}

describe('fonte de pixels', () => {
  it('tem todos os caracteres das falas aprovadas em GAME_DESIGN.md', () => {
    const design = readFileSync(new URL('../../GAME_DESIGN.md', import.meta.url), 'utf8');
    const lines = [...design.matchAll(/"([^"\r\n]+)"/g)].map((match) => match[1] ?? '');

    // Garante que a leitura do documento achou as falas, da primeira à última.
    expect(lines).toContain('É aqui?');
    expect(lines).toContain('Oi!');
    expect(lines.some((line) => line.endsWith('prometo falar em Frances'))).toBe(true);
    expect(lines.length).toBeGreaterThanOrEqual(8);

    expect(findMissing(lines.join(''))).toEqual([]);
  });

  it('tem os acentos do português, maiúsculos e minúsculos', () => {
    const accents = 'áàâãéêíóôõúüç';
    expect(findMissing(accents + accents.toUpperCase())).toEqual([]);
  });

  it('acusa um caractere que não existe na fonte', () => {
    expect(findMissing('a€')).toEqual(['€']);
  });
});
