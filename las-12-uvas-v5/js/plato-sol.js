/* Las 12 uvas · V5 · La Puerta del Sol en 3D para las campanadas: la Real Casa de Correos con relieve, balcones y ventanas cálidas,
   torre con esfera detallada, bola dorada que baja, edificios de la plaza, abeto de luces, gente y fuegos artificiales.
   Es una escena aparte (solo se dibuja cuando la cámara está en la plaza). De ella sale también el panorama de la pantalla del plató.
   Interpretación propia hecha con geometría sencilla: no usa fotos ni modelos de terceros. */
import * as THREE from '../lib/three.module.min.js';
import {crearGente, azar} from './plato-gente.js?v=51';
import * as D from './plato-led.js?v=51';
const V = (x, y, z) => new THREE.Vector3(x, y, z), lam = o => new THREE.MeshLambertMaterial(o), bas = o => new THREE.MeshBasicMaterial(o);
const RELOJ = V(0, 21.2, 2.86), R = 2.5;
export function crearSol(cats, ligero) { const esc = new THREE.Scene(), r = azar(23), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), uno = V(1, 1, 1);
  esc.fog = new THREE.Fog(0x0a1a26, 70, 210);
  // cielo: degradado con estrellas y resplandor cálido de la ciudad
  const cc = D.lienzo(1024, 512), x = cc.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#050f22'); g.addColorStop(.25, '#0a2140'); g.addColorStop(.44, '#14405a'); g.addColorStop(.5, '#3a4238'); g.addColorStop(.52, '#0a1210'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 620; i++) { x.globalAlpha = .2 + r() * .7; x.fillStyle = '#fff8e6'; const s = r() < .08 ? 1.8 : .9; x.fillRect(r() * 1024, r() * 225, s, s); } x.globalAlpha = 1;
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 20), bas({map: D.textura(cc), side: THREE.BackSide, fog: false, depthWrite: false})); esc.add(cielo);
  esc.add(new THREE.HemisphereLight(0x86a8d0, 0x3a2a18, .95)); const luna = new THREE.DirectionalLight(0xffe6c0, 1.0); luna.position.set(-18, 14, 40); esc.add(luna);
  [[-15, 3, 9], [0, 3.5, 11], [15, 3, 9]].forEach(p => { const l = new THREE.PointLight(0xffc27a, 95, 34, 1.7); l.position.set(...p); esc.add(l); }); const lt = new THREE.PointLight(0xffd9a4, 95, 28, 1.7); lt.position.set(0, 16.5, 11); esc.add(lt); const fuego = new THREE.PointLight(0xffffff, 0, 120, 1.2); fuego.position.set(0, 46, 14); esc.add(fuego);
  // texturas: ladrillo, sillería y barandilla
  const tl = D.lienzo(256, 256), a = tl.getContext('2d'); a.fillStyle = '#8f3f2e'; a.fillRect(0, 0, 256, 256); for (let f = 0; f < 32; f++) for (let c = -1; c < 9; c++) { const t = .82 + r() * .3; a.fillStyle = `rgb(${Math.round(172 * t)},${Math.round(80 * t)},${Math.round(58 * t)})`; a.fillRect(c * 32 + (f % 2) * 16 + 1, f * 8 + 1, 30, 6); }
  const ladT = D.textura(tl, {wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping});
  const ts = D.lienzo(256, 128), b = ts.getContext('2d'); b.fillStyle = '#c9bca0'; b.fillRect(0, 0, 256, 128); for (let f = 0; f < 4; f++) for (let c = -1; c < 5; c++) { const t = .92 + r() * .12; b.fillStyle = `rgb(${Math.round(232 * t)},${Math.round(220 * t)},${Math.round(196 * t)})`; b.fillRect(c * 64 + (f % 2) * 32 + 1, f * 32 + 1, 62, 30); }
  const silT = D.textura(ts, {wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping});
  const tb = D.lienzo(128, 64), w = tb.getContext('2d'); w.clearRect(0, 0, 128, 64); w.fillStyle = '#17191c'; w.fillRect(0, 0, 128, 6); w.fillRect(0, 56, 128, 6); for (let c = 0; c < 16; c++) { w.fillRect(c * 8 + 2, 0, 3, 62); } w.strokeStyle = '#17191c'; w.lineWidth = 3; for (let c = 0; c < 4; c++) { w.beginPath(); w.arc(c * 32 + 16, 31, 9, 0, 7); w.stroke(); } const barT = D.textura(tb);
  const tv = D.lienzo(64, 128), v = tv.getContext('2d'), gv = v.createLinearGradient(0, 0, 0, 128); gv.addColorStop(0, '#ffd58c'); gv.addColorStop(1, '#ffb050'); v.fillStyle = gv; v.fillRect(0, 0, 64, 128); v.fillStyle = 'rgba(255,240,205,.55)'; v.fillRect(6, 6, 22, 116); v.fillRect(36, 6, 22, 116); v.fillStyle = '#4a2f18'; [0, 29, 58].forEach(px => v.fillRect(px, 0, 6, 128)); [0, 40, 82, 122].forEach(py => v.fillRect(0, py, 64, 6)); const venT = D.textura(tv);
  const piedra = lam({color: 0xf0e4cb}), piedra2 = lam({color: 0xd6c8a8}), pizarra = lam({color: 0x3a4654}), hierro = lam({color: 0x24282c}), oro = lam({color: 0xf5c65a, emissive: 0xd08a1c, emissiveIntensity: .7});
  const ladM = (rx, ry) => { const t = ladT.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return lam({map: t}); }, silM = (rx, ry) => { const t = silT.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return lam({map: t}); };
  const caja = (w, h, d, px, py, pz, m, padre) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); (padre || esc).add(o); return o; };
  // piezas repetidas (ventanas, marcos, balcones…): se acumulan y se dibujan instanciadas
  const MONT = {marco: [], vidrio: [], losa: [], baranda: [], pil: [], balau: [], frontis: []}, col = [];
  const pon = (k, m0, px, py, pz, sx, sy, sz) => { M.compose(V(px, py, pz), new THREE.Quaternion(), V(sx, sy, sz)); MONT[k].push(new THREE.Matrix4().multiplyMatrices(m0, M)); };
  const I = new THREE.Matrix4(), ventana = (m0, px, py, z, w, h, balcon, prob, front) => { pon('marco', m0, px, py, z + .08, w + .5, h + .5, .22); pon('vidrio', m0, px, py, z + .2, w, h, 1); const on = r() < prob, t = on ? .8 + r() * .35 : .13 + r() * .08; col.push(on ? [t, t * .93, t * .82] : [t * .7, t * .9, t * 1.2]);
    if (front) pon('frontis', m0, px, py + h / 2 + .42, z + .22, w + .75, .2, .5); if (balcon) { pon('losa', m0, px, py - h / 2 - .22, z + .5, w + .85, .16, .95); pon('baranda', m0, px, py - h / 2 + .32, z + .95, w + .8, .92, 1); } };
  /* --- Real Casa de Correos --- */
  const W = 47, zc = 0;
  caja(W, 4.9, 11, 0, 2.45, -5.5, silM(16, 3)); caja(W - .5, 8.2, 10.6, 0, 9, -5.5, ladM(14, 4)); caja(W + .7, .45, 11.6, 0, 5, -5.5, piedra); caja(W + .5, .22, 11.4, 0, 9, -5.5, piedra2); caja(W + 1.2, .5, 12, 0, 13.2, -5.5, piedra); caja(W + .6, .35, 11.4, 0, 12.75, -5.5, piedra2);
  const paso = 2.92; for (let k = -7; k <= 7; k++) { const px = k * paso, cen = Math.abs(k) <= 1, z = cen ? .85 : 0; ventana(I, px, 7.05, z, 1.25, 2.5, true, .86, true); ventana(I, px, 10.85, z, 1.2, 2.1, !cen, .7, false); ventana(I, px, 2.25, z, 1.35, 3, false, .92, false); if (!cen) pon('pil', I, px + paso / 2, 9, .06, .5, 7.6, .26); }
  pon('pil', I, -7.5 * paso, 9, .1, .9, 7.8, .4); pon('pil', I, 7.5 * paso, 9, .1, .9, 7.8, .4);
  for (let k = -46; k <= 46; k++) if (Math.abs(k) > 9) pon('balau', I, k * .5, 13.85, .1, .16, .8, .16); caja(W + .4, .16, .5, 0, 14.3, .1, piedra);
  for (let k = -8; k <= 8; k++) if (Math.abs(k) > 1) { const o = caja(.55, 1.15, .55, k * 2.86, 14, .1, piedra); void o; }
  // cuerpo central adelantado con pilastras y frontón
  caja(10, 13, 1.2, 0, 6.5, .2, ladM(3.4, 4.5)); caja(10.3, 5, 1.5, 0, 2.5, .2, silM(4, 3)); [-4.7, -1.5, 1.5, 4.7].forEach(px => caja(.62, 8, .4, px, 9, .95, piedra)); caja(10.9, .5, 2, 0, 13.2, .3, piedra);
  const tri = new THREE.Shape(); tri.moveTo(-5.4, 0); tri.lineTo(5.4, 0); tri.lineTo(0, 2.5); tri.closePath(); const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, {depth: 1.4, bevelEnabled: true, bevelSize: .18, bevelThickness: .18, bevelSegments: 1}), piedra); fr.position.set(0, 13.55, -.3); esc.add(fr);
  const tri2 = new THREE.Shape(); tri2.moveTo(-4.1, .35); tri2.lineTo(4.1, .35); tri2.lineTo(0, 2); tri2.closePath(); const fr2 = new THREE.Mesh(new THREE.ShapeGeometry(tri2), ladM(1, 1)); fr2.position.set(0, 13.6, 1.31); esc.add(fr2);
  // bandera y escudo sugeridos: dos mástiles
  [-3.2, 3.2].forEach(px => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 3, 6), hierro); m.position.set(px, 9.6, 2.1); m.rotation.x = .9; esc.add(m); });
  // torre: basa, cuerpo del reloj, cornisas, templete con campana, cúpula y mástil con la bola
  caja(8.2, 3.2, 6.2, 0, 15.6, -.8, silM(3, 2)); caja(7.2, 8, 5.4, 0, 21, -.2, ladM(2.4, 3)); [-3.25, 3.25].forEach(px => caja(.95, 8, .6, px, 21, 2.45, piedra)); caja(8.3, .45, 6.4, 0, 17.3, -.2, piedra); caja(8.5, .55, 6.6, 0, 25.2, -.2, piedra); caja(7.8, .3, 6, 0, 24.75, -.2, piedra2);
  const marco = new THREE.Mesh(new THREE.TorusGeometry(R + .2, .24, 14, 72), piedra); marco.position.copy(RELOJ).add(V(0, 0, -.12)); esc.add(marco); const marco2 = new THREE.Mesh(new THREE.TorusGeometry(R + .02, .08, 10, 72), oro); marco2.position.copy(RELOJ).add(V(0, 0, .04)); esc.add(marco2);
  const cv = D.lienzo(1024, 1024), tex = D.textura(cv); D.pintaReloj(cv, 0, 11.93); const esfera = new THREE.Mesh(new THREE.CircleGeometry(R, 72), bas({map: tex, toneMapped: false})); esfera.position.copy(RELOJ); esc.add(esfera);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(R * 6.4, R * 6.4), bas({map: D.textura(D.halo()), transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffd28a})); halo.position.copy(RELOJ).add(V(0, 0, .1)); esc.add(halo);
  [[-1.9, 1.5], [1.9, 1.5], [-1.9, -1.9], [1.9, -1.9]].forEach(p => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.26, .3, 3.3, 10), piedra); c.position.set(p[0], 27.1, p[1]); esc.add(c); }); caja(5.2, .4, 5.2, 0, 28.9, -.2, piedra);
  const camp = new THREE.Mesh(new THREE.CylinderGeometry(.35, 1, 1.5, 18), oro); camp.geometry.translate(0, -.75, 0); camp.position.set(0, 28.5, -.2); esc.add(camp);
  const cup = new THREE.Mesh(new THREE.SphereGeometry(2.35, 24, 12, 0, 6.2832, 0, Math.PI / 2), pizarra); cup.position.set(0, 29.1, -.2); cup.scale.y = 1.05; esc.add(cup); for (let k = 0; k < 8; k++) { const n = new THREE.Mesh(new THREE.TorusGeometry(2.38, .045, 5, 14, Math.PI / 2), oro); n.position.copy(cup.position); n.rotation.y = k * Math.PI / 4; n.scale.y = 1.05; esc.add(n); }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 6.4, 8), hierro); mast.position.set(0, 34.5, -.2); esc.add(mast); const bola = new THREE.Mesh(new THREE.SphereGeometry(.62, 20, 14), oro); bola.position.set(0, 37, -.2); esc.add(bola);
  /* --- edificios de la plaza y horizonte --- */
  const edificio = (px, pz, ry, w, pisos, color) => { const h = pisos * 3.5 + 1, m0 = new THREE.Matrix4().compose(V(px, 0, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), uno), gr = new THREE.Group(); gr.applyMatrix4(m0); esc.add(gr);
    caja(w, h, 9, 0, h / 2, -4.5, lam({color}), gr); caja(w + .8, .5, 9.8, 0, h, -4.5, piedra2, gr); caja(w + .3, .3, 9.4, 0, 3.8, -4.5, piedra2, gr); caja(w - 1, 2.2, 7, 0, h + 1.2, -4.5, pizarra, gr); const n = Math.floor(w / 2.6);
    for (let p = 0; p < pisos; p++) for (let k = 0; k < n; k++) ventana(m0, (k - (n - 1) / 2) * 2.6, 2 + p * 3.5, 0, 1.05, p ? 2.1 : 2.4, p > 0, p ? .42 : .95, false); };
  [[37, -3, 0, 16, 6, 0xd8c39a], [53.5, 1.5, .38, 15, 6, 0xcfa98c], [66, 11, .8, 16, 5, 0xdccdb0], [74, 26, 1.2, 17, 6, 0xc9b28c]].forEach(d => { edificio(d[0], d[1], -d[2], d[3], d[4], d[5]); edificio(-d[0], d[1], d[2], d[3], d[4] + (d[4] == 5 ? 1 : 0), d[5]); });
  const th = D.lienzo(256, 256), y = th.getContext('2d'); y.fillStyle = '#1a2430'; y.fillRect(0, 0, 256, 256); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { y.fillStyle = r() < .34 ? '#ffce85' : '#0f1820'; y.fillRect(i * 16 + 4, j * 16 + 3, 8, 10); } const hm = lam({map: D.textura(th), emissive: 0xffffff, emissiveMap: D.textura(th), emissiveIntensity: .55}), hor = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), hm, 64);
  for (let k = 0; k < 64; k++) { const an = k / 64 * 6.2832 + r() * .05, d = 105 + r() * 30, h = 18 + r() * 26; M.compose(V(Math.sin(an) * d, h / 2, 30 - Math.cos(an) * d), q.setFromEuler(e.set(0, -an, 0)), V(11 + r() * 5, h, 10)); hor.setMatrixAt(k, M); } esc.add(hor);
  const inst = (k, geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, MONT[k].length); MONT[k].forEach((mm, i) => m.setMatrixAt(i, mm)); m.frustumCulled = false; esc.add(m); return m; }, cubo = new THREE.BoxGeometry(1, 1, 1), plano = new THREE.PlaneGeometry(1, 1);
  inst('marco', cubo, piedra); inst('losa', cubo, piedra2); inst('pil', cubo, piedra); inst('balau', cubo, piedra); inst('frontis', cubo, piedra); inst('baranda', plano, lam({map: barT, transparent: true, alphaTest: .35, side: THREE.DoubleSide})); const vi = inst('vidrio', plano, bas({map: venT})); col.forEach((c, i) => vi.setColorAt(i, new THREE.Color(...c)));
  // suelo de la plaza con charcos de luz
  const tp = D.lienzo(512, 512), s = tp.getContext('2d'); s.fillStyle = '#2b2a28'; s.fillRect(0, 0, 512, 512); [[256, 200, 220, .5], [120, 260, 130, .35], [400, 260, 130, .35]].forEach(o => { const gg = s.createRadialGradient(o[0], o[1], 8, o[0], o[1], o[2]); gg.addColorStop(0, `rgba(255,196,110,${o[3]})`); gg.addColorStop(1, 'rgba(255,196,110,0)'); s.fillStyle = gg; s.fillRect(0, 0, 512, 512); });
  const su = new THREE.Mesh(new THREE.PlaneGeometry(200, 160), lam({map: D.textura(tp)})); su.rotation.x = -Math.PI / 2; su.position.set(0, 0, 40); esc.add(su);
  // abeto de luces y guirnaldas
  const pa = [], ca = [], cl = new THREE.Color(); const NA = ligero ? 420 : 900; { const co = new THREE.Mesh(new THREE.ConeGeometry(4.1, 14.4, 28), lam({color: 0x0f3a26})); co.position.set(17.5, 7.6, 13); esc.add(co); const es = new THREE.Mesh(new THREE.OctahedronGeometry(.75, 0), bas({color: 0xffe9a8})); es.position.set(17.5, 15.5, 13); es.scale.y = 1.5; esc.add(es); }
  for (let k = 0; k < NA; k++) { const t = 1 - Math.sqrt(1 - r() * .985), an = r() * 6.283, ra = 4.2 * (1 - t) + .12; pa.push(17.5 + Math.cos(an) * ra, .6 + t * 14, 13 + Math.sin(an) * ra); cl.set(k % 9 == 0 ? cats[Math.floor(k / 9) % 6].c : '#ffcf7a'); ca.push(cl.r, cl.g, cl.b); }
  // cornisas con hilo de bombillas
  for (let k = 0; k <= 90; k++) { pa.push(-23.4 + 46.8 * k / 90, 13.05, .75); cl.set('#ffcf8a'); ca.push(cl.r * .7, cl.g * .7, cl.b * .7); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(ca, 3)); esc.add(new THREE.Points(pg, new THREE.PointsMaterial({map: D.textura(D.halo()), size: .62, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false})));
  // la plaza llena: miran al reloj
  const gente = [], NG = ligero ? 170 : 430; for (let k = 0; k < NG; k++) { const f = Math.sqrt(r()), pz = 6 + f * 33, px = (r() - .5) * (36 + pz * .9); if (Math.hypot(px - 17.5, pz - 13) < 5) continue; gente.push({x: px, y: 0, z: pz, ry: Math.PI}); }
  const G = crearGente(gente, 91, 1.15); G.u.uAp.value = .15; esc.add(G.malla);
  /* --- fuegos artificiales --- */
  const NB = 9, NP = ligero ? 70 : 130, tot = NB * NP, FO = new Float32Array(tot * 3), FD = new Float32Array(tot * 3), FC = new Float32Array(tot * 3), FT = new Float32Array(tot * 2); FT.fill(-99); const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.BufferAttribute(FO, 3)); fg.setAttribute('aD', new THREE.BufferAttribute(FD, 3)); fg.setAttribute('aC', new THREE.BufferAttribute(FC, 3)); fg.setAttribute('aT', new THREE.BufferAttribute(FT, 2)); const uT = {value: 0};
  const fm = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uT, uM: {value: D.textura(D.halo())}, uE: {value: 1}},
    vertexShader: 'attribute vec3 aD, aC; attribute vec2 aT; uniform float uT, uE; varying vec3 vC; varying float vA; void main(){ float e = (uT - aT.x) / aT.y; vec3 p = position + aD * (1. - exp(-3.2 * e)) + vec3(0., -5. * e * e, 0.); vA = e < 0. || e > 1. ? 0. : (1. - e * e) * (.7 + .3 * sin(uT * 40. + aD.x * 9.)); vC = mix(vec3(1., .95, .8), aC, smoothstep(0., .25, e)); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = vA > 0. ? uE * 620. / -mv.z * (1. - .45 * e) : 0.; }',
    fragmentShader: 'uniform sampler2D uM; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(uM, gl_PointCoord); gl_FragColor = vec4(vC * vA * t.a * 1.5, 1.); }'});
  const FU = new THREE.Points(fg, fm); FU.frustumCulled = false; esc.add(FU); let sig = 0, prox = 0, activos = false, dest = 0;
  function cohete(T) { const n = sig++ % NB, o = V((Math.random() - .5) * 84, 33 + Math.random() * 20, -18 - Math.random() * 34), c = new THREE.Color(cats[Math.floor(Math.random() * 6)].c), RR = 8 + Math.random() * 8, d = 1.7 + Math.random() * .9; if (Math.abs(o.x) < 8) o.x += 12 * Math.sign(o.x || 1); for (let k = 0; k < NP; k++) { const i = n * NP + k, u = Math.random() * 2 - 1, an = Math.random() * 6.283, s = Math.sqrt(1 - u * u), v = RR * (.82 + Math.random() * .2); FO.set([o.x, o.y, o.z], i * 3); FD.set([s * Math.cos(an) * v, u * v, s * Math.sin(an) * v], i * 3); const b = k % 5 == 0; FC.set(b ? [1, .9, .7] : [c.r, c.g, c.b], i * 3); FT.set([T, d], i * 2); } ['position', 'aD', 'aC', 'aT'].forEach(k => fg.attributes[k].needsUpdate = true); fuego.color.copy(c); dest = 1; }
  let bajando = -1, badajo = 0;
  return {esc, RELOJ, R, gente: G,
    reinicia() { D.pintaReloj(cv, 0, 11.93); tex.needsUpdate = true; activos = false; FT.fill(-99); fg.attributes.aT.needsUpdate = true; bola.position.y = 37; bajando = -1; G.u.uEu.value = 0; G.u.uAp.value = .15; halo.material.opacity = .3; },
    baja() { bajando = 0; },
    campanada(k) { D.pintaReloj(cv, k, 0); tex.needsUpdate = true; badajo = 1; halo.material.opacity = .95; G.u.uAp.value = .15 + k * .05; },
    feliz() { activos = true; prox = 0; G.u.uEu.value = 1; },
    cuadro(T, dt) { uT.value = T; G.u.uT.value = T; if (bajando >= 0 && bajando < 1) { bajando = Math.min(1, bajando + dt / 2.6); bola.position.y = 37 - 3.6 * bajando; } halo.material.opacity += (.3 - halo.material.opacity) * Math.min(1, dt * 2.4); badajo *= Math.exp(-dt * 1.4); camp.rotation.z = Math.sin(T * 7) * .16 * badajo; dest *= Math.exp(-dt * 2.6); fuego.intensity = dest * 1500; if (activos && T > prox) { cohete(T); prox = T + .24 + Math.random() * .42; } }};
}
