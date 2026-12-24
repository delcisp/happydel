/** Chamadas do dono de uma barraca. */
export interface VendorCalls {
  /** Ponto do mapa com os pés de quem chama, na camada `pontos`. */
  readonly point: string;
  /** Ditas em roda, nesta ordem. */
  readonly lines: readonly string[];
}

/** Quem está na folha de donos, na ordem das linhas. Cada nome é um ponto do mapa. */
export const STALL_OWNERS = [
  'dono_tacaca',
  'dono_churrasquinho',
  'dono_kikao',
  'dono_cupuacu',
  'dono_pipoca',
] as const;

/** Falas aprovadas pela Delciane em 24/12/2026. Cada uma está em GAME_DESIGN.md, letra por letra. */
export const VENDOR_CALLS: readonly VendorCalls[] = [
  { point: 'dono_tacaca', lines: ['Olha o tacacá quentinho!', 'Com pimenta ou sem, mana?'] },
  { point: 'dono_churrasquinho', lines: ['Tá brocada? Tem espeto!', 'Vai com farofa e vatapá?'] },
  { point: 'dono_kikao', lines: ['Tá com fome? Vai de kikão!'] },
  { point: 'dono_cupuacu', lines: ['Tem doce de cupuaçu, de castanha...'] },
  { point: 'dono_pipoca', lines: ['Doce ou salgada, mana?'] },
  { point: 'npc_vendedora_momo', lines: ['Olha a caipirinha de 1 litro!'] },
  { point: 'npc_vendedora_boa', lines: ['Tem copão de milho verde!', 'Chopp de vinho geladinho!'] },
];
