import { g, rect, station, person } from "./art";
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
  resumePanel = "",
  resumeOwner = -1,
  focus = 0,
  commands: Command[] = [],
  saved: Command[] = [],
  audio: AudioContext | undefined;
let record = 0;
try {
  record = Number(localStorage.getItem("estacao.recorde")) || 0;
} catch {}
const players = [0, 1].map(() => ({ x: 0, y: 0, hp: 4, shield: 0, revive: 0 }));
function tone(f: number) {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const o = audio.createOscillator(),
      v = audio.createGain();
    o.frequency.value = f;
    v.gain.setValueAtTime(0.045, audio.currentTime);
    v.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.13);
    o.connect(v);
    v.connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.14);
  } catch {}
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
  commands = options;
  panel.replaceChildren();
  hud.textContent = "";
  for (const [el, txt] of [
    ["small", tag],
    ["h1", title],
    ["p", body],
  ]) {
    const e = document.createElement(el);
    e.textContent = txt;
    panel.append(e);
  }
  for (const [label, act] of options) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => {
      tone(350);
      act();
    };
    panel.append(b);
  }
  select(0);
}
function close() {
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
    "O último trem chegou vazio. Quem chamou vocês pelo nome?",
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
function start(m: Mode) {
  mode = m;
  wave = 1;
  area = 0;
  clue = false;
  joke = false;
  seed = Math.floor(Math.random() * 99999);
  menu(
    "DOIS JOGADORES",
    m === "história" ? "O trem das 23h17" : "Prontos?",
    m === "história"
      ? "Luz reconhece a voz do alto-falante. É a dela, dez anos mais velha. “Fechem a plataforma. Desta vez, por favor.”"
      : "Desviem das faixas depois do aviso luminoso. No coop, fiquem perto do parceiro caído para reanimá-lo.",
    [
      [
        "Embarcar",
        () => {
          players.forEach((p) => (p.hp = 4));
          if (m === "história") explore();
          else battle();
        },
      ],
      ["Voltar", home],
    ],
  );
}
function explore() {
  scene = "explore";
  close();
  players.forEach((p, i) =>
    Object.assign(p, { x: 110 + i * 38, y: 415, shield: 0, revive: 0 }),
  );
}
function interact(i: number) {
  const p = players[i];
  if (Math.hypot(p.x - 660, p.y - 415) > 72) return;
  const theories = [
    "A catraca me julgou indigno. Se eu comprar meia passagem, ela julga só metade de mim?",
    "Todos os atrasos têm sete minutos. O relógio deve estar cobrando almoço retroativo.",
    "Se o trem nunca parte, tecnicamente já chegamos. Exijo minhas férias.",
  ];
  menu(
    names[i] + " · " + places[area],
    "Uma teoria",
    theories[area] + "\n" + names[1 - i] + ", o que você acha?",
    [
      ["Pedir uma explicação", () => answer(false)],
      ["Entrar na teoria", () => answer(true)],
    ],
    1 - i,
  );
}
function answer(play: boolean) {
  if (area === 0) joke = play;
  const replies = [
    play
      ? "“Qual metade vai viajar?” O bilheteiro pede que escolham antes de pesar as malas."
      : "“A máquina lê tinta”, diz o bilheteiro. “Consciência dá muita manutenção.”",
    play
      ? "A arquivista abre a folha de ponto do relógio. Sete minutos extras. Todo santo dia."
      : "A arquivista mostra uma gravação. O vigia sempre atrasa a partida para esperar alguém.",
    play
      ? "O vigia carimba as férias. A data de retorno é ontem."
      : "O vigia desliga o alto-falante. Pela primeira vez a estação fica em silêncio.",
  ];
  const details = [
    "Uma passagem cai no balcão. Alguém riscou o destino e escreveu “voltar para buscar minha irmã”.",
    "No registro, Luz encontra sua própria assinatura. Foi ela quem pediu ao vigia que esperasse.",
    "“Prometi esperar vocês”, ele diz. “Se eu soltar o freio, essa noite acaba.”",
  ];
  menu(
    places[area],
    "Achados e perdidos",
    replies[area] +
      " " +
      details[area] +
      (area === 2 && joke
        ? " Ele ainda quer saber qual metade vai embarcar."
        : ""),
    area === 0
      ? [
          [
            "Guardar a passagem",
            () => {
              clue = true;
              beginEncounter();
            },
          ],
          ["Deixar no balcão", beginEncounter],
        ]
      : [["Seguir", beginEncounter]],
  );
}
function beginEncounter() {
  enemy = area === 2 ? 12 : 6;
  round = 0;
  talk = 0;
  players.forEach((p) => (p.hp = 4));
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
    names[i] + " · ESCOLHA UMA AÇÃO",
    ["Catraca fiscal", "Relógio de ponto", "O vigia"][area],
    "Resistência " +
      enemy +
      " · Rodada " +
      (round + 1) +
      (area === 2 && round >= 1 ? " · Última chamada" : ""),
    actions,
    i,
  );
}
function act(i: number, a: string) {
  if (a === "hit") enemy -= 2;
  if (a === "guard") players[1 - i].shield = 3;
  if (a === "talk") {
    talk++;
    if (area < 2) enemy--;
  }
  if (enemy <= 0 && (area !== 2 || round >= 2)) {
    if (area === 2) ending(false);
    else {
      area++;
      explore();
    }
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
  menu(
    "FIM DA LINHA",
    peace ? "Viagem de volta" : "O primeiro trem",
    peace
      ? "O vigia reconhece a letra. Luz entrega a passagem à irmã que esperava do outro lado do vidro. Desta vez os três embarcam."
      : "O freio se parte. Quando amanhece, os dois chegam em casa. Na estação vazia, o vigia continua guardando um lugar junto à janela.",
    [["Créditos · Última Estação", home]],
  );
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
    panel.innerHTML = resumePanel;
    commands = saved;
    owner = resumeOwner;
    panel
      .querySelectorAll("button")
      .forEach((b, i) => (b.onclick = commands[i][1]));
    if (commands.length) select(0);
    return;
  }
  if (scene === "menu" || scene === "end") return;
  paused = true;
  resumePanel = panel.innerHTML;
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
function inputs() {
  const moves = map.map((m) => [
    Number(keys.has(m[3])) - Number(keys.has(m[2])),
    Number(keys.has(m[1])) - Number(keys.has(m[0])),
  ]);
  const all = navigator.getGamepads?.() ?? [];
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
    b[16] = y < -0.6;
    b[17] = y > 0.6;
    for (const [n, k] of [
      [0, "ok"],
      [9, "pause"],
      [12, "up"],
      [13, "down"],
      [16, "up"],
      [17, "down"],
    ] as const)
      if (b[n] && !old[n]) press(i, k);
  }
  return moves;
}
function frame(dt: number) {
  const moves = inputs();
  if (!paused) time += dt;
  station(time, area);
  if (paused) return;
  if (scene !== "battle" && scene !== "explore") return;
  const duel = scene === "battle" && mode === "versus";
  players.forEach((p, i) => {
    if (p.hp <= 0) return;
    const [x, y] = moves[i],
      len = Math.max(1, Math.hypot(x, y));
    p.x = Math.max(
      14 + (duel ? 480 * i : 0),
      Math.min(duel ? 466 + 480 * i : 946, p.x + (x / len) * 225 * dt),
    );
    p.y = Math.max(
      scene === "battle" ? 225 : 374,
      Math.min(520, p.y + (y / len) * 225 * dt),
    );
    p.shield = Math.max(0, p.shield - dt);
  });
  if (scene === "explore") {
    person(660, 415, 2);
    hud.textContent = places[area] + " · Aproxime-se do atendente e confirme";
  } else {
    elapsed += dt;
    const level = mode === "história" ? area + round : Math.min(10, wave);
    const beat = Math.max(1.2, 2.5 - level * 0.1),
      step = Math.floor(elapsed / beat),
      phase = elapsed % beat;
    const rand = (n: number) => {
      const z = Math.sin(n * 17.17 + seed + wave * 23) * 43758;
      return z - Math.floor(z);
    };
    for (let j = 0; j < (level >= 4 ? 2 : 1); j++) {
      const horizontal = (step + j) % 2 === 0;
      for (let side = 0; side < (duel ? 2 : 1); side++) {
        const w = duel ? 480 : 960,
          ox = side * w;
        const x = horizontal ? ox : ox + rand(step * 3 + j) * (w - 86),
          y = horizontal ? 225 + rand(step * 3 + j + 1) * 240 : 218;
        const width = horizontal ? w : 86,
          height = horizontal ? 48 : 322,
          live = phase > 0.81;
        rect(x, y, width, height, live ? "#ff915dde" : "#f9d68844");
        rect(x, y, width, 3, live ? "#fff2bb" : "#ffc978");
        for (const p of players)
          if (
            live &&
            p.hp > 0 &&
            p.shield <= 0 &&
            p.x > x - 4 &&
            p.x < x + width + 4 &&
            p.y > y - 4 &&
            p.y < y + height + 4
          ) {
            p.hp--;
            p.shield = 1.8;
            tone(100);
          }
      }
    }
    if (duel) rect(478, 218, 4, 322, "#ffe2bc");
    players.forEach((p, i) => {
      if (p.hp > 0 || duel) return;
      const q = players[1 - i];
      p.revive =
        q.hp > 0 && Math.hypot(p.x - q.x, p.y - q.y) < 48 ? p.revive + dt : 0;
      if (p.revive >= 1) {
        p.hp = 2;
        p.shield = 2;
        p.revive = 0;
      }
    });
    hud.textContent =
      (mode === "história" ? "Rodada " + round : "Onda " + wave) +
      "    Luz ♥ " +
      players[0].hp +
      "    Nico ♥ " +
      players[1].hp;
    if (
      players.every((p) => p.hp <= 0) ||
      (duel && players.some((p) => p.hp <= 0))
    ) {
      finish();
      return;
    }
    if (elapsed >= beat * 5) {
      if (mode === "história") {
        players.forEach((p) => (p.hp = Math.max(1, p.hp)));
        turn(0);
        return;
      }
      wave++;
      elapsed = 0;
      tone(580);
    }
  }
  players.forEach((p, i) => person(p.x, p.y, i, p.hp <= 0));
}
let last = performance.now();
function loop(now: number) {
  frame(Math.min(0.05, (now - last) / 1000));
  last = now;
  requestAnimationFrame(loop);
}
home();
requestAnimationFrame(loop);
