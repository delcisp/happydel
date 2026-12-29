import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { feetBodyAt, type Rect } from "../../src/systems/collision";
import type {
  DebugCamera,
  DebugCutscene,
  DebugPlayer,
} from "../../src/types/debug";
import { activeScenes, openTitle, readFrame } from "./helpers";

interface Sample extends DebugCutscene {
  readonly time: number;
}

interface Recording {
  readonly samples: readonly Sample[];
  /** Primeiro quadro da WorldScene. */
  readonly world: {
    readonly time: number;
    readonly player: DebugPlayer;
    readonly camera: DebugCamera;
  };
}

/** Ponto `del_inicio` do mapa. */
const START = { x: 1822, y: 1580 };
/** Pé do `poste_06`, na camada `colisao`. */
const LAMP = { x: 1840, y: 1552, width: 16, height: 16 };
/** Objeto do monumento no mapa. */
const MONUMENT = { x: 1296, y: 1632, width: 144, height: 144 };
/** Pontos `carro_parada` e `paroquia_porta` do mapa. */
const CAR_STOP = { x: 2091, y: 1584 };
const CHURCH_DOOR = { x: 2216, y: 1536 };
/** Altura do desenho do carro acima do chão da frente. */
const CAR_HEIGHT = 94;

const KEYS = [
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "w",
  "a",
  "s",
  "d",
];

function readObstacles(): readonly Rect[] {
  const map = JSON.parse(
    readFileSync("public/assets/maps/largo.tmj", "utf8"),
  ) as {
    layers: { name: string; objects?: Rect[] }[];
  };
  return map.layers.find(({ name }) => name === "colisao")?.objects ?? [];
}

/** Grava a cena a cada quadro, do primeiro da abertura ao primeiro do Largo. */
async function recordOpening(page: Page): Promise<Recording> {
  return page.evaluate(
    () =>
      new Promise<Recording>((resolve) => {
        const samples: Sample[] = [];
        const tick = (): void => {
          const time = performance.now();
          const { opening, player, camera } = window.__HAPPYDEL__ ?? {};
          if (opening) {
            samples.push({ time, ...opening });
          }
          if (samples.length > 0 && player && camera) {
            resolve({ samples, world: { time, player, camera } });
          } else {
            requestAnimationFrame(tick);
          }
        };
        requestAnimationFrame(tick);
      }),
  );
}

function indexesWhere(
  samples: readonly Sample[],
  test: (sample: Sample) => boolean,
): number[] {
  return samples.flatMap((sample, i) => (test(sample) ? [i] : []));
}

test("a abertura segue o roteiro e entrega a Del no Largo sem salto", async ({
  page,
}) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      problems.push(message.text());
    }
  });

  await openTitle(page, "debug");
  const recording = recordOpening(page);
  let isPlaying = true;
  let isResized = false;
  const finished = recording.finally(() => {
    isPlaying = false;
  });
  await page.keyboard.press("Enter");
  await expect
    .poll(() => activeScenes(page))
    .toEqual(["OpeningScene", "OpeningUIScene"]);
  // Teclas durante a cena inteira. As de andar também em combinação com as de confirmar e sair.
  for (let i = 0; isPlaying && i < 1000; i++) {
    const key = KEYS[i % KEYS.length] ?? "w";
    await page.keyboard.down(key);
    await page.keyboard.press(["Enter", "Space", "Escape", "e"][i % 4] ?? "e");
    await page.waitForTimeout(100);
    await page.keyboard.up(key);
    // A janela muda de tamanho enquanto ela olha a praça.
    if (
      !isResized &&
      (await page.evaluate(() => window.__HAPPYDEL__?.opening?.view)) ===
        "window"
    ) {
      isResized = true;
      await page.setViewportSize({ width: 1440, height: 810 });
      await expect
        .poll(async () => (await page.locator("canvas").boundingBox())?.width)
        .toBe(1440);
    }
  }
  const { samples, world } = await finished;
  const first = samples[0];
  const last = samples.at(-1);
  if (!first || !last) {
    throw new Error("A abertura não foi gravada.");
  }

  await test.step("o carro vem reto, só avança e para em frente à Paróquia", () => {
    expect(
      new Set(samples.map(({ car }) => car.x)).size,
      "mesmo x a cena toda",
    ).toBe(1);
    const ys = samples.map(({ car }) => car.y);
    expect(ys, "nunca recua").toEqual([...ys].sort((a, b) => a - b));
    // Igual: em máquina ocupada, o primeiro quadro lido já traz a frente do carro na borda.
    expect(ys[0], "começa fora da tela").toBeLessThanOrEqual(first.camera.y);

    const stopped = samples.filter(({ car }) => car.y === CAR_STOP.y);
    const stoppedMs = (stopped.at(-1)?.time ?? 0) - (stopped[0]?.time ?? 0);
    expect(stoppedMs, "parado durante as falas e a descida").toBeGreaterThan(
      6000,
    );
    // Do lado da rua junto à calçada da igreja, com a porta da igreja ao longo do carro.
    expect(Math.abs(first.car.x - CAR_STOP.x)).toBeLessThanOrEqual(16);
    expect(first.car.x).toBeLessThan(CHURCH_DOOR.x);
    expect(CHURCH_DOOR.y).toBeGreaterThan(CAR_STOP.y - CAR_HEIGHT);
    expect(CHURCH_DOOR.y).toBeLessThan(CAR_STOP.y);
  });

  const driver = indexesWhere(samples, ({ line }) => line === "É aqui?");
  const answer = indexesWhere(samples, ({ line }) => line === "Sim, é aqui!");

  await test.step("as duas falas são exatas, na ordem e com o carro parado", () => {
    const lines = samples.map(({ line }) => line);
    expect(
      lines.filter((line, i) => line !== null && line !== lines[i - 1]),
    ).toEqual(["É aqui?", "Sim, é aqui!"]);
    for (const i of [...driver, ...answer]) {
      expect(samples[i]?.car.y).toBe(CAR_STOP.y);
    }
  });

  await test.step("a conversa é dentro do carro, e o resto da cena, no mapa", () => {
    for (const { line, view, del } of samples) {
      if (line !== null) {
        expect(view).toBe(line === "É aqui?" ? "ride" : "answer");
      }
      if (del !== null) {
        expect(view).toBeNull();
      }
    }
    const views = samples.map(({ view }) => view);
    expect(views.filter((view, i) => i === 0 || view !== views[i - 1])).toEqual(
      [null, "ride", "window", "answer", null],
    );
  });

  await test.step("ela olha pela janela entre as duas falas", () => {
    const window = indexesWhere(samples, ({ view }) => view === "window");
    expect(window[0]).toBeGreaterThan(driver.at(-1) ?? Infinity);
    expect(window.at(-1)).toBeLessThan(answer[0] ?? -1);
    // Tempo para o olhar chegar ao Largo (4,5 s) e parar nele.
    const lookMs =
      (samples[window.at(-1) ?? 0]?.time ?? 0) -
      (samples[window[0] ?? 0]?.time ?? 0);
    expect(lookMs).toBeGreaterThan(5700);
    expect(isResized, "a janela mudou de tamanho no meio da cena").toBe(true);
  });

  await test.step("a Del desce depois das falas, na calçada da igreja", () => {
    const outside = indexesWhere(samples, ({ del }) => del !== null);
    const [out = -1] = outside;
    expect(out).toBeGreaterThan(answer.at(-1) ?? Infinity);
    expect(outside.length, "depois que desce, não some mais").toBe(
      samples.length - out,
    );
    expect(samples[out]?.del?.x, "sai do lado da igreja").toBeGreaterThan(
      first.car.x,
    );
    const leaving = samples.findIndex(({ car }) => car.y > CAR_STOP.y);
    expect(leaving, "o carro só sai depois que ela desce").toBeGreaterThan(out);
    expect(samples[leaving]?.del?.isWalking).toBe(false);
  });

  await test.step("o carro sai da câmera antes de a Del cruzar o caminho dele", () => {
    const isCarSeen = ({ car, camera }: Sample): boolean =>
      car.y - CAR_HEIGHT < camera.y + camera.height;
    const crossing = samples.filter(
      ({ del }) => del !== null && del.x < first.car.x + 40,
    );
    const crossingAfterLeaving = crossing.filter(
      ({ car }) => car.y > CAR_STOP.y,
    );
    expect(crossingAfterLeaving.length).toBeGreaterThan(0);
    expect(crossingAfterLeaving.some(isCarSeen)).toBe(false);
    expect(isCarSeen(last)).toBe(false);
  });

  await test.step("a Del aparece inteira na câmera até o fim, e a câmera não salta", () => {
    for (const { del, camera } of samples) {
      if (del) {
        expect(del.x - 14).toBeGreaterThanOrEqual(camera.x);
        expect(del.x + 14).toBeLessThanOrEqual(camera.x + camera.width);
        expect(del.y - 46).toBeGreaterThanOrEqual(camera.y);
        expect(del.y).toBeLessThanOrEqual(camera.y + camera.height);
      }
    }
    samples.forEach((sample, i) => {
      const before = samples[i - 1] ?? sample;
      // Com a cena ilustrada na frente, a câmera do mapa muda de lugar sem ninguém ver.
      if (sample.view !== null) {
        return;
      }
      // 1,6 px por ms é o dobro da passagem mais rápida; a folga cobre o arredondamento.
      const limit = 1.6 * (sample.time - before.time) + 20;
      const moved = Math.hypot(
        sample.camera.x - before.camera.x,
        sample.camera.y - before.camera.y,
      );
      expect(moved).toBeLessThan(limit);
    });
  });

  await test.step("ela faz uma pausa antes de responder", () => {
    const silent = indexesWhere(
      samples,
      ({ view, line }) => view === "answer" && line === null,
    );
    const [from = 0] = silent;
    expect(
      (samples[answer[0] ?? 0]?.time ?? 0) - (samples[from]?.time ?? 0),
    ).toBeGreaterThan(800);
  });

  await test.step("desvia do poste pela frente dele", () => {
    const nearLamp = samples.filter(
      ({ del }) =>
        del !== null && del.x > LAMP.x - 14 && del.x < LAMP.x + LAMP.width + 14,
    );
    expect(nearLamp.length).toBeGreaterThan(0);
    for (const { del } of nearLamp) {
      expect(del?.y).toBeGreaterThan(LAMP.y + LAMP.height);
    }
  });

  await test.step("não atravessa nenhum obstáculo do mapa", () => {
    const obstacles = readObstacles();
    expect(obstacles.length).toBeGreaterThan(0);
    const hits = samples.flatMap(({ del }) => {
      if (!del) {
        return [];
      }
      const feet = feetBodyAt(del);
      return obstacles.filter(
        ({ x, y, width, height }) =>
          feet.x < x + width &&
          feet.x + feet.width > x &&
          feet.y < y + height &&
          feet.y + feet.height > y,
      );
    });
    expect(hits).toEqual([]);
  });

  await test.step("no Largo, a câmera se afasta, mostra o monumento inteiro e volta", () => {
    const wide = samples.filter(
      ({ del, camera }) => del !== null && camera.width > 480,
    );
    const seen = wide.filter(
      ({ camera }) =>
        camera.x <= MONUMENT.x &&
        camera.y <= MONUMENT.y &&
        camera.x + camera.width >= MONUMENT.x + MONUMENT.width &&
        camera.y + camera.height >= MONUMENT.y + MONUMENT.height,
    );
    expect((seen.at(-1)?.time ?? 0) - (seen[0]?.time ?? 0)).toBeGreaterThan(
      1000,
    );
    for (const { del } of wide) {
      expect(del).toMatchObject({ ...START, isWalking: false });
    }
    expect(last.camera.width).toBe(480);
  });

  await test.step("termina em del_inicio, e o Largo começa igual", () => {
    expect(last.del).toMatchObject({
      ...START,
      direction: "down",
      isWalking: false,
    });
    expect(world.player).toMatchObject({ ...START, direction: "down" });
    expect(world.camera).toEqual(last.camera);
    const duration = world.time - first.time;
    expect(duration, "as teclas não encurtam a cena").toBeGreaterThan(24_000);
    expect(duration).toBeLessThan(33_000);
  });

  await test.step("depois da cena o jogador controla a Del", async () => {
    await expect
      .poll(() => activeScenes(page))
      .toEqual(["WorldScene", "UIScene"]);
    const before = await readFrame(page);
    await page.keyboard.down("ArrowDown");
    await page.waitForTimeout(500);
    await page.keyboard.up("ArrowDown");
    const after = await readFrame(page);
    expect(after.player.y).toBeGreaterThan(before.player.y + 20);
    expect(after.player.x).toBe(before.player.x);
  });

  expect(problems).toEqual([]);
});

test("sem WebGL, a abertura não trava ao entrar no carro", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.addInitScript(() => {
    const { getContext } = HTMLCanvasElement.prototype;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value(this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
        return kind.includes("webgl")
          ? null
          : Reflect.apply(getContext, this, [kind, ...rest]);
      },
    });
  });
  await openTitle(page, "debug");
  await page.keyboard.press("Enter");
  await expect
    .poll(() => page.evaluate(() => window.__HAPPYDEL__?.opening?.line), {
      timeout: 30_000,
    })
    .toBe("É aqui?");
  expect(problems).toEqual([]);
});
