import { g, rect } from "./art";
export const rituals = [
  {
    title: "A fechadura de Sarga",
    hint: "Luz e Nico, ocupem as marcas de seus nomes para acender a fechadura.",
    marks: [
      [258, 432],
      [702, 432],
    ],
  },
  {
    title: "As duas margens",
    hint: "Unam as duas metades da data. Luz no selo de cima e Nico no de baixo.",
    marks: [
      [480, 393],
      [480, 492],
    ],
  },
  {
    title: "O último acorde",
    hint: "Troquem de lado e sustentem juntos a nota que Aren esperou tantos anos.",
    marks: [
      [675, 442],
      [285, 442],
    ],
  },
];
const colors = ["#80f9e0", "#ffba7d"];
type Position = { x: number; y: number };
export function onRune(p: Position, mark: number[]) {
  return Math.hypot(p.x - mark[0], p.y - mark[1]) <= 32;
}
export function drawRunes(
  area: number,
  players: Position[],
  charge: number,
  t: number,
) {
  const { marks } = rituals[area];
  g.save();
  g.textAlign = "center";
  g.font = "bold 14px monospace";
  for (const [i, [x, y]] of marks.entries()) {
    const lit = onRune(players[i], marks[i]);
    g.strokeStyle = colors[i];
    g.fillStyle = lit ? "#27374aee" : "#211a32cf";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x - 36, y);
    g.lineTo(x, y - 18);
    g.lineTo(x + 36, y);
    g.lineTo(x, y + 18);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = colors[i];
    g.fillText(i === 0 ? "J1 · Luz" : "J2 · Nico", x, y + 35);
    for (let k = 0; k < 4; k++) {
      const dx = Math.cos(t + (k * Math.PI) / 2) * 27,
        dy = Math.sin(t + (k * Math.PI) / 2) * 12;
      rect(x + dx, y + dy, 4, 3, colors[i]);
    }
  }
  if (charge > 0) {
    g.strokeStyle = "#fcdf94";
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(marks[0][0], marks[0][1]);
    g.lineTo(marks[1][0], marks[1][1]);
    g.stroke();
  }
  g.restore();
}
