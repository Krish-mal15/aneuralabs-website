// FYBRE: four rendered layers in a tilted stack. Scrolling moves in on one layer at a time.
const PLACE = [1.62, .60, -.42, -1.42];   // position of each layer along the stack
const AXIS = [-.137, -.2765];             // screen direction of the stack, per unit, in layer widths
// One stop per chapter: position along the stack, brightness of each layer
const STOPS = [
  { at: .10, light: [1, 1, 1, 1] },
  { at: PLACE[0], light: [1, .22, .14, .12] },
  { at: PLACE[1], light: [.16, 1, .18, .12] },
  { at: PLACE[2], light: [.10, .16, 1, .18] },
  { at: PLACE[3], light: [.08, .10, .18, 1] }
];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, f) => a + (b - a) * f;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const teardown = document.querySelector('.teardown'), view = teardown.querySelector('.view');
const device = view.querySelector('.device'), layers = [...device.children];
const chapters = [...document.querySelectorAll('.chapter')], buttons = [...document.querySelectorAll('.parts button')];
let progress = 0, shown = 0, active = -1, frame = 0, last = 0;

function draw() {
  const w = view.clientWidth, h = view.clientHeight;
  const whole = Math.min(h / 1.56, w / 1.2), close = Math.min(h * 1.12, w * 1.12);
  const s = shown * (STOPS.length - 1), i = Math.min(STOPS.length - 2, Math.floor(s));
  // Hold each layer briefly before moving on
  const t = clamp((s - i - .18) / .64), f = t * t * (3 - 2 * t), a = STOPS[i], b = STOPS[i + 1];
  const size = lerp(i ? close : whole, close, f), at = lerp(a.at, b.at, f);
  const spread = i ? 1.5 : lerp(1, 1.5, f); // a little more room between layers up close
  device.style.width = device.style.height = close + 'px';
  device.style.transform = `translate(-50%,-50%) scale(${size / close})`;
  layers.forEach((layer, n) => {
    const d = (PLACE[n] - at) * spread;
    layer.style.transform = `translate(${d * AXIS[0] * 100}%,${d * AXIS[1] * 100}%)`;
    layer.style.filter = `brightness(${lerp(a.light[n], b.light[n], f)})`;
  });
}
function tick(now) {
  const dt = clamp((now - last) / 1000, 0, .1); last = now;
  shown = reduced.matches ? Math.round(progress * 4) / 4 : lerp(shown, progress, 1 - Math.exp(-10 * dt));
  if (Math.abs(shown - progress) < 1e-4) shown = progress;
  draw();
  frame = shown === progress || reduced.matches ? 0 : requestAnimationFrame(tick);
}
function onScroll() {
  progress = clamp(-teardown.getBoundingClientRect().top / Math.max(1, teardown.offsetHeight - innerHeight));
  const i = Math.round(progress * (STOPS.length - 1));
  if (i !== active) {
    active = i;
    chapters.forEach((c, n) => c.classList.toggle('on', n === i));
    buttons.forEach((b, n) => n === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  }
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
}
addEventListener('scroll', onScroll, { passive: true });
new ResizeObserver(() => { draw(); onScroll(); }).observe(view);
onScroll();
buttons.forEach((b, i) => b.addEventListener('click', () => {
  const top = scrollY + teardown.getBoundingClientRect().top;
  scrollTo({ top: top + i / (STOPS.length - 1) * (teardown.offsetHeight - innerHeight) });
}));
