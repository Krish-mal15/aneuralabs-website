// Old links ending in .html show the clean address
if (location.pathname.endsWith('.html'))
  history.replaceState(null, '', location.pathname.replace(/(index)?\.html$/, '') + location.search + location.hash);

// Menu
const menu = document.querySelector('.menu'), nav = document.querySelector('nav');
const setMenu = open => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
  document.body.style.overflow = open ? 'hidden' : '';
};
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
matchMedia('(min-width:861px)').addEventListener('change', () => setMenu(false));

// Plots. Each curve is a function of x in [0,1] returning a height in [0,1].
const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const reps = list => x => .035 + list.reduce((s, [center, peak, width]) => s + peak * bump(x, center, width), 0);
const fall = (top, drop, mid, width) => x => top - drop / (1 + Math.exp(-(x - mid) / width));
const curves = {
  load: { healthy: fall(.9, .42, .78, .13), injured: fall(.86, .72, .42, .12) },
  fatigue: {
    healthy: x => .08 + .26 * x ** .85,
    injured: x => .08 + .74 * (1 - Math.exp(-x * 2.3)) / (1 - Math.exp(-2.3))
  },
  activation: {
    healthy: reps([[.1, .8, .038], [.3, .82, .038], [.5, .79, .038], [.7, .8, .038], [.9, .78, .038]]),
    injured: reps([[.12, .44, .046], [.335, .3, .055], [.52, .47, .04], [.6, .16, .03], [.745, .24, .06], [.925, .36, .042]])
  }
};
const W = 400, H = 328, N = 240;
const path = f => 'M' + Array.from({ length: N + 1 }, (_, i) =>
  (i / N * W).toFixed(1) + ',' + (H - f(i / N) * H).toFixed(1)).join('L');
const draw = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('drawn'); draw.unobserve(e.target); }
}), { threshold: .45 });
document.querySelectorAll('.plot').forEach(el => {
  const c = curves[el.dataset.plot];
  el.insertAdjacentHTML('afterbegin',
    `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${el.dataset.label}">
      <path class="axis" d="M0,0V${H}H${W}"/>
      <g class="lines"><path stroke="#fff" d="${path(c.healthy)}"/><path stroke="#f0862a" d="${path(c.injured)}"/></g></svg>`);
  draw.observe(el);
});
