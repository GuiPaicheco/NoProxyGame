import test from "node:test";
import assert from "node:assert/strict";
import { patternAt, touches } from "../patterns.ts";

test("each motif gives a warning, active interval and recovery", () => {
  for (const level of [1, 5, 12, 250]) {
    const stages = new Set(),
      motifs = new Set();
    for (let t = 0; t < 16; t += 0.08) {
      const p = patternAt(23, level, 0, t, 960, false);
      if (p.completed) break;
      motifs.add(p.label);
      stages.add(p.stage);
    }
    assert.equal(patternAt(23, level, 0, 0, 960, false).stage, "warning");
    assert.equal(motifs.size, 3);
    assert.equal(stages.size, 3);
    assert.equal(patternAt(23, level, 0, 16, 960, false).completed, true);
  }
});

test("hit regions preserve hollow centers, diamond corners, and square edges", () => {
  const ring = { kind: "ring", x: 100, y: 100, radius: 50, thickness: 8 };
  const shard = { kind: "shard", x: 100, y: 100, radius: 15 };
  const seal = { kind: "seal", x: 100, y: 100, radius: 22 };
  assert.equal(touches(ring, 100, 100), false);
  assert.equal(touches(ring, 150, 100), true);
  assert.equal(touches(ring, 159, 100), false);
  assert.equal(touches(shard, 110, 110), false);
  assert.equal(touches(shard, 110, 109), true);
  assert.equal(touches(seal, 124, 125), true);
  assert.equal(touches(seal, 127, 103), false);
});

test("late waves retain the speed cap and vary their layouts", () => {
  const peak = patternAt(87, 12, 2, 1, 480, true);
  assert.deepEqual(patternAt(87, 1600, 2, 1, 480, true), peak);
  assert.notDeepEqual(patternAt(88, 1600, 2, 1, 480, true).shapes, peak.shapes);
  assert.ok(
    peak.shapes.length > patternAt(87, 12, 2, 1, 480, false).shapes.length,
  );
});

// Search the floor for a damage-free route from spawn to the end of the wave.
// Use cardinal moves at 120 pixels/second, well below the game's 225, testing
// the entire journey between grid points at 60 Hz to catch closed escape gaps.
function canSurvive(width, level, seed) {
  const cell = 18,
    dt = 0.15,
    columns = Math.floor((width - 28) / cell),
    rows = 15;
  const coords = (id) => [
    16 + (id % columns) * cell,
    230 + Math.floor(id / columns) * cell,
  ];
  let reachable = new Set([columns * 7 + Math.floor(columns / 2)]);
  for (let step = 0; step < 110; step++) {
    const frames = Array.from({ length: 9 }, (_, i) =>
      patternAt(seed, level, 2, (step + (i + 1) / 9) * dt, width, true),
    );
    if (frames.at(-1).completed) return true;
    const next = new Set();
    for (const cellId of reachable) {
      const [x, y] = coords(cellId);
      for (const offset of [0, -1, 1, -columns, columns]) {
        const id = cellId + offset;
        if (id < 0 || id >= columns * rows || next.has(id)) continue;
        const [nextX, nextY] = coords(id);
        if (Math.abs(nextX - x) > cell) continue;
        const clear = frames.every((frame, i) => {
          const ratio = (i + 1) / frames.length;
          return (
            frame.stage !== "active" ||
            !frame.shapes.some((s) =>
              touches(s, x + (nextX - x) * ratio, y + (nextY - y) * ratio),
            )
          );
        });
        if (clear) next.add(id);
      }
    }
    if (!next.size) return false;
    reachable = next;
  }
  return false;
}
test("there is a reachable safe route at both arena sizes, including maximum difficulty", () => {
  for (const width of [480, 960])
    for (const level of [1, 12, 100])
      for (const seed of [2, 4, 71, 942]) {
        assert.ok(
          canSurvive(width, level, seed),
          `width ${width}, level ${level}, seed ${seed}`,
        );
      }
});
