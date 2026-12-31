/* Las 12 uvas · V5 · Plató en tres dimensiones (Three.js).
   Es una capa de espectáculo: lee el estado del juego (window.uvas) y lo representa. No decide nada: si WebGL no existe,
   falla o se pierde el contexto, se quita la clase «p3d» y el juego sigue en 2D con las mismas reglas, locuciones y leyenda.
   La ruleta y el tablero 3D ocupan el mismo sitio que sus versiones 2D: la capa SVG (botón de girar, casillas de destino)
   se proyecta sobre el plano del tablero con una homografía, así los toques y el foco del teclado siguen siendo HTML accesible. */
import * as THREE from '../lib/three.module.min.js';
import {Reflector} from '../lib/Reflector.js';
import * as D from './plato-led.js?v=52';
import {crearGente} from './plato-gente.js?v=52';
import {crearSol} from './plato-sol.js?v=52';

const K = 5 / 340, Y0 = .5, YT = .64, YR = 1.0, ORO = 0xffc960, RAD = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, y, z), $ = id => document.getElementById(id);
const P = {listo: false};
let U, ren, esc, cam, reloj3 = new THREE.Clock(), anims = [], canvas;
let refl, tinte, tiras = [], centro, gRuleta, gTablero, rueda, puntero, bombMat = [], cubo, fichas = [], atriles = [], gAtriles;
let led, relojSol, logo, luzAcento, foco, publico = [], haces = [], halos, ambiente, sol;
const acento = new THREE.Color(ORO), acentoObj = new THREE.Color(ORO);
const camPos = V(0, 3, 15.5), camTgt = V(0, 3.4, -2), objPos = camPos.clone(), objTgt = camTgt.clone();
let sol3 = null, mundo = 'plato', panel = null, bombs = null, onda = null, camino = null, telones = [], extras = [], finos = [];
let cuna = null, fov = 42, objFov = 42, vel = 2.2, desvio = {x: 0, y: 0}, objDesvio = {x: 0, y: 0}, plano = '', oscuro = 0, objOscuro = 0, ruta = null, escala = 1, lentos = 0, ultMov = 0, par = false;

/* ---------- utilidades ---------- */
const std = o => new THREE.MeshStandardMaterial(o), fis = o => new THREE.MeshPhysicalMaterial(o), bas = o => new THREE.MeshBasicMaterial(o);
let cepT = null;   // cepillado: vetas finas en la rugosidad
const cepillado = () => { if (cepT) return cepT; const c = D.lienzo(256, 256), x = c.getContext('2d'); x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const v = 110 + Math.random() * 110; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.fillRect(0, Math.random() * 256, 256, .6 + Math.random() * 1.2); } cepT = new THREE.CanvasTexture(c); cepT.wrapS = cepT.wrapT = THREE.RepeatWrapping; cepT.repeat.set(2, 3); return cepT; };
const laton = () => std({color: 0xe2bd82, metalness: 1, roughness: .52, roughnessMap: cepillado()});
const negroB = () => fis({color: 0x050908, roughness: .16, metalness: .2, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .8});
// entorno de estudio: oscuro, con cajas de luz cálidas arriba y verdes a los lados. Es lo que se refleja en el metal y el cristal.
function entorno() { const e = new THREE.Scene(); e.background = new THREE.Color(0x07100d); const caja = (w, h, d, x, y, z, c, k) => { const m = malla(new THREE.BoxGeometry(w, h, d), bas({color: new THREE.Color(c).multiplyScalar(k)}), [x, y, z]); e.add(m); };
  for (let i = -2; i <= 2; i++) caja(1.1, .2, 9, i * 3.2, 7, 0, 0xffe2b0, 9); caja(12, 1.2, .2, 0, 4.4, 9, 0xfff0d8, 5); caja(.2, 5, 7, 10, 3, 0, 0x2fae8b, 1.6); caja(.2, 5, 7, -10, 3, 0, 0x2fae8b, 1.6); caja(14, 2.6, .2, 0, 2.6, -10, 0x1f6a7a, 1.4); caja(24, .2, 24, 0, -3, 0, 0x0a1411, 1); return e; }
const lineaLuz = (r, ancho, y, k) => { const t = malla(new THREE.RingGeometry(r, r + ancho, 128), bas({color: ORO, transparent: true, opacity: .95}), [0, y, 0]); t.rotation.x = -Math.PI / 2; t.userData.base = k == null ? 1 : k; tiras.push(t); return t; };
let sombraT = null; const sombra = (r, x, z, op) => { sombraT = sombraT || D.textura(D.sombra()); const m = malla(new THREE.PlaneGeometry(r * 2, r * 2), bas({map: sombraT, transparent: true, opacity: op == null ? .8 : op, depthWrite: false, color: 0}), [x, .009, z]); m.rotation.x = -Math.PI / 2; return m; };
const malla = (g, m, p) => { const o = new THREE.Mesh(g, m); if (p) o.position.set(p[0], p[1], p[2]); return o; };
function anim(dur, paso, fin) { anims.push({t: 0, dur, paso, fin}); }
const suave = t => t * t * (3 - 2 * t);
function cristal(hex) { return fis({color: hex, roughness: .16, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, emissive: hex, emissiveIntensity: .2, envMapIntensity: .7}); }

/* ---------- construcción del plató ---------- */
function construir() {
  esc = new THREE.Scene(); esc.background = new THREE.Color(0x020605); esc.fog = new THREE.Fog(0x020605, 30, 70);
  const pm = new THREE.PMREMGenerator(ren); esc.environment = pm.fromScene(entorno(), .035).texture; esc.environmentIntensity = .62;
  cam = new THREE.PerspectiveCamera(fov, innerWidth / innerHeight, .3, 120);
  ambiente = new THREE.HemisphereLight(0xa6e0cd, 0x0a0f0c, .5); esc.add(ambiente);
  sol = new THREE.DirectionalLight(0xfff0d2, 1.5); sol.position.set(4, 14, 9); esc.add(sol);
  luzAcento = new THREE.PointLight(ORO, 60, 30, 1.6); luzAcento.position.set(0, 6, 1); esc.add(luzAcento);
  foco = new THREE.PointLight(0xfff2d0, 0, 14, 1.5); esc.add(foco);

  // suelo negro pulido: espejo real (se quita en calidad baja) y un velo oscuro para que el reflejo sea suave
  refl = new Reflector(new THREE.CircleGeometry(34, 72), {textureWidth: 768, textureHeight: 768, multisample: 0, color: 0x8a8a8a, clipBias: .002});
  // el espejo se rehace una de cada dos imágenes: queda velado y no se nota, y descarga la gráfica
  { const rehace = refl.onBeforeRender; let par2 = 0; refl.onBeforeRender = (r, e, c) => { if ((par2 ^= 1) || refl.fuerza) { refl.fuerza = false; rehace(r, e, c); } }; }
  refl.rotation.x = -Math.PI / 2; esc.add(refl);
  tinte = malla(new THREE.CircleGeometry(34, 72), bas({color: 0x030806, transparent: true, opacity: .56}), [0, .006, 0]); tinte.rotation.x = -Math.PI / 2; esc.add(tinte);
  // anillos del suelo: metal champán con tira de luz empotrada
  [7.0, 9.4, 12.2].forEach((r, i) => { const a = malla(new THREE.TorusGeometry(r, .055, 10, 128), laton(), [0, .04, 0]); a.rotation.x = Math.PI / 2; esc.add(a); esc.add(lineaLuz(r + .1, .13, .012, .8 - i * .15)); });
  // plataforma central elevada: tres escalones de canto biselado, con luz bajo cada labio
  centro = new THREE.Group(); esc.add(centro); esc.add(sombra(8.4, 0, 0, .85));
  [[6.05, 0, .17], [5.6, .17, .17], [5.14, .34, Y0 - .34]].forEach(([r, y0, h], i) => { centro.add(malla(new THREE.CylinderGeometry(r - .05, r, h, 128), negroB(), [0, y0 + h / 2, 0])); const c = malla(new THREE.TorusGeometry(r - .05, i == 2 ? .075 : .045, 12, 144), laton(), [0, y0 + h, 0]); c.rotation.x = Math.PI / 2; centro.add(c);
    if (i < 2) { const t = lineaLuz(r - .4 + (i ? -.02 : 0), .1, y0 + h + .012, 1); centro.add(t); } });
  { const t = lineaLuz(6.09, .16, .014, 1.05); esc.add(t); }
  construirTablero(); construirRuleta(); construirDado();
  construirPantalla(); construirLogo(); construirArquitectura(); construirGradas(); construirFocos(); construirTelones(); construirCamino();
  try { sol3 = crearSol(U.CATS, U.X.calidad == 'baja'); } catch (e) { console.warn('sin plaza 3D', e); sol3 = null; }
  gAtriles = new THREE.Group(); esc.add(gAtriles);
}

function construirTablero() { const G = U.geo, C = U.CATS; gTablero = new THREE.Group(); centro.add(gTablero);
  const mats = C.map(c => cristal(parseInt(c.c.slice(1), 16))), marfil = fis({color: 0xfbf6e9, roughness: .25, clearcoat: 1}), negro = std({color: 0x0b0f0d, metalness: .5, roughness: .3});
  // base y esfera dorada
  const b = malla(new THREE.CylinderGeometry(4.96, 4.96, .06, 96), negroB(), [0, Y0 + .03, 0]); gTablero.add(b);
  const esf = malla(new THREE.CircleGeometry((G.TR0 - 13) * K, 96), fis({map: D.textura(D.esferaReloj()), metalness: .25, roughness: .3, clearcoat: .8, clearcoatRoughness: .2}), [0, Y0 + .065, 0]); esf.rotation.x = -Math.PI / 2; gTablero.add(esf);
  const aro = malla(new THREE.TorusGeometry(4.93, .07, 10, 120), laton(), [0, Y0 + .08, 0]); aro.rotation.x = Math.PI / 2; gTablero.add(aro);
  // casillas del anillo: sectores de cristal con bisel
  const sectorG = (r0, r1, a0, a1) => { const s = new THREE.Shape(), f0 = -a0 * RAD, f1 = -a1 * RAD;
    s.absarc(0, 0, r1 * K, f0, f1, true); s.absarc(0, 0, r0 * K, f1, f0, false); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: .1, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 8}); g.rotateX(-Math.PI / 2); return g; };
  P.casillas = {};
  for (let i = 0; i < G.NC; i++) { const a = -90 + i * (360 / G.NC), u = G.esUva(i), c = G.catCasilla(i), m = G.esTira(i) ? marfil : mats[c];
    const t = malla(sectorG((u ? G.TR0 - 12 : G.TR0) + 2, (u ? G.TR1 + 12 : G.TR1) - 2, a - 7.5 + .7, a + 7.5 - .7), m, [0, Y0 + .04, 0]); gTablero.add(t); P.casillas[i] = t;
    const n = G.nodo(i);
    if (u) { // casilla de premio: borde champán y, en el extremo, una copa oscura con tres uvas de cristal encendidas
      const ar = a * RAD, px = Math.cos(ar) * 305 * K, pz = Math.sin(ar) * 305 * K, copa = malla(new THREE.CylinderGeometry(22 * K, 19 * K, .1, 36), negroB(), [px, YT + .1, pz]), aro = malla(new THREE.TorusGeometry(21.5 * K, .035, 10, 40), laton(), [px, YT + .155, pz]); aro.rotation.x = Math.PI / 2; gTablero.add(copa, aro);
      const col = new THREE.Color(C[c].c), mu = fis({color: col, roughness: .12, clearcoat: 1, emissive: col, emissiveIntensity: .75}); P.uvasPremio = P.uvasPremio || []; P.uvasPremio.push(mu);
      [[-7.4, -5.2], [7.4, -5.2], [0, 7]].forEach(q => { const g = malla(new THREE.SphereGeometry(8.4 * K, 20, 14), mu, [px + q[0] * K, YT + .2, pz + q[1] * K]); gTablero.add(g); }); } }
  // agujas: pista oscura y tres casillas cada una
  G.AGUJAS.forEach(ag => { const pista = malla(new THREE.BoxGeometry((G.TR0 - 6) * K, .06, 77 * K), negro, [0, Y0 + .1, 0]); pista.geometry.translate((G.TR0 - 6) * K / 2, 0, 0); pista.rotation.y = -ag.ang * RAD; gTablero.add(pista);
    ag.nodos.forEach(i => { const n = G.nodo(i), t = malla(new THREE.BoxGeometry(45 * K, .14, 66 * K), mats[G.catCasilla(i)], [n.x * K, Y0 + .14, n.y * K]); t.rotation.y = -n.a * RAD; gTablero.add(t); P.casillas[i] = t; }); });
  const hub = malla(new THREE.CylinderGeometry((G.RC + 7) * K, (G.RC + 7) * K, .1, 48), negro, [0, Y0 + .07, 0]); gTablero.add(hub);
  const hub2 = malla(new THREE.CylinderGeometry(G.RC * K, G.RC * K, .12, 48), marfil, [0, Y0 + .08, 0]); gTablero.add(hub2); P.casillas[G.CENTRO] = hub2;
  // todo lo impreso (símbolos de categoría, «Tira otra vez», «Comodín y final») va en una lámina transparente sobre las casillas
  const lam = malla(new THREE.PlaneGeometry(720 * K, 720 * K), bas({transparent: true, depthWrite: false, toneMapped: false}), [0, Y0 + .226, 0]); lam.rotation.x = -Math.PI / 2; lam.renderOrder = 1; gTablero.add(lam); lam.visible = false;
  D.impresionTablero(G, C, U.ICONOS, cv => { lam.material.map = D.textura(cv, {anisotropy: 8}); lam.material.needsUpdate = true; lam.visible = true; ultMov = performance.now(); });
}

function construirRuleta() { const C = U.CATS, R = 292 * K; gRuleta = new THREE.Group(); centro.add(gRuleta);
  rueda = new THREE.Group(); rueda.position.y = Y0; gRuleta.add(rueda);
  const tex = D.textura(D.discoRuleta(C, U.ICONOS, () => { tex.needsUpdate = true; ultMov = performance.now(); }), {anisotropy: 8}); tex.repeat.set(1 / (2 * R), 1 / (2 * R)); tex.offset.set(.5, .5);
  const laca = fis({map: tex, roughness: .34, clearcoat: .55, clearcoatRoughness: .3, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .2, envMapIntensity: .3, specularIntensity: .5});
  for (let i = 0; i < 6; i++) { const f0 = (90 - 60 * i + 29.5) * RAD, f1 = (90 - 60 * i - 29.5) * RAD, sh = new THREE.Shape(); sh.moveTo(Math.cos((f0 + f1) / 2) * .05, Math.sin((f0 + f1) / 2) * .05); sh.lineTo(Math.cos(f0) * (R - .04), Math.sin(f0) * (R - .04)); sh.absarc(0, 0, R - .04, f0, f1, true); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth: .1, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelOffset: -.035, bevelSegments: 3, curveSegments: 28}); g.rotateX(-Math.PI / 2); rueda.add(malla(g, [laca, fis({color: new THREE.Color(C[i].c).multiplyScalar(.55), roughness: .3, clearcoat: 1})], [0, YR - Y0 - .135, 0])); }
  rueda.add(malla(new THREE.CylinderGeometry(R, R, YR - Y0 - .12, 96, 1, true), laton(), [0, (YR - Y0) / 2, 0]));
  cuna = malla(new THREE.CircleGeometry(R * .985, 24, Math.PI / 3, Math.PI / 3), bas({color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}), [0, YR + .012, 0]); cuna.rotation.x = -Math.PI / 2; cuna.visible = false; gRuleta.add(cuna);   // destello del sector exacto que queda bajo la flecha
  const met = std({color: 0xf0d6a4, metalness: 1, roughness: .28});
  for (let i = 0; i < 6; i++) { const s = malla(new THREE.BoxGeometry(.045, .07, R - .1), met, [0, YR - Y0 + .04, 0]); s.geometry.translate(0, 0, -(R - .1) / 2 - .05); s.rotation.y = -(i * 60 + 30) * RAD; rueda.add(s); }
  const clavos = new THREE.InstancedMesh(new THREE.CylinderGeometry(.075, .075, .22, 12), fis({color: 0xfffdf5, roughness: .15, clearcoat: 1}), 24), m = new THREE.Matrix4();
  for (let k = 0; k < 24; k++) { const a = k * 15 * RAD; m.makeTranslation(Math.cos(a) * (R - 13 * K), YR - Y0 + .1, Math.sin(a) * (R - 13 * K)); clavos.setMatrixAt(k, m); } rueda.add(clavos);
  // aro fijo con bombillas (dos tandas que se alternan) y buje con el botón
  const aro = malla(new THREE.TorusGeometry(R + 22 * K, .22, 14, 120), std({color: 0x0b0f0d, metalness: .6, roughness: .3}), [0, YR - .12, 0]); aro.rotation.x = Math.PI / 2; gRuleta.add(aro);
  const aro2 = malla(new THREE.TorusGeometry(R + 40 * K, .05, 8, 120), laton(), [0, YR - .2, 0]); aro2.rotation.x = Math.PI / 2; gRuleta.add(aro2);
  bombs = new THREE.InstancedMesh(new THREE.SphereGeometry(.095, 14, 10), bas({color: 0xffffff, toneMapped: false}), 36); for (let k = 0; k < 36; k++) { const a = k * 10 * RAD; m.makeTranslation(Math.sin(a) * (R + 22 * K), YR + .11, -Math.cos(a) * (R + 22 * K)); bombs.setMatrixAt(k, m); bombs.setColorAt(k, new THREE.Color(ORO)); } gRuleta.add(bombs);   // la 0, bajo la flecha; giran como el reloj
  gRuleta.add(malla(new THREE.CylinderGeometry(96 * K, 104 * K, .22, 64), std({color: 0x0b0f0d, metalness: .6, roughness: .3}), [0, YR + .09, 0]));
  const cv = D.lienzo(512, 512), x = cv.getContext('2d'); P.pintaBuje = (txt, col) => { x.clearRect(0, 0, 512, 512); x.fillStyle = col || '#fbf6e9'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill();
    const g = x.createRadialGradient(170, 150, 20, 256, 256, 260); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill();
    x.fillStyle = '#1c1a17'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${txt.length > 6 ? 96 : 128}px ${getComputedStyle(document.documentElement).getPropertyValue('--titulo')}`; x.fillText(txt, 256, 266); P.bujeTex.needsUpdate = true; ultMov = performance.now(); };
  P.bujeTex = D.textura(cv); const buje = malla(new THREE.CircleGeometry(82 * K, 64), bas({map: P.bujeTex, toneMapped: false}), [0, YR + .205, 0]); buje.rotation.x = -Math.PI / 2; gRuleta.add(buje); P.pintaBuje('Girar');
  // puntero articulado, arriba (lado lejano)
  puntero = new THREE.Group(); puntero.position.set(0, YR + .2, -(R + 34 * K));
  const pico = malla(new THREE.ConeGeometry(.3, .95, 4), fis({color: 0xfbf6e9, roughness: .2, clearcoat: 1}), [0, 0, .42]); pico.rotation.x = Math.PI / 2; pico.rotation.z = Math.PI / 4; pico.scale.set(1, 1, .42); puntero.add(pico);
  puntero.add(malla(new THREE.SphereGeometry(.14, 16, 12), laton())); gRuleta.add(puntero);
}

function construirDado() { const mats = [3, 4, 2, 5, 1, 6].map(n => fis({map: D.textura(D.caraDado(n)), roughness: .22, clearcoat: 1}));
  cubo = malla(new THREE.BoxGeometry(1, 1, 1), mats); cubo.visible = false; esc.add(cubo);
  const som = malla(new THREE.CircleGeometry(.8, 32), bas({color: 0, transparent: true, opacity: .4, depthWrite: false})); som.rotation.x = -Math.PI / 2; cubo.userData.sombra = som; som.visible = false; esc.add(som); }

function construirPantalla() { const R = 17.5, span = 150 * RAD, h = 7.6, y0 = .9; led = {R, span, h, y0, cv: D.lienzo(D.LED.W, D.LED.H), fondo: D.fondoLED(), rot: null, fuegos: [], fOn: false, t: 0};
  led.x = led.cv.getContext('2d'); led.tex = D.textura(led.cv, {wrapS: THREE.RepeatWrapping}); led.tex.repeat.x = -1; led.tex.offset.x = 1;
  led.mat = bas({map: led.tex, side: THREE.BackSide, toneMapped: false});
  esc.add(malla(new THREE.CylinderGeometry(R, R, h, 96, 1, true, Math.PI - span / 2, span), led.mat, [0, y0 + h / 2, 0]));
  esc.add(malla(new THREE.CylinderGeometry(R + .3, R + .3, 14, 64, 1, true, Math.PI - span / 2 - .5, span + 1), bas({color: 0x030807, side: THREE.BackSide, toneMapped: false}), [0, y0 + h + 7 - .02, 0]));
  [y0 - .08].forEach(y => { const t = malla(new THREE.TorusGeometry(R - .05, .13, 10, 120, span), laton(), [0, y, 0]); t.rotation.x = Math.PI / 2; t.rotation.z = -(Math.PI / 2 + span / 2) + Math.PI; esc.add(t); });
  led.punto = (u, v, dr) => { const th = (u - .5) * span, r = R - (dr || 0); return V(r * Math.sin(th), y0 + h - v * h, -r * Math.cos(th)); };
  // esfera nítida del reloj de la Puerta del Sol, sobre la torre
  const cv = D.lienzo(512, 512); relojSol = malla(new THREE.CircleGeometry(.86, 48), bas({map: D.textura(cv), transparent: true, toneMapped: false})); relojSol.userData = {cv, marcas: 0};
  relojSol.position.copy(led.punto(D.LED.torreU, D.LED.relojV, .12)); relojSol.lookAt(0, relojSol.position.y, 0); esc.add(relojSol); D.pintaReloj(cv, 0, 11.92);
  // retrato grande: lámina curva propia delante de la pantalla. Se dibuja después de los haces de luz, así ninguna cara queda velada
  const cp = D.lienzo(1280, 720), tp = D.textura(cp, {wrapS: THREE.RepeatWrapping}), an = .66; tp.repeat.x = -1; tp.offset.x = 1; panel = malla(new THREE.CylinderGeometry(R - .25, R - .25, an * R * .5625, 40, 1, true, Math.PI - an / 2, an), bas({map: tp, transparent: true, side: THREE.BackSide, depthWrite: false, toneMapped: false}), [0, y0 + h / 2 + .1, 0]); panel.renderOrder = 10; panel.visible = false; panel.userData = {cv: cp, tex: tp, k: 0}; esc.add(panel);
  pintaLED(); }
function pintaLED() { const pn = !!(led.rot && led.rot.tipo == 'retrato'); if (logo) logo.userData.fuera = !!led.rot || !!P.sinLogo; if (panel) { if (pn && panel.userData.rot !== led.rot) { panel.userData.rot = led.rot; D.pintaPanel(panel.userData.cv, led.rot); panel.userData.tex.needsUpdate = true; panel.rotation.y = -((led.rot.u == null ? .5 : led.rot.u) - .5) * led.span; panel.userData.k = 0; } else if (!pn) panel.userData.rot = null; panel.userData.on = pn; }
  const x = led.x; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(led.fondo, 0, 0, D.LED.W, D.LED.H); if (led.fOn || led.fuegos.length) D.fuegosLED(x, led.t, led.fuegos); if (led.rot && !pn) D.rotuloLED(x, led.rot); if (relojSol) relojSol.visible = !led.pano; led.tex.needsUpdate = true; ultMov = performance.now(); }
/* Panorama de Madrid para la pantalla: la propia Puerta del Sol 3D, fotografiada en franjas verticales (proyección cilíndrica). Se hace una vez. */
function fotoPanorama() { if (!sol3) return; const W = D.LED.W, H = D.LED.H, c = D.lienzo(W, H), x = c.getContext('2d'), N = 32, sw = W / N, TW = 1024, cm = new THREE.PerspectiveCamera(10, sw / H, .5, 400), gra = 150 / N, pr = ren.getPixelRatio(), tam = ren.getSize(new THREE.Vector2()), alto = 26, medio = 9.6;
  try { ren.setPixelRatio(1); ren.setSize(TW, H, false); ren.setScissorTest(true); cm.position.set(0, 5.4, 64);
    for (let k = 0; k < N; k++) { const cx = (k % 8) * sw, yaw = ((k + .5) / N - D.LED.torreU) * 150 * RAD; cm.fov = alto; cm.aspect = sw / H; cm.updateProjectionMatrix(); cm.projectionMatrix.elements[0] = 1 / Math.tan(gra * RAD / 2); cm.projectionMatrixInverse.copy(cm.projectionMatrix).invert(); cm.lookAt(cm.position.x + Math.sin(yaw) * 10, cm.position.y + 10 * Math.tan(medio * RAD), cm.position.z - Math.cos(yaw) * 10); cm.updateMatrixWorld();
      ren.setViewport(cx, 0, sw, H); ren.setScissor(cx, 0, sw, H); ren.render(sol3.esc, cm); if (k % 8 == 7) x.drawImage(ren.domElement, 0, 0, TW, H, (k - 7) * sw, 0, TW, H); }
    const v = x.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(2,10,14,.18)'); v.addColorStop(1, 'rgba(2,10,14,.05)'); x.fillStyle = v; x.fillRect(0, 0, W, H); led.fondo = c; led.pano = true; } catch (e) { console.warn('panorama', e); }
  ren.setScissorTest(false); ren.setPixelRatio(pr); ren.setSize(tam.x, tam.y, false); ren.setViewport(0, 0, tam.x, tam.y); pintaLED(); }
/* Arquitectura que abraza la pantalla: aletas de metal con luz, cornisa, zócalo y dos cerchas circulares en el techo con sus aparatos. */
function construirArquitectura() { const lt = laton(), ng = std({color: 0x0a1512, roughness: .5, metalness: .4}), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), uno = V(1, 1, 1), enArco = (g, R, n, a0, a1, y, m) => { const im = new THREE.InstancedMesh(g, m, n); for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * (n == 1 ? .5 : k / (n - 1)); M.compose(V(R * Math.sin(a), y, -R * Math.cos(a)), Q.setFromEuler(new THREE.Euler(0, -a, 0)), uno); im.setMatrixAt(k, M); } im.frustumCulled = false; esc.add(im); return im; };
  // costillas a los dos lados de la pantalla, que siguen hasta las gradas
  [[76, 104], [-104, -76]].forEach(([a, b]) => { enArco(new THREE.BoxGeometry(.32, 10.4, 1.1), 17.2, 8, a * RAD, b * RAD, 5.2, ng); enArco(new THREE.BoxGeometry(.07, 10.2, .06), 16.62, 8, a * RAD, b * RAD, 5.2, lt); const l = enArco(new THREE.BoxGeometry(.05, 9.6, .05), 16.58, 7, (a + 2) * RAD, (b - 2) * RAD, 5.2, bas({color: 0xffd9a0})); extras.push(l); });
  [[0, .34, .55], [.42, .1, .28]].forEach(([y, h, d]) => { const z = malla(new THREE.CylinderGeometry(17.4 - d, 17.4 - d, h, 96, 1, true, Math.PI - 78 * RAD, 156 * RAD), y ? lt : ng, [0, y + h / 2 + .2, 0]); z.material = z.material.clone(); z.material.side = THREE.BackSide; esc.add(z); });
  const zoc = malla(new THREE.CylinderGeometry(16.9, 16.9, .05, 96, 1, true, Math.PI - 76 * RAD, 152 * RAD), bas({color: ORO, side: THREE.BackSide}), [0, .72, 0]); esc.add(zoc);
  // cerchas: dos tubos y diagonales
  [[13.2, 10.9], [8.2, 12.1]].forEach(([r, y], c) => { [[r, y], [r, y + .55], [r - .5, y + .28]].forEach(p => { const t = malla(new THREE.TorusGeometry(p[0], .045, 6, 90), ng, [0, p[1], -1]); t.rotation.x = Math.PI / 2; esc.add(t); }); const n = c ? 60 : 90, dg = new THREE.InstancedMesh(new THREE.BoxGeometry(.035, .78, .035), ng, n); for (let k = 0; k < n; k++) { const a = k / n * 6.2832; M.compose(V(r * Math.sin(a) * .985, y + .28, -1 - r * Math.cos(a) * .985), Q.setFromEuler(new THREE.Euler(0, -a, (k % 2 ? 1 : -1) * .75)), uno); dg.setMatrixAt(k, M); } esc.add(dg); }); }

function construirLogo() { logo = new THREE.Group(); logo.position.set(0, 6.1, -10.5); esc.add(logo);
  const tex = D.textura(D.logoCanvas()), w = 11, hh = w * 460 / 1600; logo.userData.capas = [];
  for (let i = 0; i < 9; i++) { const f = i / 8, m = bas({map: tex, transparent: true, alphaTest: .5, toneMapped: false, color: new THREE.Color().setScalar(i == 8 ? 1 : .22 + f * .3).multiply(new THREE.Color(i == 8 ? 0xffffff : 0xd9a441))});
    const p = malla(new THREE.PlaneGeometry(w, hh), m, [0, 0, -.32 + f * .32]); logo.add(p); logo.userData.capas.push(m); }
  // racimo de cristal sobre el 12 y aro dorado
  const C = U.CATS, pos = [[-.62, .6], [0, .6], [.62, .6], [-.31, .06], [.31, .06], [0, -.48]]; logo.userData.uvas = [];
  pos.forEach((p, i) => { const u = malla(new THREE.SphereGeometry(.34, 28, 20), cristal(parseInt(C[[0, 1, 2, 3, 4, 5][i]].c.slice(1), 16)), [p[0] + .1, 2.05 + p[1], .1]); logo.add(u); logo.userData.uvas.push(u); });
  const hoja = malla(new THREE.SphereGeometry(.4, 16, 10), fis({color: 0x5fb548, roughness: .3, clearcoat: 1}), [.72, 3.12, .1]); hoja.scale.set(1.25, .16, .62); hoja.rotation.z = .5; logo.add(hoja);
  const tallo = malla(new THREE.CylinderGeometry(.04, .05, .7, 8), std({color: 0x8a5a2b, roughness: .6}), [.22, 3.05, .1]); tallo.rotation.z = -.5; logo.add(tallo);
  const aro = malla(new THREE.TorusGeometry(6.3, .035, 8, 140), laton(), [0, .1, -.4]); aro.scale.y = .34; logo.add(aro); }

function construirGradas() { const osc = std({color: 0x0a1613, roughness: .7, metalness: .2}), lt = laton();
  [-1, 1].forEach(lado => { const l = []; for (let f = 0; f < 4; f++) { const r = 13.6 + f * 1.25, y = .45 + f * .62, a0 = 44, a1 = 102, th0 = lado > 0 ? a0 * RAD : -a1 * RAD, an = (a1 - a0) * RAD;
      const esq = malla(new THREE.RingGeometry(r - .04, r + 1.3, 48, 1, th0 - Math.PI / 2, an), osc, [0, y, 0]); esq.rotation.x = -Math.PI / 2; esc.add(esq); const c = malla(new THREE.CylinderGeometry(r - .04, r - .04, .035, 40, 1, true, th0, an), bas({color: 0xffd090, side: THREE.DoubleSide}), [0, y + .02, 0]); extras.push(c); esc.add(c); const fr = malla(new THREE.CylinderGeometry(r - .02, r - .02, f ? .62 : .45, 40, 1, true, th0, an), osc, [0, y - (f ? .31 : .225), 0]); esc.add(fr);
      const n = Math.floor(an * r / .74); for (let k = 0; k < n; k++) { const a = lado * (a0 + 1.6 + (a1 - a0 - 3.2) * (k + .5 + (Math.random() - .5) * .5) / n) * RAD, rr = r + .42 + Math.random() * .3; l.push({x: rr * Math.sin(a), y: y - .02 - Math.random() * .1, z: rr * Math.cos(a), ry: Math.PI + a, h: .88 + Math.random() * .26}); } }
    const g = crearGente(l, lado > 0 ? 17 : 41, .62); esc.add(g.malla); publico.push(g); });
  // dos filas delante de la cámara: se ven de espaldas, en silueta, y dan profundidad al plano general
  const l = []; for (let f = 0; f < 2; f++) for (let k = 0; k < 17; k++) { const a = (-26 + 52 * (k + (f % 2) * .5 + Math.random() * .3) / 16.5) * RAD, r = 12.9 + f * 1.05; l.push({x: r * Math.sin(a), y: .2 + f * .12 + Math.random() * .1, z: r * Math.cos(a), ry: Math.PI + a, h: .92 + Math.random() * .2}); }
  const g = crearGente(l, 63, .3); esc.add(g.malla); publico.push(g); P.delante = g.malla; publico.forEach(p => { p.ap = 0; p.eu = 0; }); }
/* Reacciones del público: aplauso (0-1), euforia (0-1) y cuánto dura. Vuelve solo a la calma. */
P.publico = (ap, eu, seg) => { publico.forEach(p => { p.oa = ap; p.oe = eu || 0; p.hasta = performance.now() + (seg || 2) * 1000; }); ultMov = performance.now(); };

function construirFocos() { const pos = [], lt = laton(), ng = std({color: 0x0c1210, roughness: .5, metalness: .6});
  for (let i = 0; i < 30; i++) { const a = (-87 + i * 6) * RAD; pos.push(12.9 * Math.sin(a), 10.8, -1 - 12.9 * Math.cos(a)); } for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; pos.push(8 * Math.sin(a), 12, -1 - 8 * Math.cos(a)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  halos = new THREE.Points(g, new THREE.PointsMaterial({map: D.textura(D.halo()), size: 1.05, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffe6bd})); esc.add(halos);
  // haz de luz: cono aditivo que se deshace hacia los bordes y hacia el suelo
  const hazM = () => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: {uC: {value: new THREE.Color(0xfff0d0)}, uO: {value: .2}}, vertexShader: 'varying vec3 vN, vE; varying float vH; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vE = normalize(-p.xyz); vH = uv.y; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uC; uniform float uO; varying vec3 vN, vE; varying float vH; void main(){ float b = pow(abs(dot(normalize(vN), normalize(vE))), 2.2); gl_FragColor = vec4(uC * uO * b * (.12 + .88 * vH * vH), 1.); }'});
  [[-9.6, -5], [-5, -9], [5, -9], [9.6, -5], [-12, 1.5], [12, 1.5], [-2, 6.6], [2, 6.6]].forEach((p, i) => { const piv = new THREE.Group(); piv.position.set(p[0], 10.7, p[1]);
    const c = malla(new THREE.ConeGeometry(1.7, 12.5, 40, 1, true), hazM(), [0, -6.25, 0]); c.renderOrder = 2; piv.add(c); piv.add(malla(new THREE.CylinderGeometry(.24, .3, .55, 16), ng, [0, .06, 0]), malla(new THREE.TorusGeometry(.29, .03, 8, 20), lt, [0, -.2, 0])); piv.children[2].rotation.x = Math.PI / 2;
    piv.userData = {f: .23 + i * .05, a: i * 1.7, bx: -p[0] * .03, bz: -p[1] * .03}; esc.add(piv); haces.push(piv); }); }

function construirTelones() { const tex = D.textura(D.terciopelo(), {wrapS: THREE.RepeatWrapping}); tex.repeat.x = 1.4;
  [-1, 1].forEach(l => { const g = new THREE.PlaneGeometry(6, 17, 72, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 6.2) * .22); g.computeVertexNormals(); const t = malla(g, std({map: tex, roughness: .82, side: THREE.DoubleSide}), [l * 11.4, 8.3, 9.2]); t.rotation.y = -l * 24 * RAD; esc.add(t); telones.push(t); }); }
/* Camino de luz del centro al atril de quien juega: la onda del color ganador sale de la ruleta y llega hasta él. */
function construirCamino() { camino = malla(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {uC: {value: new THREE.Color(ORO)}, uF: {value: -1}, uO: {value: 1}}, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 uC; uniform float uF, uO; varying vec2 vU; void main(){ float l = smoothstep(0., .12, vU.x) * smoothstep(1., .88, vU.x), d = uF - vU.y, c = step(0., d) * exp(-d * 2.2) + .22 * step(0., d); gl_FragColor = vec4(uC * l * c * uO, 1.); }'})); camino.rotation.x = -Math.PI / 2; camino.visible = false; camino.renderOrder = 1; esc.add(camino); }
function lanzaCamino(i, hex) { if (!atriles[i]) return; const p = atriles[i].g.position, L = Math.hypot(p.x, p.z), a = Math.atan2(p.x, -p.z), r0 = 6.2, l = Math.max(.5, L - r0 - 1.7), u = camino.material.uniforms; camino.scale.set(1.5, l, 1); camino.position.set(Math.sin(a) * (r0 + l / 2), .016, -Math.cos(a) * (r0 + l / 2)); camino.rotation.set(-Math.PI / 2, 0, -a); u.uC.value.set(hex); camino.visible = true; anim(1.7, t => { u.uF.value = Math.min(1.6, t * 3.4); u.uO.value = 1.5 * (1 - Math.max(0, t - .55) / .45); }, () => { camino.visible = false; }); }

/* ---------- atriles: tantos como jugadores, con retrato (o iniciales), nombre y racimo ---------- */
function posAtril(i, n) { const paso = Math.min(30, 200 / Math.max(1, n - 1)), a = (i - (n - 1) / 2) * paso * RAD; return V(10.6 * Math.sin(a), 0, -1 - 8 * Math.cos(a)); }
function rehacerAtriles(n) { while (gAtriles.children.length) gAtriles.remove(gAtriles.children[0]); atriles = [];
  const cri = fis({color: 0x0a231c, roughness: .07, metalness: .15, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity: .8, envMapIntensity: 1.3}), lt = laton(), ng = negroB(), pata = new THREE.CylinderGeometry(1.0, .72, 1.5, 4, 1); pata.rotateY(Math.PI / 4);
  for (let i = 0; i < n; i++) { const g = new THREE.Group(), p = posAtril(i, n); g.position.copy(p); g.scale.setScalar(1.45); g.lookAt(0, 0, 13); const so = sombra(1.75, 0, 0, .85); so.position.y = .006; g.add(so);
    // peana de dos alturas con luz
    g.add(malla(new THREE.CylinderGeometry(1.3, 1.36, .1, 56), ng, [0, .05, 0]), malla(new THREE.CylinderGeometry(1.08, 1.12, .1, 56), ng, [0, .15, 0])); [[1.3, .1], [1.08, .2]].forEach(q => { const c = malla(new THREE.TorusGeometry(q[0], .028, 8, 64), lt, [0, q[1], 0]); c.rotation.x = Math.PI / 2; g.add(c); });
    const cu = malla(pata, cri, [0, .96, 0]); cu.scale.z = .6; g.add(cu);
    // montantes y repisa
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(q => { const v0 = V(q[0] * .515, .2, q[1] * .305), v1 = V(q[0] * .715, 1.72, q[1] * .43), m = malla(new THREE.BoxGeometry(.05, v0.distanceTo(v1), .05), lt); m.position.copy(v0).lerp(v1, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), v1.clone().sub(v0).normalize()); g.add(m); });
    g.add(malla(new THREE.BoxGeometry(1.86, .07, 1.12), ng, [0, 1.77, 0]), malla(new THREE.BoxGeometry(1.92, .035, 1.18), lt, [0, 1.73, 0])); const mi = malla(new THREE.CylinderGeometry(.014, .014, .42, 6), lt, [.5, 1.98, .1]); mi.rotation.x = .35; g.add(mi, malla(new THREE.SphereGeometry(.05, 10, 8), ng, [.5, 2.17, .17]));
    const cv = D.lienzo(512, 640), tex = D.textura(cv), fr = malla(new THREE.PlaneGeometry(1.12, 1.4), bas({map: tex, toneMapped: false}), [0, .97, .452]); fr.rotation.x = .083; g.add(fr); g.add((() => { const m = malla(new THREE.BoxGeometry(1.18, 1.46, .03), lt, [0, .97, .43]); m.rotation.x = .083; return m; })());
    const aro = malla(new THREE.RingGeometry(1.4, 1.5, 72), bas({color: ORO}), [0, .02, 0]); aro.rotation.x = -Math.PI / 2; aro.visible = false; g.add(aro);
    gAtriles.add(g); atriles.push({g, cv, tex, aro, firma: ''}); } }
function pintaAtriles(forzar) { const S = U.S, j = S.jug || []; if (atriles.length != j.length) rehacerAtriles(j.length);
  j.forEach((p, i) => { const a = atriles[i], F = window.Fotos, foto = F && F.imagen ? F.imagen(p.id) : null, firma = [p.n, p.u.join(''), i == S.turno, S.cfg.meta, foto ? F.version : 0].join('|');
    const act = i == S.turno && !U.fx.previo; a.aro.visible = act && S.fase != 'inicio'; a.aro.material.color.copy(acento);
    if (firma + act == a.firma && !forzar) return; a.firma = firma + act;
    D.pintaAtril(a.cv, {nombre: p.n, ini: U.inicial(p).replace(/&[a-z]+;/g, ''), foto, activo: act, meta: S.cfg.meta, u: p.u, cats: U.CATS}); a.tex.needsUpdate = true; }); ultMov = performance.now(); }
const centroAtril = i => atriles[i] ? atriles[i].g.position.clone().add(V(0, 1.5, 0)) : V(0, 1.5, -6);

/* ---------- fichas del tablero ---------- */
function pintaFichas() { const S = U.S, pf = U.posFichas(); while (fichas.length < S.jug.length) { const g = new THREE.Group(), cv = D.lienzo(256, 256), tex = D.textura(cv);
    const cuerpo = malla(new THREE.CylinderGeometry(1, 1.08, .34, 36), fis({color: 0xfbf6e9, roughness: .2, clearcoat: 1}), [0, .17, 0]), tapa = malla(new THREE.CircleGeometry(.9, 36), bas({map: tex, toneMapped: false}), [0, .345, 0]); tapa.rotation.x = -Math.PI / 2;
    const aro = malla(new THREE.TorusGeometry(1.02, .09, 8, 40), bas({color: ORO}), [0, .34, 0]); aro.rotation.x = Math.PI / 2;
    g.add(cuerpo, tapa, aro); gTablero.add(g); fichas.push({g, cv, tex, cuerpo, aro, firma: '', obj: V(0, 0, 0), ini: false}); }
  fichas.forEach((f, i) => { f.g.visible = i < S.jug.length; });
  pf.forEach(q => { const f = fichas[q.i], j = S.jug[q.i], act = q.i == S.turno, ini = U.inicial(j).replace(/&[a-z]+;/g, ''), F = window.Fotos, foto = F && F.imagen ? F.imagen(j.id) : null, firma = ini + act + (foto ? F.version : 0), r = q.r * K;
    f.g.scale.set(r, .62, r); f.aro.visible = act;
    if (firma != f.firma) { f.firma = firma; const x = f.cv.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 128, 128); x.save(); x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fillStyle = act ? '#1c1a17' : '#fbf6e9'; x.fill(); x.clip();
      if (foto) { try { x.drawImage(foto, 0, 0, 128, 128); } catch (e) {} } else { x.fillStyle = act ? '#fbf6e9' : '#1c1a17'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${ini.length > 1 ? 62 : 84}px ${getComputedStyle(document.documentElement).getPropertyValue('--titulo')}`; x.fillText(ini, 64, 70); } x.restore(); f.tex.needsUpdate = true; }
    const o = V(q.x * K, YT + .095 + (act ? .012 : 0), q.y * K);
    if (!f.ini) { f.ini = true; f.g.position.copy(o); f.obj.copy(o); }
    else if (f.obj.distanceTo(o) > .01) { const de = f.g.position.clone(); f.obj.copy(o); anim(.17, t => { const e = suave(t); f.g.position.lerpVectors(de, o, e); f.g.position.y = o.y + Math.sin(t * Math.PI) * .42; f.g.scale.set(r, .62 * (1 - .3 * Math.max(0, Math.sin(t * Math.PI * 2 - Math.PI))), r); }, () => { f.g.position.copy(o); f.g.scale.set(r, .62, r); iluminaCasilla(U.S.jug[q.i].pos); }); } });
  ultMov = performance.now(); }
function iluminaCasilla(n) { const c = P.casillas && P.casillas[n]; if (!c || !c.material.emissive) return; const m = c.material = c.material.clone(), b = m.emissiveIntensity; anim(.45, t => { m.emissiveIntensity = b + (1 - t) * 1.5; }, () => { m.emissiveIntensity = b; }); }

/* ---------- cámaras ---------- */
const PLANOS = {
  portada: {p: [0, 4.0, 18.2], t: [0, 3.7, -2], f: 42}, config: {p: [-6.5, 4.4, 16], t: [-3.6, 3.3, -2], f: 44},
  pregunta: {p: [0, 7.6, 16.5], t: [0, 3.3, -3], f: 42}, podio: {p: [0, 3.3, 19.2], t: [0, 2.75, 7.6], f: 40}, feliz: {p: [0, 5.2, 17.5], t: [0, 6.4, -4], f: 44}, general: {p: [0, 7.6, 15.2], t: [0, 2.4, -4.5], f: 46}};
function irA(nombre, o) { o = o || {}; let pl = PLANOS[nombre];
  if (nombre == 'juego') pl = planoJuego(); else if (nombre == 'atril') { const c = centroAtril(o.i), d = c.clone().setY(0).multiplyScalar(-1).normalize(); pl = {p: c.clone().add(d.multiplyScalar(7.4)).add(V(0, 1.7, 0)).toArray(), t: c.clone().add(V(0, .5, 0)).toArray(), f: 34}; }
  else if (nombre == 'pres') { const c = centroAtril(o.i); pl = {p: [-c.x * .1, 3.4, 6.6], t: [c.x * .95, 3.85, c.z], f: 33}; }   // atril abajo y, justo detrás, su retrato en la pantalla
  else if (mundo == 'sol' && nombre == 'reloj') pl = {p: [0, 8.6, 41], t: [0, 16.6, 0], f: 38};   // reloj entero arriba; debajo, la fachada y sitio para el racimo y la cuenta
  else if (mundo == 'sol' && nombre == 'feliz') pl = {p: [1, 7.4, 52], t: [0, 15.2, 0], f: 47, d: {x: innerWidth > innerHeight ? innerWidth * .2 : 0, y: 0}};   // la torre a la izquierda y el cielo limpio a la derecha
  else if (nombre == 'reloj') { const c = relojSol.position; pl = {p: [c.x * .42, c.y - .5, c.z * .18], t: [c.x, c.y - 1.12, c.z], f: 30}; }   // el reloj, arriba; debajo queda sitio limpio para el racimo y la cuenta
  if (!pl) return; plano = nombre; objPos.fromArray(pl.p); objTgt.fromArray(pl.t); objFov = pl.f; vel = o.vel || 2.4; objDesvio = pl.d || {x: 0, y: 0}; ruta = null;
  if (o.ya) { camPos.copy(objPos); camTgt.copy(objTgt); fov = objFov; desvio = {x: objDesvio.x, y: objDesvio.y}; } ultMov = performance.now(); }
// Plano de juego: casi cenital, estable y con poca deformación. Se ajusta para que la ruleta o el tablero ocupen su hueco de la pantalla.
function planoJuego() { const tab = U.S.cfg.modo == 'tablero', caja = $(tab ? 'vTablero' : 'vRuleta'), z = document.querySelector('.zona'), r = (caja && caja.offsetWidth ? caja.querySelector('.rcaja') : z).getBoundingClientRect();
  const lado = Math.max(80, Math.min(r.width, r.height)), f = 26, y = tab ? YT : YR, incl = 17 * RAD, L = (tab ? 684 : 672) * K, d = L * innerHeight / (2 * Math.tan(f * RAD / 2) * lado);
  return {p: [0, y + d * Math.cos(incl), .3 + d * Math.sin(incl)], t: [0, y, .3], f, d: {x: innerWidth / 2 - (r.left + r.width / 2), y: innerHeight / 2 - (r.top + r.height / 2)}}; }
function seguirCamara(dt, real) { if (ruta) { ruta.t += real; const R = ruta, k = R.k, T = R.t; let i = 0; while (i < k.length - 2 && T > k[i + 1].t) i++; const a = k[i], b = k[i + 1], e = suave(Math.max(0, Math.min(1, (T - a.t) / (b.t - a.t))));
    camPos.fromArray(a.p).lerp(V(...b.p), e); camTgt.fromArray(a.q).lerp(V(...b.q), e); fov = a.f + (b.f - a.f) * e; if (T >= k[k.length - 1].t) { const fin = R.fin; ruta = null; fin && fin(); } ultMov = performance.now(); }
  else { const q = 1 - Math.exp(-dt * vel); if (camPos.distanceToSquared(objPos) > 1e-5 || camTgt.distanceToSquared(objTgt) > 1e-5 || Math.abs(fov - objFov) > .01) ultMov = performance.now();
    if (U.quieto() || (camPos.distanceToSquared(objPos) < 2e-5 && camTgt.distanceToSquared(objTgt) < 2e-5 && Math.abs(fov - objFov) < .02)) { camPos.copy(objPos); camTgt.copy(objTgt); fov = objFov; desvio.x = objDesvio.x; desvio.y = objDesvio.y; }
    else { camPos.lerp(objPos, q); camTgt.lerp(objTgt, q); fov += (objFov - fov) * q; desvio.x += (objDesvio.x - desvio.x) * q; desvio.y += (objDesvio.y - desvio.y) * q; } }
  const deriva = mundo == 'sol' ? Math.sin(performance.now() / 4200) * .35 : plano == 'portada' || plano == 'config' ? Math.sin(performance.now() / 5200) * .55 : 0;
  cam.position.copy(camPos); cam.position.x += deriva; cam.far = mundo == 'sol' ? 420 : 120; cam.fov = fov; cam.aspect = innerWidth / innerHeight;
  if (Math.abs(desvio.x) > .5 || Math.abs(desvio.y) > .5) cam.setViewOffset(innerWidth, innerHeight, desvio.x, desvio.y, innerWidth, innerHeight); else if (cam.view && cam.view.enabled) cam.clearViewOffset();
  cam.lookAt(camTgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }

/* La capa SVG (botón de girar, casillas iluminadas) se deforma para caer exactamente sobre el plano del tablero 3D. */
function homografia(src, dst) { const A = []; for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]); A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]); }
  for (let c = 0; c < 8; c++) { let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; if (Math.abs(A[c][c]) < 1e-9) return null;
    for (let r = 0; r < 8; r++) if (r != c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; } }
  return A.map((r, i) => r[8] / r[i]); }
function ajustarSVG() { const tab = U.S.cfg.modo == 'tablero', caja = $(tab ? 'vTablero' : 'vRuleta'); if (!caja || !caja.offsetWidth) return; const rc = caja.querySelector('.rcaja'), sv = rc.querySelector('svg'), r = rc.getBoundingClientRect();
  if (plano != 'juego') { if (sv._t) { sv._t = ''; sv.style.transform = ''; } return; }
  const Vb = tab ? 720 : 700, s = Math.min(r.width, r.height) / Vb, ox = (r.width - Vb * s) / 2, oy = (r.height - Vb * s) / 2, y = tab ? YT : YR + .21, src = [], dst = [];
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { src.push([ox + (a + 1) / 2 * Vb * s, oy + (b + 1) / 2 * Vb * s]); const p = V(a * Vb / 2 * K, y, b * Vb / 2 * K).project(cam); dst.push([(p.x + 1) / 2 * innerWidth - r.left, (1 - p.y) / 2 * innerHeight - r.top]); });
  const h = homografia(src, dst); if (!h) return; const t = `matrix3d(${[h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1].map(v => +v.toPrecision(7)).join(',')})`;
  if (sv._t !== t) { sv._t = t; sv.style.transformOrigin = '0 0'; sv.style.transform = t; } }

/* ---------- bucle ---------- */
function cuadro() { requestAnimationFrame(cuadro); if (!P.listo || document.hidden) return; const real = Math.min(.3, reloj3.getDelta()), dt = Math.min(.05, real), ahora = performance.now();
  // con la escena quieta se dibuja a la mitad de ritmo
  par = !par; const quieta = ahora - ultMov > 900 && !anims.length && !led.fOn; if (quieta && par) return;
  for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t += real; const t = Math.min(1, a.t / a.dur); a.paso(t); if (t >= 1) { anims.splice(i, 1); a.fin && a.fin(); } }
  seguirCamara(real, real); const T = ahora / 1000;
  acento.lerp(acentoObj, 1 - Math.exp(-dt * 6)); luzAcento.color.copy(acento); oscuro += (objOscuro - oscuro) * (1 - Math.exp(-dt * 4));
  const luz = 1 - oscuro * .86; ambiente.intensity = .5 * luz; sol.intensity = 1.5 * luz; luzAcento.intensity = 60 * (1 - oscuro * .6); esc.environmentIntensity = .5 * (1 - oscuro * .75); led.mat.color.setScalar(1 - oscuro * .72); halos.material.opacity = 1 - oscuro * .8;
  tiras.forEach((t, i) => { t.material.color.copy(acento).multiplyScalar((t.userData.base + (t.userData.pulso || 0)) * (1 - oscuro * .5)); t.userData.pulso = Math.max(0, (t.userData.pulso || 0) - dt * 1.6); });
  if (bombs && gRuleta.visible) { const v = U.girando && plano == 'juego' ? 26 : 7, C = cuadro.c || (cuadro.c = new THREE.Color()); let fr = -1; if (onda) { onda.t += real; fr = onda.t / .85 * 18; if (onda.t > 1.5) { onda = null; fr = -1; } ultMov = ahora; }
    for (let k = 0; k < 36; k++) { const d = Math.min(k, 36 - k), i = fr >= 0 ? (d <= fr ? .35 + 1.3 * Math.exp(-(fr - d) * .28) : .2) : (((k * 5 - T * v) % 15 + 15) % 15 < 5 ? 1.25 : .3); C.copy(acento).multiplyScalar(i); bombs.setColorAt(k, C); } bombs.instanceColor.needsUpdate = true; }
  haces.forEach(h => { const u = h.userData; if (u.obj) { const d = u.obj.clone().sub(h.position).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d); h.quaternion.slerp(q, 1 - Math.exp(-real * 5)); h.children[0].material.uniforms.uO.value = .34; ultMov = ahora; }
    else { h.rotation.x += (u.bz * 6 + Math.sin(T * u.f + u.a) * .16 - h.rotation.x) * .1; h.rotation.y *= .9; h.rotation.z += (-u.bx * 6 + Math.cos(T * u.f * .8 + u.a) * .16 - h.rotation.z) * .1; h.children[0].material.uniforms.uO.value = .24 * (1 - oscuro * .75); } });
  publico.forEach(p => { const act = ahora < (p.hasta || 0), k = 1 - Math.exp(-real * 4); p.ap += ((act ? p.oa : 0) - p.ap) * k; p.eu += ((act ? p.oe : 0) - p.eu) * k; p.u.uAp.value = p.ap; p.u.uEu.value = p.eu; p.u.uT.value = T; if (act) ultMov = ahora; });
  if (logo) { const o = logo.userData; o.k = (o.k == null ? 1 : o.k) + ((o.fuera || U.S.fase == 'elige' ? 0 : 1) - (o.k == null ? 1 : o.k)) * (1 - Math.exp(-real * 5)); logo.position.y = 6.1 + Math.sin(T * .5) * .05 + (1 - o.k) * 7; logo.visible = o.k > .02; if (o.k > .02 && o.k < .98) ultMov = ahora; }
  if (led.fOn) { led.t = T; if (ahora - (led.ult || 0) > 110) { led.ult = ahora; if (Math.random() < .3) led.fuegos.push({t0: T, d: 1.5 + Math.random(), x: .06 + Math.random() * .88, y: .12 + Math.random() * .4, r: 60 + Math.random() * 110, n: 18 + Math.floor(Math.random() * 10), c: U.CATS[Math.floor(Math.random() * 6)].c});
      led.fuegos = led.fuegos.filter(f => T - f.t0 < f.d); pintaLED(); } }
  if (P.delante) P.delante.visible = mundo == 'plato' && !gPodio;
  if (panel) { const u = panel.userData, o = u.on ? 1 : 0; u.k += (o - u.k) * (1 - Math.exp(-real * 6)); panel.visible = u.k > .02; panel.material.opacity = u.k; const e = .82 + .18 * u.k; panel.scale.set(1, e, 1); if (Math.abs(o - u.k) > .01) ultMov = ahora; }
  if (P.uvasPremio && gTablero.visible) P.uvasPremio.forEach((m, i) => { m.emissiveIntensity = .7 + .35 * Math.sin(T * 2 + i); });
  extras.forEach(m => m.material.color.setHex(0xffd9a0).multiplyScalar(1 - oscuro * .8));
  if (P.corto && (ahora > P.corto || U.girando)) finCorto(U.girando);
  if (mundo == 'sol' && sol3) { sol3.cuadro(T, real); ultMov = ahora; }
  ajustarSVG(); medir(dt); caras(); ren.render(mundo == 'sol' && sol3 ? sol3.esc : esc, cam); }
/* Zonas libres de partículas: los retratos del podio, proyectados a la pantalla. */
function caras() { if (!gPodio || mundo != 'plato') { if (U.fx.caras) U.fx.caras = null; return; } U.fx.caras = gPodio.userData.caras.map(m => { const c = V(0, 0, 0).setFromMatrixPosition(m.matrixWorld), b = c.clone().add(V(0, m.userData.r, 0)); c.project(cam); b.project(cam); return {x: (c.x + 1) / 2 * innerWidth, y: (1 - c.y) / 2 * innerHeight - (b.y - c.y) / 2 * innerHeight * .12, r: Math.abs(b.y - c.y) / 2 * innerHeight * 1.12}; }); }
// Si no se mantienen 30 imágenes por segundo, primero se baja la resolución interna y después se quitan los reflejos. Los textos (HTML) siguen nítidos.
let media3 = .017;   // media móvil del tiempo por imagen: se actúa por debajo de unas 35 por segundo sostenidas
function medir(dt) { if (U.X.calidad != 'auto') return; media3 += (dt - media3) * .03; if (media3 < .0285) { lentos = 0; return; } if (++lentos < 40) return; lentos = -60;
  if (escala > .62) { escala -= .18; tamano(); } else if (refl.visible) calidadBaja(); }
function calidadBaja() { refl.visible = false; tinte.material.opacity = .97; haces.forEach((h, i) => h.children[0].visible = i < 2); publico.forEach(p => { p.malla.count = Math.ceil(p.n * .55); }); if (sol3) sol3.gente.malla.count = Math.ceil(sol3.gente.n * .45); }
function tamano() { if (!ren) return; const c = U.X.calidad, base = c == 'baja' ? .62 : 1; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5) * base * escala); ren.setSize(innerWidth, innerHeight, false);
  if (c == 'baja') calidadBaja(); else if (c != 'auto') { refl.visible = true; tinte.material.opacity = .56; haces.forEach(h => h.children[0].visible = true); publico.forEach(p => { p.malla.count = p.n; }); }
  if (plano == 'juego') irA('juego'); ultMov = performance.now(); }

/* ---------- estado del juego → plató ---------- */
let faseAnt = '', modoAnt = '';
P.estado = () => { const S = U.S, tab = S.cfg.modo == 'tablero', enJuego = ['ruleta', 'mover', 'elige', 'pregunta', 'resultado'].indexOf(S.fase) >= 0;
  gTablero.visible = tab; gRuleta.visible = !tab; if (S.cfg.modo != modoAnt) { modoAnt = S.cfg.modo; ultMov = performance.now(); }
  if (S.jug && S.jug.length && (enJuego || S.fase == 'fin')) { gAtriles.visible = true; pintaAtriles(); } else if (S.fase == 'inicio') { const n = S.n || 4; if (atriles.length != n) rehacerAtriles(n); gAtriles.visible = true; atriles.forEach((a, i) => { const nom = (S.nombres[i] || '').trim(), F = window.Fotos, foto = F && F.imagen ? F.imagen(F.idRanura ? F.idRanura(i) : null) : null, firma = nom + '|' + (foto ? F.version : 0); a.aro.visible = false; if (a.firma != firma) { a.firma = firma; D.pintaAtril(a.cv, {logo: !nom && !foto, nombre: nom, ini: (nom[0] || '').toUpperCase(), foto, activo: false, meta: S.cfg.meta, u: [0, 0, 0, 0, 0, 0], cats: U.CATS}); a.tex.needsUpdate = true; } }); }
  if (S.fase != 'fin' && mundo != 'plato') { mundo = 'plato'; if (sol3) sol3.reinicia(); }
  if (faseAnt == 'fin' && S.fase != 'fin') { telones.forEach(t => t.visible = true); led.fOn = false; led.fuegos = []; led.rot = null; P.sinLogo = false; telones.forEach(t => t.visible = true); quitaPodio(); pintaLED(); publico.forEach(p => { p.hasta = 0; }); foco.intensity = 0; P.color(null); P.enSorteo = false; if (relojSol.userData.marcas) { relojSol.userData.marcas = 0; D.pintaReloj(relojSol.userData.cv, 0, 11.92); relojSol.material.map.needsUpdate = true; } }
  if (tab && enJuego) pintaFichas();
  if (cubo.visible && S.fase != 'mover') { cubo.visible = false; cubo.userData.sombra.visible = false; }
  const enPreg = S.fase == 'pregunta' || S.fase == 'resultado';
  if (S.fase == 'inicio') { objOscuro = U.pant == 'ajustes' ? .35 : 0; P.color(null); led.rot = null; P.sinLogo = false; telones.forEach(t => t.visible = true); quitaPodio(); led.fOn = false; led.fuegos = []; pintaLED(); if (!(ruta && U.pant != 'ajustes')) irA(U.pant == 'ajustes' ? 'config' : 'portada'); P.pintaBuje && P.pintaBuje('Girar'); publico.forEach(p => { p.hasta = 0; }); if (relojSol.userData.marcas) { relojSol.userData.marcas = 0; D.pintaReloj(relojSol.userData.cv, 0, 11.92); relojSol.material.map.needsUpdate = true; } }
  else if (S.fase == 'ruleta' || S.fase == 'mover') { objOscuro = 0; if (faseAnt != S.fase && S.fase == 'ruleta') { P.color(null); P.pintaBuje('Girar'); } if (!P.enSorteo && !P.corto) irA('juego'); if (led.rot && !P.enSorteo) { led.rot = null; pintaLED(); } }
  else if (S.fase == 'elige') { objOscuro = .62; irA('pregunta'); }
  else if (enPreg) { const dec = S.q && S.q.dec; objOscuro = dec ? .62 : .3; irA('pregunta'); foco.position.copy(centroAtril(S.turno)).add(V(0, 1.6, 1.4)); foco.intensity = dec ? 46 : 18; }
  if (!enPreg) foco.intensity = P.enSorteo ? foco.intensity : 0;
  faseAnt = S.fase; ultMov = performance.now(); };
P.color = hex => { acentoObj.set(hex || ORO); ultMov = performance.now(); };
P.rueda = (a, flex, para) => { rueda.rotation.y = -a * RAD; puntero.rotation.y = -(flex || 0) * RAD * 1.6; ultMov = performance.now(); if (para) { onda = {t: 0}; tiras.forEach(t => t.userData.pulso = .9); cuna.visible = true; anim(1.5, t => { cuna.material.opacity = .5 * Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t * .6); }, () => { cuna.visible = false; cuna.material.opacity = 0; }); } };
P.pregunta = q => { const c = U.CATS[q.c]; setTimeout(() => { if (U.S.q === q) lanzaCamino(U.S.turno, c.c); }, 260); P.pintaBuje && P.pintaBuje(c.col, c.c); tiras.slice().reverse().forEach((t, k) => setTimeout(() => { t.userData.pulso = 1.3; ultMov = performance.now(); }, k * 130)); setTimeout(() => { if (U.S.q === q) { foco.color.set(c.c); foco.position.copy(centroAtril(U.S.turno)).add(V(0, 1.6, 1.4)); anim(.8, t => { foco.intensity = 20 + Math.sin(t * Math.PI) * 70; }, () => foco.color.set(0xfff2d0)); } }, 560); if (q.dec && !U.quieto()) { const i = U.S.turno; pintaAtriles(); irA('pres', {i, vel: 2.6}); rotuloJugador(i, 'Se juega la partida'); objOscuro = .74; foco.position.copy(centroAtril(i)).add(V(0, 1.6, 1.4)); foco.intensity = 70; atriles.forEach((a, k) => a.aro.visible = k == i); } };
P.apuro = s => { if (s <= 3 && s > 0) tiras.forEach(t => t.userData.pulso = .7); };
P.resultado = (ok, gano, gana) => { const a = atriles[U.S.turno]; if (ok) P.publico(1, gana ? .9 : gano ? .35 : 0, gana ? 4 : 1.8); objOscuro = U.S.q && U.S.q.dec && !ok ? .3 : objOscuro; if (ok && a) { foco.position.copy(centroAtril(U.S.turno)).add(V(0, 1.6, 1.4)); anim(.9, t => { foco.intensity = 18 + Math.sin(t * Math.PI) * 60; }); }   // nivel 1: se enciende un atril
  if (gana) { tiras.forEach(t => t.userData.pulso = 1.4); } pintaAtriles(); };
P.lider = i => { tiras.forEach((t, k) => setTimeout(() => { t.userData.pulso = 1.3; ultMov = performance.now(); }, k * 140)); rotuloJugador(i, 'Se pone en cabeza', .5); setTimeout(() => { if (led.rot && led.rot.sub == 'Se pone en cabeza') { led.rot = null; pintaLED(); } }, 3200); };   // nivel 2: recorre los anillos del suelo
/* Cambio de turno: un vistazo breve al atril de quien juega y vuelta a la ruleta o al tablero. Si ya está girando, se corta al momento. */
function finCorto(ya) { P.corto = 0; document.documentElement.classList.remove('plano-corto'); if (led.rot && led.rot.sub == 'Tu turno') { led.rot = null; pintaLED(); } if (['ruleta', 'mover'].indexOf(U.S.fase) >= 0) irA('juego', {vel: ya ? 11 : 5}); }
P.turno = i => { pintaAtriles(); if (U.quieto() || U.S.fase != 'ruleta' || !atriles[i]) return; const j = U.S.jug[i], F = window.Fotos; irA('pres', {i, ya: true}); fov = objFov = 45; const u = uPantalla(); cam.position.copy(camPos); cam.fov = fov; cam.clearViewOffset(); cam.lookAt(camTgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const px = led.punto(u, .5, .25).project(cam).x * innerWidth / 2; objDesvio = {x: px, y: 0}; desvio = {x: px, y: 0}; led.rot = Object.assign(datosRetrato(j, 'Tu turno'), {u}); pintaLED(); panel.userData.k = .6; lanzaCamino(i, ORO); foco.position.copy(centroAtril(i)).add(V(0, 1.8, 1.6)); foco.intensity = 60; document.documentElement.classList.add('plano-corto'); P.corto = performance.now() + 1050; };
P.fichas = () => { if (U.S.cfg.modo == 'tablero' && gTablero.visible) pintaFichas(); };
P.destino = n => { iluminaCasilla(n); };
P.dado = (p, q, W, L) => { const s = 144 * K / L * .5; cubo.visible = true; cubo.scale.setScalar(L * s); cubo.position.set(p.x * s, Y0 + .1 + p.y * s, p.z * s + .4); cubo.quaternion.set(q[0], q[1], q[2], q[3]);
  const so = cubo.userData.sombra; so.visible = true; so.position.set(cubo.position.x, Y0 + .09, cubo.position.z); const k = Math.max(.4, 1 - p.y * s / 5); so.scale.setScalar(L * s * k); so.material.opacity = .45 * k; ultMov = performance.now(); };
P.dadoFin = () => { const de = cubo.position.clone(), a = V(-4.7, 0, 4.55), e0 = cubo.scale.x, so = cubo.userData.sombra; anim(.55, t => { const e = suave(t); cubo.position.lerpVectors(de, a, e); cubo.scale.setScalar(e0 * (1 - .42 * e)); cubo.position.y = de.y * (1 - e) + (cubo.scale.x / 2 + .01) * e + Math.sin(t * Math.PI) * .8; so.position.set(cubo.position.x, .02, cubo.position.z); so.scale.setScalar(cubo.scale.x * .9); }, () => { cubo.position.y = cubo.scale.x / 2 + .01; }); };   // fuera del recorrido, en la esquina
function datosRetrato(j, sub) { const F = window.Fotos; return {tipo: 'retrato', nombre: j.n, ini: U.inicial(j).replace(/&[a-z]+;/g, ''), foto: F && F.imagen ? F.imagen(j.id) : null, sub: sub || ''}; }
// Punto de la pantalla curva que queda en el centro del plano al que va la cámara (un poco a la derecha, para dejar sitio al nombre).
function uPantalla() { const dx = objTgt.x - objPos.x, dz = objTgt.z - objPos.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, b = objPos.x * ux + objPos.z * uz, tt = -b + Math.sqrt(Math.max(0, b * b - (objPos.x * objPos.x + objPos.z * objPos.z - led.R * led.R))), hx = objPos.x + ux * tt, hz = objPos.z + uz * tt; return Math.max(.12, Math.min(.88, .5 + Math.atan2(hx, -hz) / led.span)); }
function rotuloJugador(i, sub, u) { const j = U.S.jug[i]; if (!j) return; led.rot = Object.assign(datosRetrato(j, sub), {u: u == null ? uPantalla() : u}); pintaLED(); }
// Sorteo y presentación: la luz y la cámara recorren los atriles; la pantalla muestra a cada concursante con su nombre en dorado.
P.foco = (i, fin) => { P.enSorteo = !fin; if (plano != 'sorteo') { plano = 'sorteo'; objPos.set(0, 7.4, 14.5); objFov = 44; vel = 3; objDesvio = {x: 0, y: 0}; } const c = centroAtril(i); objTgt.set(c.x * .45, 2.6, -4); objOscuro = .45;
  foco.position.copy(c).add(V(0, 1.8, 1.5)); foco.intensity = fin ? 70 : 42; atriles.forEach((a, k) => { a.aro.visible = k == i; a.aro.material.color.set(ORO); }); if (!fin) rotuloJugador(i, '', .5); else { P.publico(1, .5, 2.4); tiras.forEach(t => t.userData.pulso = 1.2); irA('pres', {i, vel: 2.8}); rotuloJugador(i, 'Empieza la partida'); P.enSorteo = true; objOscuro = .5; lanzaCamino(i, ORO); setTimeout(() => { P.enSorteo = false; }, 1700); } ultMov = performance.now(); };
P.presentacion = () => new Promise(res => { const S = U.S, n = S.jug.length; let i = 0, hecho = false; pintaAtriles(true); P.enSorteo = true; const fin = () => { if (hecho) return; hecho = true; res(); }; P.saltarPresentacion = fin;
  (function otro() { if (hecho) return; if (i >= n) { fin(); return; } P.foco(i, false); i++; setTimeout(otro, 620); })(); });
// Cabecera: la cámara avanza a ras del tablero de cristal, sube y descubre el plató; el logotipo se enciende.
P.cabecera = () => new Promise(res => { let hecho = false; const fin = () => { if (hecho) return; hecho = true; ruta = null; irA('portada', {vel: 1.6}); logo.userData.capas.forEach((m, i) => m.opacity = 1); res(); }; P.saltarCabecera = fin;
  logo.userData.capas.forEach(m => { m.transparent = true; m.opacity = 0; }); objOscuro = 0; oscuro = .8; P.publico(1, .35, 6.5);
  ruta = {t: 0, k: [{t: 0, p: [15.2, 3.5, 7.6], q: [2, 1.4, -2], f: 40}, {t: 2.3, p: [8.6, 1.5, 7.2], q: [-1.5, 1.3, -3.5], f: 40}, {t: 4.6, p: [1.6, 1.25, 9.2], q: [0, 2.6, -8], f: 44}, {t: 7.2, p: PLANOS.portada.p, q: PLANOS.portada.t, f: 42}], fin};
  setTimeout(() => { if (!hecho) anim(1.1, t => logo.userData.capas.forEach((m, i) => m.opacity = Math.min(1, t * 1.6))); tiras.forEach((t, k) => setTimeout(() => t.userData.pulso = 1.3, k * 160)); }, 2900); });
// Final: del atril ganador al reloj de la Puerta del Sol, campanadas con luz y plató entero encendido.
P.final = etapa => { const S = U.S, g = S.ganador, luces = () => { led.fOn = true; led.rot = {tipo: 'luces', u: .5, texto: (S.jug[g] ? S.jug[g].n : '').toUpperCase(), sub: ''}; pintaLED(); };
  if (etapa == 'gana') { P.presJugador(g, 'Gana la partida'); objOscuro = .5; P.publico(1, 1, 4); }
  else if (etapa == 'reloj') { haces.forEach(h => h.userData.obj = null); P.sinLogo = true; led.rot = null; pintaLED(); logo.visible = false; logo.userData.k = 0; foco.intensity = 0; objOscuro = 0;
    if (!sol3) { objOscuro = .5; irA('reloj', {vel: 1.3}); return; }
    // la cámara vuela hacia el reloj de la pantalla, la atraviesa y sigue dentro de la plaza de verdad
    sol3.reinicia(); const pt = led.punto(D.LED.torreU, .36, 0), cer = led.punto(D.LED.torreU, .36, 5.4), at = cer.clone().lerp(V(0, 5, 6), .45); plano = 'viaje';
    ruta = {t: 0, k: [{t: 0, p: camPos.toArray(), q: camTgt.toArray(), f: fov}, {t: .9, p: at.toArray(), q: pt.toArray(), f: 38}, {t: 1.7, p: cer.toArray(), q: pt.toArray(), f: 30}], fin: () => { if (U.S.fase != 'fin' || P.saltado) return; mundo = 'sol'; desvio = {x: 0, y: 0}; objDesvio = {x: 0, y: 0}; destello(); camPos.set(0, 5.4, 64); camTgt.set(0, 18, 0); fov = 22; irA('reloj', {vel: 1.5}); sol3.baja(); }}; }
  else if (etapa == 'feliz') { objOscuro = 0; if (mundo == 'sol' && sol3) { irA('feliz', {vel: 1.5}); sol3.feliz(); } else { irA('feliz', {vel: 1.5}); luces(); } P.color('#ffd45c'); }
  else if (etapa == 'luces') { P.saltado = 1; ruta = null; const venia = mundo == 'sol'; mundo = 'plato'; if (sol3) sol3.reinicia(); P.sinLogo = true; objOscuro = 0; oscuro = .2; luces(); P.color('#ffd45c'); irA('feliz', {ya: venia}); if (venia) { destello(); camPos.z -= 5; } tiras.forEach(t => t.userData.pulso = 1.6); P.publico(1, 1, 7); }
  else if (etapa == 'podio') { P.saltado = 1; ruta = null; if (mundo == 'sol') { mundo = 'plato'; if (sol3) sol3.reinicia(); destello(); irA('feliz', {ya: true}); } P.sinLogo = true; telones.forEach(t => t.visible = false); ponPodio(); irA('podio', {vel: 1.6}); objDesvio = {x: innerWidth > innerHeight ? innerWidth * .22 : 0, y: 0}; objOscuro = .22; luces(); led.rot = null; pintaLED(); P.publico(.8, .4, 9); }
  if (etapa == 'gana') P.saltado = 0; ultMov = performance.now(); };
// Fogonazo breve al cruzar la pantalla (en los dos sentidos).
function destello() { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:3;pointer-events:none;background:radial-gradient(circle,#fff6dc,#ffd98a 60%,#e8c15a)'; document.body.appendChild(d); d.animate([{opacity: .95}, {opacity: 0}], {duration: 520, easing: 'ease-out'}).onfinish = () => d.remove(); }
P.campanada = k => { if (mundo == 'sol' && sol3) { sol3.campanada(k); return; } relojSol.userData.marcas = k; D.pintaReloj(relojSol.userData.cv, k, 0); relojSol.material.map.needsUpdate = true; tiras.forEach(t => t.userData.pulso = .8); ultMov = performance.now(); };
/* Podio en 3D: tres cajones con retrato grande, medalla y nombre de los tres primeros. */
let gPodio = null;
function quitaPodio() { if (gPodio) { esc.remove(gPodio); gPodio = null; ultMov = performance.now(); } }
function ponPodio() { quitaPodio(); const S = U.S, orden = U.clasifica().slice(0, 3); gPodio = new THREE.Group(); gPodio.userData.caras = []; gPodio.add(sombra(4.6, 0, 0, .85)); gPodio.position.set(0, 0, 7.6); esc.add(gPodio);
  const F = window.Fotos, tit = getComputedStyle(document.documentElement).getPropertyValue('--titulo'), col = ['#f5c518', '#c9ced6', '#cd8b4e'];
  [[0, 0, 1.5], [1, -2.36, 1.05], [2, 2.36, .75]].forEach(([k, px, alto]) => { const o = orden[k]; if (!o) return;
    const caj = malla(new THREE.BoxGeometry(2.2, alto, 1.5), fis({color: 0x0a3a2d, roughness: .12, clearcoat: 1, emissive: 0x0a4032, emissiveIntensity: .5}), [px, alto / 2, 0]); gPodio.add(caj); [-1.1, 1.1].forEach(q => gPodio.add(malla(new THREE.BoxGeometry(.06, alto, .06), laton(), [px + q, alto / 2, .75])));
    gPodio.add(malla(new THREE.BoxGeometry(2.34, .1, 1.64), laton(), [px, alto + .05, 0]));
    const cv = D.lienzo(512, 640), x = cv.getContext('2d'), foto = F && F.imagen ? F.imagen(o.j.id) : null, ini = U.inicial(o.j).replace(/&[a-z]+;/g, '');
    x.save(); x.beginPath(); x.arc(256, 250, 230, 0, 7); x.fillStyle = '#fbf6e9'; x.fill(); x.clip(); if (foto) x.drawImage(foto, 26, 20, 460, 460); else { x.fillStyle = '#1c1a17'; x.font = `800 ${ini.length > 1 ? 190 : 270}px ${tit}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ini, 256, 266); } x.restore();
    x.beginPath(); x.arc(256, 250, 230, 0, 7); x.lineWidth = 22; x.strokeStyle = col[k]; x.stroke();
    x.beginPath(); x.arc(256, 510, 64, 0, 7); x.fillStyle = col[k]; x.fill(); x.lineWidth = 8; x.strokeStyle = '#1c1a17'; x.stroke(); x.fillStyle = '#1c1a17'; x.font = `800 84px ${tit}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k + 1, 256, 516);
    const esc2 = k == 0 ? 2.5 : 2.05, ret = malla(new THREE.PlaneGeometry(esc2, esc2 * 1.25), bas({map: D.textura(cv), transparent: true, toneMapped: false}), [px, alto + .2 + esc2 * .62, .1]); ret.renderOrder = 10; ret.userData.r = esc2 * .47; gPodio.add(ret); gPodio.userData.caras.push(ret);
    const cn = D.lienzo(512, 128), y = cn.getContext('2d'); y.fillStyle = '#fbf6e9'; y.textAlign = 'center'; y.textBaseline = 'middle'; let tam = 84; y.font = `800 ${tam}px ${tit}`; while (y.measureText(o.j.n).width > 490 && tam > 30) { tam -= 4; y.font = `800 ${tam}px ${tit}`; } y.fillText(o.j.n, 256, 68);
    gPodio.add(malla(new THREE.PlaneGeometry(2.1, .52), bas({map: D.textura(cn), transparent: true, toneMapped: false}), [px, alto * .52, .76]));
    anim(.7 + k * .25, t => { const e = suave(Math.max(0, (t * (.7 + k * .25) - k * .25) / .7)); caj.scale.y = Math.max(.02, e); caj.position.y = alto * e / 2; }); });
  ultMov = performance.now(); }
/* Presentación de los concursantes: luces abajo, dos focos que convergen en cada atril, cámara cerca y retrato grande en la pantalla. */
P.presInicio = () => { P.enSorteo = true; pintaAtriles(true); irA('general', {vel: 1.8}); objOscuro = .68; led.rot = null; P.sinLogo = false; pintaLED(); atriles.forEach(a => a.aro.visible = false); };
P.presJugador = (i, frase) => { const S = U.S, j = S.jug[i], c = centroAtril(i); irA('pres', {i, vel: 3.2}); objOscuro = .62;
  foco.position.copy(c).add(V(0, 1.8, 1.6)); foco.color.set(0xfff2d0); foco.intensity = 85; atriles.forEach((a, k) => { a.aro.visible = k == i; a.aro.material.color.set(ORO); });
  haces.forEach((h, k) => { h.userData.obj = k < 4 && k % 3 == 0 ? c.clone() : null; });   // los dos focos de los extremos convergen en su atril
  led.rot = Object.assign(datosRetrato(j, frase), {u: uPantalla()}); pintaLED(); tiras.forEach(t => t.userData.pulso = .8); P.publico(1, i == S.jug.length - 1 ? .8 : .15, 2.4); };
P.presGeneral = () => { P.publico(1, .8, 2.4); irA('general', {vel: 1.6}); objOscuro = .25; foco.intensity = 0; led.rot = null; pintaLED(); atriles.forEach(a => a.aro.visible = false); haces.forEach(h => h.userData.obj = null); tiras.forEach((t, k) => setTimeout(() => t.userData.pulso = 1.2, k * 120)); };
P.presFin = () => { haces.forEach(h => h.userData.obj = null); foco.intensity = 0; if (led.rot) { led.rot = null; pintaLED(); } };
P.suspense = () => { objOscuro = .86; ultMov = performance.now(); };
P.ruta = cam => { (cam || []).forEach((n, k) => setTimeout(() => iluminaCasilla(n), k * 70)); };
P.refrescar = () => { atriles.forEach(a => a.firma = ''); fichas.forEach(f => f.firma = ''); if (P.listo) P.estado(); };

/* ---------- arranque ---------- */
function iniciar() { U = window.uvas; if (!U || P.listo || /[?&]2d\b/.test(location.search)) return;
  try { canvas = document.createElement('canvas'); canvas.id = 'plato'; canvas.setAttribute('aria-hidden', 'true'); document.body.insertBefore(canvas, document.body.firstChild);
    ren = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'}); ren.outputColorSpace = THREE.SRGBColorSpace; ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = 1.0;
    construir(); tamano(); fotoPanorama(); irA('portada', {ya: true}); if (sol3) ren.compile(sol3.esc, cam);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); P.listo = false; document.documentElement.classList.remove('p3d'); document.querySelectorAll('.rcaja svg').forEach(s => s.style.transform = ''); U.mostrar(); });
    addEventListener('resize', tamano); document.addEventListener('visibilitychange', () => { reloj3.getDelta(); ultMov = performance.now(); });
    P.listo = true; document.documentElement.classList.add('p3d'); window.Plato = P; P.estado(); requestAnimationFrame(cuadro); document.dispatchEvent(new Event('plato-listo'));
  } catch (e) { if (window.console) console.warn('Sin plató 3D, se juega en 2D:', e); P.listo = false; document.documentElement.classList.remove('p3d'); if (canvas) canvas.remove(); } }
window.Plato = P;
const fuentes = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
fuentes.then(() => { if (window.uvas) iniciar(); else document.addEventListener('uvas-listo', iniciar, {once: true}); });
