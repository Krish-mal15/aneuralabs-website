// Home: an illustrative bioelectric trace, drifting slowly from right to left. Not recorded data.
const canvas = document.querySelector('.trace canvas'), ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const SPEED = 7, STEP = .75; // CSS pixels per second, CSS pixels per sample
// Repeatable pseudo-random number in [-1,1) for an integer, so the line keeps its shape as it moves.
const hash = n => {
  n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n = Math.imul(n ^ n >>> 13, 0xc2b2ae35);
  return ((n ^ n >>> 16) >>> 0) / 2147483648 - 1;
};
// Smooth random curve through one value every `span` pixels.
const wave = (x, span, seed) => {
  const i = Math.floor(x / span), t = x / span - i, at = k => hash(i + k + seed);
  const a = at(-1), b = at(0), c = at(1), d = at(2);
  return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
};
const bell = (x, w) => Math.exp(-((x / w) ** 2));
// Occasional events, one candidate per CELL pixels at an uneven position. Some cells stay empty.
const CELL = 170;
const events = x => {
  let sum = 0;
  for (let n = Math.floor(x / CELL) - 1, end = n + 2; n <= end; n++) {
    const u = k => (hash(n * 6 + k + 40009) + 1) / 2, d = x - (n + .1 + .8 * u(0)) * CELL, size = .6 + .4 * u(1), kind = u(2);
    if (kind < .3) sum += size * (.95 * bell(d, 3.2) - .6 * bell(d - 8, 4.5) - .2 * bell(d + 8, 5)); // sharp spike
    else if (kind < .5) sum += size * .85 * bell(d, 14 + 30 * u(3)) * wave(x, 3.6 + 1.6 * u(4), 7001 + n); // uneven flurry
    else if (kind < .72) sum += size * .55 * bell(d, 34) * Math.sin(d * .11 + 6 * u(3));                 // slow swell
  }
  return sum;
};
// A level line of fine activity whose strength varies but never stops, with the events on top.
const signal = x => {
  const activity = .5 + .42 * wave(x, 95, 9001);
  return .07 * wave(x, 90, 101) + activity * (.42 * wave(x, 8, 3301) + .2 * wave(x, 3.4, 6007)) + events(x);
};
let width = 0, height = 0;
function draw(offset) {
  ctx.clearRect(0, 0, width, height);
  ctx.beginPath();
  const first = Math.floor(offset / STEP), count = Math.ceil(width / STEP) + 2;
  for (let i = first; i < first + count; i++) ctx.lineTo(i * STEP - offset, height / 2 - signal(i * STEP) * Math.min(height * .5, 58));
  ctx.stroke();
}
const from = performance.now(), offset = () => still.matches ? 0 : (performance.now() - from) / 1000 * SPEED;
new ResizeObserver(() => {
  const ratio = Math.min(devicePixelRatio, 2);
  width = canvas.clientWidth; height = canvas.clientHeight;
  canvas.width = width * ratio; canvas.height = height * ratio;
  ctx.scale(ratio, ratio); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.1; ctx.lineJoin = 'round';
  draw(offset());
}).observe(canvas.parentElement);
(function tick() { requestAnimationFrame(tick); if (!still.matches) draw(offset()); })();
