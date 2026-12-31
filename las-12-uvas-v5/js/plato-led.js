/* Las 12 uvas · V5 · Texturas dibujadas por programa para el plató: pantalla LED con la Puerta del Sol,
   esfera del reloj, logotipo, frontales de los atriles, ruleta y dado. Todo es dibujo propio (no hay fotos ni imágenes externas). */
import * as THREE from '../lib/three.module.min.js';

export const LED = {W: 4096, H: 692, torreU: .735, relojV: .335};
const TIT = () => (getComputedStyle(document.documentElement).getPropertyValue('--titulo') || 'Georgia,serif').trim();
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function textura(cv, opts) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; Object.assign(t, opts || {}); return t; }
export function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ---------- Fondo fijo de la pantalla: cielo de Nochevieja, tejados de Madrid y la Real Casa de Correos con su reloj ---------- */
export function fondoLED() {
  const {W, H} = LED, c = lienzo(W, H), x = c.getContext('2d'), r = azar(11);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#03101c'); g.addColorStop(.55, '#0a3a3a'); g.addColorStop(1, '#0f5a48'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) { x.globalAlpha = .25 + r() * .7; x.fillStyle = '#fbf6e9'; const s = .8 + r() * 2; x.fillRect(r() * W, r() * H * .62, s, s); } x.globalAlpha = 1;
  [[.08, .3, 150, '#ffe9a8'], [.2, .2, 100, '#ffd98a'], [.33, .38, 70, '#fff'], [.56, .3, 80, '#ffe9a8'], [.9, .26, 130, '#ffd98a'], [.97, .46, 60, '#fff']].forEach(([fu, fv, R, col]) => { x.save(); x.translate(fu * W, fv * H); x.strokeStyle = col; x.lineCap = 'round';
    for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2 + r(), l0 = R * (.25 + r() * .2), l1 = R * (.75 + r() * .25); x.globalAlpha = .5 + r() * .4; x.lineWidth = 2 + r() * 2; x.beginPath(); x.moveTo(Math.cos(a) * l0, Math.sin(a) * l0); x.lineTo(Math.cos(a) * l1, Math.sin(a) * l1 + l1 * .08); x.stroke(); } x.restore(); }); x.globalAlpha = 1;
  // tejados lejanos
  const base = H * .93;
  const bloque = (bx, w, h, col, luz) => { x.fillStyle = col; x.fillRect(bx, base - h, w, h + 60);
    x.fillStyle = '#1b2a33'; x.fillRect(bx - 4, base - h - 7, w + 8, 9);
    for (let wy = base - h + 16; wy < base - 14; wy += 30) for (let wx = bx + 12; wx < bx + w - 16; wx += 24) { x.fillStyle = r() < luz ? '#ffd98a' : '#14232b'; x.fillRect(wx, wy, 10, 17); } };
  let bx = -20; while (bx < W) { const w = 120 + r() * 170, h = 90 + r() * 150; bloque(bx, w, h, ['#e9dfca', '#d9cdb6', '#c9bda5', '#efe6d4'][Math.floor(r() * 4)], .32); bx += w + 6; }
  // velo para alejar los tejados y dar aire nocturno
  const v = x.createLinearGradient(0, H * .45, 0, H); v.addColorStop(0, 'rgba(6,40,40,.72)'); v.addColorStop(1, 'rgba(8,52,44,.5)'); x.fillStyle = v; x.fillRect(0, H * .45, W, H * .55);
  // Real Casa de Correos: fachada larga de ladrillo rojo y piedra clara, frontón y torre del reloj
  const cx = W * LED.torreU, fw = 760, fy = base - 250, piedra = '#f1e7d2', ladr = '#b6543d';
  x.fillStyle = piedra; x.fillRect(cx - fw, fy, fw * 2, 330);
  for (let p = 0; p < 2; p++) { const y0 = fy + 26 + p * 112; x.fillStyle = ladr; x.fillRect(cx - fw + 14, y0, fw * 2 - 28, 84);
    for (let k = 0; k < 19; k++) { const wx = cx - fw + 40 + k * ((fw * 2 - 80) / 18) - 19; x.fillStyle = piedra; x.fillRect(wx - 7, y0 + 6, 52, 72); x.fillStyle = '#ffdf9c'; x.fillRect(wx, y0 + 12, 38, 60); x.fillStyle = 'rgba(120,70,20,.45)'; x.fillRect(wx + 17, y0 + 12, 4, 60); x.fillRect(wx, y0 + 40, 38, 3); } }
  x.fillStyle = '#d8ccb4'; x.fillRect(cx - fw - 10, fy - 12, fw * 2 + 20, 16); x.fillRect(cx - fw - 6, fy + 110, fw * 2 + 12, 8);
  x.fillStyle = '#ffe9b8'; for (let k = 0; k < 40; k++) x.fillRect(cx - fw + 20 + k * ((fw * 2 - 40) / 39), fy - 22, 5, 9);     // balaustrada iluminada
  x.fillStyle = piedra; x.beginPath(); x.moveTo(cx - 170, fy - 10); x.lineTo(cx, fy - 92); x.lineTo(cx + 170, fy - 10); x.closePath(); x.fill();    // frontón
  x.strokeStyle = '#cdbf9f'; x.lineWidth = 7; x.stroke();
  // torre
  const ty = fy - 92, cy = H * LED.relojV;
  x.fillStyle = piedra; x.fillRect(cx - 96, cy - 100, 192, ty - cy + 130); x.fillStyle = ladr; x.fillRect(cx - 82, cy + 86, 164, ty - cy - 60);
  x.fillStyle = '#d8ccb4'; x.fillRect(cx - 108, cy - 108, 216, 14); x.fillRect(cx - 104, cy + 86, 208, 10);
  x.fillStyle = '#e6dcc6'; x.fillRect(cx - 62, cy - 176, 124, 70); for (let k = 0; k < 3; k++) { x.fillStyle = '#213038'; x.beginPath(); x.roundRect(cx - 48 + k * 36, cy - 164, 24, 52, [12, 12, 0, 0]); x.fill(); }
  x.fillStyle = '#26343c'; x.beginPath(); x.moveTo(cx - 70, cy - 176); x.quadraticCurveTo(cx - 60, cy - 250, cx, cy - 262); x.quadraticCurveTo(cx + 60, cy - 250, cx + 70, cy - 176); x.closePath(); x.fill();   // cúpula de pizarra
  x.strokeStyle = '#e8c15a'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx, cy - 262); x.lineTo(cx, cy - 318); x.stroke(); x.fillStyle = '#f5c518'; x.beginPath(); x.arc(cx, cy - 300, 15, 0, 7); x.fill();
  x.fillStyle = '#1c1a17'; x.beginPath(); x.arc(cx, cy, 78, 0, 7); x.fill();      // hueco del reloj (la esfera nítida va en un plano aparte)
  // luz cálida desde la plaza
  const l = x.createLinearGradient(0, base - 60, 0, H); l.addColorStop(0, 'rgba(255,214,140,0)'); l.addColorStop(1, 'rgba(255,214,140,.38)'); x.fillStyle = l; x.fillRect(0, base - 60, W, H);
  return c;
}

/* ---------- Esfera del reloj de la Puerta del Sol: doce marcas que se encienden con las campanadas ---------- */
export function pintaReloj(cv, marcas, hora) {
  const x = cv.getContext('2d'), S = cv.width, R = S / 2; x.clearRect(0, 0, S, S); x.save(); x.translate(R, R);
  x.fillStyle = '#e8c15a'; x.beginPath(); x.arc(0, 0, R * .98, 0, 7); x.fill(); x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(0, 0, R * .88, 0, 7); x.fill();
  const N = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 - Math.PI / 2, on = k < marcas || (marcas >= 12);
    x.save(); x.rotate(k * Math.PI / 6); x.fillStyle = '#1c1a17'; x.font = `700 ${R * .2}px ${TIT()}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(N[k], 0, -R * .66); x.restore();
    const px = Math.cos(a + Math.PI / 6) * R * .93, py = Math.sin(a + Math.PI / 6) * R * .93;       // la marca k+1 (la 12.ª cae arriba)
    x.beginPath(); x.arc(px, py, R * .052, 0, 7); x.fillStyle = on ? '#ff9d1c' : '#6b5a2e'; x.fill();
    if (on) { x.beginPath(); x.arc(px, py, R * .085, 0, 7); x.fillStyle = 'rgba(255,190,60,.45)'; x.fill(); } }
  const aguja = (ang, largo, ancho) => { x.save(); x.rotate(ang); x.fillStyle = '#1c1a17'; x.beginPath(); x.roundRect(-ancho / 2, -largo, ancho, largo + R * .1, ancho / 2); x.fill(); x.restore(); };
  const h = hora == null ? 0 : hora; aguja(h * Math.PI * 2 / 12, R * .46, R * .07); aguja((h % 1) * Math.PI * 2, R * .7, R * .045);
  x.fillStyle = '#e8c15a'; x.beginPath(); x.arc(0, 0, R * .07, 0, 7); x.fill(); x.restore();
}

/* ---------- Logotipo ---------- */
export function logoCanvas() { const c = lienzo(1600, 460), x = c.getContext('2d'); x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  const pinta = (t, px, tam, col) => { x.font = `800 ${tam}px ${TIT()}`; x.lineWidth = tam * .09; x.strokeStyle = 'rgba(40,26,6,.9)'; x.strokeText(t, px, 360); x.fillStyle = col; x.fillText(t, px, 360); return x.measureText(t).width; };
  const oro = x.createLinearGradient(0, 60, 0, 380); oro.addColorStop(0, '#fff1b8'); oro.addColorStop(.45, '#f5c518'); oro.addColorStop(1, '#b8791a');
  const marfil = x.createLinearGradient(0, 120, 0, 380); marfil.addColorStop(0, '#ffffff'); marfil.addColorStop(1, '#eadfc4');
  x.font = `800 250px ${TIT()}`; const a = x.measureText('Las').width; x.font = `800 380px ${TIT()}`; const b = x.measureText('12').width; x.font = `800 250px ${TIT()}`; const d = x.measureText('uvas').width;
  let px = (1600 - (a + b + d + 40)) / 2; px += pinta('Las', px, 250, marfil) + 20; px += pinta('12', px, 380, oro) + 20; pinta('uvas', px, 250, marfil); return c; }

/* ---------- Brillo redondo (halos de bombillas y focos) ---------- */
export function halo() { const c = lienzo(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,240,200,.55)'); g.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; }
export function haz() { const c = lienzo(64, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 256); return c; }
export function terciopelo() { const c = lienzo(512, 64), x = c.getContext('2d'); for (let i = 0; i < 512; i++) { const t = (Math.sin(i / 512 * Math.PI * 22) + 1) / 2; x.fillStyle = `rgb(${Math.round(70 + t * 110)},${Math.round(6 + t * 14)},${Math.round(14 + t * 20)})`; x.fillRect(i, 0, 1, 64); } return c; }

/* ---------- Esfera del tablero: reloj de laca verde con números y minutos en champán. El color vivo se queda para las casillas ---------- */
export function esferaReloj() { const S = 1024, c = lienzo(S, S), x = c.getContext('2d'), R = S / 2; x.translate(R, R);
  const g = x.createRadialGradient(-R * .15, -R * .25, R * .05, 0, 0, R); g.addColorStop(0, '#1b6a54'); g.addColorStop(.6, '#0d4434'); g.addColorStop(1, '#062219'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
  x.save(); x.beginPath(); x.arc(0, 0, R * .985, 0, 7); x.clip(); x.globalAlpha = .1; x.strokeStyle = '#f3dcae'; x.lineWidth = 1.5; for (let k = 0; k < 72; k++) { x.save(); x.rotate(k * Math.PI / 36); x.beginPath(); x.moveTo(0, -R * .34); x.quadraticCurveTo(R * .12, -R * .62, 0, -R); x.stroke(); x.restore(); } x.restore(); x.globalAlpha = 1;   // guilloché
  x.strokeStyle = '#e2bd82'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, R * .965, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, R * .9, 0, 7); x.stroke();
  const N = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let k = 0; k < 12; k++) { if (k == 10 || k == 2) continue; x.save(); x.rotate(k * Math.PI / 6); x.fillStyle = '#f0d3a0'; x.font = `700 ${R * .15}px ${TIT()}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(N[k], 0, -R * .79); x.restore(); }
  for (let k = 0; k < 60; k++) { x.save(); x.rotate(k * Math.PI / 30); x.fillStyle = '#e2bd82'; x.fillRect(-2, -R * .955, k % 5 ? 3 : 7, R * .045); x.restore(); }
  return c; }
/* ---------- Lo impreso en el tablero: símbolos de categoría, casillas especiales con su función y el centro ---------- */
const cargaIcono = (svg, t) => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}" `)); });
export function impresionTablero(G, cats, iconos, listo) { Promise.all(cats.map(c => cargaIcono(iconos[c.k], 200))).then(im => { const S = 2160, c = lienzo(S, S), x = c.getContext('2d'), e = S / 720; x.translate(S / 2, S / 2); x.scale(e, e); x.textAlign = 'center'; x.textBaseline = 'middle';
  const ico = (n, k, t) => { if (im[k]) x.drawImage(im[k], n.x - t / 2, n.y - t / 2, t, t); };
  for (let i = 0; i < G.NC; i++) { const n = G.nodo(i); if (G.esTira(i)) { x.fillStyle = '#1c1a17'; x.beginPath(); x.roundRect(n.x - 13, n.y - 28, 26, 26, 6); x.fill(); x.fillStyle = '#fbf6e9'; [[-5.5, -20.5], [5.5, -9.5], [0, -15]].forEach(p => { x.beginPath(); x.arc(n.x + p[0], n.y + p[1], 2.7, 0, 7); x.fill(); }); x.fillStyle = '#1c1a17'; x.font = `800 15px ${TIT()}`; x.fillText('Tira', n.x, n.y + 9); x.fillText('otra vez', n.x, n.y + 24); }
    else ico(n, G.catCasilla(i), G.esUva(i) ? 44 : 42); }
  G.AGUJAS.forEach(a => a.nodos.forEach(i => ico(G.nodo(i), G.catCasilla(i), 33)));
  x.fillStyle = '#1c1a17'; x.font = `800 20px ${TIT()}`; x.fillText('Comodín', 0, -11); x.fillText('y final', 0, 12); listo(c); }); }
/* ---------- Sombra de contacto ---------- */
export function sombra() { const c = lienzo(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return c; }
/* ---------- Panel de retrato: cristal ahumado con marco champán, cara grande a la izquierda y nombre a la derecha ---------- */
export function pintaPanel(cv, d) { const x = cv.getContext('2d'), W = cv.width, H = cv.height; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(6,40,31,.94)'); g.addColorStop(1, 'rgba(2,14,11,.94)'); x.fillStyle = g; x.beginPath(); x.roundRect(14, 40, W - 28, H - 80, 46); x.fill(); const o = x.createLinearGradient(0, 40, W, H); o.addColorStop(0, '#fff0cf'); o.addColorStop(.5, '#d8ae6c'); o.addColorStop(1, '#f6dcae'); x.strokeStyle = o; x.lineWidth = 7; x.stroke();
  const R = H * .385, cx = 60 + R, cy = H / 2; x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fillStyle = '#fbf6e9'; x.fill(); x.clip(); x.imageSmoothingQuality = 'high';
  if (d.foto) { try { x.drawImage(d.foto, cx - R, cy - R, R * 2, R * 2); } catch (e) {} } else { x.fillStyle = '#123f32'; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.fillStyle = '#f6dcae'; x.font = `800 ${R * (d.ini.length > 1 ? .85 : 1.15)}px ${TIT()}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(d.ini, cx, cy + R * .06); }
  x.restore(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.lineWidth = 15; x.strokeStyle = o; x.stroke();
  const tx = cx + R + 44, an = W - tx - 46, og = x.createLinearGradient(0, cy - 90, 0, cy + 80); og.addColorStop(0, '#fff6dd'); og.addColorStop(.5, '#f3cf8c'); og.addColorStop(1, '#c8934a'); x.textAlign = 'left'; x.textBaseline = 'middle'; let t = 190; x.font = `800 ${t}px ${TIT()}`; while (x.measureText(d.nombre).width > an && t > 40) { t -= 5; x.font = `800 ${t}px ${TIT()}`; } x.fillStyle = og; x.fillText(d.nombre, tx, cy - (d.sub ? 34 : 0));
  if (d.sub) { let u = 58; x.font = `600 ${u}px ${TIT()}`; while (x.measureText(d.sub).width > an && u > 24) { u -= 3; x.font = `600 ${u}px ${TIT()}`; } x.fillStyle = '#fff'; x.fillText(d.sub, tx + 4, cy + t * .5 + 18); } }

/* ---------- Disco de la ruleta: seis sectores con símbolo grande. Mismo reparto que la ruleta 2D (sector 0 arriba) ---------- */
export function discoRuleta(cats, iconos, alListo) { const S = 1536, c = lienzo(S, S), x = c.getContext('2d'), R = S / 2;
  const pinta = imgs => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S, S); x.translate(R, R);
    cats.forEach((cat, i) => { const m = (-90 + i * 60) * Math.PI / 180; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, m - Math.PI / 6, m + Math.PI / 6); x.closePath();
      const g = x.createRadialGradient(0, 0, R * .2, 0, 0, R); g.addColorStop(0, aclara(cat.c, .28)); g.addColorStop(.75, cat.c); g.addColorStop(1, aclara(cat.c, -.25)); x.fillStyle = g; x.fill();
      if (imgs && imgs[i]) { x.save(); x.rotate(i * Math.PI / 3); const t = R * .46; x.drawImage(imgs[i], -t / 2, -R * .9, t, t); x.restore(); } }); };
  pinta(null);
  Promise.all(cats.map(cat => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconos[cat.k].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" ')); }))).then(imgs => { pinta(imgs); alListo && alListo(); });
  return c; }
function aclara(hex, t) { const n = parseInt(hex.slice(1), 16), f = k => { const v = (n >> k) & 255; return Math.round(t >= 0 ? v + (255 - v) * t : v * (1 + t)); }; return `rgb(${f(16)},${f(8)},${f(0)})`; }

/* ---------- Caras del dado: marfil con puntos negros ---------- */
export function caraDado(n) { const c = lienzo(256, 256), x = c.getContext('2d'); x.fillStyle = '#fbf6e9'; x.beginPath(); x.roundRect(0, 0, 256, 256, 44); x.fill();
  const g = x.createRadialGradient(90, 80, 10, 128, 128, 190); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(200,188,160,.55)'); x.fillStyle = g; x.beginPath(); x.roundRect(6, 6, 244, 244, 40); x.fill();
  const P = {1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]}[n];
  x.fillStyle = '#1c1a17'; P.forEach(p => { x.beginPath(); x.arc(128 + p[0] * 66, 128 + p[1] * 66, 25, 0, 7); x.fill(); }); return c; }

/* ---------- Frontal de un atril: retrato (o iniciales), nombre y racimo ---------- */
export function pintaAtril(cv, d) { const x = cv.getContext('2d'), W = cv.width, H = cv.height; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f5a46'); g.addColorStop(.6, '#07291f'); g.addColorStop(1, '#041812'); x.fillStyle = g; x.fillRect(0, 0, W, H); const bi = x.createLinearGradient(0, 0, W, H * .7); bi.addColorStop(.2, 'rgba(255,255,255,0)'); bi.addColorStop(.42, 'rgba(255,255,255,.09)'); bi.addColorStop(.5, 'rgba(255,255,255,0)'); x.fillStyle = bi; x.fillRect(0, 0, W, H);
  if (d.activo) { x.strokeStyle = '#ffdf9a'; x.lineWidth = 16; x.strokeRect(8, 8, W - 16, H - 16); }
  const uva = (px, py, r, col) => { x.beginPath(); x.arc(px, py, r, 0, 7); if (col) { const h = x.createRadialGradient(px - r * .35, py - r * .4, r * .1, px, py, r); h.addColorStop(0, '#fff'); h.addColorStop(.35, col); h.addColorStop(1, aclara(col, -.45)); x.fillStyle = h; x.fill(); } else { x.fillStyle = 'rgba(255,255,255,.07)'; x.fill(); x.strokeStyle = 'rgba(251,246,233,.42)'; x.lineWidth = 2.5; x.stroke(); } };
  const cx = W / 2;
  if (d.logo) { [[-1, -1], [0, -1], [1, -1], [-.5, -.12], [.5, -.12], [0, .76]].forEach((p, i) => uva(cx + p[0] * 88, H * .4 + p[1] * 88, 43, d.cats[i].c)); x.fillStyle = '#f6dcae'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${W * .13}px ${TIT()}`; x.fillText('Las 12 uvas', cx, H * .78); return; }
  const cy = H * .345, R = W * .385; x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.closePath(); x.fillStyle = '#fbf6e9'; x.fill(); x.clip(); x.imageSmoothingQuality = 'high';
  if (d.foto) { try { x.drawImage(d.foto, cx - R, cy - R, R * 2, R * 2); } catch (e) {} }
  else { x.fillStyle = '#123f32'; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.fillStyle = '#f6dcae'; x.font = `800 ${R * (d.ini.length > 1 ? .85 : 1.15)}px ${TIT()}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(d.ini, cx, cy + R * .06); }
  x.restore(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.lineWidth = 11; x.strokeStyle = d.activo ? '#ffdf9a' : '#dcb67a'; x.stroke();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let tam = W * .17; x.font = `800 ${tam}px ${TIT()}`; while (x.measureText(d.nombre).width > W * .9 && tam > 24) { tam -= 4; x.font = `800 ${tam}px ${TIT()}`; } x.fillText(d.nombre, cx, H * .745);
  const m = d.meta, r = W * (m == 2 ? .043 : .058), y0 = H * (m == 2 ? .885 : .895);
  d.cats.forEach((c, i) => { for (let k = 0; k < m; k++) uva(cx + (i - 2.5) * r * 2.5, y0 + (m == 2 ? (k - .5) * r * 2.25 : 0), r, (d.u[i] || 0) > k ? c.c : null); });
}

/* ---------- Rótulos sobre la pantalla LED: primer plano de un concursante, nombre con luces, mensajes ---------- */
export function rotuloLED(x, d) { const {W, H} = LED, cx = W * (d.u == null ? .5 : d.u);
  if (d.tipo == 'retrato') { const R = H * (d.grande ? .37 : .3), cy = H * (d.grande ? .47 : .44); x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 40; x.fillStyle = 'rgba(4,18,14,.82)'; x.beginPath(); x.roundRect(cx - R * 2.3, cy - R * 1.32, R * 4.6, R * 2.75, 40); x.fill(); x.restore();
    x.save(); x.beginPath(); x.arc(cx - R * 1.15, cy, R, 0, 7); x.fillStyle = '#fbf6e9'; x.fill(); x.clip();
    if (d.foto) { try { x.drawImage(d.foto, cx - R * 2.15, cy - R, R * 2, R * 2); } catch (e) {} } else { x.fillStyle = '#1c1a17'; x.font = `800 ${R * 1.1}px ${TIT()}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(d.ini, cx - R * 1.15, cy + R * .06); }
    x.restore(); x.beginPath(); x.arc(cx - R * 1.15, cy, R, 0, 7); x.lineWidth = 12; x.strokeStyle = '#f5c518'; x.stroke();
    const oro = x.createLinearGradient(0, cy - 80, 0, cy + 80); oro.addColorStop(0, '#fff1b8'); oro.addColorStop(.5, '#f5c518'); oro.addColorStop(1, '#c8871f'); x.fillStyle = oro; x.textAlign = 'left'; x.textBaseline = 'middle';
    let tam = R * .78; x.font = `800 ${tam}px ${TIT()}`; while (x.measureText(d.nombre).width > R * 2.1 && tam > 30) { tam -= 6; x.font = `800 ${tam}px ${TIT()}`; } x.fillText(d.nombre, cx + R * .05, cy - (d.sub ? R * .12 : 0));
    if (d.sub) { x.fillStyle = '#fbf6e9'; x.font = `600 ${R * .26}px ${TIT()}`; x.fillText(d.sub, cx + R * .07, cy + R * .48); } }
  if (d.tipo == 'luces') { // nombre formado con bombillas: se prepara una vez en su propio lienzo para no tocar el fondo
    if (!d.lz) { let tam = H * .5; const c = lienzo(Math.round(W * .5), H), y = c.getContext('2d'); y.font = `800 ${tam}px ${TIT()}`; while (y.measureText(d.texto).width > W * .42 && tam > 60) { tam -= 10; y.font = `800 ${tam}px ${TIT()}`; }
      const m = lienzo(c.width, H), z = m.getContext('2d'); z.font = y.font; z.textAlign = 'center'; z.textBaseline = 'middle'; z.fillStyle = '#fff6d2'; z.fillText(d.texto, m.width / 2, H * .46); z.globalCompositeOperation = 'destination-in';
      const t = lienzo(18, 18), q = t.getContext('2d'); q.beginPath(); q.arc(9, 9, 7.6, 0, 7); q.fill(); z.fillStyle = z.createPattern(t, 'repeat'); z.fillRect(0, 0, m.width, H);
      y.textAlign = 'center'; y.textBaseline = 'middle'; y.shadowColor = '#ffb020'; y.shadowBlur = 60; y.fillStyle = '#a8690e'; y.fillText(d.texto, c.width / 2, H * .46); y.shadowBlur = 0; y.lineWidth = 6; y.strokeStyle = '#f5c518'; y.strokeText(d.texto, c.width / 2, H * .46); y.drawImage(m, 0, 0); d.lz = c; }
    x.drawImage(d.lz, cx - d.lz.width / 2, 0);
    if (d.sub) { x.fillStyle = '#fbf6e9'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${H * .1}px ${TIT()}`; x.fillText(d.sub, cx, H * .82); } }
}
export function fuegosLED(x, t, lista) { const {W, H} = LED; lista.forEach(f => { const e = (t - f.t0) / f.d; if (e < 0 || e > 1) return; const R = f.r * (1 - Math.pow(1 - e, 3)), a = 1 - e * e;
    x.save(); x.translate(f.x * W, f.y * H); x.globalAlpha = a; x.strokeStyle = f.c; x.lineWidth = 4; x.lineCap = 'round';
    for (let k = 0; k < f.n; k++) { const an = k / f.n * Math.PI * 2, c0 = Math.cos(an), s0 = Math.sin(an); x.beginPath(); x.moveTo(c0 * R * .72, s0 * R * .72 + e * e * 30); x.lineTo(c0 * R, s0 * R + e * e * 44); x.stroke(); }
    x.restore(); }); }
