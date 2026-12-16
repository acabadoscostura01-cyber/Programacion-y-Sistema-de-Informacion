const $ = id => document.getElementById(id);
const musica = $('musica'), sonido = $('sonido');

/* ---------- música y apertura ---------- */
const tocar = () => musica.play().catch(() => {});
musica.onplay = () => sonido.classList.add('sonando');
musica.onpause = () => sonido.classList.remove('sonando');
sonido.onclick = () => musica.paused ? tocar() : musica.pause();

/* ---------- tarjeta: ajustar al tamaño de pantalla y pasar páginas ---------- */
const cartas = [...document.querySelectorAll('.carta')], mazo = $('mazo');
let actual = 0;

function escalar() {
  const k = Math.min((innerWidth - 16) / 420, (innerHeight - 84) / 750, 1.25);
  mazo.style.scale = k;
}
addEventListener('resize', escalar); escalar();

function ir(n) {
  if (n < 0 || n >= cartas.length || document.body.classList.contains('cerrado')) return;
  actual = n;
  cartas.forEach((c, i) => {
    c.classList.toggle('pasada', i < n);
    c.classList.toggle('visible', i === n);
    c.inert = i !== n;
  });
  [...$('puntos').children].forEach((p, i) => p.classList.toggle('activo', i === n));
  $('antes').disabled = n === 0;
  $('despues').disabled = n === cartas.length - 1;
  fuegos(2);
}
cartas.forEach((c, i) => {
  c.style.zIndex = cartas.length - i;
  c.inert = i > 0;
  const punto = document.createElement('i');
  punto.onclick = () => ir(i);
  if (i === 0) punto.className = 'activo';
  $('puntos').append(punto);
});

$('abrir').onclick = () => {
  document.body.classList.remove('cerrado');
  musica.volume = 0.7;
  tocar();
  fuegos(6);
  setTimeout(() => ir(1), 900);
};
$('antes').onclick = () => ir(actual - 1);
$('despues').onclick = () => ir(actual + 1);
addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') ir(actual + 1);
  if (e.key === 'ArrowLeft') ir(actual - 1);
});
let inicioX = null;
addEventListener('touchstart', e => inicioX = e.touches[0].clientX, { passive: true });
addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - inicioX;
  if (Math.abs(dx) > 50) ir(actual + (dx < 0 ? 1 : -1));
});
document.querySelectorAll('#lista li').forEach((li, i) => li.style.transitionDelay = .5 + i * 0.14 + 's');

/* ---------- adornos dorados de cada tarjeta ---------- */
const esquina = '<svg class="esq" viewBox="0 0 100 100"><path d="M4 96V26Q4 4 26 4h70M12 70V30q0-18 18-18h40M12 40c30 6 34-22 16-20s-6 28 26 8M40 12c6 30-22 34-20 16s28-6 8 26"/></svg>';
const hojas = [...Array(9)].map((_, i) => `<ellipse cx="${18 + i * 13}" cy="${22 + i * i * 1.1 + (i % 2 ? 13 : -9)}" rx="11" ry="4.5" transform="rotate(${i % 2 ? 58 : -12} ${18 + i * 13} ${22 + i * i * 1.1 + (i % 2 ? 13 : -9)})"/>`).join('');
const laurel = `<svg class="laurel" viewBox="0 0 150 120"><path d="M8 18Q80 30 132 98" fill="none"/>${hojas}</svg>`;
const cinta = '<svg class="liston" viewBox="0 0 420 750" preserveAspectRatio="none"><path d="M-10 90C60 160-20 260 30 360S0 520 20 600"/><path d="M430 130C370 220 450 300 395 420s30 200-5 300"/></svg>';
cartas.forEach(c => c.insertAdjacentHTML('afterbegin', cinta + laurel + laurel + esquina.repeat(4)));

/* ---------- cuenta regresiva ---------- */
const fecha = new Date('2026-12-18T10:00:00-05:00');
function contar() {
  const t = Math.max(0, fecha - Date.now()) / 1000;
  $('d').textContent = Math.floor(t / 86400);
  $('h').textContent = Math.floor(t / 3600) % 24;
  $('m').textContent = Math.floor(t / 60) % 60;
  $('s').textContent = Math.floor(t) % 60;
}
contar(); setInterval(contar, 1000);

/* ---------- confeti, destellos y fuegos artificiales ---------- */
const lienzo = $('efectos'), ctx = lienzo.getContext('2d');
const colores = ['#fbe7a1', '#d4a838', '#fff8e7', '#b8862b', '#c2304f'];
const azar = (a, b) => a + Math.random() * (b - a);
const color = () => colores[Math.floor(Math.random() * colores.length)];
function ajustar() { lienzo.width = innerWidth; lienzo.height = innerHeight; }
addEventListener('resize', ajustar); ajustar();

const confeti = Array.from({ length: 70 }, () => ({
  x: azar(0, innerWidth), y: azar(-innerHeight, innerHeight), v: azar(.6, 2), g: azar(0, 6), t: azar(4, 9), c: color()
}));
let chispas = [];

function fuegos(n) {
  for (let k = 0; k < n; k++) setTimeout(() => {
    const x = azar(.05, .95) * innerWidth, y = azar(.1, .55) * innerHeight, c = color();
    for (let i = 0; i < 50; i++) {
      const a = i / 50 * Math.PI * 2, v = azar(1, 5);
      chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, c });
    }
  }, k * 320);
}
setInterval(() => { if (!document.hidden) fuegos(1); }, 4500);

(function dibujar() {
  ctx.clearRect(0, 0, lienzo.width, lienzo.height);
  confeti.forEach(p => {
    p.y += p.v; p.g += .04; p.x += Math.sin(p.g) * .8;
    if (p.y > innerHeight) { p.y = -10; p.x = azar(0, innerWidth); }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.g);
    ctx.fillStyle = p.c; ctx.fillRect(-p.t / 2, -p.t / 4, p.t, p.t / 2 * Math.abs(Math.cos(p.g * 2)) + 1);
    ctx.restore();
  });
  chispas = chispas.filter(p => p.vida > 0);
  chispas.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += .05; p.vida -= .014;
    ctx.globalAlpha = Math.max(0, p.vida); ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, 7); ctx.fill();
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(dibujar);
})();
