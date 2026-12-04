import { g, rect } from "./art";

import { top, bottom, type Shape, type Pattern } from "./patterns";
export { patternAt, touches } from "./patterns";
const gold = "#ffd28a";
const mint = "#6de5de";
const flame = "#ff825f";
const paper = "#fff2ca";
const shadow = "#21192e";
function diamond(x: number, y: number, r: number, fill: string) {
  g.beginPath();
  g.moveTo(x, y - r);
  g.lineTo(x + r, y);
  g.lineTo(x, y + r);
  g.lineTo(x - r, y);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

function sigil(shape: Shape, warning: boolean, pulse: number) {
  const { x, y, radius: r } = shape;
  g.lineWidth = warning ? 2 : 3;
  if (shape.kind === "ring") {
    const arc = (radius: number, width: number, color: string) => {
      g.lineWidth = width;
      g.strokeStyle = color;
      g.beginPath();
      g.arc(x, y, radius, 0, Math.PI * 2);
      g.stroke();
    };
    if (warning) {
      g.setLineDash([5, 5]);
      arc(20 + 12 * pulse, 2, mint);
      g.setLineDash([]);
      diamond(x, y, 6, mint);
    } else {
      arc(r, shape.thickness + 3, shadow);
      arc(r, shape.thickness, "#8375cd");
      arc(r, 2, "#ede8ff");
    }
  } else if (shape.kind === "seal") {
    if (warning) {
      rect(x - r, y - r, r * 2, r * 2, "#a8754a38");
      g.strokeStyle = gold;
      g.setLineDash([5, 5]);
      g.strokeRect(Math.round(x - r), Math.round(y - r), r * 2, r * 2);
      g.setLineDash([]);
      diamond(x, y, 4 + 2 * pulse, gold);
    } else {
      rect(x - r, y - r, r * 2, r * 2, "#b64653");
      rect(x - r + 3, y - r + 3, r * 2 - 6, r * 2 - 6, flame);
      diamond(x, y, r * 0.67, "#c04a55");
      diamond(x, y, r * 0.38, paper);
    }
  } else if (warning) {
    g.setLineDash([3, 9]);
    g.strokeStyle = "#ffc77e9e";
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x, bottom);
    g.stroke();
    g.setLineDash([]);
    diamond(x, y, 8, gold);
  } else {
    diamond(x, y, r + 2, shadow);
    diamond(x, y, r, flame);
    diamond(x, y, r * 0.48, paper);
  }
}

export function patternFrame(pattern: Pattern, width: number, duel: boolean) {
  if (pattern.stage === "rest" || pattern.completed) return;
  const fieldCount = duel ? 2 : 1;
  for (let side = 0; side < fieldCount; side++) {
    g.save();
    g.translate(side * width, 0);
    g.beginPath();
    g.rect(2, top, width - 4, bottom - top);
    g.clip();
    for (const shape of pattern.shapes)
      sigil(shape, pattern.stage === "warning", pattern.progress);
    g.restore();
  }
}

export function drawArenaBorder(duel: boolean) {
  for (const x of duel ? [0, 480] : [0]) {
    const w = duel ? 480 : 960;
    g.strokeStyle = "#988ca8";
    g.lineWidth = 2;
    g.strokeRect(x + 2, top, w - 4, bottom - top);
    for (const cx of [x + 2, x + w - 16])
      for (const cy of [top, bottom - 3]) rect(cx, cy, 14, 3, gold);
  }
}

export function drawFighterStatus(
  p: { x: number; y: number; hp: number; shield: number; revive: number },
  i: number,
  t: number,
) {
  const { x, y } = p;
  if (p.hp <= 0) {
    rect(x - 16, y - 25, 32, 6, shadow);
    rect(x - 15, y - 24, Math.round(30 * Math.min(1, p.revive)), 4, mint);
    rect(x - 3, y - 37, 6, 14, paper);
    rect(x - 7, y - 33, 14, 6, paper);
  } else {
    if (p.shield > 0) {
      const r = 18 + Math.floor(Math.sin(t * 11) * 2);
      g.lineWidth = 2;
      g.strokeStyle = i === 0 ? mint : gold;
      g.setLineDash([6, 4]);
      g.strokeRect(x - r, y - r - 5, r * 2, r * 2);
      g.setLineDash([]);
    }
    // The bright center marks the point used for projectile collisions.
    rect(x - 4, y - 4, 8, 8, shadow);
    rect(x - 2, y - 2, 4, 4, paper);
  }
}
