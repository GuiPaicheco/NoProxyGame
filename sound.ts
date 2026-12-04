let context: AudioContext | undefined;
let muted = false;
try {
  muted = localStorage.getItem("estacao.silencio") === "1";
} catch {}
let next = 0,
  step = 0;
function label() {
  const b = document.querySelector<HTMLButtonElement>("#music");
  if (b) {
    b.textContent = muted ? "♪　Som desligado" : "♫　Som ligado";
    b.setAttribute("aria-pressed", String(!muted));
  }
}
function note(
  f: number,
  when: number,
  length: number,
  gain: number,
  type: OscillatorType,
) {
  if (!context || muted) return;
  const osc = context.createOscillator(),
    volume = context.createGain();
  osc.type = type;
  osc.frequency.value = f;
  volume.gain.setValueAtTime(0.0001, when);
  volume.gain.exponentialRampToValueAtTime(gain, when + 0.018);
  volume.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(volume);
  volume.connect(context.destination);
  osc.start(when);
  osc.stop(when + length + 0.01);
}
export function sound(f: number) {
  try {
    context ??= new AudioContext();
    if (!muted) {
      if (context.state === "suspended") void context.resume().catch(() => {});
      note(f, context.currentTime, 0.13, 0.045, "sine");
    }
  } catch {}
}
export function toggleMusic() {
  muted = !muted;
  try {
    localStorage.setItem("estacao.silencio", muted ? "1" : "0");
  } catch {}
  label();
  if (!muted) sound(493.88);
}
export function updateMusic(battle: boolean, paused: boolean) {
  if (!context || muted || paused || context.state !== "running") return;
  const now = context.currentTime;
  if (now < next) return;
  const roots = [146.83, 116.54, 174.61, 130.81],
    root = roots[Math.floor(step / 8) % 4];
  const arp = battle
    ? [1, 1.5, 2, 1.2, 1, 1.5, 2.4, 1.5]
    : [2, 0, 3, 2.4, 0, 1.5, 0, 1.2];
  if (arp[step % 8])
    note(
      root * arp[step % 8],
      now,
      battle ? 0.17 : 0.62,
      battle ? 0.024 : 0.015,
      "triangle",
    );
  if (step % 4 === 0)
    note(root * (battle ? 0.5 : 1), now, battle ? 0.27 : 0.8, 0.018, "sine");
  next = now + (battle ? 0.205 : 0.38);
  step++;
}
label();
