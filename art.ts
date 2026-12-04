export const canvas = document.querySelector("canvas")!;
export const g = canvas.getContext("2d")!;
export function rect(x: number, y: number, w: number, h: number, c: string) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}
export function station(t: number, area: number) {
  const shade = g.createLinearGradient(0, 0, 0, 540);
  shade.addColorStop(0, "#132236");
  shade.addColorStop(0.62, "#526168");
  shade.addColorStop(1, "#192536");
  g.fillStyle = shade;
  g.fillRect(0, 0, 960, 540);
  rect(660, 62, 48, 44, "#e1cfa0");
  for (let i = 0; i < 42; i++) {
    const h = (i * 47) % 108;
    rect(i * 26, 240 - h, 24, h, "#28394a");
    if (i % 3 === 0) rect(i * 26 + 9, 251 - h, 4, 5, "#a69070");
  }
  for (let i = 0; i < 7; i++) {
    const x = i * 155 - 20;
    rect(x, 219, 151, 105, "#233d49");
    rect(x, 225, 150, 4, "#d59e69");
    for (let j = 0; j < 4; j++) {
      rect(x + 8 + j * 34, 241, 26, 36, "#a38669");
      rect(x + 10 + j * 34, 244, 22, 29, "#e6bc83");
    }
    rect(x, 305, 150, 6, "#b77c59");
  }
  rect(0, 336, 960, 204, "#36404c");
  for (let i = 0; i < 12; i++) rect(0, 340 + i * i * 1.55, 960, 2, "#293442");
  for (let i = 0; i < 8; i++) {
    let x = i * 151;
    rect(x, 0, 14, 350, "#162535");
    rect(x + 11, 0, 3, 350, "#606265");
    rect(x - 6, 332, 27, 20, "#1c2936");
    rect(x + 52, 0, 3, 61, "#25313c");
    rect(x + 35, 59, 38, 6, "#ffda92");
  }
  rect(0, 10, 960, 15, "#172536");
  rect(0, 31, 960, 5, "#46545a");
  rect(0, 352, 960, 6, "#dbad6f");
  for (let x = 0; x < 960; x += 18) rect(x, 363, 10, 3, "#a18d70");
  rect(615, 100, 240, 55, "#172731");
  rect(621, 106, 228, 2, "#d0a773");
  g.fillStyle = "#f1cd94";
  g.font = "bold 20px monospace";
  g.fillText(
    ["01   BILHETERIA", "02   ARQUIVO", "03   EMBARQUE"][area],
    633,
    136,
  );
  for (let i = 0; i < 30; i++)
    rect(
      (i * 83 + t * (4 + (i % 5))) % 960,
      60 + ((i * 43) % 245),
      2,
      2,
      "#8a8a80",
    );
}
export function person(x: number, y: number, i: number, down = false) {
  const c = ["#67e7d2", "#ff9b8e", "#e5bc76"][i];
  rect(x - 10, y + 8, 21, 4, "#1c2733");
  if (down) {
    rect(x - 9, y, 18, 6, c);
    return;
  }
  rect(x - 6, y - 18, 12, 11, "#eac39b");
  rect(x - 7, y - 20, 14, 5, "#283140");
  rect(x - 8, y - 7, 16, 12, c);
  rect(x - 7, y + 5, 5, 6, "#182432");
  rect(x + 3, y + 5, 5, 6, "#182432");
}
