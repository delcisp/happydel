/** Conversa de um NPC. Sem `choices`, a fala aparece e a caixa fecha. */
export interface Talk {
  readonly name: string;
  readonly line: string;
  /** Respostas da Del; todas fecham a conversa. */
  readonly choices: readonly string[];
}

export interface NpcData {
  /** O ponto dele no mapa é `npc_` seguido do id. */
  readonly id: string;
  /** `null` enquanto a Delciane não definir a fala: fica no mapa, sem conversa. */
  readonly talk: Talk | null;
  /** Diz "Oi!" quando a Del chega à mesa dos amigos. */
  readonly greets: boolean;
  /** Linha da folha com a pose dele no mapa, quando não é a do retrato. */
  readonly mapRow?: number;
}

/**
 * Os oito NPCs, na ordem das linhas da folha; depois delas vêm as duas vendedoras de lado.
 * Falas copiadas letra por letra de GAME_DESIGN.md.
 */
export const NPCS: readonly NpcData[] = [
  {
    id: 'maria_gabriela',
    talk: {
      name: 'Maria Gabriela',
      line: 'amiga eu tava te esperando tantoo, bora pra o role?',
      choices: [],
    },
    greets: true,
  },
  {
    id: 'beatriz_lorena',
    // Fala provisória.
    talk: { name: 'Beatriz Lorena', line: 'Oi, Del! Que bom te ver por aqui!', choices: [] },
    greets: true,
  },
  {
    id: 'isabele',
    // Fala provisória.
    talk: { name: 'Isabele', line: 'Oi, Del! A noite tá bonita hoje, né?', choices: [] },
    greets: true,
  },
  {
    id: 'wesley',
    // Fala provisória.
    talk: { name: 'Wesley', line: 'E aí, Del! Vai dar uma volta pelo Largo?', choices: [] },
    greets: true,
  },
  // Fala pendente.
  { id: 'luiz_felipe', talk: null, greets: false },
  {
    id: 'marcos',
    talk: {
      name: 'Marcos',
      line: 'Ei! vem assistir eu guiando os turistas a conhecer o teatro, prometo falar em Frances',
      choices: [],
    },
    greets: false,
  },
  // Fala pendente.
  { id: 'vendedora_boa', talk: null, greets: false, mapRow: 8 },
  {
    id: 'vendedora_momo',
    talk: {
      name: 'Caipirinha da Momo',
      line: 'Chegou a estrela do Largo! Aqui a caipirinha vem com carinho. Vai ser a caipirinha de 1 litro?',
      choices: ['Só passei pra dar um oi.', 'Mais tarde eu vou querer essa caipirinha!'],
    },
    greets: false,
    mapRow: 9,
  },
];

export const GROUP_GREETING = 'Oi!';
