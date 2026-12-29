import { TELESCOPE_HEIGHT, VIEW_TRANSITION_MS } from '../config/telescope';
import type { Del } from '../entities/Del';
import { stepVista } from '../systems/cameraFrame';
import type { Point } from '../systems/collision';
import { directionTo, type TalkAction, type Talker } from '../systems/talk';
import { isTelescopeNearest } from '../systems/telescope';

/** O telescópio do Largo e a vista que ele abre. O desenho fica em `src/ui/telescopeView.ts`. */
export class WorldTelescope {
  readonly x: number;
  readonly headY: number;
  private near = false;
  private opened = false;
  /** 0 é a vista fechada e 1, a tela toda. */
  private viewProgress = 0;

  constructor(
    private readonly del: Del,
    private readonly point: Point,
    private readonly onSeen: () => void,
  ) {
    this.x = Math.round(point.x);
    this.headY = Math.round(point.y) - TELESCOPE_HEIGHT;
  }

  get isOpen(): boolean {
    return this.opened;
  }

  get progress(): number {
    return this.viewProgress;
  }

  /** A vista cobre a tela, mesmo que só em parte: a Del espera. */
  get isBusy(): boolean {
    return this.opened || this.viewProgress > 0;
  }

  /** A tecla E é dele, e não de um NPC. */
  get isNear(): boolean {
    return this.near;
  }

  /** Está com o indicador da tecla E. */
  get isPrompted(): boolean {
    return this.isNear && !this.isBusy;
  }

  /** Devolve se a ação era para o telescópio. */
  act(action: TalkAction): boolean {
    if (this.isBusy) {
      if (this.opened && action !== 'previous' && action !== 'next') {
        this.opened = false;
        // Fechar antes de a vista abrir inteira não conta como olhar.
        if (this.viewProgress === 1) {
          this.onSeen();
        }
      }
      return true;
    }
    if (action !== 'interact' || !this.isNear) {
      return false;
    }
    this.opened = true;
    this.del.face(directionTo(this.del, this.point));
    return true;
  }

  /** Chamar depois do passo da Del. */
  update(talkers: readonly Talker[], elapsedMs: number): void {
    this.near = isTelescopeNearest(this.del, this.point, talkers);
    this.viewProgress = stepVista(this.viewProgress, this.opened, elapsedMs, VIEW_TRANSITION_MS);
  }
}
