import { test, expect } from "@playwright/test";

const errors = new WeakMap();
test.beforeEach(async ({ page }) => {
  const failures = [];
  errors.set(page, failures);
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) failures.push(r.status() + " " + r.url());
  });
  await page.addInitScript(() => {
    // Advance the game's real animation loop with ordinary input, without changing game state.
    const real = window.requestAnimationFrame.bind(window);
    let pending,
      offset = 0;
    window.requestAnimationFrame = (fn) => {
      const id = real((t) => {
        if (pending?.id === id) pending = undefined;
        fn(t + offset);
      });
      pending = { id, fn };
      return id;
    };
    window.advanceGame = (seconds) => {
      const start = performance.now() + offset,
        frames = Math.round(seconds * 60);
      for (let i = 1; i <= frames; i++) {
        const job = pending;
        if (!job) throw Error("No animation frame");
        cancelAnimationFrame(job.id);
        pending = undefined;
        job.fn(start + (i * 1000) / 60);
      }
      offset += (frames * 1000) / 60;
    };
    Math.random = () => 0.146;
    window.testPads = [null, null];
    Object.defineProperty(navigator, "getGamepads", {
      value: () => window.testPads,
    });
  });
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Última Estação" }),
  ).toBeVisible();
});
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]));
const click = async (p, text) =>
  p.getByRole("button", { name: text, exact: true }).dispatchEvent("click");
const advance = (p, n) => p.evaluate((n) => window.advanceGame(n), n);
async function move(p, key, sec) {
  await p.keyboard.down(key);
  await advance(p, sec);
  await p.keyboard.up(key);
}
for (const peace of [true, false])
  test(
    "História completa · " + (peace ? "negociação" : "combate"),
    async ({ page: p }) => {
      await click(p, "História");
      await click(p, "Embarcar");
      for (let a = 0; a < 3; a++) {
        await move(p, "d", 0.94);
        await p.keyboard.press("e");
        await click(p, "Voltar à plataforma");
        await move(p, "d", 1.48);
        await p.keyboard.press("e");
        await click(p, "Ouvir a conversa");
        await p.keyboard.press("e");
        await expect(
          p.getByRole("heading", { name: "Uma teoria" }),
        ).toBeVisible();
        if (peace) await p.keyboard.press("ArrowDown");
        await p.keyboard.press("Enter");
        await click(p, "Continuar");
        await click(
          p,
          a === 0
            ? peace
              ? "Guardar a passagem"
              : "Deixar no balcão"
            : "Seguir",
        );
        const offsets = [
          [-124, 124, 0, 0],
          [98, -98, -41, 58],
          [293, -293, 8, 8],
        ][a];
        await move(p, offsets[0] < 0 ? "a" : "d", Math.abs(offsets[0]) / 225);
        await move(
          p,
          offsets[1] < 0 ? "ArrowLeft" : "ArrowRight",
          Math.abs(offsets[1]) / 225,
        );
        if (offsets[2])
          await move(p, offsets[2] < 0 ? "w" : "s", Math.abs(offsets[2]) / 225);
        if (offsets[3]) await move(p, "ArrowDown", offsets[3] / 225);
        await advance(p, 1.1);
        const act = a < 2 && peace ? "Conversar" : "Atacar";
        await click(p, act);
        await click(p, act);
        if (a === 2) {
          await move(p, "s", 0.32);
          await move(p, "ArrowDown", 0.48);
        }
        await advance(p, 15);
        if (a < 2) {
          await click(p, act);
          await click(p, "Avançar");
        } else if (peace) await click(p, "Mostrar passagem");
        else {
          await click(p, act);
          await click(p, act);
          await move(p, "s", 0.64);
          await move(p, "ArrowDown", 0.16);
          await advance(p, 14);
          await click(p, act);
          await click(p, act);
        }
      }
      await click(p, "Amanhecer");
      await expect(p.locator("h1")).toHaveText(
        peace ? "Viagem de volta" : "O primeiro trem",
      );
      await expect(p.locator("#panel p")).toContainText("apito");
      await click(p, "Voltar ao início");
      await expect(p.locator("h1")).toHaveText("Última Estação");
    },
  );
test("Tela cheia, foco e controles em três proporções", async ({ page: p }) => {
  for (const [width, height] of [
    [1920, 1080],
    [2560, 1080],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    const screen = await p.locator("main").boundingBox();
    expect(screen).toEqual({ x: 0, y: 0, width, height });
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
      width,
    );
    const rect = await p
      .getByRole("button", { name: "Infinito" })
      .boundingBox();
    expect(rect.y + rect.height).toBeLessThan(height);
  }
  await p.locator("#screen").click();
  await expect
    .poll(() => p.evaluate(() => !!document.fullscreenElement))
    .toBe(true);
  await p.keyboard.press("f");
  await expect
    .poll(() => p.evaluate(() => !!document.fullscreenElement))
    .toBe(false);
  await p.keyboard.press("s");
  await p.keyboard.press("e");
  await expect(p.locator("h1")).toHaveText("Infinito");
});
test("Infinito coop, pausa por desconexão, retomada, recorde e revanche", async ({
  page: p,
}) => {
  await p.evaluate(() => {
    window.testPads = [0, 1].map((index) => ({
      index,
      axes: [0, 0],
      buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 })),
    }));
    window.advanceGame(0.1);
  });
  await expect(p.locator("#devices")).toContainText("J2 · manete");
  await click(p, "Infinito");
  await click(p, "Coop");
  await click(p, "Embarcar");
  await p.evaluate(() => {
    window.testPads[1] = null;
    window.advanceGame(0.1);
  });
  await expect(p.locator("h1")).toHaveText("Trem parado");
  await p.evaluate(() => {
    window.testPads[1] = {
      index: 1,
      axes: [0, 0],
      buttons: [{ pressed: true }],
    };
    window.advanceGame(0.1);
  });
  await click(p, "Continuar");
  await expect(p.locator("h1")).toHaveCount(0);
  await advance(p, 15);
  await expect(p.locator("#hud")).toContainText("Onda 2");
  for (let i = 0; i < 15 && (await p.locator("h1").count()) === 0; i++)
    await advance(p, 15);
  await expect(p.locator("h1")).toHaveText("Fim da viagem");
  const record = await p.evaluate(() =>
    Number(localStorage.getItem("estacao.recorde")),
  );
  expect(record).toBeGreaterThan(0);
  await click(p, "Revanche");
  await click(p, "Embarcar");
  await advance(p, 0.1);
  await expect(p.locator("#hud")).toContainText("Onda 1");
  await p.reload();
  await click(p, "Infinito");
  await expect(p.locator("#panel p")).toContainText(String(record));
});
test("Infinito versus · sequências iguais produzem empate", async ({
  page: p,
}) => {
  await click(p, "Infinito");
  await click(p, "Versus");
  await click(p, "Embarcar");
  for (let i = 0; i < 15 && (await p.locator("h1").count()) === 0; i++)
    await advance(p, 15);
  await expect(p.locator("h1")).toHaveText("Empate");
  await click(p, "Revanche");
  await expect(p.locator("h1")).toHaveText("Prontos?");
});

test("Os dois manetes navegam, movem personagens e respondem ao diálogo", async ({
  page: p,
}) => {
  const pad = async (i, button) =>
    p.evaluate(
      ([i, button]) => {
        const gp = (window.testPads[i] ??= {
          index: i,
          axes: [0, 0],
          buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
        });
        gp.buttons[button].pressed = true;
        window.advanceGame(0.04);
        gp.buttons[button].pressed = false;
        window.advanceGame(0.04);
      },
      [i, button],
    );
  await pad(0, 0);
  await pad(1, 0);
  await pad(0, 0);
  await pad(1, 0);
  await p.evaluate(() => {
    window.testPads[0].axes[0] = 1;
    window.advanceGame(2.42);
    window.testPads[0].axes[0] = 0;
  });
  await pad(0, 0);
  await pad(0, 0);
  await expect(p.locator("h1")).toHaveText("Uma teoria");
  await pad(0, 0);
  await expect(p.locator("h1")).toHaveText("Uma teoria");
  await pad(1, 13);
  await pad(1, 9);
  await expect(p.locator("h1")).toHaveText("Trem parado");
  await pad(1, 9);
  await expect(p.locator("button:focus")).toHaveText("Entrar na teoria");
  await pad(1, 0);
  await expect(p.locator("h1")).toHaveText("Uma questão razoável");
});
test("Reanimação durante uma onda e vitória individual no versus", async ({
  page: p,
}) => {
  await click(p, "Infinito");
  await click(p, "Coop");
  await click(p, "Embarcar");
  await p.evaluate(() => {
    dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowLeft" }));
    window.advanceGame(0.62);
    dispatchEvent(new KeyboardEvent("keyup", { code: "ArrowLeft" }));
  });
  let fallen = false,
    revived = false;
  for (let i = 0; i < 180 && !revived; i++) {
    await advance(p, 0.45);
    const status = await p.locator("#hud").textContent();
    if (status.includes("reanimar")) fallen = true;
    else if (fallen && status.includes("Onda")) revived = true;
    if (await p.locator("h1").count()) break;
  }
  expect(revived).toBe(true);
  await p.keyboard.press("Escape");
  await click(p, "Menu inicial");
  await click(p, "Infinito");
  await click(p, "Versus");
  await click(p, "Embarcar");
  await move(p, "ArrowRight", 0.7);
  for (let i = 0; i < 15 && (await p.locator("h1").count()) === 0; i++)
    await advance(p, 15);
  await expect(p.locator("h1")).toHaveText(/venceu$/);
});
