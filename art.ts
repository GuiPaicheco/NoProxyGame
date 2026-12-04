// Backgrounds are painted once on a 320 x 180 grid and scaled with nearest-neighbour sampling.
export const canvas =
  document.querySelector<HTMLCanvasElement>("#world") ??
  document.querySelector("canvas")!;
export const g = canvas.getContext("2d")!;
type Brush = CanvasRenderingContext2D;
const ink = "#171426",
  deep = "#24213a",
  steel = "#424157",
  rim = "#7c7386",
  light = "#e1d4aa";
function surface(w: number, h: number) {
  const s = document.createElement("canvas");
  s.width = w;
  s.height = h;
  return s;
}
function box(
  b: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  b.fillStyle = color;
  b.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  box(g, x, y, w, h, color);
}
function line(
  b: Brush,
  x: number,
  y: number,
  xx: number,
  yy: number,
  color: string,
  width = 1,
) {
  const n = Math.max(1, Math.abs(xx - x), Math.abs(yy - y));
  for (let i = 0; i <= n; i++)
    box(b, x + ((xx - x) * i) / n, y + ((yy - y) * i) / n, width, width, color);
}
function disc(b: Brush, x: number, y: number, r: number, color: string) {
  for (let i = -r; i <= r; i++) {
    const w = Math.floor(Math.sqrt(r * r - i * i));
    box(b, x - w, y + i, 2 * w + 1, 1, color);
  }
}
function slab(
  b: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
) {
  box(b, x - 1, y - 1, w + 2, h + 2, ink);
  box(b, x, y, w, h, fill);
  box(b, x, y, w, 1, rim);
}
function noise(seed: number) {
  let n = seed;
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function silhouette(
  b: Brush,
  x: number,
  y: number,
  rows: string[],
  pal: Record<string, string>,
  scale = 1,
) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = pal[row[i]];
      if (c) box(b, x + i * scale, y + j * scale, scale, scale, c);
    }
  });
}
const palettes = [
  {
    sky: ["#201e42", "#463456", "#886175"],
    floor: ["#343348", "#3b3a51", "#404050"],
    trim: "#8ae3c8",
  },
  {
    sky: ["#1b1c32", "#36304c", "#594359"],
    floor: ["#3d3040", "#443648", "#503c4b"],
    trim: "#f7c680",
  },
  {
    sky: ["#1d2241", "#394361", "#876576"],
    floor: ["#303546", "#363a50", "#3c4054"],
    trim: "#d8add9",
  },
];
function skyline(b: Brush, area: number) {
  const p = palettes[area],
    rand = noise(20 + area);
  for (let y = 0; y < 112; y++)
    box(b, 0, y, 320, 1, p.sky[y < 33 ? 0 : y < 68 ? 1 : 2]);
  disc(b, 239, 44, 17, "#e8d8b0");
  disc(b, 245, 39, 16, p.sky[1]);
  for (let i = 0; i < 100; i++) {
    const x = Math.floor(rand() * 320),
      y = Math.floor(rand() * 65);
    if (x < 217 || x > 261) box(b, x, y, rand() > 0.94 ? 2 : 1, 1, "#ad93ab");
  }
  for (let pass = 0; pass < 3; pass++) {
    let x = -6;
    while (x < 320) {
      const w = Math.round(4 + rand() * 11);
      const y = Math.round(46 + rand() * 19 + pass * 8);
      const c = ["#504763", "#3c3b55", "#323448"][pass];
      box(b, x, y, w, 109 - y, c);
      line(b, x - 2, y, x + Math.floor(w / 2), y - Math.floor(w * 0.7), c, 2);
      line(b, x + w, y, x + Math.floor(w / 2), y - Math.floor(w * 0.7), c, 2);
      if (w > 7) box(b, x + 3, y + 5, 2, 3, pass === 2 ? "#b59b84" : "#797080");
      x += w - 1;
    }
  }
}
function iron(b: Brush, x: number, y: number, h: number) {
  box(b, x - 2, y, 9, h, ink);
  box(b, x, y, 2, h, steel);
  box(b, x + 2, y, 1, h, "#827280");
  for (let a = 4; a < h; a += 10) box(b, x + 3, y + a, 1, 1, rim);
  slab(b, x - 4, y + h - 5, 13, 5, steel);
  slab(b, x - 3, y, 11, 3, steel);
}
function lantern(b: Brush, x: number, y: number, len: number, warm = true) {
  line(b, x, y, x, y + len, ink);
  const yy = y + len;
  box(b, x - 3, yy, 7, 2, ink);
  box(b, x - 2, yy + 2, 5, 6, warm ? "#f7c486" : "#8dd5cf");
  box(b, x, yy + 3, 1, 4, warm ? "#fff3cb" : "#ddfff3");
  box(b, x - 3, yy + 8, 7, 2, ink);
  box(b, x, yy + 10, 2, 2, "#b69977");
}
function wallArch(b: Brush, x: number) {
  iron(b, x, 13, 90);
  for (let i = 0; i <= 49; i++) {
    const h = Math.floor(23 * (1 - Math.sin((i * Math.PI) / 49)));
    box(b, x + i + 3, 12, 1, h + 3, deep);
    box(b, x + i + 3, 16 + h, 1, 2, steel);
  }
}
function platform(b: Brush, area: number) {
  const rand = noise(123),
    pal = palettes[area];
  box(b, 0, 105, 320, 75, ink);
  box(b, 0, 106, 320, 2, "#c7aa8e");
  box(b, 0, 109, 320, 3, "#6d5c63");
  let y = 113;
  for (let row = 0; y < 180; row++) {
    const h = 6 + row * 2,
      w = 21 + row * 4;
    for (let x = -(row % 2) * Math.floor(w / 2); x < 320; x += w) {
      box(b, x, y, w - 1, h - 1, pal.floor[Math.floor(rand() * 3)]);
      if (rand() > 0.5) box(b, x + 1, y, Math.floor(w / 2), 1, "#504859");
      if (rand() > 0.45) box(b, x + 3, y + h - 3, 4, 1, "#514959");
    }
    y += h;
  }
  for (let x = 0; x < 320; x += 12) box(b, x, 115, 7, 1, "#b1977b");
}
function bench(b: Brush, x: number, y: number) {
  for (const j of [0, 4, 10]) slab(b, x, y + j, 33, 2, "#946e5f");
  for (const i of [3, 27]) {
    box(b, x + i, y + 2, 2, 7, steel);
    box(b, x + i, y + 12, 2, 4, ink);
  }
}
function sign(b: Brush, x: number, y: number, txt: string) {
  slab(b, x, y, txt.length * 5 + 8, 11, "#252537");
  b.fillStyle = "#dcc9a3";
  b.font = "bold 8px monospace";
  b.fillText(txt, x + 4, y + 8);
}
function kiosk(b: Brush) {
  for (let x = -10; x < 320; x += 52) wallArch(b, x);
  for (const x of [23, 74, 274]) lantern(b, x, 13, 21);
  // A copper-clad ticket kiosk. Staggered roof planes, individual panes and brass counter.
  slab(b, 179, 62, 80, 44, "#73515b");
  for (let x = 181; x < 258; x += 6) box(b, x, 65, 1, 38, "#573e50");
  for (let i = 0; i < 15; i++) {
    box(b, 175 + i, 60 - i, 88 - 2 * i, 2, i % 4 === 0 ? "#a37575" : "#775865");
  }
  slab(b, 176, 59, 86, 4, "#775562");
  slab(b, 183, 67, 72, 25, "#2b3c49");
  for (let i = 0; i < 5; i++) {
    const x = 185 + i * 14;
    box(b, x, 69, 12, 14, "#e2ad7a");
    box(b, x + 1, 69, 3, 13, "#f8d89b");
    box(b, x, 84, 12, 6, "#8a6260");
    box(b, x + 1, 80, 11, 1, "#80625c");
  }
  slab(b, 178, 91, 83, 4, "#a47d68");
  slab(b, 209, 42, 23, 10, "#835e52");
  disc(b, 220, 45, 6, "#c7a381");
  disc(b, 220, 45, 4, "#f2d49c");
  line(b, 220, 45, 220, 42, ink);
  line(b, 220, 45, 222, 45, ink);
  bench(b, 61, 94);
  sign(b, 49, 62, "BILHETES");
}
function archive(b: Brush) {
  const rand = noise(9871),
    books = ["#986267", "#729294", "#bd9776", "#8d83a9", "#4b536c", "#ba7864"];
  for (let bay = 0; bay < 5; bay++) {
    if (bay === 2) continue;
    const x = bay * 67 - 4;
    box(b, x, 15, 63, 90, "#272536");
    for (let shelf = 0; shelf < 5; shelf++) {
      const y = 28 + 15 * shelf;
      let px = x + 3;
      while (px < x + 58) {
        const w = 2 + Math.floor(rand() * 4),
          h = 6 + Math.floor(rand() * 7),
          c = books[Math.floor(rand() * books.length)];
        box(b, px, y - h, w, h, c);
        box(b, px, y - h + 2, w, 1, "#453847");
        box(b, px, y - 2, w, 1, "#c7ac8a");
        px += w + 1;
      }
      slab(b, x, y, 62, 2, "#7a575b");
    }
    iron(b, x + 60, 13, 90);
  }
  disc(b, 161, 57, 25, "#292941");
  disc(b, 161, 57, 22, "#af927b");
  disc(b, 161, 57, 21, "#383449");
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    box(b, 161 + Math.sin(a) * 18, 57 + Math.cos(a) * 18, 2, 2, "#ebcf99");
  }
  line(b, 161, 57, 149, 43, "#e5c095", 2);
  line(b, 161, 57, 171, 51, "#ceb492", 2);
  for (let j = 0; j < 9; j++) {
    line(b, 82 + j, 100 - j * 7, 92 + j, 100 - j * 7, "#99765c", 2);
  }
  line(b, 80, 102, 90, 35, "#c2a086", 2);
  line(b, 93, 102, 103, 35, "#a88772", 2);
  sign(b, 135, 91, "ARQUIVO");
  lantern(b, 56, 8, 17);
  lantern(b, 251, 7, 14);
}
function engine(b: Brush) {
  for (const x of [5, 274]) wallArch(b, x);
  lantern(b, 268, 8, 28, false);
  // The engine nose is a crescent boiler, the headlight a three-color opal.
  for (let n = 0; n < 5; n++) {
    const x = 25 + n * 24;
    disc(b, x, 97, 9, ink);
    disc(b, x, 97, 6, "#665665");
    disc(b, x, 97, 3, "#8d7f7f");
  }
  slab(b, -5, 63, 65, 26, "#394653");
  for (let x = 0; x < 55; x += 14) slab(b, x, 66, 10, 12, "#dcaa7a");
  slab(b, 57, 53, 33, 37, "#3e4955");
  slab(b, 55, 51, 38, 4, "#9e847a");
  slab(b, 62, 57, 18, 18, "#e2b888");
  slab(b, 84, 67, 61, 24, "#53616b");
  for (let n = 0; n < 5; n++) slab(b, 91 + n * 10, 68, 3, 22, "#606575");
  disc(b, 145, 78, 14, "#252b3d");
  disc(b, 145, 78, 11, "#a18a82");
  disc(b, 145, 78, 8, "#5e6673");
  disc(b, 149, 74, 3, "#f2dba3");
  slab(b, 124, 52, 7, 15, steel);
  slab(b, 122, 49, 11, 4, "#795f68");
  box(b, 56, 91, 101, 4, ink);
  line(b, 25, 97, 125, 97, "#b0938a", 2);
  iron(b, 190, 38, 65);
  iron(b, 245, 38, 65);
  for (let x = 196; x < 244; x += 5) {
    line(b, x, 49, x, 103, steel);
    box(b, x - 1, 48, 3, 3, "#948887");
  }
  sign(b, 198, 34, "EMBARQUE");
  line(b, 194, 33, 221, 20, "#958087", 2);
  line(b, 221, 20, 247, 33, "#958087", 2);
}
const files = ["luz", "nico", "clerk", "archivist", "guardian", "sana"];
const keepsakes = ["scarf", "letter", "whistle"];
const images = new Map<string, HTMLImageElement>();
function asset(name: string) {
  let img = images.get(name);
  if (!img) {
    img = new Image();
    img.src = new URL("./art/" + name + ".webp", document.baseURI).href;
    images.set(name, img);
  }
  return img;
}
function ready(img: HTMLImageElement) {
  return img.complete && img.naturalWidth > 0;
}
function fit(img: HTMLImageElement, limitW: number, limitH: number) {
  const k = Math.min(limitW / img.naturalWidth, limitH / img.naturalHeight);
  return [Math.round(img.naturalWidth * k), Math.round(img.naturalHeight * k)];
}
export function keepsake(x: number, y: number, area: number, t: number) {
  const img = asset(keepsakes[area]),
    dy = Math.round(Math.sin(t * 2.4) * 2);
  rect(x - 11, y + 6, 23, 3, "#14101c77");
  if (ready(img)) {
    const [w, h] = fit(img, 35, 32);
    g.imageSmoothingEnabled = false;
    g.drawImage(img, Math.round(x - w / 2), y + dy - h + 5, w, h);
  } else {
    const shapes = [
      [".aaaaaa.", "aaahhhha", ".hhhhhaa", "....ha..", "....hah.", ".....aha"],
      [".aaaaaa.", "alllllla", "ahlhhlha", "alhllhla", "allhhlla", ".aaaaaa."],
      ["...aaaaa", "..ahhhha", "aahllla.", "ahlhhaa.", ".ahal...", "..aa...."],
    ];
    silhouette(
      g,
      x - 10,
      y - 14 + dy,
      shapes[area],
      { a: "#705267", h: "#deb372", l: "#fff2c9" },
      3,
    );
  }
  rect(x + 12, y - 22 + dy, 2, 6, "#ffe4a5");
  rect(x + 10, y - 20 + dy, 6, 2, "#ffe4a5");
}
const scenes = new Map<number, HTMLCanvasElement>();
function backdrop(area: number) {
  let layer = scenes.get(area);
  if (layer) return layer;
  layer = surface(320, 180);
  const b = layer.getContext("2d")!;
  skyline(b, area);
  [kiosk, archive, engine][area](b);
  platform(b, area);
  box(b, 0, 0, 320, 8, ink);
  for (let x = -20; x < 320; x += 22) {
    line(b, x, 7, x + 10, 16, deep, 2);
    line(b, x + 10, 16, x + 21, 7, deep, 2);
  }
  box(b, 0, 15, 320, 2, steel);
  scenes.set(area, layer);
  return layer;
}
export function station(t: number, area: number) {
  g.imageSmoothingEnabled = false;
  const a = asset("hall-" + area);
  if (ready(a)) g.drawImage(a, 0, 0, 960, 540);
  else g.drawImage(backdrop(area), 0, 0, 960, 540);
  for (let n = 0; n < 22; n++) {
    const x = (n * 191 + t * ((n % 3) + 2)) % 960,
      y = 44 + ((n * 51 + Math.sin(t * 0.55 + n) * 5) % 260);
    rect(x, y, n % 4 ? 2 : 3, 2, n % 3 ? "#b5a18f" : "#dbbd81");
  }
}

// Shared sprite silhouettes, with individual hair, headwear, coats and palettes.
const faces = [
  {
    hair: "#bad9d7",
    hairLight: "#edf5df",
    shade: "#788894",
    skin: "#e9bc9d",
    shadow: "#b77d77",
    coat: "#328589",
    trim: "#91f0cc",
  },
  {
    hair: "#a45343",
    hairLight: "#ed985b",
    shade: "#622f39",
    skin: "#c89172",
    shadow: "#995e5d",
    coat: "#af663d",
    trim: "#ffd281",
  },
  {
    hair: "#6d6173",
    hairLight: "#a397a0",
    shade: "#3f3449",
    skin: "#ce9c7b",
    shadow: "#9d6762",
    coat: "#546274",
    trim: "#e2be89",
  },
  {
    hair: "#745776",
    hairLight: "#ad85a6",
    shade: "#443b55",
    skin: "#ad7b68",
    shadow: "#885b5a",
    coat: "#626175",
    trim: "#d8b799",
  },
  {
    hair: "#3f515f",
    hairLight: "#819698",
    shade: "#2b3244",
    skin: "#b49c8b",
    shadow: "#857477",
    coat: "#455363",
    trim: "#efcd9d",
  },
];
const coatRows = [
  ".....ooo.....",
  "...oommmoo...",
  "..ommaaaamo..",
  ".osoomaoosso.",
  ".osoombmooso.",
  "..oombbbmoo..",
  "...ommmbmo...",
  "...ommmmmo...",
  "..ommmmmmmo..",
  "..ooooooooo..",
  "...onn.onno..",
  "...onn.onno..",
  "..oooo.oooo..",
];
const headRows = [
  "....oooooo....",
  "..oohhhhhhoo..",
  ".ohhhhllhhhho.",
  ".ohhhlhlhhhho.",
  "ohhlllhlshhhho",
  "ohhhsffhhsshho",
  ".ohffeffeffho.",
  ".ohffeffeffho.",
  "..osfffffsso..",
  "...osssssoo...",
  "....ooooo.....",
];
const portraits = new Map<number, HTMLCanvasElement>(),
  sprites = new Map<number, HTMLCanvasElement>();
function sprite(i: number) {
  let s = sprites.get(i);
  if (s) return s;
  const p = faces[i] ?? faces[2];
  s = surface(22, 28);
  const b = s.getContext("2d")!;
  const pal = {
    o: ink,
    m: p.coat,
    a: p.trim,
    s: p.shadow,
    b: "#a6a097",
    n: deep,
    h: p.hair,
    l: p.hairLight,
    f: p.skin,
    e: ink,
  };
  silhouette(b, 5, 14, coatRows, pal);
  silhouette(b, 4, 5, headRows, pal);
  if (i === 0) {
    silhouette(b, 2, 10, [".ohl", "ohlh", "ohl.", "ohlo", ".oha", "..oa"], pal);
    box(b, 13, 19, 2, 5, p.trim);
  }
  if (i === 1) {
    silhouette(b, 4, 3, ["....ohhl..", "..ohlhlhho", "ohhlhhhho."], pal);
    box(b, 13, 16, 5, 2, p.trim);
    box(b, 16, 18, 3, 3, p.coat);
  }
  if (i === 2 || i === 4) {
    slab(b, 6, 5, 12, 3, p.coat);
    box(b, 4, 8, 16, 2, p.shade);
    box(b, 10, 7, 3, 2, p.trim);
    if (i === 4) {
      box(b, 3, 16, 3, 9, p.coat);
      box(b, 17, 16, 3, 9, p.coat);
    }
  }
  if (i === 3) {
    disc(b, 7, 5, 3, p.hair);
    line(b, 7, 10, 16, 10, p.trim);
    box(b, 7, 11, 3, 2, p.trim);
    box(b, 13, 11, 3, 2, p.trim);
  }
  sprites.set(i, s);
  return s;
}
export function person(
  x: number,
  y: number,
  i: number,
  down = false,
  stride = 0,
  facing = 1,
) {
  g.imageSmoothingEnabled = false;
  rect(x - 12, y + 8, 24, 4, "#17142599");
  const img = asset(files[i] ?? files[2]);
  if (ready(img)) {
    const [w, h] = fit(img, 54, 63);
    g.save();
    g.translate(
      Math.round(x),
      Math.round(y + 9 - Math.abs(Math.sin(stride)) * 2),
    );
    g.scale(facing, 1);
    if (stride) g.rotate(Math.sin(stride) * 0.045);
    if (down) {
      g.rotate(Math.PI / 2);
      g.scale(0.7, 0.7);
      g.drawImage(img, -w / 2, -h / 2, w, h);
    } else g.drawImage(img, -Math.round(w / 2), -h, w, h);
    g.restore();
    return;
  }
  const s = sprite(i);
  if (down) {
    g.save();
    g.translate(Math.round(x), Math.round(y + 5));
    g.rotate(Math.PI / 2);
    g.drawImage(s, -13, -22, 30, 38);
    g.restore();
    return;
  }
  g.drawImage(s, Math.round(x) - 22, Math.round(y) - 44, 44, 56);
}
export function portrait(i: number): HTMLCanvasElement {
  let face = portraits.get(i);
  if (face) return portraitWithArt(face, i);
  face = surface(44, 44);
  const b = face.getContext("2d")!,
    p = faces[i] ?? faces[2];
  box(b, 0, 0, 44, 44, "#211d32");
  for (let k = 0; k < 17; k++)
    box(b, (k * 17) % 44, (k * 7) % 43, 1, 1, "#534656");
  const pal = {
    d: ink,
    s: p.shade,
    h: p.hair,
    l: p.hairLight,
    k: p.shadow,
    f: p.skin,
    w: "#fbdfb2",
    e: "#2d253b",
    t: p.trim,
  };
  const shape = [
    "......dddddddd......",
    "....ddhhhhllhhdd....",
    "..ddhhhhllllhhhhdd..",
    ".dhhhhllllhhhhshhhd.",
    ".dhhhllhhhhlhhshhhd.",
    "dhhhllhhlhhlhsshhhhd",
    "dhllllhlhhlshsshhhhd",
    "dhhhlffhhlfsfffshhhd",
    "dhhfkffhfffffffkshhd",
    ".dhfffkkfffkkfffkhd.",
    ".dhfwweffffewwffkhd.",
    ".dhfffeffffeffffkhd.",
    "..dkffffffkfffffkd..",
    "..dkfffffkfffffkkd..",
    "...dkffffffffffkd...",
    "....dkkffkkfffkd....",
    ".....dkfffffkkd.....",
    "......dkkkkkkd......",
    ".......dddddd.......",
  ];
  silhouette(b, 2, 1, shape, pal, 2);
  box(b, 15, 34, 14, 5, p.shadow);
  for (let y = 37; y < 44; y++)
    box(
      b,
      Math.max(0, 14 - (y - 37) * 3),
      y,
      Math.min(44, 16 + (y - 37) * 6),
      1,
      p.coat,
    );
  line(b, 13, 36, 22, 42, p.trim, 2);
  line(b, 29, 36, 22, 42, p.trim, 2);
  if (i === 0) {
    silhouette(
      b,
      0,
      21,
      [".shh", "shlh", "shh.", "shh.", ".sha", "..aa"],
      { ...pal, a: p.trim },
      2,
    );
    line(b, 5, 12, 10, 5, p.hairLight, 2);
  }
  if (i === 1) {
    silhouette(
      b,
      2,
      0,
      ["....hhllh....", "..hllhhhlh...", "hllhhshhhllh.", "shlhhhhhhhlhh"],
      pal,
      2,
    );
    line(b, 13, 35, 32, 40, p.trim, 3);
  }
  if (i === 2 || i === 4) {
    slab(b, 4, 2, 33, 8, p.coat);
    line(b, 7, 10, 38, 9, p.trim, 2);
    box(b, 8, 12, 31, 3, p.shade);
    disc(b, 23, 6, 3, p.trim);
    disc(b, 23, 6, 1, p.coat);
  }
  if (i === 3) {
    for (const x of [9, 23]) {
      box(b, x, 18, 10, 2, p.trim);
      box(b, x, 20, 2, 5, p.trim);
      box(b, x + 8, 20, 2, 5, p.trim);
      box(b, x + 2, 25, 6, 1, p.trim);
    }
    line(b, 18, 20, 24, 20, p.trim);
  }
  face.className = "portrait";
  face.setAttribute("aria-hidden", "true");
  portraits.set(i, face);
  return portraitWithArt(face, i);
}
function portraitWithArt(source: HTMLCanvasElement, i: number) {
  const copy = copyFace(source),
    img = asset(files[i] ?? files[2]);
  function paint() {
    const b = copy.getContext("2d")!;
    b.imageSmoothingEnabled = false;
    const h = Math.round(img.naturalHeight * 0.55),
      w = Math.min(h, img.naturalWidth);
    box(b, 0, 0, 44, 44, "#211d32");
    b.drawImage(
      img,
      Math.round((img.naturalWidth - w) / 2),
      0,
      w,
      h,
      0,
      0,
      44,
      44,
    );
  }
  if (ready(img)) paint();
  else if (!img.complete) img.addEventListener("load", paint, { once: true });
  return copy;
}
function copyFace(source: HTMLCanvasElement) {
  const copy = surface(source.width, source.height);
  copy.className = "portrait";
  copy.setAttribute("aria-hidden", "true");
  copy.getContext("2d")!.drawImage(source, 0, 0);
  return copy;
}
const foes = [
  [
    "......ooo.....ooo......",
    "....ooabboo.ooabboo....",
    "...oabhhhbboobhhhbbo...",
    "...obhllhhbbbhlhlhbo...",
    "....oabllhhbhlllbao....",
    "..ooobbbabbbbabbbbooo..",
    ".obhhhaabhhhaabhhhhbbo.",
    "obbhlhhhbbbabbhhhhllbbo",
    "obhhllhbahhhhhabhllhhbo",
    ".obbhhbaaaabbaabhhbbo..",
    "..oobaaalllhlllaaboo...",
    "....ohllaeealeellho....",
    "....ohhhaeealeehhho....",
    ".....ohaaaaalaaaao.....",
    ".....oabhhlglhhbao.....",
    "....ooobbaaaaabbooo....",
    "..oohbaoobbbboobabhoo..",
    ".obhlaoooabbaooaalhhbo.",
    ".obhao..obhhbo..oabhbo.",
    "..oo...obllllbo...ooo..",
    "......obhhggghbo.......",
    ".....obhhgbbbghbo......",
    ".....obbbo...obbbo.....",
    ".....oooo.....oooo.....",
  ],
  [
    ".......oo.....oo.......",
    "......ohbo...obho......",
    ".....ohlhbo.obhlho.....",
    "....ohhlhbo.obhllho....",
    "...obhhahbboobahhhbo...",
    "..obahaabbbbbaaaahbo...",
    "obbhhaallhhlllaahhhbbo.",
    "obhhhelaahhlaalehhhbbo.",
    ".obhhleehhbhheehlhbbo..",
    "..obbhhhhabahhhhhhbo...",
    "...oobhhabllbahhbbo....",
    "...obbbbaaggaabbbbbo...",
    "..obhabbhaaggaabbahbo..",
    ".obhlaabhaggaahbaalhbo.",
    "obhlhhbbaagggaabbhlhhbo",
    "obhhlhhbagggggabhhlhhbo",
    ".obhhhbbaagggaabbhbbbo.",
    "..obhbbbaaggaaabbbhbo..",
    "...obbbbahlllhabbbo....",
    "....oboabhhhhhbao......",
    ".....ooohhggghhoo......",
    ".......obhbhbhbo.......",
    "......obboobobbo.......",
  ],
  [
    ".o...................o.",
    "obo......oo.oo......obo",
    "obbo....obh.hbo....obbo",
    ".ohbo...obb.bbo...obho.",
    "..ohbbobhbb.bbhbobbhbo.",
    "...ohbhhbbh.hbbhhbho...",
    "....obbbbhhhhhhbbbo....",
    ".....obaaalllaaabo.....",
    ".....obllbbbbbllbo.....",
    "......obbbhhhbbbo......",
    ".....obhllhhhlhhbo.....",
    "....obhheehlheehhbo....",
    ".....obbhhhbhhhbbo.....",
    "......obbbaabbbbo......",
    ".....obhhaggaahhbo.....",
    "...oobbhhagggahhbboo...",
    "..obhbaabagggaabaabho..",
    ".obhhbbaabgggbaabbhhbo.",
    "obhbhhhbaagggaabhhhbhbo",
    "obhbhhhbaagggaabhhhbhbo",
    ".obbhlhbagg g abhlhbbo.",
    "..obhllbagg g ablhhbo..",
    "..obhhhbagg g abhhhbo..",
    ".obhbhbbahggghaabhbbho.",
    "obhbbhbbaahhhaabbhbbhbo",
    "obbobbbbbaabbabbbbobbo.",
    "oo..obbbbaabbaabbbbo.oo",
    ".....oobbbbbbbbboo.....",
    "......obbo...obbo......",
  ],
];
const enemyInk = [
  {
    o: "#3c313e",
    b: "#796471",
    a: "#9e805d",
    h: "#c6b79a",
    l: "#f0d5a0",
    e: "#1a1827",
    g: "#92ead2",
  },
  {
    o: "#443652",
    b: "#78657e",
    a: "#85627b",
    h: "#bda0a8",
    l: "#f1cfa6",
    e: "#231c37",
    g: "#ffe293",
  },
  {
    o: "#443d55",
    b: "#5f6572",
    a: "#8b8386",
    h: "#afb2ae",
    l: "#e1dbbd",
    e: "#141424",
    g: "#8be2cf",
  },
];
const enemies = new Map<string, HTMLCanvasElement>();
function enemyImage(i: number, phase: boolean) {
  const key = i + "-" + phase;
  let s = enemies.get(key);
  if (s) return s;
  s = surface(27, 32);
  const b = s.getContext("2d")!;
  silhouette(
    b,
    2,
    0,
    foes[i],
    phase ? { ...enemyInk[i], g: "#ff997c", l: "#ffe5b6" } : enemyInk[i],
  );
  enemies.set(key, s);
  return s;
}
export function arena(t: number, area: number, phase: boolean) {
  g.imageSmoothingEnabled = false;
  rect(0, 0, 960, 540, "#100f1a");
  const c = phase ? "#714353" : "#3b394d";
  for (let j = 0; j < 6; j++) {
    rect(0, 43 + j * 29, 960, 1, "#1b192a");
    for (let i = 0; i < 13; i++)
      rect(i * 83 + (j % 2) * 34, 14 + j * 29, 1, 29, "#1b192a");
  }
  const y = Math.floor(93 + Math.sin(t * 2) * 4),
    a = 72 + (phase ? 7 : 0);
  for (let i = 0; i < 48; i++) {
    const angle = (i * Math.PI) / 24;
    rect(480 + Math.cos(angle) * a, y + Math.sin(angle) * a, 3, 3, c);
  }
  if (phase) {
    for (let i = 0; i < 8; i++) {
      const theta = t * 0.5 + (i * Math.PI) / 4;
      const x = 480 + Math.cos(theta) * 94,
        yy = y + Math.sin(theta) * 77;
      rect(x - 2, yy - 5, 4, 10, "#f4a082");
      rect(x - 5, yy - 2, 10, 4, "#ad6a70");
    }
  }
  const foe = asset(["fiscal", "press", phase ? "warden" : "guardian"][area]);
  if (ready(foe)) {
    const [w, h] = fit(foe, phase ? 270 : 218, phase ? 198 : 176);
    g.drawImage(
      foe,
      Math.round(480 - w / 2),
      Math.max(2, y + 10 - Math.floor(h / 2)),
      w,
      h,
    );
  } else {
    const s = enemyImage(area, phase);
    g.drawImage(
      s,
      Math.floor(480 - s.width * 2.5),
      y - 71,
      s.width * 5,
      s.height * 5,
    );
  }
  // The floor is restrained so danger marks and player hit areas retain strong contrast.
  rect(0, 215, 960, 325, "#181522");
  for (let x = 16; x < 960; x += 32)
    for (let yy = 235; yy < 535; yy += 32) rect(x, yy, 2, 2, "#332a3b");
}
