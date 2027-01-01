// Faint DNA helix behind the page. It turns as you scroll.
// Right-handed, 10.5 base pairs per turn, with a wide and a narrow groove.
// The base pairs spell MARTINTSUI, one codon per letter (U = selenocysteine):
//   M   A   R   T   I   N   T   S   U   I
const SEQUENCE = "ATGGCTCGTACTATTAACACTAGCTGAATT";
const PAIR = { A: "T", T: "A", G: "C", C: "G" };
const COLOR = { A: "#9fd8a4", T: "#f2a6a0", G: "#f3d48a", C: "#9cc9f5" };
const STRAND = "#cfe6fb";
const STEP = (2 * Math.PI) / 10.5; // turn per base pair
const GROOVE = 2.4; // angle between the two strands

const canvas = document.createElement("canvas");
canvas.className = "helix";
canvas.setAttribute("aria-hidden", "true");
document.body.append(canvas);
const ctx = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)");

let w, h, x0, radius, rise, strength;
let turn = 0;    // current rotation
let drawn = 1;   // 0 to 1, for the draw-in on the first page of a visit
let frame = 0;

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  w = innerWidth;
  h = innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const margin = (w - 1040) / 2; // empty space beside the text
  radius = Math.max(30, Math.min(78, margin * 0.36));
  x0 = w - Math.max(radius + 12, margin / 2);
  rise = radius * 0.34; // height per base pair
  strength = w < 720 ? 0.28 : 0.55; // overall brightness: phones, computers
  request();
}

function draw() {
  ctx.clearRect(0, 0, w, h);
  const point = (y, offset) => {
    const t = -(y / rise) * STEP + turn + offset;
    return { x: x0 + radius * Math.sin(t), z: Math.cos(t) };
  };
  const fade = (z) => (0.17 + 0.13 * z) * strength; // nearer is brighter
  const end = (h + 40) * drawn;

  ctx.lineCap = "round";
  for (let i = 0; i * rise < end; i++) {
    const y = i * rise;
    const a = point(y, 0);
    const b = point(y, GROOVE);
    const mid = (a.x + b.x) / 2;
    const base = SEQUENCE[i % SEQUENCE.length];
    ctx.lineWidth = radius * 0.06;
    for (const [p, letter] of [[a, base], [b, PAIR[base]]]) {
      ctx.globalAlpha = Math.min(1, fade((p.z + (a.z + b.z) / 2) / 2) * 1.5);
      ctx.strokeStyle = COLOR[letter];
      ctx.beginPath();
      ctx.moveTo(p.x, y);
      ctx.lineTo(mid, y);
      ctx.stroke();
    }
  }
  ctx.lineCap = "butt";
  ctx.strokeStyle = STRAND;
  for (const offset of [0, GROOVE]) {
    for (let y = -6; y < end; y += 6) {
      const p = point(y, offset);
      const q = point(y + 6, offset);
      ctx.globalAlpha = fade(p.z) * 1.25;
      ctx.lineWidth = radius * (0.1 + 0.035 * p.z);
      ctx.beginPath();
      ctx.moveTo(p.x, y);
      ctx.lineTo(q.x, y + 6);
      ctx.stroke();
    }
  }
}

function tick() {
  frame = 0;
  const target = still.matches ? 0 : scrollY * 0.0045;
  if (still.matches) drawn = 1;
  turn += (target - turn) * 0.14; // glide to a stop
  drawn = Math.min(1, drawn + 0.014);
  const moving = Math.abs(target - turn) > 0.002 || drawn < 1;
  if (!moving) turn = target;
  draw();
  if (moving) request();
}
function request() { if (!frame) frame = requestAnimationFrame(tick); }

try {
  if (!sessionStorage.helix) drawn = 0;
  sessionStorage.helix = "1";
} catch { /* storage is blocked: skip the draw-in */ }
addEventListener("resize", resize);
addEventListener("scroll", request, { passive: true });
still.addEventListener("change", request);
resize();
