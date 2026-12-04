export type Shape =
  | { kind: "seal"; x: number; y: number; radius: number }
  | { kind: "shard"; x: number; y: number; radius: number }
  | { kind: "ring"; x: number; y: number; radius: number; thickness: number };

export type Pattern = {
  shapes: Shape[];
  label: string;
  progress: number;
  stage: "warning" | "active" | "rest";
  completed: boolean;
};

export const top = 219;
export const bottom = 516;
const hitRadius = 4;

function fraction(n: number) {
  const k = Math.sin(n * 37.13 + 73.311) * 43758.545;
  return k - Math.floor(k);
}

// Generate in local arena coordinates. The two halves of a duel share this exact schedule.
export function patternAt(
  seed: number,
  level: number,
  motif: number,
  elapsed: number,
  width: number,
  secondPhase: boolean,
): Pattern {
  const difficulty = Math.max(0, Math.min(11, level - 1));
  const warning = 1.03 - difficulty * 0.021;
  const active = 1.42 - difficulty * 0.017;
  const rest = 0.37;
  const cycle = warning + active + rest;
  const beat = Math.floor(elapsed / cycle);
  const phaseTime = elapsed - beat * cycle;
  const stage =
    phaseTime < warning
      ? "warning"
      : phaseTime < warning + active
        ? "active"
        : "rest";
  const progress = Math.max(0, Math.min(1, (phaseTime - warning) / active));
  const number = seed + beat * 109;
  const kind = (motif + beat) % 3;
  const shapes: Shape[] = [];
  if (kind === 0) {
    // Luminous wax seals form a staggered grid with traversable paths between rows.
    const spacing = difficulty > 5 ? 110 : 130;
    const phaseX = fraction(number) * spacing;
    const phaseY = fraction(number + 1) * 58;
    for (let row = -1; row < 4; row++) {
      for (
        let x = -spacing + phaseX + ((row % 2) * spacing) / 2;
        x < width + spacing;
        x += spacing
      ) {
        shapes.push({
          kind: "seal",
          x,
          y: top + 35 + row * 103 + phaseY,
          radius: 23 + difficulty * 0.7,
        });
      }
    }
  } else if (kind === 1) {
    // Each rune passes vertically through the whole arena. Dashed lines reveal the lanes first.
    const spacing = difficulty > 5 ? 86 : 108;
    let lane = 0;
    for (let x = 15 + fraction(number) * 63; x < width + 20; x += spacing) {
      const reverse = (lane++ + beat) % 2 === 0;
      const y = top + (bottom - top) * (reverse ? 1 - progress : progress);
      shapes.push({ kind: "shard", x, y, radius: 12 + difficulty * 0.3 });
    }
  } else {
    // Breaking bells send annular waves through the floor. The hollow center is safe.
    const spacing = width > 600 ? 280 : 245;
    const phaseX = fraction(number) * 80;
    for (let x = 50 + phaseX; x < width; x += spacing) {
      const y = top + 56 + fraction(number + Math.floor(x)) * 176;
      shapes.push({
        kind: "ring",
        x,
        y,
        radius: 10 + progress * (115 + difficulty * 2),
        thickness: 9,
      });
    }
  }
  if (secondPhase && kind !== 1) {
    const y = top + (0.16 + fraction(number + 370) * 0.68) * (bottom - top);
    for (let x = 30; x < width; x += 180)
      shapes.push({
        kind: "shard",
        x,
        y: y + (progress - 0.5) * 140,
        radius: 11,
      });
  }
  return {
    shapes,
    label: ["Selos de cinza", "Chuva de runas", "Sinos do retorno"][kind],
    progress: stage === "warning" ? phaseTime / warning : progress,
    stage,
    completed: beat >= 5,
  };
}

export function touches(shape: Shape, x: number, y: number) {
  const dx = x - shape.x,
    dy = y - shape.y;
  if (shape.kind === "ring")
    return (
      Math.abs(Math.hypot(dx, dy) - shape.radius) <=
      shape.thickness / 2 + hitRadius
    );
  if (shape.kind === "shard")
    return Math.abs(dx) + Math.abs(dy) <= shape.radius + hitRadius;
  return Math.max(Math.abs(dx), Math.abs(dy)) <= shape.radius + hitRadius;
}
