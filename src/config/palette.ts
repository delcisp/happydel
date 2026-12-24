/** Paleta de `ASSET_CATALOG.md`. Em CSS porque os textos do Phaser pedem esse formato. */
export const PALETTE = {
  delSkin: '#c16d47',
  delHair: '#221d22',
  delJeans: '#5b7da0',
  delBag: '#f9dec0',
  delSneakers: '#fdf2eb',
  uiWine: '#6a1d3e',
  nightSky: '#0f1833',
  nightShadow: '#1b2a4e',
  stoneDark: '#2e3348',
  stoneLight: '#c9c3b4',
  theatrePink: '#c4717a',
  titlePink: '#f2a08f',
  theatreCream: '#ecdcb8',
  foliage: '#1f4a3d',
  lampLight: '#ffc766',
  whiteLight: '#fff1d0',
  stageLight: '#d9547e',
} as const;

/** Converte `#rrggbb` para o número que as formas do Phaser esperam. */
export function hexToNumber(hex: string): number {
  return Number.parseInt(hex.slice(1), 16);
}
