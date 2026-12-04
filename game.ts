import { chapters, opening, finale } from "./story";
import { rituals, onRune, drawRunes } from "./runes";
import {
  patternAt,
  touches,
  patternFrame,
  drawFighterStatus,
  drawArenaBorder,
} from "./combat";
import { sound, toggleMusic, updateMusic } from "./sound";
import { g, rect, station, person, portrait, arena, keepsake } from "./art";
type Mode = "história" | "coop" | "versus";
type Command = [string, () => void];
const panel = document.querySelector<HTMLElement>("#panel")!,
  hud = document.querySelector<HTMLElement>("#hud")!;
const keys = new Set<string>(),
  pads: (number | null)[] = [null, null],
  previous = new Map<number, boolean[]>();
const names = ["Luz", "Nico"],
  places = ["Bilheteria", "Arquivo", "Embarque"];
let mode: Mode = "história",
  scene = "menu",
  area = 0,
  wave = 1,
  round = 0,
  enemy = 0,
  talk = 0,
  clue = false,
  joke = false,
  paused = false,
  owner = -1;
let elapsed = 0,
  time = 0,
  seed = 0,
  resumeNodes: ChildNode[] = [],
  resumeFocus = 0,
  resumeView = "",
  resumeOwner = -1,
  focus = 0,
  commands: Command[] = [],
  saved: Command[] = [];
let record = 0;
try {
  record = Number(localStorage.getItem("estacao.recorde")) || 0;
} catch {}
const players = [0, 1].map(() => ({
  x: 0,
  y: 0,
  hp: 4,
  shield: 0,
  revive: 0,
  stride: 0,
  facing: 1,
}));
function tone(f: number) {
  sound(f);
}
function select(n: number) {
  focus = (n + commands.length) % commands.length;
  panel.querySelectorAll("button")[focus]?.focus();
}
function menu(
  tag: string,
  title: string,
  body: string,
  options: Command[],
  who = -1,
) {
  owner = who;
  const titleView = scene === "menu" && !paused;
  document.querySelector("main")!.dataset.view = titleView
    ? "title"
    : "dialogue";
  commands = options;
  panel.replaceChildren();
  hud.textContent = "";
  if (!titleView && !paused) {
    const cast = ["Luz", "Nico", "Sarga", "Eto", "Aren", "Sana"];
    const named = cast.findIndex((name) => tag.includes(name));
    const speaker = named >= 0 ? named : scene === "briefing" ? 0 : 2 + area;
    const face = portrait(speaker);
    face.className = "portrait";
    face.setAttribute("aria-hidden", "true");
    panel.append(face);
  }
  for (const [el, txt] of [
    ["small", tag],
    ["h1", title],
    ["p", body],
  ]) {
    const e = document.createElement(el);
    e.textContent = txt;
    if (el === "h1") e.id = "menuTitle";
    panel.append(e);
  }
  const choices = document.createElement("div");
  choices.className = "choices";
  panel.append(choices);
  for (const [label, act] of options) {
    const b = document.createElement("button");
    b.textContent = label;
    b.setAttribute("aria-label", label);
    const index = choices.childElementCount;
    b.onfocus = () => {
      focus = index;
    };
    b.onclick = () => {
      tone(350);
      act();
    };
    choices.append(b);
  }
  select(0);
}
function close() {
  document.querySelector("main")!.dataset.view = "game";
  panel.replaceChildren();
  commands = [];
  owner = -1;
}
function home() {
  paused = false;
  scene = "menu";
  area = 0;
  menu(
    "NO PROXY GAME  /  RPG LOCAL",
    "Última Estação",
    "Duas almas renascidas. Sete minutos para trazer alguém de volta.",
    [
      ["História", () => start("história")],
      ["Infinito", infinite],
    ],
  );
}
function infinite() {
  menu(
    "PLATAFORMA LIVRE",
    "Infinito",
    "Ondas sem fim · Recorde da dupla: " + record,
    [
      ["Coop", () => start("coop")],
      ["Versus", () => start("versus")],
      ["Voltar", home],
    ],
  );
}

const memories = new Set<number>();
let lastAction = "";

function storyMemoryName(chapter: number) {
  return chapters[chapter].keepsake;
}

function start(m: Mode) {
  mode = m;
  wave = 1;
  area = 0;
  clue = false;
  joke = false;
  memories.clear();
  scene = "briefing";
  seed = Math.floor(Math.random() * 99999);
  menu(
    m === "história" ? "PRÓLOGO · UMA SEGUNDA VIDA" : "DOIS JOGADORES",
    m === "história" ? "Sete minutos" : "Prontos?",
    m === "história"
      ? opening
      : m === "coop"
        ? "Sigam o brilho que avisa onde o próximo golpe vai cair. Se alguém cair, o parceiro pode chegar perto e ficar ao lado dele para reanimá-lo."
        : "Cada lado recebe os mesmos ataques. Sobrevive quem ler melhor os sinais. Uma queda simultânea dá empate.",
    [
      [
        "Embarcar",
        () => {
          players.forEach((p) =>
            Object.assign(p, { hp: 4, shield: 0, revive: 0 }),
          );
          if (m === "história") explore();
          else battle();
        },
      ],
      ["Voltar", m === "história" ? home : infinite],
    ],
  );
}

function explore() {
  players.forEach((p, i) =>
    Object.assign(p, { x: 110 + i * 38, y: 415, shield: 0, revive: 0 }),
  );
  returnToField();
}

function returnToField() {
  scene = "explore";
  close();
}

function inspectMemory(chapter: number) {
  const { memory, keepsake } = chapters[chapter];
  scene = "dialogue";
  memories.add(chapter);
  menu(keepsake, memory.title, memory.text, [
    ["Voltar à plataforma", returnToField],
  ]);
}

function interact(i: number) {
  const p = players[i];
  if (Math.hypot(p.x - 325, p.y - 430) <= 70) {
    inspectMemory(area);
    return;
  }
  if (Math.hypot(p.x - 660, p.y - 415) > 72) return;
  scene = "dialogue";
  const chapter = chapters[area];
  menu(chapter.arrival.speaker, chapter.arrival.title, chapter.arrival.text, [
    [
      "Ouvir a conversa",
      () => {
        menu(
          names[i] + " · RESPOSTA DE " + names[1 - i],
          "Uma teoria",
          chapter.theories[i],
          [
            ["Pedir uma explicação", () => answer(false)],
            ["Entrar na teoria", () => answer(true)],
          ],
          1 - i,
        );
      },
    ],
  ]);
}

function answer(play: boolean) {
  if (area === 0) joke = play;
  const chapter = chapters[area];
  const callback =
    area === 2 && joke
      ? " “E o bilheteiro ainda vende meias para fantasmas?”, ele pergunta."
      : "";
  menu(
    chapter.arrival.speaker,
    "Uma questão razoável",
    chapter.responses[Number(play)] + callback,
    [
      [
        "Continuar",
        () => {
          const actions: Command[] =
            area === 0
              ? [
                  [
                    "Guardar a passagem",
                    () => {
                      clue = true;
                      startRitual();
                    },
                  ],
                  ["Deixar no balcão", startRitual],
                ]
              : [["Seguir", startRitual]];
          menu(
            chapter.discovery.speaker,
            chapter.discovery.title,
            chapter.discovery.text,
            actions,
          );
        },
      ],
    ],
  );
}

let runeCharge = 0;
function startRitual() {
  runeCharge = 0;
  players.forEach((p, i) =>
    Object.assign(p, { x: i === 0 ? 382 : 578, y: 434, stride: 0 }),
  );
  scene = "ritual";
  close();
}
function beginEncounter() {
  enemy = area === 2 ? 12 : 6;
  round = 0;
  talk = 0;
  lastAction = [
    "As pernas de latão travam a passagem.",
    "O arquivo estremece. A prensa comprime a mesma data entre os dentes.",
    "O sino guarda a última ordem de Aren. A mão dele está presa ao freio.",
  ][area];
  players.forEach((p) => Object.assign(p, { hp: 4, shield: 0, revive: 0 }));
  turn(0);
}

function turn(i: number) {
  scene = "turn";
  const actions: Command[] = [
    ["Atacar", () => act(i, "hit")],
    ["Proteger parceiro", () => act(i, "guard")],
    ["Conversar", () => act(i, "talk")],
  ];
  if (area === 2 && clue && round >= 1)
    actions.push(["Mostrar passagem", () => ending(true)]);
  menu(
    names[i] + " · J" + (i + 1) + " ESCOLHE",
    chapters[area].enemy,
    "Resistência " +
      enemy +
      " · Rodada " +
      (round + 1) +
      (area === 2 && round >= 1 ? " · Última chamada" : "") +
      "\n" +
      lastAction,
    actions,
    i,
  );
}

function act(i: number, action: string) {
  const chapter = chapters[area];
  if (action === "hit") {
    tone(210);
    enemy = Math.max(0, enemy - 2);
    lastAction = chapter.actions[i];
  } else if (action === "guard") {
    players[1 - i].shield = 4;
    lastAction =
      names[i] +
      " traça uma runa na manga de " +
      names[1 - i] +
      ". Ela segura os primeiros golpes da próxima onda.";
  } else {
    lastAction = chapter.answers[Math.min(talk, chapter.answers.length - 1)];
    talk++;
    if (area === 2) players[i].hp = Math.min(4, players[i].hp + 1);
    else enemy = Math.max(0, enemy - 1);
  }
  if (area < 2 && (enemy <= 0 || talk >= 3)) {
    const exit = chapter.transition;
    scene = "dialogue";
    menu(exit.speaker, exit.title, lastAction + " " + exit.text, [
      [
        "Avançar",
        () => {
          area++;
          explore();
        },
      ],
    ]);
    return;
  }
  if (area === 2 && enemy <= 0) {
    ending(false);
    return;
  }
  if (i === 0) turn(1);
  else {
    round++;
    battle();
  }
}

function ending(peace: boolean) {
  scene = "end";
  const [decision, epilogue] = finale(peace, memories.size);
  menu(decision.speaker, decision.title, decision.text, [
    [
      "Amanhecer",
      () =>
        menu(
          "FIM DA LINHA · " + epilogue.speaker,
          epilogue.title,
          epilogue.text,
          [["Voltar ao início", home]],
        ),
    ],
  ]);
}

function battle() {
  scene = "battle";
  close();
  elapsed = 0;
  players.forEach((p, i) => {
    p.x = mode === "versus" ? 240 + i * 480 : 420 + i * 100;
    p.y = 365;
    p.revive = 0;
  });
}
function finish() {
  scene = "end";
  if (mode === "história") {
    menu("ENCONTRO", "Última chamada", "O sinal toca outra vez.", [
      ["Tentar novamente", beginEncounter],
      ["Menu", home],
    ]);
    return;
  }
  if (mode === "coop" && wave - 1 > record) {
    record = wave - 1;
    try {
      localStorage.setItem("estacao.recorde", String(record));
    } catch {}
  }
  menu(
    "INFINITO · " + mode.toUpperCase(),
    mode === "coop"
      ? "Fim da viagem"
      : players.every((p) => p.hp <= 0)
        ? "Empate"
        : names[players[0].hp > 0 ? 0 : 1] + " venceu",
    mode === "coop"
      ? "Ondas completas: " + (wave - 1) + " · Recorde: " + record
      : "Onda alcançada: " + wave,
    [
      ["Revanche", () => start(mode)],
      ["Menu", home],
    ],
  );
}
function pause() {
  if (paused) {
    paused = false;
    panel.replaceChildren(...resumeNodes);
    document.querySelector("main")!.dataset.view = resumeView;
    commands = saved;
    owner = resumeOwner;
    if (commands.length) select(resumeFocus);
    return;
  }
  if (scene === "menu" || scene === "end") return;
  paused = true;
  resumeNodes = Array.from(panel.childNodes);
  resumeView = document.querySelector("main")!.dataset.view || "game";
  resumeFocus = focus;
  saved = commands;
  resumeOwner = owner;
  menu(
    "PAUSA",
    "Trem parado",
    "Pressione A no manete para associá-lo ou continue pelo teclado.",
    [
      ["Continuar", pause],
      ["Menu inicial", home],
    ],
  );
}
function press(i: number, k: string) {
  if (k === "pause") {
    pause();
    return;
  }
  if (owner >= 0 && i !== owner) return;
  if (commands.length) {
    if (k === "left") select(focus - 1);
    if (k === "right") select(focus + 1);
    if (k === "up") select(focus - 1);
    if (k === "down") select(focus + 1);
    if (k === "ok") panel.querySelectorAll("button")[focus]?.click();
  } else if (k === "ok" && scene === "explore") interact(i);
}
const map = [
  ["KeyW", "KeyS", "KeyA", "KeyD", "KeyE"],
  ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"],
];
onkeydown = (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.code === "KeyF" && !e.repeat) {
    void toggleScreen();
    return;
  }
  if (e.code === "KeyM" && !e.repeat) {
    toggleMusic();
    return;
  }
  if (e.code === "Enter" && document.activeElement?.closest(".tools")) return;
  if (e.code === "Escape" && !e.repeat) pause();
  map.forEach((m, i) => {
    const n = m.indexOf(e.code);
    if (n < 0) return;
    e.preventDefault();
    keys.add(e.code);
    if (!e.repeat) press(i, ["up", "down", "left", "right", "ok"][n]);
  });
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => {
  keys.clear();
  if (!paused) pause();
};
function readPads(): (Gamepad | null)[] {
  try {
    return navigator.getGamepads?.() ?? [];
  } catch {
    return [];
  }
}
function inputs() {
  const moves = map.map((m) => [
    Number(keys.has(m[3])) - Number(keys.has(m[2])),
    Number(keys.has(m[1])) - Number(keys.has(m[0])),
  ]);
  const all = readPads();
  pads.forEach((id, i) => {
    if (id !== null && !all[id]) {
      pads[i] = null;
      previous.delete(id);
      if (!paused) pause();
    }
  });
  for (const gp of all) {
    if (!gp) continue;
    const b = gp.buttons.map((v) => v.pressed),
      old = previous.get(gp.index) ?? [];
    let i = pads.indexOf(gp.index);
    previous.set(gp.index, b);
    if (i < 0) {
      if (b[0] && !old[0] && pads.includes(null)) {
        i = pads.indexOf(null);
        pads[i] = gp.index;
      }
      continue;
    }
    let x = gp.axes[0] || 0,
      y = gp.axes[1] || 0;
    x = Math.abs(x) > 0.2 ? x : 0;
    y = Math.abs(y) > 0.2 ? y : 0;
    moves[i][0] += x + Number(!!b[15]) - Number(!!b[14]);
    moves[i][1] += y + Number(!!b[13]) - Number(!!b[12]);
    b[22] = x < -0.6;
    b[23] = x > 0.6;
    b[20] = y < -0.6;
    b[21] = y > 0.6;
    for (const [n, k] of [
      [0, "ok"],
      [9, "pause"],
      [12, "up"],
      [13, "down"],
      [14, "left"],
      [15, "right"],
      [22, "left"],
      [23, "right"],
      [20, "up"],
      [21, "down"],
    ] as const)
      if (b[n] && !old[n]) press(i, k);
  }
  const devices = document.getElementById("devices")!;
  const status = pads.some((id) => id !== null)
    ? pads
        .map(
          (id, i) =>
            "J" + (i + 1) + " · " + (id === null ? "teclado" : "manete"),
        )
        .join("   ")
    : "Manetes · pressione A para entrar";
  if (devices.textContent !== status) devices.textContent = status;
  return moves;
}
function fieldLabel(x: number, y: number, text: string) {
  g.save();
  g.font = "bold 13px monospace";
  g.textAlign = "center";
  const w = g.measureText(text).width + 14;
  rect(x - w / 2, y - 14, w, 20, "#171124dd");
  g.fillStyle = "#ffdfa9";
  g.fillText(text, x, y);
  g.restore();
}
function frame(dt: number) {
  const moves = inputs();
  if (!paused) time += dt;
  if (scene === "menu") return;
  const duel = mode === "versus";
  const inBattle = scene === "battle";
  const inStory = mode === "história";
  const chapter = inStory ? area : Math.floor((wave - 1) / 3) % 3;
  const secondPhase = inStory ? area === 2 && round >= 2 : wave >= 7;
  const world = document.getElementById("world")!;
  const backdrop = inBattle || scene === "turn" ? "arena" : "hall-" + area;
  if (world.dataset.backdrop !== backdrop) world.dataset.backdrop = backdrop;
  if (inBattle || scene === "turn") arena(time, chapter, secondPhase);
  else station(time, area);
  const exploring =
    scene === "explore" || scene === "dialogue" || scene === "ritual";
  if (!inBattle && !exploring) return;
  const running = !paused && commands.length === 0;
  if (running) {
    players.forEach((p, i) => {
      if (p.hp <= 0) return;
      const [dx, dy] = moves[i];
      p.stride = dx || dy ? p.stride + dt * 11 : 0;
      if (Math.abs(dx) > 0.15) p.facing = Math.sign(dx);
      const scale = (225 * dt) / Math.max(1, Math.hypot(dx, dy));
      const separate = inBattle && duel;
      p.x = Math.max(
        (separate ? i * 480 : 0) + 14,
        Math.min(separate ? (i + 1) * 480 - 14 : 946, p.x + dx * scale),
      );
      p.y = Math.max(
        inBattle ? 227 : 374,
        Math.min(inBattle ? 508 : 518, p.y + dy * scale),
      );
      p.shield = Math.max(0, p.shield - dt);
    });
  }
  if (scene === "ritual") {
    const ritual = rituals[area];
    drawRunes(area, players, runeCharge, time);
    if (running) {
      const together = players.every((p, i) => onRune(p, ritual.marks[i]));
      runeCharge = together ? runeCharge + dt : 0;
      hud.textContent =
        ritual.title + " · " + (together ? "Afinando o selo…" : ritual.hint);
      if (runeCharge >= 0.85) {
        tone(740);
        beginEncounter();
        return;
      }
    }
  } else if (exploring) {
    const itemX = 325,
      itemY = 430;
    keepsake(itemX, itemY, area, time);
    if (running) {
      fieldLabel(itemX, itemY - 45, "Examinar");
      fieldLabel(660, 331, ["Sarga", "Eto", "Aren"][area]);
    }
    person(660, 415, 2 + area);
    if (running) {
      const nearItem = players.some(
        (p) => Math.hypot(p.x - itemX, p.y - itemY) <= 70,
      );
      const nearNPC = players.some(
        (p) => Math.hypot(p.x - 660, p.y - 415) <= 72,
      );
      const hint = nearNPC
        ? "Conversar"
        : nearItem
          ? "Examinar · " + storyMemoryName(area)
          : "Explore a plataforma";
      hud.textContent =
        places[area] +
        " · " +
        hint +
        (nearNPC || nearItem ? "  [ A / E / Enter ]" : "");
    }
  } else {
    if (running) elapsed += dt;
    const level = inStory ? 1 + area + round : wave;
    const width = duel ? 480 : 960;
    const sequence = patternAt(
      seed + (inStory ? round : wave) * 67,
      level,
      chapter,
      elapsed,
      width,
      secondPhase,
    );
    drawArenaBorder(duel);
    patternFrame(sequence, width, duel);
    if (running) {
      if (sequence.stage === "active" && !sequence.completed) {
        for (const [i, p] of players.entries()) {
          const x = p.x - (duel ? i * 480 : 0);
          if (
            p.hp > 0 &&
            p.shield <= 0 &&
            sequence.shapes.some((s) => touches(s, x, p.y))
          ) {
            p.hp--;
            p.shield = 1.65;
            tone(112);
          }
        }
      }
      players.forEach((p, i) => {
        if (duel || p.hp > 0) return;
        const q = players[1 - i];
        p.revive =
          q.hp > 0 && Math.hypot(p.x - q.x, p.y - q.y) < 48 ? p.revive + dt : 0;
        if (p.revive >= 1) {
          p.hp = 2;
          p.shield = 2;
          p.revive = 0;
          tone(550);
        }
      });
      const health = players
        .map(
          (p, i) =>
            names[i] +
            " " +
            "◆".repeat(Math.max(0, p.hp)) +
            "◇".repeat(Math.max(0, 4 - p.hp)),
        )
        .join("   ");
      hud.textContent =
        (inStory ? "Rodada " + round : "Onda " + wave) +
        "  ·  " +
        sequence.label +
        "\n" +
        health +
        (!duel && players.some((p) => p.hp <= 0)
          ? "  ·  Aproxime-se para reanimar"
          : "");
      if (
        players.every((p) => p.hp <= 0) ||
        (duel && players.some((p) => p.hp <= 0))
      ) {
        finish();
        return;
      }
      if (sequence.completed) {
        if (inStory) {
          players.forEach((p) => (p.hp = Math.max(1, p.hp)));
          turn(0);
          return;
        }
        wave++;
        elapsed = 0;
        tone(580);
      }
    }
  }
  players.forEach((p, i) => {
    person(p.x, p.y, i, p.hp <= 0, p.stride, p.facing);
    if (inBattle) drawFighterStatus(p, i, time);
  });
}
const screenButton = document.querySelector<HTMLButtonElement>("#screen")!;
async function toggleScreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    const note = document.getElementById("notice")!;
    note.textContent = "Use F11 para alternar a tela cheia neste navegador.";
    setTimeout(() => (note.textContent = ""), 3500);
  }
  if (commands.length) select(focus);
  else screenButton.blur();
}
screenButton.onclick = toggleScreen;
document.addEventListener("fullscreenchange", () => {
  screenButton.textContent = document.fullscreenElement
    ? "⛶　Sair da tela cheia"
    : "⛶　Tela cheia";
});
const musicButton = document.querySelector<HTMLButtonElement>("#music")!;
musicButton.onclick = () => {
  toggleMusic();
  if (commands.length) select(focus);
  else musicButton.blur();
};
let last = performance.now();
function loop(now: number) {
  updateMusic(scene === "battle", paused);
  frame(Math.min(0.05, (now - last) / 1000));
  last = now;
  requestAnimationFrame(loop);
}
home();
requestAnimationFrame(loop);
