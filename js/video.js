/* Video real del juego con el cuerpo del pitcher seguido cuadro por cuadro.
   Cada cuadro del video se dibuja en el lienzo junto con sus líneas, así nunca se separan. */
/* tiempo del archivo ↔ cuadro del momento. Los archivos de MLB no empiezan en cero y algunos traen huecos de tiempo; m.off y m.sal son los medidos en cada archivo */
const cuadroDe = (m, t) => { let f = (t - (m.off || 0)) * m.fps; for (const [i, e] of m.sal || []) if (f > i) f = Math.max(i, f - e * m.fps); return f };
const tiempoDe = (m, f) => { let t = (m.off || 0) + f / m.fps; for (const [i, e] of m.sal || []) if (f > i) t += e; return t };
/* primer cuadro que se reproduce: donde empieza la toma del lanzamiento. Antes de eso algunas transmisiones traen la jugada anterior */
const desde = m => Math.max(0, m.k0 + Math.max(0, m.K.findIndex(Boolean)));
/* carga un archivo en un <video>; contesta false si no se pudo */
const carga = (v, u) => new Promise(r => { let ya = 0; const fin = ok => { if (ya) return; ya = 1; clearTimeout(q); v.removeEventListener('loadeddata', si); v.removeEventListener('error', no); r(ok) }, si = () => fin(true), no = () => { v.dataset.u = ''; fin(false) }, q = setTimeout(() => fin(v.readyState >= 2), 15000); v.addEventListener('loadeddata', si); v.addEventListener('error', no); v.src = u; v.dataset.u = u; v.load() });
const lleva = (v, t) => new Promise(r => { if (Math.abs(v.currentTime - t) < .002 && v.readyState >= 2) return r(); let ya = 0; const fin = () => { if (ya) return; ya = 1; v.removeEventListener('seeked', fin); r() }; v.addEventListener('seeked', fin); v.currentTime = t; setTimeout(fin, 9000) });
const HUESOS = [[1, 2], [1, 7], [2, 8], [7, 8], [7, 9], [9, 11], [8, 10], [10, 12], [11, 15], [12, 16], [1, 3], [3, 5], [2, 4], [4, 6]];
/* las líneas del cuerpo acompañan hasta soltar la bola y se apagan en el remate (cuadros después de soltarla): ahí la vista sigue a la pelota */
const APAGA = 7;
/* visto desde atrás, el brazo que lanza se esconde detrás del cuerpo en cuanto suelta la bola: su línea se quita ahí (nada de adivinar dónde va) y el rastro de la mano se desvanece */
const seVe = (m, f, dura) => Math.max(0, Math.min(1, 1 - (f - m.rel - 1) / dura)), BRAZO = 2, RASTRO = 5;
/* puntos del cuerpo en el cuadro f (coordenadas de 1280×720); null si el pitcher no está lanzando */
function puntos(m, f) { const i = f - m.k0; if (i < 0 || i >= m.K.length) return null; const a = m.K[Math.floor(i)], b = m.K[Math.min(m.K.length - 1, Math.ceil(i))], t = i - Math.floor(i), P = []; if (!a || !b) return null; for (let j = 0; j < 17; j++) P.push([(a[2 * j] + (b[2 * j] - a[2 * j]) * t) / 2, (a[2 * j + 1] + (b[2 * j + 1] - a[2 * j + 1]) * t) / 2]); return P }
function cuerpo(g, P, col, k, zurdo, alfa = 1, brazo = 1) {
  const br = zurdo ? [[1, 3], [3, 5]] : [[2, 4], [4, 6]], es = h => br.some(b => b[0] === h[0] && b[1] === h[1]); g.save(); g.globalAlpha = alfa; g.lineCap = g.lineJoin = 'round'; const T = Math.hypot((P[1][0] + P[2][0] - P[7][0] - P[8][0]) / 2, (P[1][1] + P[2][1] - P[7][1] - P[8][1]) / 2);
  for (const pasa of [0, 1]) { for (const h of HUESOS) { const a = P[h[0]], b = P[h[1]], w = es(h) ? 5.4 : 3.6; g.globalAlpha = es(h) ? alfa * brazo : alfa; g.strokeStyle = pasa ? col : 'rgba(10,13,16,.62)'; g.lineWidth = (pasa ? w : w + 3.4) * k; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke() } g.globalAlpha = alfa; g.beginPath(); g.arc(P[0][0], P[0][1] - .04 * T, .235 * T, 0, 7); g.strokeStyle = pasa ? col : 'rgba(10,13,16,.62)'; g.lineWidth = (pasa ? 3.2 : 6.4) * k; g.stroke() }
  g.fillStyle = '#fff'; g.strokeStyle = 'rgba(10,13,16,.75)'; g.lineWidth = 1.2 * k; for (const j of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) { g.globalAlpha = br.some(b => b[1] === j) ? alfa * brazo : alfa; g.beginPath(); g.arc(P[j][0], P[j][1], 3.5 * k, 0, 7); g.fill(); g.stroke() } g.restore()
}
function estela(g, m, f, col, k, zurdo, alfa = 1) { const w = zurdo ? 5 : 6, n = 15; let a = null; g.save(); g.lineCap = 'round'; for (let i = n; i >= 0; i--) { const q = f - i; if (q > m.rel + 1) continue; const P = puntos(m, q); if (!P) continue; if (a) { const t = 1 - i / n; g.globalAlpha = (.12 + .7 * t) * alfa; g.strokeStyle = col; g.lineWidth = (2 + 6 * t) * k; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(P[w][0], P[w][1]); g.stroke() } a = P[w] } g.restore() }

/* la pelota de verdad. m.b sale de medirla en el video, cuadro por cuadro (contando desde m.rel): s = cuándo sale de la mano, t = cuándo llega, h = hasta cuándo se dibuja (después la cámara se mueve), c = x,y en décimas de pixel desde el cuadro i */
const enBola = (b, q) => { q -= b.i; const i = Math.max(0, Math.min(b.c.length / 2 - 2, Math.floor(q))), t = Math.max(0, Math.min(1, q - i)), v = j => (b.c[2 * i + j] + (b.c[2 * i + 2 + j] - b.c[2 * i + j]) * t) / 10; return [v(0), v(1)] };
const llegaEn = m => m.b ? m.b.t : .43 * m.fps, sale = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
function cinta(g, L, w0, w1) { const n = L.length - 1, I = [], D = []; L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (w0 + (w1 - w0) * i / Math.max(1, n)) / 2, x = -(b[1] - a[1]) / h * w, y = (b[0] - a[0]) / h * w; I.push([p[0] + x, p[1] + y]); D.unshift([p[0] - x, p[1] - y]) }); g.beginPath(); [...I, ...D].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); for (const [p, w] of [[L[0], w0], [L[n], w1]]) { g.moveTo(p[0] + w / 2, p[1]); g.arc(p[0], p[1], w / 2, 0, 7) } g.fill('nonzero') }
function pelota(g, m, f, col, k) {
  const b = m.b, d = f - m.rel; if (!b || d <= b.s || d >= b.h) return; const va = d < b.t, q = Math.min(d, b.t), R = 11.5 * k; let L = []; for (let i = b.s; i < q; i += .5) L.push(enBola(b, i)); const c = enBola(b, q); L.push(c); if (va) L = L.filter(p => Math.hypot(p[0] - c[0], p[1] - c[1]) > R + 1.5 * k);
  g.save(); g.globalAlpha = Math.min(1, (b.h - d) / Math.min(12, b.h - b.t)); if (L.length > 1) { const e = Math.min(1, (q - b.s) / (b.t - b.s)), an = 9 - 2.6 * e; g.save(); g.globalAlpha *= .3; g.fillStyle = col; cinta(g, L, 21 * k, (21 - 5 * e) * k); g.restore(); g.fillStyle = 'rgba(10,13,16,.5)'; cinta(g, L, 11.4 * k, (an + 2.4) * k); g.fillStyle = col; cinta(g, L, 9 * k, an * k); g.fillStyle = '#fff'; cinta(g, L, 3.4 * k, an * .38 * k) }
  const aro = (r, w, s) => { g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.lineWidth = w; g.strokeStyle = s; g.stroke() }; if (va) { aro(R, 4.6 * k, col); aro(R, 1.7 * k, '#fff') }
  else { const p = (d - b.t) / 17, z = sale(p * 3.4); if (p < 1) { const al = g.globalAlpha; g.globalAlpha = al * (1 - p) * .5; g.beginPath(); g.arc(c[0], c[1], (10 + 30 * sale(p)) * k, 0, 7); g.fillStyle = col; g.fill(); g.globalAlpha = al * (1 - p); aro((10 + 30 * sale(p)) * k, 3.6 * k, '#fff'); g.globalAlpha = al } g.beginPath(); g.arc(c[0], c[1], (3 + 4.2 * z) * k, 0, 7); g.fillStyle = '#fff'; g.fill(); aro((3 + 4.2 * z) * k, 3 * k, col) }
  g.restore()
}

const Video_ = (() => {
  let cv, g, V = [], act = 0, m = null, L = [], i = -1, st = { med: null, lineas: true, lento: true, zurdo: false, sonido: false, alto: .5 }, llego = false, fino = false, vivo = false, on = {}, ult = null, turno = 0, post = null, gr = null; const rvfc = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;
  function inicia(c, vs, ev) { cv = c; g = cv.getContext('2d'); V = vs; on = ev; V.forEach(v => { v.muted = true; v.addEventListener('playing', () => { if (v !== V[act]) v.pause() }); v.addEventListener('ended', () => { if (v === V[act] && vivo) acaba() }); v.addEventListener('seeked', () => { if (v === V[act] && v.paused && vivo) pinta(v.currentTime) }) }); new ResizeObserver(mide).observe(cv); mide() }
  function mide() { const r = cv.getBoundingClientRect(); if (!r.width) return; const d = Math.min(window.devicePixelRatio || 1, 2), w = Math.min(1600, Math.round(r.width * d)); cv.width = w; cv.height = Math.round(w * r.height / r.width); pinta(ult) }
  function acaba() { if (fino) return; fino = true; V[act].pause(); on.fin && on.fin(i) }
  function sigueCuadros(mi) { const v = V[act]; if (rvfc) v.requestVideoFrameCallback((_, d) => { if (mi !== turno) return; pinta(d.mediaTime); sigueCuadros(mi) }); else requestAnimationFrame(() => { if (mi !== turno) return; if (!v.paused) pinta(v.currentTime); sigueCuadros(mi) }) }
  /* mientras llega el video (o si no llega) se ve la foto del momento en que suelta la bola, con sus líneas */
  function pinta(t) {
    if (gr) return dibuja(gr[0], gr[0].naturalWidth, gr[1]); if (!m) return; const v = V[act], hay = vivo && v.readyState >= 2; if (!hay && !(post && post.complete && post.naturalWidth)) return; if (hay) ult = t ?? v.currentTime; const f = hay ? cuadroDe(m, ult) : m.rel;
    if (hay && !v.paused && !fino && f >= m.nf - 1) { acaba(); return }
    if (hay && !v.paused) { const d = (f - m.rel) / m.fps, q = !st.lento ? 1 : d > -.04 && d < .2 ? .22 : d >= .2 && d < llegaEn(m) / m.fps + .3 ? .42 : d < 0 && (m.rel - desde(m)) / m.fps < .75 ? ((m.rel - desde(m)) / m.fps < .4 ? .3 : .5) : 1; if (v.playbackRate !== q) v.playbackRate = q }
    dibuja(hay ? v : post, hay ? v.videoWidth : post.naturalWidth, f); if (hay && !llego && f >= m.rel + llegaEn(m)) { llego = true; on.llega && on.llega(i) }
  }
  /* durante el vuelo de la bola, en cámara lenta, la toma se acerca un poco al pitcher y al plato */
  const zMax = alto => Math.max(1.04, Math.min(1.32, alto / 545)), suaveP = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u) }, acerca = (m, f, alto) => { if (!st.lento || !m.b) return 1; const ACERCA = zMax(alto); const d = f - m.rel, b = m.b; return 1 + (ACERCA - 1) * suaveP((d + 20) / 20) * (1 - suaveP((d - b.t - 9) / 16)) };
  const foco = m => { if (!m.z) { const P = puntos(m, m.rel) || [], [x, y] = enBola(m.b, m.b.t), hx = P[7] ? (P[7][0] + P[8][0]) / 2 : x, hy = P[7] ? (P[7][1] + P[8][1]) / 2 : y; m.z = [(hx + x) / 2, (hy + y) / 2 + 12] } return m.z };
  function dibuja(src, ancho, f) {
    const W = cv.width, H = cv.height, ar = W / H, s0 = Math.min(1280, 720 * ar), z = acerca(m, f, s0 / ar), sw = s0 / z, sh = sw / ar, q = z > 1 ? (z - 1) / (zMax(s0 / ar) - 1) : 0, x0 = Math.max(0, Math.min(1280 - s0, m.cx - s0 / 2)), y0 = (720 - s0 / ar) * st.alto, [zx, zy] = q ? foco(m) : [0, 0], sx = q ? Math.max(0, Math.min(1280 - sw, (x0 + s0 / 2) * (1 - q) + zx * q - sw / 2)) : x0, sy = q ? Math.max(0, Math.min(720 - sh, (y0 + s0 / ar / 2) * (1 - q) + zy * q - sh / 2)) : y0, e = ancho / 1280, k = W / sw; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(src, sx * e, sy * e, sw * e, sh * e, 0, 0, W, H); const P = puntos(m, f); if (!st.lineas) return;
    const ini = Math.min(1, (f - m.k0) / 8), fin = Math.min(1, (m.k0 + m.K.length - f) / 10), al = Math.max(0, Math.min(ini, fin, 1 - (f - m.rel - APAGA) / 6)), col = st.med == null ? '#ffffff' : termo(st.med), u = Math.max(1, .62 / (k / (Math.min(window.devicePixelRatio || 1, 2)))); g.setTransform(k, 0, 0, k, -sx * k, -sy * k); if (P && al) { estela(g, m, f, col, u, st.zurdo, al * seVe(m, f, RASTRO)); cuerpo(g, P, col, u, st.zurdo, al, seVe(m, f, BRAZO)) } pelota(g, m, f, col, u)
  }
  async function ve(j, arranca = true) {
    const q = L[j]; if (!q) return; const mi = ++turno; V[act].pause(); const ot = V[1 - act], v = ot.dataset.u === q.u ? ot : V[act].dataset.u === q.u ? V[act] : ot; vivo = false; llego = fino = false; m = q; i = j; ult = null; post = new Image(); post.onload = () => { if (mi === turno && !vivo) pinta(null) }; post.src = q.p; on.empieza && on.empieza(j, arranca); on.espera && on.espera(true);
    let ok = true; if (v.dataset.u !== q.u) ok = await carga(v, q.u); else if (v.readyState < 2) ok = await new Promise(r => { const s = () => r(true); v.addEventListener('loadeddata', s, { once: true }); v.addEventListener('error', () => r(false), { once: true }); setTimeout(() => r(v.readyState >= 2), 15000) }); if (mi !== turno) return;
    if (ok) await lleva(v, tiempoDe(q, arranca ? desde(q) : q.rel) + .3 / q.fps); if (mi !== turno) return; on.espera && on.espera(false); if (!ok) { on.falla && on.falla(j); return }
    act = V.indexOf(v); vivo = true; v.playbackRate = 1; v.muted = !st.sonido; pinta(v.currentTime); sigueCuadros(mi);
    if (arranca) { try { await v.play() } catch (e) { if (mi !== turno) return; v.muted = true; try { await v.play() } catch (_) { if (mi === turno) { await lleva(v, tiempoDe(q, q.rel) + .3 / q.fps); on.bloqueo && on.bloqueo() } } } } if (mi !== turno) return;
    const nx = L[j + 1], w = V[1 - act]; if (nx && arranca) { if (w.dataset.u !== nx.u) { w.preload = innerWidth < 760 ? 'metadata' : 'auto'; w.muted = true; const x = await carga(w, nx.u); if (!x || mi !== turno) return } w.muted = true; w.currentTime = tiempoDe(nx, desde(nx)) + .3 / nx.fps }
  }
  return { st, inicia, ve, pinta: () => pinta(ult), graba(j, img, f) { turno++; V.forEach(v => v.pause()); vivo = false; m = L[j]; i = j; gr = [img, f]; pinta() }, lista(l) { turno++; V.forEach(v => v.pause()); L = l; m = null; i = -1; ult = null; vivo = false; post = null; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height) }, get i() { return i }, get m() { return m }, get v() { return V[act] }, get vivo() { return vivo }, get f() { return m && vivo ? cuadroDe(m, ult) : null }, pausa() { V[act].pause() }, corta() { turno++; V.forEach(v => v.pause()); llego = fino = true }, sigue() { return vivo && !fino ? V[act].play().catch(() => { }) : null }, sonido(s) { st.sonido = s; V[act].muted = !s } }
})();

/* cuadros seguidos con el cuerpo a la vista antes de soltar la bola (en la misma toma) */
const ventaja = m => { let i = m.rel - m.k0; while (i > 0 && m.K[i - 1]) i--; return m.rel - m.k0 - i - (i > 0 || m.k0 > 0 ? 3 : 0) };
/* dos lanzamientos del mismo juego, sincronizados al soltar la bola */
const Par = (() => {
  let A = null, viva = 0; const ANT = 62, vel = d => d < -14 ? .45 : .22;
  async function pone(cs, ms, zurdo, visibles) {
    const mi = ++viva, espera = q => new Promise(r => setTimeout(r, q)); if (A) A.v.forEach(suelta); A = null; const T = ms.map(m => m.med.T), P0 = ms.map(m => Object.assign(new Image(), { src: m.p }));
    const reg = ms.map((m, j) => { const P = puntos(m, m.rel), h = [(P[7][0] + P[8][0]) / 2, (P[7][1] + P[8][1]) / 2], w = 4.7 * T[j], al = w * .9; return [Math.max(0, Math.min(1280 - w, h[0] - w * .48)), Math.max(0, Math.min(720 - al, h[1] - al * .56)), w, al] }); A = { cs, ms, v: [], zurdo, reg, P0 };
    P0.forEach((p, j) => { const q = () => { if (mi === viva && !A.v[j]) dib(j, ms[j].rel) }; if (p.complete) q(); else p.onload = q });
    while (mi === viva && !visibles()) await espera(300); if (mi !== viva) return;
    const v = [0, 1].map(() => Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' })), ok = await Promise.all(v.map((x, j) => carga(x, ms[j].u))); if (mi !== viva) { v.forEach(suelta); return } if (ok.includes(false)) { v.forEach(suelta); return }
    const f0 = ms.map(m => Math.max(0, m.rel - Math.min(ANT, ...ms.map(ventaja)))), exacto = 'requestVideoFrameCallback' in HTMLVideoElement.prototype; await Promise.all(v.map((x, j) => lleva(x, tiempoDe(ms[j], ms[j].rel) + .3 / ms[j].fps))); if (mi !== viva) { v.forEach(suelta); return } A.v = v; [0, 1].forEach(j => dib(j, ms[j].rel));
    if (exacto) v.forEach((x, j) => { const f = (_, d) => { if (mi !== viva) return; dib(j, cuadroDe(ms[j], d.mediaTime)); x.requestVideoFrameCallback(f) }; x.requestVideoFrameCallback(f) });
    while (mi === viva) {
      if (!visibles()) { v.forEach(x => x.pause()); await espera(350); continue }
      await Promise.all(v.map((x, j) => lleva(x, tiempoDe(ms[j], f0[j]) + .3 / ms[j].fps))); if (mi !== viva) return; v.forEach(x => { x.playbackRate = vel(-99) }); await Promise.all(v.map(x => x.play().catch(() => { })));
      const ini = performance.now(); while (mi === viva && visibles() && performance.now() - ini < 11000) { if (!exacto) [0, 1].forEach(j => dib(j, cuadroDe(ms[j], v[j].currentTime))); const q = vel(cuadroDe(ms[0], v[0].currentTime) - ms[0].rel); if (v[0].playbackRate !== q) v.forEach(x => { x.playbackRate = q }); if (v.some((x, j) => x.ended || cuadroDe(ms[j], x.currentTime) > ms[j].rel + .6)) break; await new Promise(requestAnimationFrame) }
      v.forEach(x => x.pause()); await espera(1100)
    }
  }
  const suelta = v => { v.pause(); v.removeAttribute('src'); v.load() };
  function dib(j, f) { if (!A) return; const { cs, ms, v, reg, zurdo } = A, c = cs[j], g = c.getContext('2d'), r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h } const vv = v[j] && v[j].readyState >= 2 ? v[j] : null, src = vv || A.P0[j]; if (!vv && !(src.complete && src.naturalWidth)) return; let [x, y, a, b] = reg[j]; const ar = w / h; if (a / b > ar) { x += (a - b * ar) / 2; a = b * ar } else { y += (b - a / ar) / 2; b = a / ar } const e = (vv ? vv.videoWidth : src.naturalWidth) / 1280, k = w / a; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(src, x * e, y * e, a * e, b * e, 0, 0, w, h); const P = puntos(ms[j], f); if (P) { g.setTransform(k, 0, 0, k, -x * k, -y * k); estela(g, ms[j], f, ms[j].col, .8, zurdo, seVe(ms[j], f, RASTRO)); cuerpo(g, P, ms[j].col, .8, zurdo, 1, seVe(ms[j], f, BRAZO)) } }
  return { pone, graba(j, img, f) { if (!A) return; viva++; A.P0[j] = img; A.v = []; dib(j, f) }, quita() { viva++; if (A) A.v.forEach(suelta); A = null } }
})();
