// O painel do SamaNitro na pagina: pecas de verdade em imagem, iluminadas pela chama a cada quadro.
const $ = (s, e = document) => e.querySelector(s), lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const TAB = [[0x1b2cff, 0x18b6ff, 0xe6fbff], [0x5a18ff, 0xc04bff, 0xffe8ff], [0xe0149a, 0xff6bd0, 0xfff0fa], [0xff4a00, 0xffc400, 0xfffbe0], [0x0fdc2a, 0xc8ff1a, 0xffffff]];
const rgb = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
export function cores(v) { const x = lim(v / 50, 0, 3.999), i = x | 0, f = x - i; return [0, 1, 2].map(k => rgb(TAB[i][k]).map((c, j) => c * (1 - f) + rgb(TAB[i + 1][k])[j] * f)); }
const css = (c, a = 1) => `rgba(${c.map(q => Math.round(q * 255)).join()},${a})`, mistura = (a, b, f) => a.map((q, i) => q * (1 - f) + b[i] * f), branco = [1, 1, 1];
const LARG = 760, ALT = 716, NX = 178, NY = 190, CEL = 2.6, BX = 58, BY = 54;

const VS = `#version 300 es
in vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2D; out vec4 o;
uniform sampler2D amb,luz,mist,calor,brilho; uniform vec2 tam; uniform float forte; uniform vec3 fora,meio,miolo; uniform vec2 cheio;
vec3 inv(vec3 v){vec3 t=min(pow(v,vec3(2.2)),vec3(.999)),a=2.51-2.43*t,b=.03-.59*t; return (-b+sqrt(b*b+.56*a*t))/(2.*a);}
float s(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);} float deg(float i,float a,float l){return s((i-a+l)/(2.*l));}
vec4 bs(float f){float g=1.-f;return vec4(g*g*g,3.*f*f*f-6.*f*f+4.,3.*g*g*g-6.*g*g+4.,f*f*f)/6.;}
void main(){
  vec2 uv=vec2(gl_FragCoord.x,tam.y-gl_FragCoord.y)/tam, p=uv*vec2(${LARG}.,${ALT}.);
  vec3 x=inv(texture(amb,uv).rgb)+inv(texture(luz,uv).rgb)*texture(mist,uv).rgb*forte;
  vec3 c=pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));
  vec2 d=p-vec2(380.,352.); float r=length(d), e=tam.x/${LARG}.;
  if(r>115.&&r<129.){ float ang=degrees(atan(abs(d.x),-d.y)), k=(170.-ang)/144.*42.; if(k>0.&&k<42.){ float i=floor(k), f=fract(k), larg=min(f,1.-f)*7.3; float m=clamp((larg-1.4)*e+.5,0.,1.)*clamp((4.8-abs(r-122.))*e+.5,0.,1.);
    float ch=d.x<0.?cheio.x:cheio.y, q=clamp(ch-i,0.,1.); vec3 cor=d.x<0.?vec3(.914,.929,.96):meio; c=mix(c,mix(vec3(0.),cor,q),m*mix(.4,.45+.55*(i+1.)/max(1.,ch),q)); } }
  vec2 f=p-vec2(150.,0.); if(f.x>0.&&f.x<460.&&f.y<490.){
    vec2 g=f/${CEL}; ivec2 gi=ivec2(g); vec4 wx=bs(fract(g.x)), wy=bs(fract(g.y)); float I=0.;
    for(int j=0;j<4;j++){float l=0.;for(int i=0;i<4;i++)l+=wx[i]*texelFetch(calor,clamp(gi+ivec2(i-1,j-1),ivec2(0),ivec2(${NX - 1},${NY - 1})),0).r;I+=wy[j]*l;}
    vec2 b=clamp(f/vec2(460.,490.)*vec2(${BX}.,${BY}.)-.5,vec2(0.),vec2(${BX - 1}.001,${BY - 1}.001)-.01); ivec2 bi=ivec2(b); vec2 bf=fract(b);
    #define B(i,j) texelFetch(brilho,min(bi+ivec2(i,j),ivec2(${BX - 1},${BY - 1})),0).r
    float br=mix(mix(B(0,0),B(1,0),bf.x),mix(B(0,1),B(1,1),bf.x),bf.y), perto=min(min(f.x,460.-f.x)/460.,min(f.y,490.-f.y)/490.);
    float h=min(.42,br*.62)*s(perto*9.), a=deg(I,.085,.022)*s(perto*28.); vec3 q=fora*.42; q=mix(q,fora,deg(I,.20,.03)); q=mix(q,(fora+meio)*.5,deg(I,.36,.035)); q=mix(q,meio,deg(I,.56,.045)); q=mix(q,miolo,deg(I,.88,.06)); q*=.86+.16*min(1.,I*1.3);
    float A=a+h*(1.-a), m=clamp((p.y-65.5)*e,0.,1.)*clamp((r-86.5)*e,0.,1.); c=c*(1.-A*m)+min(vec3(A),q*a+fora*h*(1.-a))*m;
  }
  o=vec4(c,1.);
}`;

const CONTROLES = [      // id, nome, area em pontos, valor inicial, unidade
  { id: 'voz', nome: 'Voz', a: [32, 192, 84, 274], v: .4, un: '%', max: 100, curso: 234 }, { id: 'refrao', nome: 'Refrão', a: [644, 192, 84, 274], v: .3, un: '%', max: 100, curso: 234 },
  { id: 'grave', tira: 'roda', dx: -66, nome: 'Grave', a: [34, 556, 56, 100], v: .5, un: 'dB', curso: 150 }, { id: 'medio', tira: 'roda', dx: 0, nome: 'Médio', a: [100, 556, 56, 100], v: .5, un: 'dB', curso: 150 }, { id: 'agudo', tira: 'roda', dx: 66, nome: 'Agudo', a: [166, 556, 56, 100], v: .5, un: 'dB', curso: 150 },
  { id: 'cola', tira: 'registro', dx: -77, nome: 'Cola', a: [513, 558, 74, 80], v: .5, un: '%', max: 200, curso: 160 }, { id: 'calor', tira: 'registro', dx: 0, nome: 'Calor', a: [590, 558, 74, 80], v: .5, un: '%', max: 200, curso: 160 }, { id: 'abertura', tira: 'registro', dx: 77, nome: 'Abertura', a: [667, 558, 74, 80], v: .5, un: '%', max: 200, curso: 160 },
  { id: 'nitro', nome: 'Nitro', a: [294, 266, 172, 172], v: .5, un: '', max: 200, curso: 260, redondo: true }];

export async function monta(raiz, aoMudar) {
  const tela = $('canvas.pecas', raiz), letras = $('canvas.letras', raiz), base = raiz.dataset.base || 'painel/', parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = tela.getContext('webgl2', { alpha: false, antialias: false }); if (!gl) return null;
  const img = async n => createImageBitmap(await (await fetch(base + n)).blob(), { colorSpaceConversion: 'none' });
  const [meta, amb, luz] = await Promise.all([fetch(base + 'pecas.json').then(r => r.json()), img('amb.webp'), img('luz.webp')]);
  // --- WebGL
  const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(q)); return q; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const U = n => gl.getUniformLocation(pr, n), un = Object.fromEntries(['tam', 'forte', 'fora', 'meio', 'miolo', 'cheio'].map(n => [n, U(n)]));
  const tex = (n, k, filtro) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, filtro); for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE); gl.uniform1i(U(n), k); };
  tex('amb', 0, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, amb); tex('luz', 1, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, luz);
  tex('mist', 2, gl.LINEAR); tex('calor', 3, gl.NEAREST); tex('brilho', 4, gl.NEAREST);
  const dados = (k, fi, w, h, f, d) => { gl.activeTexture(gl.TEXTURE0 + k); gl.texImage2D(gl.TEXTURE_2D, 0, fi, w, h, 0, f, gl.FLOAT, d); };
  // --- pecas
  const folhas = {}, posta = {}, borrao = document.createElement('canvas'), cb = borrao.getContext('2d'), recorte = document.createElement('canvas'), cr = recorte.getContext('2d');
  const poe = (tira, v, dx = 0) => {
    const T = meta.tiras[tira], F = folhas[tira]; if (!F) return false; const k = Math.round(lim(v) * (T.f.length - 1)), ch = tira + dx; if (posta[ch] === k) return false;
    const [x, y] = T.f[k], W = T.w * 2, H = T.h * 2, X = (k % T.c) * W, Y = (k / T.c | 0) * H, ant = posta[ch] === undefined ? null : T.f[posta[ch]]; posta[ch] = k; borrao.width = W; borrao.height = H;
    [amb, luz].forEach((fundo, q) => { gl.activeTexture(gl.TEXTURE0 + q);
      const sobe = (a, b) => gl.texSubImage2D(gl.TEXTURE_2D, 0, a * 2, b * 2, gl.RGB, gl.UNSIGNED_BYTE, borrao); const limpa = (a, b) => { cb.globalCompositeOperation = 'source-over'; cb.drawImage(fundo, a * 2, b * 2, W, H, 0, 0, W, H); };
      if (ant) { limpa(ant[0] + dx, ant[1]); sobe(ant[0] + dx, ant[1]); } limpa(x + dx, y);
      cb.save(); if (tira === 'registro') { cb.beginPath(); cb.arc(W / 2, H / 2, 71, 0, 7); cb.clip(); } 
      if (T.w >= 44 && T.h >= 44 && T.w !== 72) { recorte.width = W; recorte.height = H; cr.drawImage(F, X, Y + q * T.r * H, W, H, 0, 0, W, H); cr.globalCompositeOperation = 'destination-in'; for (const [a, b] of [[W, 0], [0, H]]) { const g = cr.createLinearGradient(0, 0, a, b), f = 12 / (a || b); g.addColorStop(0, '#0000'); g.addColorStop(f, '#000'); g.addColorStop(1 - f, '#000'); g.addColorStop(1, '#0000'); cr.fillStyle = g; cr.fillRect(0, 0, W, H); } cb.drawImage(recorte, 0, 0); }
      else cb.drawImage(F, X, Y + q * T.r * H, W, H, 0, 0, W, H); cb.restore(); sobe(x + dx, y); }); return true;
  };
  // --- estado
  const est = Object.fromEntries(CONTROLES.map(c => [c.id, c.v])), mostra = { ...est }, vivo = {}; let marcha = 0, pos = 0, sem = false, aSem = 0, mesmo = false, aMesmo = 0, segura = true, aSegura = 1, foco = null, pulso = 0, clarao = 0, relogio = 0, chama = new Float32Array(NX * NY), soltas = new Float32Array(0), sujo = true, cheio = [0, 0], forca = 0;
  const texto = c => c.id === 'nitro' ? '' + Math.round(est.nitro * 200) : c.un === '%' ? Math.round(est[c.id] * c.max) + '%' : (v => (v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + ' dB')(Math.round((est[c.id] - .5) * 120) / 10 + 0);
  const muda = (c, v) => { v = lim(v); if (c.id === 'nitro') { pulso = Math.min(1, pulso + Math.abs(v - est.nitro) * 4); if (v >= .998 && est.nitro < .998 && !sem) { pulso = 1.6; if (!parado) clarao = 1; } } est[c.id] = v; const e = c.el; e.setAttribute('aria-valuenow', Math.round(v * 100)); e.setAttribute('aria-valuetext', texto(c)); sujo = true; if (c.id === 'nitro') aoMudar?.(v * 200); };
  const area = (el, [x, y, w, h]) => Object.assign(el.style, { left: x / LARG * 100 + '%', top: y / ALT * 100 + '%', width: w / LARG * 100 + '%', height: h / ALT * 100 + '%' });
  for (const c of CONTROLES) {
    const e = c.el = document.createElement('div'); e.className = 'pega' + (c.redondo ? ' redondo' : ''); area(e, c.a); e.tabIndex = 0; for (const [k, v] of Object.entries({ role: 'slider', 'aria-label': c.nome, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-orientation': 'vertical' })) e.setAttribute(k, v); raiz.append(e); muda(c, c.v);
    let y0 = 0, v0 = 0; e.onpointerdown = q => { e.setPointerCapture(q.pointerId); y0 = q.clientY; v0 = est[c.id]; e.classList.add('segura'); foco = c; }; e.onpointermove = q => { if (e.hasPointerCapture(q.pointerId)) muda(c, v0 + (y0 - q.clientY) / (tela.clientWidth / LARG) / c.curso); }; e.onpointerup = e.onpointercancel = () => e.classList.remove('segura');
    e.onpointerenter = () => { foco = c; sujo = true; }; e.onpointerleave = () => { if (foco === c) foco = null; sujo = true; }; e.onfocus = () => { foco = c; sujo = true; }; e.onblur = () => { foco = null; sujo = true; }; e.ondblclick = () => muda(c, c.v);
    e.onkeydown = q => { const p = { ArrowUp: .02, ArrowRight: .02, ArrowDown: -.02, ArrowLeft: -.02, PageUp: .1, PageDown: -.1, Home: -1, End: 1 }[q.key]; if (p) { q.preventDefault(); muda(c, est[c.id] + p); } };
  }
  const tecla = (nome, a, f, liga) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pega tecla'; b.setAttribute('aria-label', nome); if (liga) b.setAttribute('aria-pressed', 'false'); area(b, a); b.onclick = () => { f(b); sujo = true; }; raiz.append(b); return b; };
  const marchas = ['Soco', 'Corpo', 'Brilho'].map((n, i) => tecla(n, [286 + 63 * i, 552, 63, 104], () => { marcha = i; pulso = Math.max(pulso, .6); marchas.forEach((m, k) => m.setAttribute('aria-pressed', k === i)); }, true)); marchas[0].setAttribute('aria-pressed', 'true');
  tecla('Igualar o volume', [467, 20, 100, 34], b => { mesmo = !mesmo; b.setAttribute('aria-pressed', mesmo); }, true); tecla('Nitro ligado', [576, 20, 76, 34], b => { sem = !sem; b.setAttribute('aria-pressed', !sem); }, true).setAttribute('aria-pressed', 'true');
  tecla('Guia dos controles', [659, 20, 70, 34], () => document.getElementById('pecas')?.scrollIntoView({ behavior: parado ? 'auto' : 'smooth' }));
  tecla('Limitador', [572, 466, 68, 64], b => { segura = !segura; b.setAttribute('aria-pressed', segura); }, true).setAttribute('aria-pressed', 'true');
  // --- letras e luzinhas
  const c2 = letras.getContext('2d');
  function escreve(C) {
    const e = letras.width / LARG, cor = sem ? [.55, .58, .65] : C[1]; c2.setTransform(e, 0, 0, e, 0, 0); c2.clearRect(0, 0, LARG, ALT); c2.textBaseline = 'middle';
    const t = (s, x, y, tam, peso, k, al = 'center') => { c2.font = `${peso} ${tam * .845}px Inter, system-ui, sans-serif`; c2.textAlign = al; c2.fillStyle = k; c2.fillText(s, x, y + tam * .04); }, luz_ = (x, y, r, k, a) => { const g = c2.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(k, a)); g.addColorStop(1, css(k, 0)); c2.fillStyle = g; c2.fillRect(x - r, y - r, r * 2, r * 2); }, linha = (x, y, a, r0, r1, l, k) => { c2.strokeStyle = k; c2.lineWidth = l; c2.beginPath(); c2.moveTo(x + Math.sin(a) * r0, y - Math.cos(a) * r0); c2.lineTo(x + Math.sin(a) * r1, y - Math.cos(a) * r1); c2.stroke(); };
    // chave de correr: verde de um lado, vermelho do outro (a mesma conta do plugin)
    const chave = (x, y, w, h, on, vermelho) => { on = Math.round(lim(on) * 8) / 8; const m = w * .5 - .6, b = x + (w - m - 1.8) * (2 * on - 1);
      const luz = (a, z, k, f, ligado) => { if (z - a < 2 || f < .02) return; const g = c2.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, css(mistura(k, branco, .3), .9 * f)); g.addColorStop(1, css(k.map(q => q * .75), .9 * f)); c2.fillStyle = g; c2.beginPath(); c2.roundRect(a, y - h + 1.6, z - a, h * 2 - 3.2, h * .42); c2.fill(); const cx = (a + z) / 2, q = h * .36; luz_(cx, y, h * 1.9, k, .3 * f); if (z - a < h * 1.1) return; c2.fillStyle = c2.strokeStyle = `rgba(255,255,255,${.92 * f})`; c2.beginPath(); if (ligado) { c2.roundRect(cx - 1, y - q, 2, q * 2, 1); c2.fill(); } else { c2.lineWidth = 1.8; c2.arc(cx, y, q, 0, 7); c2.stroke(); } };
      luz(x - w + 1.8, b - m - .4, [.12, .82, .35], on, true); if (vermelho) luz(b + m + .4, x + w - 1.8, [1, .18, .13], 1 - on, false); };
    const claro = '#e9edf5', apagado = '#8b94a5'; linha(380.8, 353.2, (-135 + mostra.nitro * 270) * Math.PI / 180, 59, 75, 5, '#0007'); linha(380, 352, (-135 + mostra.nitro * 270) * Math.PI / 180, 59, 75, 4, '#fff');
    const f = foco || CONTROLES[8], v = texto(f), n = f.id === 'nitro'; t(v, 380, 347, n ? 53 : v.length > 5 ? 28 : 34, 700, '#fff'); t(f.nome, 380, 377, n ? 16.5 : 14.5, 600, css(cor));
    t('Padrão', 262, 37, 19, 600, claro, 'left'); c2.strokeStyle = claro; c2.lineWidth = 1.9; c2.lineCap = 'round'; c2.beginPath(); c2.moveTo(360, 35); c2.lineTo(365, 40); c2.lineTo(370, 35); c2.stroke(); c2.lineCap = 'butt';
    luz_(410, 37, 16, cor, .35); t('A', 410, 37, 19, 700, css(mistura(cor, branco, .35))); t('B', 442, 37, 19, 700, '#596070');
    chave(543, 37, 20, 10, aMesmo, false); chave(614, 37, 34, 15.5, 1 - aSem, true); { const x = 614 + 15.8 * (2 * Math.round((1 - aSem) * 8) / 8 - 1); c2.strokeStyle = '#0d0f13e6'; c2.lineWidth = 1.9; c2.lineCap = 'round'; c2.beginPath(); c2.arc(x, 37.4, 5.4, -Math.PI / 2 + .62, Math.PI * 1.5 - .62); c2.moveTo(x, 30.4); c2.lineTo(x, 36.4); c2.stroke(); c2.lineCap = 'butt'; } t('Guia', 694, 37, 17, 600, '#b9c0cc');
    const lufs = q => (-40 + 36 * q / 42).toFixed(1).replace('.', ','); for (const [x, nome, q, k] of [[78, 'Entrada', cheio[0], claro], [682, 'Saída', cheio[1], css(mistura(cor, branco, .15))]]) { t(nome, x - 45, 107, 14, 600, '#a9b2c1', 'left'); t('LUFS', x + 45, 107, 11.5, 600, apagado, 'right'); t(lufs(q), x, 132, 36, 700, k); } t('No ponto', 78, 158, 14, 600, claro); if (!sem && segura && est.nitro > .5) t('Segurando ' + (1 + est.nitro * 1.5).toFixed(1).replace('.', ','), 682, 158, 13.6, 600, claro);
    for (const [x, id] of [[74, 'voz'], [686, 'refrao']]) { const y = 461 - 234 * mostra[id], q = vivo[id] || 0; if (y > 448) continue; c2.fillStyle = css(cor, .16 + .24 * q); c2.beginPath(); c2.roundRect(x - 4.8, y - 1, 9.6, 454 - y, 4.8); c2.fill(); c2.fillStyle = css(mistura(cor, branco, .5 * q), .45 + .55 * q); c2.beginPath(); c2.roundRect(x - 2.2, y, 4.4, 452 - y, 2.2); c2.fill(); }
    for (const [x, id] of [[550, 'cola'], [627, 'calor'], [704, 'abertura']]) for (let k = 0; k <= 10; ++k) { const q = lim(mostra[id] * 10 - k + 1); if (q > 0) linha(x, 598, (-135 + 27 * k) * Math.PI / 180, 36.5, k % 5 ? 40 : 42.5, 2.2, css(cor, q * (.6 + .4 * (vivo.batida || 0)))); }
    for (const [x, id] of [[62, 'grave'], [128, 'medio'], [194, 'agudo']]) { const q = Math.max((vivo.batida || 0) * .7, Math.abs(mostra[id] - .5) > .01 ? .4 : 0); if (q < .02) continue; c2.fillStyle = css(cor, q); for (const l of [-1, 1]) { c2.beginPath(); c2.moveTo(x + l * 28, 606); c2.lineTo(x + l * 32.8, 602.8); c2.lineTo(x + l * 32.8, 609.2); c2.fill(); } }
    for (let i = 0; i < 3; ++i) { const q = lim(1 - Math.abs(pos - i) * 2.5); if (q > 0) { const x = 317 + 63 * i; luz_(x, 654, 14, cor, q * .5); c2.fillStyle = css(cor, q); c2.fillRect(x - 13, 653.2, 26, 2.4); } }
    chave(606, 489, 22, 11.5, aSegura, true);
    c2.lineCap = 'round'; for (let i = 0; i < soltas.length; i += 6) { const [x, y, a, b, q, l] = soltas.subarray(i, i + 6); if (y * CEL < 70 || y * CEL > 440 || Math.hypot(x - a, y - b) > 14) continue; c2.strokeStyle = css(mistura(cor, branco, .4 * q), Math.min(1, q * 2)); c2.lineWidth = l; c2.beginPath(); c2.moveTo(150 + (x - (x - a) * 2) * CEL, (y - (y - b) * 2) * CEL); c2.lineTo(150 + x * CEL, y * CEL); c2.stroke(); } c2.lineCap = 'butt';
  }
  // --- luz da chama: seis regioes, a mesma conta do plugin
  const s3 = (a, b, v) => { v = lim((v - a) / (b - a)); return v * v * (3 - 2 * v); }, masc = [];
  for (let y = 0; y < NY; y += 2) for (let x = 0; x < NX; x += 2) { const X = x * CEL, Y = y * CEL, vale = Math.hypot(X - 230, Y - 352) > 86 ? lim((Y - 30) / 30) : 0; if (!vale) continue; const e = 1 - s3(200, 260, X), b = s3(270, 310, Y), c = 1 - s3(140, 190, Y), m = (1 - c) * (1 - b); masc.push([y * NX + x, b * e * vale, b * (1 - e) * vale, m * e * vale, m * (1 - e) * vale, c * e * vale, c * (1 - e) * vale]); }
  const deg = (i, a, l) => { const x = lim((i - a + l) / (2 * l)); return x * x * (3 - 2 * x); }, peso = Array.from({ length: 6 }, () => [0, 0, 0]), G = meta.gx * meta.gy, mist = new Float32Array(G * 3), br = new Float32Array(BX * BY), br2 = new Float32Array(BX * BY);
  function ilumina(C) {
    const s = peso.map(() => [0, 0, 0]);
    for (const m of masc) { const I = chama[m[0]]; if (I < .07) continue; const a0 = deg(I, .085, .022), a1 = deg(I, .2, .03), a2 = deg(I, .36, .035), a3 = deg(I, .56, .045), a4 = deg(I, .88, .06); for (let k = 0; k < 3; ++k) { let q = C[0][k] * .42; q += (C[0][k] - q) * a1; q += ((C[0][k] + C[1][k]) / 2 - q) * a2; q += (C[1][k] - q) * a3; q += (C[2][k] - q) * a4; q *= a0 * (.86 + .16 * Math.min(1, I * 1.3)); q *= q; for (let r = 0; r < 6; ++r) s[r][k] += q * m[r + 1]; } }
    for (let r = 0; r < 6; ++r) for (let k = 0; k < 3; ++k) peso[r][k] += (s[r][k] * 4 * CEL * CEL / meta.normal[r] - peso[r][k]) * .55;
    for (let i = 0; i < G; ++i) for (let k = 0; k < 3; ++k) { let q = 0; for (let r = 0; r < 6; ++r) q += meta.grade[r * G + i] * peso[r][k]; mist[i * 3 + k] = q; }
    br.fill(0); for (let y = 0; y < NY; ++y) { const l = Math.min(BY - 1, y * BY / NY | 0) * BX; for (let x = 0; x < NX; ++x) br[l + Math.min(BX - 1, x * BX / NX | 0)] += chama[y * NX + x] * .11; }
    for (let v = 0; v < 3; ++v) { for (let y = 0; y < BY; ++y) for (let x = 0; x < BX; ++x) { let q = 0; for (let k = -3; k <= 3; ++k) q += br[y * BX + lim(x + k, 0, BX - 1)]; br2[y * BX + x] = q / 7; } for (let y = 0; y < BY; ++y) for (let x = 0; x < BX; ++x) { let q = 0; for (let k = -3; k <= 3; ++k) q += br2[lim(y + k, 0, BY - 1) * BX + x]; br[y * BX + x] = q / 7; } }
    dados(2, gl.RGB16F, meta.gx, meta.gy, gl.RGB, mist); dados(3, gl.R32F, NX, NY, gl.RED, chama); dados(4, gl.R32F, BX, BY, gl.RED, br);
  }
  function desenha() {
    const C = cores(mostra.nitro * 200); ilumina(C); gl.viewport(0, 0, tela.width, tela.height); gl.uniform2f(un.tam, tela.width, tela.height); gl.uniform1f(un.forte, 1 + 1.6 * clarao); ['fora', 'meio', 'miolo'].forEach((n, i) => gl.uniform3fv(un[n], C[i])); gl.uniform2fv(un.cheio, cheio); gl.drawArrays(gl.TRIANGLES, 0, 3); if (sujo || vez & 1) { escreve(C); sujo = false; } return C;
  }
  let fino = 1, lento = 0; const teto = matchMedia('(pointer: coarse)').matches ? 1.6 : 2;      // celular: menos pixels; aparelho lento: menos ainda
  const mede = () => { const w = Math.min(1520, Math.round(tela.clientWidth * Math.min(teto, devicePixelRatio || 1) * fino)), h = Math.round(w * ALT / LARG); if (tela.width !== w) { for (const q of [tela, letras]) { q.width = w; q.height = h; } sujo = true; } }; new ResizeObserver(mede).observe(tela); mede();
  // --- fogo, num processo a parte
  const obra = new Worker(raiz.dataset.fogo || 'fogo.js'); let livre = true, ultimo = 0, vez = 0, visto = true; obra.onmessage = ({ data }) => { chama = data.t; soltas = data.soltas; livre = true; };
  new IntersectionObserver(q => visto = q[0].isIntersecting).observe(tela);
  const chega = (a, b, dt, p) => Math.abs(b - a) < .003 ? b : a + (b - a) * (1 - Math.exp(-dt * p));
  function quadro(agora) {
    requestAnimationFrame(quadro); const dt = Math.min(.05, (agora - ultimo) / 1000); if (!visto || document.hidden) { ultimo = agora; return; } if (dt < .03) return; const real = agora - ultimo; ultimo = agora; vez++;
    if (real < 400 && vez > 30) { lento += ((real > 46) - lento) * .05; if (lento > .6 && fino > .55) { fino *= .8; lento = 0; mede(); } } relogio += parado ? 0 : dt;
    // uma "musica" de mentira so para os medidores se mexerem: a pagina nao toca som
    const b = relogio * 2 % 1, batida = Math.exp(-b * 6), nivel = parado ? .62 : .58 + .07 * batida + .03 * Math.sin(relogio * 1.3), g = sem ? 0 : est.nitro; cheio = [nivel * 42, Math.min(.94, nivel + (mesmo || sem ? 0 : .02 + .12 * g)) * 42].map((q, i) => cheio[i] + (q - cheio[i]) * .35);
    vivo.batida = sem ? 0 : batida; vivo.voz = sem ? 0 : .5 + .5 * Math.sin(relogio * .9); vivo.refrao = sem ? 0 : lim(Math.sin(relogio * .35) * 1.6); if (b < dt * 2 && !parado) pulso = Math.max(pulso, .35);
    for (const c of CONTROLES) mostra[c.id] = chega(mostra[c.id], est[c.id], dt, 26); const dm = marcha - pos; pos = Math.abs(dm) < dt * 7.5 ? marcha : pos + Math.sign(dm) * dt * 7.5; aSem = chega(aSem, +sem, dt, 20); aMesmo = chega(aMesmo, +mesmo, dt, 20); aSegura = chega(aSegura, +segura, dt, 20); clarao = clarao < .01 ? 0 : clarao * Math.exp(-dt * 6);
    for (const c of CONTROLES) if (c.id !== 'nitro') poe(c.tira || c.id, mostra[c.id], c.dx || 0); poe('cambio', pos / 2); poe('entrada', .5); poe('volume', .55); poe('limitador', aSegura); poe('ab', 0); poe('mesmo', aMesmo); poe('sem', aSem);
    if (livre && (!parado || Math.abs(forca - g) > .001 || pulso > .02)) { livre = false; forca = g; obra.postMessage({ dt: parado ? 1 / 30 : dt, F: g, pulso: sem ? 0 : pulso, aceso: !sem, quadros: parado ? 40 : 1 }); } pulso *= Math.exp(-dt * 3.5);
    raiz.style.translate = clarao > .05 && !parado ? 3 * clarao * Math.cos((1 - clarao) * 40) + 'px' : ''; const C = desenha(); if (!raiz.classList.contains('pronto') && folhas.sem) raiz.classList.add('pronto'); raiz.dispatchEvent(new CustomEvent('luz', { detail: { cor: sem ? [.55, .58, .65] : C[1], forca: g } }));
  }
  obra.postMessage({ dt: 1 / 30, F: est.nitro, pulso: 0, aceso: true, quadros: 45 }); livre = false; requestAnimationFrame(quadro);
  Promise.all(['600 20px Inter', '700 20px Inter'].map(f => document.fonts.load(f))).catch(() => {});
  await Promise.all(Object.keys(meta.tiras).map(async n => { folhas[n] = await img(n + '.webp'); }));
  return { nitro: v => muda(CONTROLES[8], v / 200), estado: est };
}
