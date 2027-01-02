import { nextConversation, type Conversation, type TalkAction } from '../systems/talk';

interface Line<Speaker> {
  readonly conversation: Conversation;
  readonly speaker: Speaker;
  /** Com Esc só acontece se a fala não puder ser deixada no meio. */
  readonly onHeard: (selected: number) => void;
  readonly isRequired: boolean;
}

/** As falas de uma missão, uma por vez, na caixa de conversa. */
export class SpokenLines<Speaker> {
  private line: Line<Speaker> | null = null;

  /** `id` é o das conversas desta missão. */
  constructor(private readonly id: string) {}

  get conversation(): Conversation | null {
    return this.line?.conversation ?? null;
  }

  get speaker(): Speaker | null {
    return this.line?.speaker ?? null;
  }

  say(
    talk: Conversation['talk'],
    speaker: Speaker,
    isRequired: boolean,
    onHeard: (selected: number) => void,
  ): void {
    const conversation = { id: this.id, talk, page: 0, selected: 0 };
    this.line = { conversation, speaker, isRequired, onHeard };
  }

  /** Marca a resposta que foi tocada. */
  select(selected: number): void {
    if (this.line) {
      this.line = { ...this.line, conversation: { ...this.line.conversation, selected } };
    }
  }

  /** Devolve se havia uma fala para receber a ação. */
  act(action: TalkAction): boolean {
    const { line } = this;
    if (!line) {
      return false;
    }
    const conversation = nextConversation(line.conversation, action, null);
    if (conversation) {
      // O mesmo objeto quando nada muda: a caixa não é redesenhada.
      this.line = conversation === line.conversation ? line : { ...line, conversation };
      return true;
    }
    this.line = null;
    if (action !== 'close' || line.isRequired) {
      line.onHeard(line.conversation.selected);
    }
    return true;
  }
}
