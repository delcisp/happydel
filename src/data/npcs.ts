/** Conversa de um NPC. Sem `choices`, a caixa fecha depois da última fala. */
export interface Talk {
  readonly name: string;
  readonly line: string;
  /** Falas seguintes, uma por vez. */
  readonly more?: readonly string[];
  /** Respostas da Del, junto da última fala; todas fecham a conversa. */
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
      line: 'Ei! Por enquanto não tá podendo visitar o Teatro, mas eu posso te contar mais sobre ele!',
      more: [
        'Ele nasceu no tempo da borracha, quando a cidade era rica e queria ópera no meio da Amazônia.',
        'A obra começou em 1884 e parou no ano seguinte. Foram doze anos até a inauguração!',
        'Em 31 de dezembro de 1896, as portas abriram. Uma semana depois, já tinha ópera lá dentro!',
        'Aí a borracha perdeu a força, e o Teatro passou décadas malcuidado. Até a cúpula desbotou!',
        'Mas ele voltou a brilhar, e em julho de 2026 virou Patrimônio Mundial da Unesco. Chique, né?',
        'E o melhor: a música não ficou só lá dentro. Hoje ela tá na praça!',
        'Olha, a cúpula acendeu! É o aviso: hoje tem espetáculo. Corre, chama o povo pro show!',
      ],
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
