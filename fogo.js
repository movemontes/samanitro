// Fogo do SamaNitro: a mesma simulacao de ar e calor do plugin, rodando fora da pagina principal.
const NX = 178, NY = 190, N = NX * NY, cel = 2.6, cx = 230, cy = 352, raio = 88;
const novo = () => new Float32Array(N);
let u = novo(), v = novo(), u2 = novo(), v2 = novo(), t = novo(), t2 = novo();
const p = novo(), dv = novo(), w = novo(), gas = novo(), frio = novo(), solido = new Uint8Array(N);
const lim = (x, a, b) => x < a ? a : x > b ? b : x, suave = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
let tempo = 0, piloto = 0, voltas = 14, semente = 12345;
const acaso = () => { semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0; return (semente >>> 8) / 16777216; };
const h2 = (x, y) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 0xffffff) / 16777216; };
function ruido(x, y) { const a = Math.floor(x), b = Math.floor(y); let f = x - a, g = y - b; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (h2(a, b) * (1 - f) + h2(a + 1, b) * f) * (1 - g) + (h2(a, b + 1) * (1 - f) + h2(a + 1, b + 1) * f) * g; }
function pega(q, x, y) { x = lim(x, 0, NX - 1.001); y = lim(y, 0, NY - 1.001); const a = x | 0, b = y | 0, f = x - a, g = y - b, i = b * NX + a; return (q[i] * (1 - f) + q[i + 1] * f) * (1 - g) + (q[i + NX] * (1 - f) + q[i + NX + 1] * f) * g; }
for (let y = 0; y < NY; ++y) for (let x = 0; x < NX; ++x) {
  const d = Math.hypot(x * cel - cx, y * cel - cy), i = y * NX + x;
  frio[i] = 1 + 5 * suave((y * cel - cy + raio * .65) / (raio * .5)) * suave((d - raio - 5) / 14) + 7 * suave((58 - Math.min(x * cel, (NX - 1 - x) * cel)) / 50);
  solido[i] = d < raio - 2 ? 1 : 0;
}
function alisa(q, quanto) {
  for (let y = 1; y < NY - 1; ++y) for (let i = y * NX + 1, f = i + NX - 2; i < f; ++i) w[i] = .25 * (q[i - 1] + q[i + 1] + q[i - NX] + q[i + NX]) - q[i];
  for (let y = 1; y < NY - 1; ++y) for (let i = y * NX + 1, f = i + NX - 2; i < f; ++i) if (!solido[i]) q[i] += quanto * w[i];
}
function projeta() {
  for (let i = 0; i < N; ++i) if (solido[i]) u[i] = v[i] = 0;
  for (let y = 1; y < NY - 1; ++y) for (let i = y * NX + 1, f = i + NX - 2; i < f; ++i) { dv[i] = .5 * (u[i + 1] - u[i - 1] + v[i + NX] - v[i - NX]) - gas[i] * 11; gas[i] = 0; }
  for (let k = 0; k < voltas; ++k) for (let c = 0; c < 2; ++c) for (let y = 1; y < NY - 1; ++y) for (let x = 1 + ((y + c) & 1); x < NX - 1; x += 2) { const i = y * NX + x; p[i] += 1.7 * (.25 * (p[i - 1] + p[i + 1] + p[i - NX] + p[i + NX] - dv[i]) - p[i]); }
  for (let y = 1; y < NY - 1; ++y) for (let i = y * NX + 1, f = i + NX - 2; i < f; ++i) { u[i] -= .5 * (p[i + 1] - p[i - 1]); v[i] -= .5 * (p[i + NX] - p[i - NX]); }
  for (let x = 0; x < NX; ++x) { const b = (NY - 1) * NX + x; u[x] = u[x + NX]; v[x] = v[x + NX]; u[b] = u[b - NX]; v[b] = v[b - NX]; }
  for (let y = 0; y < NY; ++y) { const a = y * NX, b = a + NX - 1; u[a] = u[a + 1]; v[a] = v[a + 1]; u[b] = u[b - 1]; v[b] = v[b - 1]; }
}
function passo(dt, F, pulso) {
  tempo += dt; const T = tempo, raj = ruido(T * .9, 3), raj2 = ruido(T * 2.6, 8), vento = (ruido(T * .42, 20) - .5) * 2 + (ruido(T * 1.3, 31) - .5) * .9;
  const empuxo = (170 + 520 * F) * (.72 + .6 * raj) * (1 + .5 * pulso), vidaS = (.17 + .31 * Math.pow(F, .85)) * (.78 + .44 * raj2) * (1 + .35 * pulso);
  for (let y = 1; y < NY - 1; ++y) { const alto = lim((cy / cel - y) / 90, 0, 1), ny = y * .045 + T * 2.6; for (let x = 1; x < NX - 1; ++x) {
    const i = y * NX + x, q = t[i]; if (q < .004) continue; v[i] -= empuxo * q * dt; u[i] += vento * (60 + 100 * F) * alto * q * dt;
    const nx = x * .045, m = dt * Math.min(1, q * 3); u[i] += (ruido(nx, ny) - .5) * (260 + 520 * F) * m; v[i] += (ruido(nx + 50, ny) - .5) * (200 + 300 * F) * m; } }
  for (let y = 1; y < NY - 1; ++y) for (let i = y * NX + 1, f = i + NX - 2; i < f; ++i) w[i] = .5 * (v[i + 1] - v[i - 1] - u[i + NX] + u[i - NX]);
  for (let y = 2; y < NY - 2; ++y) for (let i = y * NX + 2, f = i + NX - 4; i < f; ++i) { const gx = .5 * (Math.abs(w[i + 1]) - Math.abs(w[i - 1])), gy = .5 * (Math.abs(w[i + NX]) - Math.abs(w[i - NX])), m = Math.sqrt(gx * gx + gy * gy) + .5, k = .03 * w[i] * dt * 21 / m; u[i] += gy * k; v[i] -= gx * k; }
  alisa(u, .45); alisa(v, .45); projeta();
  for (let y = 0; y < NY; ++y) for (let x = 0; x < NX; ++x) { const i = y * NX + x, X = x - u[i] * dt, Y = y - v[i] * dt; u2[i] = pega(u, X, Y) * .997; v2[i] = pega(v, X, Y) * .997; t2[i] = pega(t, X, Y); }
  [u, u2] = [u2, u]; [v, v2] = [v2, v]; [t, t2] = [t2, t];
  for (let y = 0; y < NY; ++y) for (let x = 0; x < NX; ++x) { const i = y * NX + x; if (solido[i]) { u[i] = v[i] = 0; t[i] = piloto; continue; } if (t[i] <= 0) continue; t[i] = Math.max(0, t[i] - dt / vidaS * frio[i] * (.55 + .9 * ruido(x * .06, y * .045 + T * 3))); }
  const topo = cy / cel, meio = cx / cel, r0 = raio / cel;
  for (let y = (topo - r0 - 22) | 0; y <= topo + r0 + 5 && y < NY; ++y) for (let x = (meio - r0 - 14) | 0; x <= meio + r0 + 14; ++x) {
    const dx = x - meio, dy = y - topo, d = Math.hypot(dx, dy); if (d < r0 - 1 || d > r0 + 24) continue;
    const i = y * NX + x, a = Math.atan2(dx, -dy), n = .66 * ruido(a * 2.6 + 40, T * 1.7) + .34 * ruido(a * 5.5 + 90, T * 3.4), cima = lim(.5 - .5 * dy / d, 0, 1);
    const grossa = 3.6 + (2 + 13 * F * suave((n - .3) * 2.6) + 5 * pulso) * cima * cima; if (d > r0 + grossa) continue;
    const s = suave((n - .22 + .22 * (1 - cima)) * 2.4) * (.62 + .5 * Math.min(1, F * 3)) + .25 * pulso, dentro = 1 - suave((d - r0) / grossa);
    t[i] = Math.max(t[i], Math.min(1.1, s * 1.15 * Math.sqrt(dentro)) * Math.min(1, F * 14)); gas[i] = s * F * dentro * cima * cima;
    const sopro = (12 + 60 * F) * s * cima * cima; u[i] += dx / d * sopro * dt * 12; v[i] += (dy / d * sopro - (30 + 120 * F) * cima * s) * dt * 12;
  }
  alisa(t, .1);
  for (const f of fag) {
    if (f.vida <= 0) { if (acaso() < dt * (.1 + 2.2 * F * F + pulso * 2)) { const a = (acaso() - .5) * 2.4; f.x = f.ax = meio + Math.sin(a) * (r0 + 6); f.y = f.ay = topo - Math.cos(a) * (r0 + 6); f.vida = 1; f.tam = .7 + acaso() * 1.5; } continue; }
    f.ax = f.x; f.ay = f.y; f.x += (pega(u, f.x, f.y) + (acaso() - .5) * 30) * dt; f.y += (pega(v, f.x, f.y) - 26) * dt; f.vida -= dt * 1.15; if (f.y < 2 || f.x < 2 || f.x > NX - 3) f.vida = 0;
  }
}
const fag = Array.from({ length: 48 }, () => ({ x: 0, y: 0, ax: 0, ay: 0, vida: 0, tam: 0 }));
let media = 0;
onmessage = ({ data: { dt, F, pulso, aceso, quadros = 1 } }) => {
  const t0 = performance.now(); dt = Math.min(dt, .05);
  for (let q = 0; q < quadros; ++q) { piloto += ((aceso ? 1 : 0) - piloto) * Math.min(1, dt * 5); const partes = dt > .018 ? 2 : 1; for (let k = 0; k < partes; ++k) passo(dt / partes, F, pulso); }
  media += ((performance.now() - t0) / quadros - media) * .1; voltas = media > 22 ? 7 : media > 14 ? 10 : 14;       // aparelho lento: menos conta
  const copia = t.slice(), soltas = new Float32Array(fag.flatMap(f => f.vida > 0 ? [f.x, f.y, f.ax, f.ay, f.vida, f.tam] : []));
  postMessage({ t: copia, soltas }, [copia.buffer, soltas.buffer]);
};
