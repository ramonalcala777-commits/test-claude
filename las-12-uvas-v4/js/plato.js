/* Las 12 uvas · V3 · Plató en tres dimensiones (Three.js).
   Es una capa de espectáculo: lee el estado del juego (window.uvas) y lo representa. No decide nada: si WebGL no existe,
   falla o se pierde el contexto, se quita la clase «p3d» y el juego sigue en 2D con las mismas reglas, locuciones y leyenda.
   La ruleta y el tablero 3D ocupan el mismo sitio que sus versiones 2D: la capa SVG (botón de girar, casillas de destino)
   se proyecta sobre el plano del tablero con una homografía, así los toques y el foco del teclado siguen siendo HTML accesible. */
import * as THREE from '../lib/three.module.min.js';
import {Reflector} from '../lib/Reflector.js';
import {RoomEnvironment} from '../lib/RoomEnvironment.js';
import * as D from './plato-led.js?v=41';

const K = 5 / 340, Y0 = .5, YT = .64, YR = 1.0, ORO = 0xffc960, RAD = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, y, z), $ = id => document.getElementById(id);
const P = {listo: false};
let U, ren, esc, cam, reloj3 = new THREE.Clock(), anims = [], canvas;
let refl, tinte, tiras = [], centro, gRuleta, gTablero, rueda, puntero, bombMat = [], cubo, fichas = [], atriles = [], gAtriles;
let led, relojSol, logo, luzAcento, foco, publico = [], haces = [], halos, ambiente, sol;
const acento = new THREE.Color(ORO), acentoObj = new THREE.Color(ORO);
const camPos = V(0, 3, 15.5), camTgt = V(0, 3.4, -2), objPos = camPos.clone(), objTgt = camTgt.clone();
let cuna = null, fov = 42, objFov = 42, vel = 2.2, desvio = {x: 0, y: 0}, objDesvio = {x: 0, y: 0}, plano = '', oscuro = 0, objOscuro = 0, ruta = null, escala = 1, lentos = 0, ultMov = 0, par = false;

/* ---------- utilidades ---------- */
const std = o => new THREE.MeshStandardMaterial(o), fis = o => new THREE.MeshPhysicalMaterial(o), bas = o => new THREE.MeshBasicMaterial(o);
const laton = () => std({color: 0xc9a24a, metalness: 1, roughness: .26});
const malla = (g, m, p) => { const o = new THREE.Mesh(g, m); if (p) o.position.set(p[0], p[1], p[2]); return o; };
function anim(dur, paso, fin) { anims.push({t: 0, dur, paso, fin}); }
const suave = t => t * t * (3 - 2 * t);
function cristal(hex) { return fis({color: hex, roughness: .16, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, emissive: hex, emissiveIntensity: .2, envMapIntensity: .7}); }

/* ---------- construcción del plató ---------- */
function construir() {
  esc = new THREE.Scene(); esc.background = new THREE.Color(0x020605); esc.fog = new THREE.Fog(0x020605, 30, 70);
  const pm = new THREE.PMREMGenerator(ren); esc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; esc.environmentIntensity = .5;
  cam = new THREE.PerspectiveCamera(fov, innerWidth / innerHeight, .3, 120);
  ambiente = new THREE.HemisphereLight(0xa6e0cd, 0x0a0f0c, .5); esc.add(ambiente);
  sol = new THREE.DirectionalLight(0xfff0d2, 1.5); sol.position.set(4, 14, 9); esc.add(sol);
  luzAcento = new THREE.PointLight(ORO, 60, 30, 1.6); luzAcento.position.set(0, 6, 1); esc.add(luzAcento);
  foco = new THREE.PointLight(0xfff2d0, 0, 14, 1.5); esc.add(foco);

  // suelo negro pulido: espejo real (se quita en calidad baja) y un velo oscuro para que el reflejo sea suave
  refl = new Reflector(new THREE.CircleGeometry(34, 72), {textureWidth: 1024, textureHeight: 1024, color: 0x8a8a8a, clipBias: .002});
  refl.rotation.x = -Math.PI / 2; esc.add(refl);
  tinte = malla(new THREE.CircleGeometry(34, 72), bas({color: 0x030806, transparent: true, opacity: .56}), [0, .006, 0]); tinte.rotation.x = -Math.PI / 2; esc.add(tinte);
  // tres anillos de latón con su tira de luz cálida
  [6.6, 9.2, 12].forEach((r, i) => { const a = malla(new THREE.TorusGeometry(r, .07, 10, 120), laton(), [0, .05, 0]); a.rotation.x = Math.PI / 2; esc.add(a);
    const t = malla(new THREE.RingGeometry(r + .12, r + .3, 120), bas({color: ORO, transparent: true, opacity: .9}), [0, .012, 0]); t.rotation.x = -Math.PI / 2; t.userData.base = .9 - i * .15; esc.add(t); tiras.push(t); });

  // plataforma central: borde biselado de latón
  centro = new THREE.Group(); esc.add(centro);
  centro.add(malla(new THREE.CylinderGeometry(5.0, 5.14, Y0, 96), std({color: 0x06130e, metalness: .7, roughness: .22}), [0, Y0 / 2, 0]));
  const bz = malla(new THREE.TorusGeometry(5.0, .09, 12, 120), laton(), [0, Y0, 0]); bz.rotation.x = Math.PI / 2; centro.add(bz);
  const bz2 = malla(new THREE.TorusGeometry(5.14, .06, 8, 120), laton(), [0, .05, 0]); bz2.rotation.x = Math.PI / 2; centro.add(bz2);
  const tb = malla(new THREE.RingGeometry(5.2, 5.36, 120), bas({color: ORO}), [0, .014, 0]); tb.rotation.x = -Math.PI / 2; tb.userData.base = 1; esc.add(tb); tiras.push(tb);
  construirTablero(); construirRuleta(); construirDado();
  construirPantalla(); construirLogo(); construirGradas(); construirFocos(); construirTelones();
  gAtriles = new THREE.Group(); esc.add(gAtriles);
}

function construirTablero() { const G = U.geo, C = U.CATS; gTablero = new THREE.Group(); centro.add(gTablero);
  const mats = C.map(c => cristal(parseInt(c.c.slice(1), 16))), marfil = fis({color: 0xfbf6e9, roughness: .25, clearcoat: 1}), negro = std({color: 0x0b0f0d, metalness: .5, roughness: .3});
  // base y esfera dorada
  const b = malla(new THREE.CylinderGeometry(4.96, 4.96, .06, 96), negro, [0, Y0 + .03, 0]); gTablero.add(b);
  const esf = malla(new THREE.CircleGeometry((G.TR0 - 12) * K, 96), std({map: D.textura(D.esferaOro()), metalness: .85, roughness: .34}), [0, Y0 + .065, 0]); esf.rotation.x = -Math.PI / 2; gTablero.add(esf);
  const aro = malla(new THREE.TorusGeometry(4.93, .07, 10, 120), laton(), [0, Y0 + .08, 0]); aro.rotation.x = Math.PI / 2; gTablero.add(aro);
  // casillas del anillo: sectores de cristal con bisel
  const sectorG = (r0, r1, a0, a1) => { const s = new THREE.Shape(), f0 = -a0 * RAD, f1 = -a1 * RAD;
    s.absarc(0, 0, r1 * K, f0, f1, true); s.absarc(0, 0, r0 * K, f1, f0, false); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: .1, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 8}); g.rotateX(-Math.PI / 2); return g; };
  P.casillas = {};
  for (let i = 0; i < G.NC; i++) { const a = -90 + i * (360 / G.NC), u = G.esUva(i), c = G.catCasilla(i), m = G.esTira(i) ? marfil : mats[c];
    const t = malla(sectorG((u ? G.TR0 - 12 : G.TR0) + 2, (u ? G.TR1 + 12 : G.TR1) - 2, a - 7.5 + .7, a + 7.5 - .7), m, [0, Y0 + .04, 0]); gTablero.add(t); P.casillas[i] = t;
    const n = G.nodo(i);
    if (u) { const perla = malla(new THREE.SphereGeometry(18 * K, 24, 16), fis({color: 0xfffdf5, roughness: .1, clearcoat: 1, emissive: 0xffe9a8, emissiveIntensity: .85}), [n.x * K, YT + .04, n.y * K]); perla.scale.y = .55; gTablero.add(perla); }
    if (G.esTira(i)) { const d = malla(new THREE.BoxGeometry(.3, .16, .3), negro, [n.x * K, YT + .05, n.y * K]); d.rotation.y = -(n.a + 90) * RAD; gTablero.add(d); } }
  // agujas: pista oscura y tres casillas cada una
  G.AGUJAS.forEach(ag => { const pista = malla(new THREE.BoxGeometry((G.TR0 - 6) * K, .06, 70 * K), negro, [0, Y0 + .1, 0]); pista.geometry.translate((G.TR0 - 6) * K / 2, 0, 0); pista.rotation.y = -ag.ang * RAD; gTablero.add(pista);
    ag.nodos.forEach(i => { const n = G.nodo(i), t = malla(new THREE.BoxGeometry(51 * K, .14, 54 * K), mats[G.catCasilla(i)], [n.x * K, Y0 + .14, n.y * K]); t.rotation.y = -n.a * RAD; gTablero.add(t); P.casillas[i] = t; }); });
  const hub = malla(new THREE.CylinderGeometry((G.RC + 9) * K, (G.RC + 9) * K, .1, 48), negro, [0, Y0 + .07, 0]); gTablero.add(hub);
  const hub2 = malla(new THREE.CylinderGeometry(G.RC * K, G.RC * K, .12, 48), marfil, [0, Y0 + .08, 0]); gTablero.add(hub2); P.casillas[G.CENTRO] = hub2;
}

function construirRuleta() { const C = U.CATS, R = 292 * K; gRuleta = new THREE.Group(); centro.add(gRuleta);
  rueda = new THREE.Group(); rueda.position.y = Y0; gRuleta.add(rueda);
  const tex = D.textura(D.discoRuleta(C, U.ICONOS, () => { tex.needsUpdate = true; ultMov = performance.now(); }));
  const disco = malla(new THREE.CircleGeometry(R, 96), fis({map: tex, roughness: .55, clearcoat: .25, clearcoatRoughness: .45, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .2, envMapIntensity: .25, specularIntensity: .35}), [0, YR - Y0, 0]); disco.rotation.x = -Math.PI / 2; rueda.add(disco);
  rueda.add(malla(new THREE.CylinderGeometry(R, R, YR - Y0 - .02, 96, 1, true), laton(), [0, (YR - Y0) / 2, 0]));
  cuna = malla(new THREE.CircleGeometry(R * .985, 24, Math.PI / 3, Math.PI / 3), bas({color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}), [0, YR + .012, 0]); cuna.rotation.x = -Math.PI / 2; cuna.visible = false; gRuleta.add(cuna);   // destello del sector exacto que queda bajo la flecha
  const met = std({color: 0xf2e6c8, metalness: 1, roughness: .2});
  for (let i = 0; i < 6; i++) { const s = malla(new THREE.BoxGeometry(.07, .09, R - .1), met, [0, YR - Y0 + .04, 0]); s.geometry.translate(0, 0, -(R - .1) / 2 - .05); s.rotation.y = -(i * 60 + 30) * RAD; rueda.add(s); }
  const clavos = new THREE.InstancedMesh(new THREE.CylinderGeometry(.075, .075, .22, 12), fis({color: 0xfffdf5, roughness: .15, clearcoat: 1}), 24), m = new THREE.Matrix4();
  for (let k = 0; k < 24; k++) { const a = k * 15 * RAD; m.makeTranslation(Math.cos(a) * (R - 13 * K), YR - Y0 + .1, Math.sin(a) * (R - 13 * K)); clavos.setMatrixAt(k, m); } rueda.add(clavos);
  // aro fijo con bombillas (dos tandas que se alternan) y buje con el botón
  const aro = malla(new THREE.TorusGeometry(R + 22 * K, .22, 14, 120), std({color: 0x0b0f0d, metalness: .6, roughness: .3}), [0, YR - .12, 0]); aro.rotation.x = Math.PI / 2; gRuleta.add(aro);
  const aro2 = malla(new THREE.TorusGeometry(R + 40 * K, .05, 8, 120), laton(), [0, YR - .2, 0]); aro2.rotation.x = Math.PI / 2; gRuleta.add(aro2);
  for (let t = 0; t < 3; t++) { const mat = bas({color: 0xfff0c0}); bombMat.push(mat); const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.085, 12, 8), mat, 8);
    for (let k = 0; k < 8; k++) { const a = ((k * 3 + t) * 15 + 7.5) * RAD; m.makeTranslation(Math.cos(a) * (R + 22 * K), YR + .11, Math.sin(a) * (R + 22 * K)); im.setMatrixAt(k, m); } gRuleta.add(im); }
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
  esc.add(malla(new THREE.CylinderGeometry(R + .02, R + .02, 12, 64, 1, true, Math.PI - span / 2, span), bas({color: 0x03101c, side: THREE.BackSide, toneMapped: false}), [0, y0 + h + 6 - .02, 0]));
  [y0 - .08].forEach(y => { const t = malla(new THREE.TorusGeometry(R - .05, .13, 10, 120, span), laton(), [0, y, 0]); t.rotation.x = Math.PI / 2; t.rotation.z = -(Math.PI / 2 + span / 2) + Math.PI; esc.add(t); });
  led.punto = (u, v, dr) => { const th = (u - .5) * span, r = R - (dr || 0); return V(r * Math.sin(th), y0 + h - v * h, -r * Math.cos(th)); };
  // esfera nítida del reloj de la Puerta del Sol, sobre la torre
  const cv = D.lienzo(512, 512); relojSol = malla(new THREE.CircleGeometry(.86, 48), bas({map: D.textura(cv), transparent: true, toneMapped: false})); relojSol.userData = {cv, marcas: 0};
  relojSol.position.copy(led.punto(D.LED.torreU, D.LED.relojV, .12)); relojSol.lookAt(0, relojSol.position.y, 0); esc.add(relojSol); D.pintaReloj(cv, 0, 11.92);
  pintaLED(); }
function pintaLED() { if (logo) logo.userData.fuera = !!led.rot || !!P.sinLogo; const x = led.x; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(led.fondo, 0, 0); if (led.fOn || led.fuegos.length) D.fuegosLED(x, led.t, led.fuegos); if (led.rot) D.rotuloLED(x, led.rot); if (relojSol) relojSol.visible = !(led.rot && led.rot.grande); led.tex.needsUpdate = true; ultMov = performance.now(); }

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

function construirGradas() { const oscuroM = std({color: 0x07110e, roughness: .8}), cuerpo = new THREE.CapsuleGeometry(.26, .5, 4, 8), cabeza = new THREE.SphereGeometry(.17, 10, 8), m = new THREE.Matrix4();
  [-1, 1].forEach(lado => { const g = new THREE.Group(); g.position.set(lado * 15.5, 0, 1); g.rotation.y = -lado * 62 * RAD; esc.add(g); const n = 13 * 3;
    const cu = new THREE.InstancedMesh(cuerpo, std({color: 0x121a18, roughness: .9}), n), ca = new THREE.InstancedMesh(cabeza, std({color: 0x4a3a30, roughness: .9}), n); let k = 0;
    for (let f = 0; f < 3; f++) { g.add(malla(new THREE.BoxGeometry(13, .7 + f * .75, 1.5), oscuroM, [0, (.7 + f * .75) / 2, -f * 1.5]));
      for (let i = 0; i < 13; i++) { const px = (i - 6) * .95 + (f % 2) * .4, py = .7 + f * .75, pz = -f * 1.5; m.makeTranslation(px, py + .5, pz); cu.setMatrixAt(k, m); m.makeTranslation(px, py + 1.13, pz); ca.setMatrixAt(k, m); k++; } }
    g.add(cu, ca); publico.push({g, cu, ca, y: 0}); }); }

function construirFocos() { const pos = [], hz = D.textura(D.haz());
  for (let i = 0; i < 26; i++) { const a = (-78 + i * 6.24) * RAD; pos.push(15 * Math.sin(a), 10.4 + Math.cos(a * 2.3) * .25, 4 - 13 * Math.cos(a)); }
  for (let i = 0; i < 11; i++) pos.push((i - 5) * 2.4, 10.9, 7.5);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  halos = new THREE.Points(g, new THREE.PointsMaterial({map: D.textura(D.halo()), size: 1.5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xfff0d0})); esc.add(halos);
  [[-9, -5], [-4.5, -8], [4.5, -8], [9, -5], [-12, 2], [12, 2]].forEach((p, i) => { const piv = new THREE.Group(); piv.position.set(p[0], 10.6, p[1]);
    const c = malla(new THREE.ConeGeometry(1.9, 11.5, 28, 1, true), bas({map: hz, transparent: true, opacity: .11, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, color: 0xfff0d0}), [0, -5.75, 0]); piv.add(c);
    piv.userData = {f: .23 + i * .05, a: i * 1.7, bx: -p[0] * .03, bz: -p[1] * .03}; esc.add(piv); haces.push(piv); }); }

function construirTelones() { const tex = D.textura(D.terciopelo(), {wrapS: THREE.RepeatWrapping}); tex.repeat.x = 1.4;
  [-1, 1].forEach(l => { const t = malla(new THREE.PlaneGeometry(6, 17), std({map: tex, roughness: .85, side: THREE.DoubleSide}), [l * 9.1, 8.3, 6.4]); t.rotation.y = -l * 28 * RAD; esc.add(t); }); }

/* ---------- atriles: tantos como jugadores, con retrato (o iniciales), nombre y racimo ---------- */
function posAtril(i, n) { const paso = Math.min(30, 200 / Math.max(1, n - 1)), a = (i - (n - 1) / 2) * paso * RAD; return V(10.6 * Math.sin(a), 0, -1 - 8 * Math.cos(a)); }
function rehacerAtriles(n) { while (gAtriles.children.length) gAtriles.remove(gAtriles.children[0]); atriles = [];
  const esm = fis({color: 0x0c5c47, roughness: .1, metalness: .1, clearcoat: 1, transparent: true, opacity: .93, emissive: 0x0a4032, emissiveIntensity: .5});
  for (let i = 0; i < n; i++) { const g = new THREE.Group(), p = posAtril(i, n); g.position.copy(p); g.scale.setScalar(1.45); g.lookAt(0, 0, 13);
    g.add(malla(new THREE.CylinderGeometry(1.25, 1.35, .14, 40), laton(), [0, .07, 0]));
    const gc = new THREE.CylinderGeometry(1.02, .7, 1.55, 4, 1); gc.rotateY(Math.PI / 4); const cu = malla(gc, esm, [0, .92, 0]); cu.scale.z = .62; g.add(cu);
    g.add(malla(new THREE.BoxGeometry(1.95, .09, 1.15), laton(), [0, 1.74, 0]));
    const cv = D.lienzo(384, 512), tex = D.textura(cv), fr = malla(new THREE.PlaneGeometry(.98, 1.3), bas({map: tex, toneMapped: false}), [0, .93, .415]); fr.rotation.x = .09; g.add(fr);
    const aro = malla(new THREE.TorusGeometry(1.42, .05, 8, 60), bas({color: ORO}), [0, .03, 0]); aro.rotation.x = Math.PI / 2; aro.visible = false; g.add(aro);
    gAtriles.add(g); atriles.push({g, cv, tex, aro, firma: ''}); } }
function pintaAtriles(forzar) { const S = U.S, j = S.jug || []; if (atriles.length != j.length) rehacerAtriles(j.length);
  j.forEach((p, i) => { const a = atriles[i], F = window.Fotos, foto = F && F.imagen ? F.imagen(p.id) : null, firma = [p.n, p.u.join(''), i == S.turno, S.cfg.meta, foto ? F.version : 0].join('|');
    const act = i == S.turno && !U.fx.previo; a.aro.visible = act && S.fase != 'inicio'; a.aro.material.color.copy(acento);
    if (firma + act == a.firma && !forzar) return; a.firma = firma + act;
    D.pintaAtril(a.cv, {nombre: p.n, ini: U.inicial(p).replace(/&[a-z]+;/g, ''), foto, activo: act, meta: S.cfg.meta, u: p.u, cats: U.CATS}); a.tex.needsUpdate = true; }); ultMov = performance.now(); }
const centroAtril = i => atriles[i] ? atriles[i].g.position.clone().add(V(0, 1.5, 0)) : V(0, 1.5, -6);

/* ---------- fichas del tablero ---------- */
function pintaFichas() { const S = U.S, pf = U.posFichas(); while (fichas.length < S.jug.length) { const g = new THREE.Group(), cv = D.lienzo(128, 128), tex = D.textura(cv);
    const cuerpo = malla(new THREE.CylinderGeometry(1, 1.08, .34, 36), fis({color: 0xfbf6e9, roughness: .2, clearcoat: 1}), [0, .17, 0]), tapa = malla(new THREE.CircleGeometry(.9, 36), bas({map: tex, toneMapped: false}), [0, .345, 0]); tapa.rotation.x = -Math.PI / 2;
    const aro = malla(new THREE.TorusGeometry(1.02, .09, 8, 40), bas({color: ORO}), [0, .34, 0]); aro.rotation.x = Math.PI / 2;
    g.add(cuerpo, tapa, aro); gTablero.add(g); fichas.push({g, cv, tex, cuerpo, aro, firma: '', obj: V(0, 0, 0), ini: false}); }
  fichas.forEach((f, i) => { f.g.visible = i < S.jug.length; });
  pf.forEach(q => { const f = fichas[q.i], j = S.jug[q.i], act = q.i == S.turno, ini = U.inicial(j).replace(/&[a-z]+;/g, ''), F = window.Fotos, foto = F && F.imagen ? F.imagen(j.id) : null, firma = ini + act + (foto ? F.version : 0), r = q.r * K * 1.62;
    f.g.scale.set(r, .62, r); f.aro.visible = act;
    if (firma != f.firma) { f.firma = firma; const x = f.cv.getContext('2d'); x.clearRect(0, 0, 128, 128); x.save(); x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fillStyle = act ? '#1c1a17' : '#fbf6e9'; x.fill(); x.clip();
      if (foto) { try { x.drawImage(foto, 0, 0, 128, 128); } catch (e) {} } else { x.fillStyle = act ? '#fbf6e9' : '#1c1a17'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${ini.length > 1 ? 62 : 84}px ${getComputedStyle(document.documentElement).getPropertyValue('--titulo')}`; x.fillText(ini, 64, 70); } x.restore(); f.tex.needsUpdate = true; }
    const o = V(q.x * K, YT + (act ? .012 : 0), q.y * K);
    if (!f.ini) { f.ini = true; f.g.position.copy(o); f.obj.copy(o); }
    else if (f.obj.distanceTo(o) > .01) { const de = f.g.position.clone(); f.obj.copy(o); anim(.17, t => { const e = suave(t); f.g.position.lerpVectors(de, o, e); f.g.position.y = o.y + Math.sin(t * Math.PI) * .42; f.g.scale.set(r, .62 * (1 - .3 * Math.max(0, Math.sin(t * Math.PI * 2 - Math.PI))), r); }, () => { f.g.position.copy(o); f.g.scale.set(r, .62, r); iluminaCasilla(U.S.jug[q.i].pos); }); } });
  ultMov = performance.now(); }
function iluminaCasilla(n) { const c = P.casillas && P.casillas[n]; if (!c || !c.material.emissive) return; const m = c.material = c.material.clone(), b = m.emissiveIntensity; anim(.45, t => { m.emissiveIntensity = b + (1 - t) * 1.5; }, () => { m.emissiveIntensity = b; }); }

/* ---------- cámaras ---------- */
const PLANOS = {
  portada: {p: [0, 3.1, 16.2], t: [0, 3.5, -2], f: 42}, config: {p: [-6.5, 4.2, 15.5], t: [-3.6, 3.3, -2], f: 44},
  pregunta: {p: [0, 7.6, 16.5], t: [0, 3.3, -3], f: 42}, podio: {p: [0, 3.3, 19.2], t: [0, 2.75, 7.6], f: 40}, feliz: {p: [0, 5.2, 17.5], t: [0, 6.4, -4], f: 44}, general: {p: [0, 7.6, 15.2], t: [0, 2.4, -4.5], f: 46}};
function irA(nombre, o) { o = o || {}; let pl = PLANOS[nombre];
  if (nombre == 'juego') pl = planoJuego(); else if (nombre == 'atril') { const c = centroAtril(o.i), d = c.clone().setY(0).multiplyScalar(-1).normalize(); pl = {p: c.clone().add(d.multiplyScalar(7.4)).add(V(0, 1.7, 0)).toArray(), t: c.clone().add(V(0, .5, 0)).toArray(), f: 34}; }
  else if (nombre == 'pres') { const c = centroAtril(o.i); pl = {p: [-c.x * .1, 3.5, 6.4], t: [c.x * .95, 3.8, c.z], f: 32}; }   // atril abajo y, justo detrás, su retrato en la pantalla
  else if (nombre == 'reloj') { const c = relojSol.position; pl = {p: [c.x * .42, c.y - .5, c.z * .18], t: [c.x, c.y - 1.12, c.z], f: 30}; }   // el reloj, arriba; debajo queda sitio limpio para el racimo y la cuenta
  if (!pl) return; plano = nombre; objPos.fromArray(pl.p); objTgt.fromArray(pl.t); objFov = pl.f; vel = o.vel || 2.4; objDesvio = pl.d || {x: 0, y: 0}; ruta = null;
  if (o.ya) { camPos.copy(objPos); camTgt.copy(objTgt); fov = objFov; desvio = {x: objDesvio.x, y: objDesvio.y}; } ultMov = performance.now(); }
// Plano de juego: casi cenital, estable y con poca deformación. Se ajusta para que la ruleta o el tablero ocupen su hueco de la pantalla.
function planoJuego() { const tab = U.S.cfg.modo == 'tablero', caja = $(tab ? 'vTablero' : 'vRuleta'), z = document.querySelector('.zona'), r = (caja && caja.offsetWidth ? caja.querySelector('.rcaja') : z).getBoundingClientRect();
  const lado = Math.max(80, Math.min(r.width, r.height)), f = 26, y = tab ? YT : YR, incl = 17 * RAD, L = (tab ? 720 : 700) * K, d = L * innerHeight / (2 * Math.tan(f * RAD / 2) * lado) * 1.035;
  return {p: [0, y + d * Math.cos(incl), .3 + d * Math.sin(incl)], t: [0, y, .3], f, d: {x: innerWidth / 2 - (r.left + r.width / 2), y: innerHeight / 2 - (r.top + r.height / 2)}}; }
function seguirCamara(dt, real) { if (ruta) { ruta.t += real; const R = ruta, k = R.k, T = R.t; let i = 0; while (i < k.length - 2 && T > k[i + 1].t) i++; const a = k[i], b = k[i + 1], e = suave(Math.max(0, Math.min(1, (T - a.t) / (b.t - a.t))));
    camPos.fromArray(a.p).lerp(V(...b.p), e); camTgt.fromArray(a.q).lerp(V(...b.q), e); fov = a.f + (b.f - a.f) * e; if (T >= k[k.length - 1].t) { const fin = R.fin; ruta = null; fin && fin(); } ultMov = performance.now(); }
  else { const q = 1 - Math.exp(-dt * vel); if (camPos.distanceToSquared(objPos) > 1e-5 || camTgt.distanceToSquared(objTgt) > 1e-5 || Math.abs(fov - objFov) > .01) ultMov = performance.now();
    if (U.quieto() || (camPos.distanceToSquared(objPos) < 2e-5 && camTgt.distanceToSquared(objTgt) < 2e-5 && Math.abs(fov - objFov) < .02)) { camPos.copy(objPos); camTgt.copy(objTgt); fov = objFov; desvio.x = objDesvio.x; desvio.y = objDesvio.y; }
    else { camPos.lerp(objPos, q); camTgt.lerp(objTgt, q); fov += (objFov - fov) * q; desvio.x += (objDesvio.x - desvio.x) * q; desvio.y += (objDesvio.y - desvio.y) * q; } }
  const deriva = plano == 'portada' || plano == 'config' ? Math.sin(performance.now() / 5200) * .55 : 0;
  cam.position.copy(camPos); cam.position.x += deriva; cam.fov = fov; cam.aspect = innerWidth / innerHeight;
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
  const luz = 1 - oscuro * .86; ambiente.intensity = .5 * luz; sol.intensity = 1.5 * luz; luzAcento.intensity = 60 * (1 - oscuro * .6); esc.environmentIntensity = .5 * (1 - oscuro * .75); led.mat.color.setScalar(1 - (led.rot && led.rot.grande ? Math.min(oscuro, .18) : oscuro) * .7);   // con un retrato grande en pantalla, la pantalla no se apaga: la cara se tiene que ver bien halos.material.opacity = 1 - oscuro * .8;
  tiras.forEach((t, i) => { t.material.color.copy(acento).multiplyScalar((t.userData.base + (t.userData.pulso || 0)) * (1 - oscuro * .5)); t.userData.pulso = Math.max(0, (t.userData.pulso || 0) - dt * 1.6); });
  const b = Math.floor(T * (U.girando && plano == 'juego' ? 9 : 3.5)) % 3; bombMat.forEach((m, k) => m.color.copy(acento).multiplyScalar(k == b ? 1.35 : .32));
  haces.forEach(h => { const u = h.userData; if (u.obj) { const d = u.obj.clone().sub(h.position).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d); h.quaternion.slerp(q, 1 - Math.exp(-real * 5)); h.children[0].material.opacity = .13; ultMov = ahora; }
    else { h.rotation.x += (u.bz * 6 + Math.sin(T * u.f + u.a) * .16 - h.rotation.x) * .1; h.rotation.y *= .9; h.rotation.z += (-u.bx * 6 + Math.cos(T * u.f * .8 + u.a) * .16 - h.rotation.z) * .1; h.children[0].material.opacity = .11 * (1 - oscuro * .8); } });
  publico.forEach((p, i) => { p.g.position.y = p.y + Math.sin(T * 1.3 + i) * .015; });
  if (logo) { const o = logo.userData; o.k = (o.k == null ? 1 : o.k) + ((o.fuera || U.S.fase == 'elige' ? 0 : 1) - (o.k == null ? 1 : o.k)) * (1 - Math.exp(-real * 5)); logo.position.y = 6.1 + Math.sin(T * .5) * .05 + (1 - o.k) * 7; logo.visible = o.k > .02; if (o.k > .02 && o.k < .98) ultMov = ahora; }
  if (led.fOn) { led.t = T; if (ahora - (led.ult || 0) > 80) { led.ult = ahora; if (Math.random() < .3) led.fuegos.push({t0: T, d: 1.5 + Math.random(), x: .06 + Math.random() * .88, y: .12 + Math.random() * .4, r: 60 + Math.random() * 110, n: 18 + Math.floor(Math.random() * 10), c: U.CATS[Math.floor(Math.random() * 6)].c});
      led.fuegos = led.fuegos.filter(f => T - f.t0 < f.d); pintaLED(); } }
  ajustarSVG(); medir(dt); ren.render(esc, cam); }
// Si no se mantienen 30 imágenes por segundo, primero se baja la resolución interna y después se quitan los reflejos. Los textos (HTML) siguen nítidos.
function medir(dt) { if (U.X.calidad != 'auto') return; lentos = dt > .034 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos < 45) return; lentos = 0;
  if (escala > .62) { escala -= .18; tamano(); } else if (refl.visible) calidadBaja(); }
function calidadBaja() { refl.visible = false; tinte.material.opacity = .97; haces.forEach(h => h.visible = false); }
function tamano() { if (!ren) return; const c = U.X.calidad, base = c == 'baja' ? .6 : c == 'media' ? .8 : 1; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5) * base * escala); ren.setSize(innerWidth, innerHeight, false);
  if (c == 'baja') calidadBaja(); else if (c != 'auto') { refl.visible = true; tinte.material.opacity = .56; haces.forEach(h => h.visible = true); }
  if (plano == 'juego') irA('juego'); ultMov = performance.now(); }

/* ---------- estado del juego → plató ---------- */
let faseAnt = '', modoAnt = '';
P.estado = () => { const S = U.S, tab = S.cfg.modo == 'tablero', enJuego = ['ruleta', 'mover', 'elige', 'pregunta', 'resultado'].indexOf(S.fase) >= 0;
  gTablero.visible = tab; gRuleta.visible = !tab; if (S.cfg.modo != modoAnt) { modoAnt = S.cfg.modo; ultMov = performance.now(); }
  if (S.jug && S.jug.length && (enJuego || S.fase == 'fin')) { gAtriles.visible = true; pintaAtriles(); } else if (S.fase == 'inicio') { const n = S.n || 4; if (atriles.length != n) rehacerAtriles(n); gAtriles.visible = true; atriles.forEach((a, i) => { const nom = (S.nombres[i] || '').trim(), F = window.Fotos, foto = F && F.imagen ? F.imagen(F.idRanura ? F.idRanura(i) : null) : null, firma = nom + '|' + (foto ? F.version : 0); a.aro.visible = false; if (a.firma != firma) { a.firma = firma; D.pintaAtril(a.cv, {logo: !nom && !foto, nombre: nom, ini: (nom[0] || '').toUpperCase(), foto, activo: false, meta: S.cfg.meta, u: [0, 0, 0, 0, 0, 0], cats: U.CATS}); a.tex.needsUpdate = true; } }); }
  if (faseAnt == 'fin' && S.fase != 'fin') { led.fOn = false; led.fuegos = []; led.rot = null; P.sinLogo = false; quitaPodio(); pintaLED(); publico.forEach(p => p.y = 0); foco.intensity = 0; P.color(null); P.enSorteo = false; if (relojSol.userData.marcas) { relojSol.userData.marcas = 0; D.pintaReloj(relojSol.userData.cv, 0, 11.92); relojSol.material.map.needsUpdate = true; } }
  if (tab && enJuego) pintaFichas();
  if (cubo.visible && S.fase != 'mover') { cubo.visible = false; cubo.userData.sombra.visible = false; }
  const enPreg = S.fase == 'pregunta' || S.fase == 'resultado';
  if (S.fase == 'inicio') { objOscuro = U.pant == 'ajustes' ? .35 : 0; P.color(null); led.rot = null; P.sinLogo = false; quitaPodio(); led.fOn = false; led.fuegos = []; pintaLED(); irA(U.pant == 'ajustes' ? 'config' : 'portada'); P.pintaBuje && P.pintaBuje('Girar'); publico.forEach(p => p.y = 0); if (relojSol.userData.marcas) { relojSol.userData.marcas = 0; D.pintaReloj(relojSol.userData.cv, 0, 11.92); relojSol.material.map.needsUpdate = true; } }
  else if (S.fase == 'ruleta' || S.fase == 'mover') { objOscuro = 0; if (faseAnt != S.fase && S.fase == 'ruleta') { P.color(null); P.pintaBuje('Girar'); } if (!P.enSorteo) irA('juego'); if (led.rot && !P.enSorteo) { led.rot = null; pintaLED(); } }
  else if (S.fase == 'elige') { objOscuro = .62; irA('pregunta'); }
  else if (enPreg) { const dec = S.q && S.q.dec; objOscuro = dec ? .62 : .3; irA('pregunta'); foco.position.copy(centroAtril(S.turno)).add(V(0, 1.6, 1.4)); foco.intensity = dec ? 46 : 18; }
  if (!enPreg) foco.intensity = P.enSorteo ? foco.intensity : 0;
  faseAnt = S.fase; ultMov = performance.now(); };
P.color = hex => { acentoObj.set(hex || ORO); ultMov = performance.now(); };
P.rueda = (a, flex, para) => { rueda.rotation.y = -a * RAD; puntero.rotation.y = -(flex || 0) * RAD * 1.6; ultMov = performance.now(); if (para) { tiras.forEach(t => t.userData.pulso = .9); cuna.visible = true; anim(1.5, t => { cuna.material.opacity = .5 * Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t * .6); }, () => { cuna.visible = false; cuna.material.opacity = 0; }); } };
P.pregunta = q => { const c = U.CATS[q.c]; P.pintaBuje && P.pintaBuje(c.col, c.c); tiras.slice().reverse().forEach((t, k) => setTimeout(() => { t.userData.pulso = 1.3; ultMov = performance.now(); }, k * 130)); setTimeout(() => { if (U.S.q === q) { foco.color.set(c.c); foco.position.copy(centroAtril(U.S.turno)).add(V(0, 1.6, 1.4)); anim(.8, t => { foco.intensity = 20 + Math.sin(t * Math.PI) * 70; }, () => foco.color.set(0xfff2d0)); } }, 560); if (q.dec && !U.quieto()) { const i = U.S.turno; pintaAtriles(); rotuloJugador(i, 'Se juega la partida'); irA('atril', {i, vel: 2.2}); objOscuro = .74; foco.position.copy(centroAtril(i)).add(V(0, 1.6, 1.4)); foco.intensity = 70; atriles.forEach((a, k) => a.aro.visible = k == i); } };
P.apuro = s => { if (s <= 3 && s > 0) tiras.forEach(t => t.userData.pulso = .7); };
P.resultado = (ok, gano, gana) => { const a = atriles[U.S.turno]; if (ok && a) { foco.position.copy(centroAtril(U.S.turno)).add(V(0, 1.6, 1.4)); anim(.9, t => { foco.intensity = 18 + Math.sin(t * Math.PI) * 60; }); }   // nivel 1: se enciende un atril
  if (gana) { tiras.forEach(t => t.userData.pulso = 1.4); } pintaAtriles(); };
P.lider = i => { tiras.forEach((t, k) => setTimeout(() => { t.userData.pulso = 1.3; ultMov = performance.now(); }, k * 140)); rotuloJugador(i, 'Se pone en cabeza'); setTimeout(() => { if (led.rot && led.rot.sub == 'Se pone en cabeza') { led.rot = null; pintaLED(); } }, 3200); };   // nivel 2: recorre los anillos del suelo
P.turno = i => { pintaAtriles(); };
P.fichas = () => { if (U.S.cfg.modo == 'tablero' && gTablero.visible) pintaFichas(); };
P.destino = n => { iluminaCasilla(n); };
P.dado = (p, q, W, L) => { const s = 144 * K / L * .5; cubo.visible = true; cubo.scale.setScalar(L * s); cubo.position.set(p.x * s, Y0 + .1 + p.y * s, p.z * s + .4); cubo.quaternion.set(q[0], q[1], q[2], q[3]);
  const so = cubo.userData.sombra; so.visible = true; so.position.set(cubo.position.x, Y0 + .09, cubo.position.z); const k = Math.max(.4, 1 - p.y * s / 5); so.scale.setScalar(L * s * k); so.material.opacity = .45 * k; ultMov = performance.now(); };
P.dadoFin = () => { const de = cubo.position.clone(), a = V(-4.7, 0, 4.55), e0 = cubo.scale.x, so = cubo.userData.sombra; anim(.55, t => { const e = suave(t); cubo.position.lerpVectors(de, a, e); cubo.scale.setScalar(e0 * (1 - .42 * e)); cubo.position.y = de.y * (1 - e) + (cubo.scale.x / 2 + .01) * e + Math.sin(t * Math.PI) * .8; so.position.set(cubo.position.x, .02, cubo.position.z); so.scale.setScalar(cubo.scale.x * .9); }, () => { cubo.position.y = cubo.scale.x / 2 + .01; }); };   // fuera del recorrido, en la esquina
function rotuloJugador(i, sub) { const S = U.S, j = S.jug[i]; if (!j) return; const F = window.Fotos; led.rot = {tipo: 'retrato', u: .47, nombre: j.n, ini: U.inicial(j).replace(/&[a-z]+;/g, ''), foto: F && F.imagen ? F.imagen(j.id) : null, sub}; pintaLED(); }
// Sorteo y presentación: la luz y la cámara recorren los atriles; la pantalla muestra a cada concursante con su nombre en dorado.
P.foco = (i, fin) => { P.enSorteo = !fin; if (plano != 'sorteo') { plano = 'sorteo'; objPos.set(0, 7.4, 14.5); objFov = 44; vel = 3; objDesvio = {x: 0, y: 0}; } const c = centroAtril(i); objTgt.set(c.x * .45, 2.6, -4); objOscuro = .45;
  foco.position.copy(c).add(V(0, 1.8, 1.5)); foco.intensity = fin ? 70 : 42; atriles.forEach((a, k) => { a.aro.visible = k == i; a.aro.material.color.set(ORO); }); rotuloJugador(i, fin ? 'Empieza la partida' : ''); if (fin) { tiras.forEach(t => t.userData.pulso = 1.2); irA('atril', {i, vel: 2.6}); P.enSorteo = true; objOscuro = .5; setTimeout(() => { P.enSorteo = false; }, 1700); } ultMov = performance.now(); };
P.presentacion = () => new Promise(res => { const S = U.S, n = S.jug.length; let i = 0, hecho = false; pintaAtriles(true); P.enSorteo = true; const fin = () => { if (hecho) return; hecho = true; res(); }; P.saltarPresentacion = fin;
  (function otro() { if (hecho) return; if (i >= n) { fin(); return; } P.foco(i, false); i++; setTimeout(otro, 620); })(); });
// Cabecera: la cámara avanza a ras del tablero de cristal, sube y descubre el plató; el logotipo se enciende.
P.cabecera = () => new Promise(res => { let hecho = false; const fin = () => { if (hecho) return; hecho = true; ruta = null; irA('portada', {vel: 1.6}); logo.userData.capas.forEach((m, i) => m.opacity = 1); res(); }; P.saltarCabecera = fin;
  logo.userData.capas.forEach(m => { m.transparent = true; m.opacity = 0; }); objOscuro = 0; oscuro = .9;
  ruta = {t: 0, k: [{t: 0, p: [-2.6, .95, 11.5], q: [1.5, .9, 0], f: 34}, {t: 2.6, p: [1.2, 1.05, 8.8], q: [3.4, 2.2, -9], f: 36}, {t: 5.2, p: [0, 2.2, 13.5], q: [0, 3.4, -4], f: 40}, {t: 7, p: PLANOS.portada.p, q: PLANOS.portada.t, f: 42}], fin};
  setTimeout(() => { if (!hecho) anim(1.1, t => logo.userData.capas.forEach((m, i) => m.opacity = Math.min(1, t * 1.6))); tiras.forEach((t, k) => setTimeout(() => t.userData.pulso = 1.3, k * 160)); }, 2900); });
// Final: del atril ganador al reloj de la Puerta del Sol, campanadas con luz y plató entero encendido.
P.final = etapa => { const S = U.S, g = S.ganador; if (etapa == 'gana') { P.presJugador(g, 'Gana la partida'); objOscuro = .5; }
  else if (etapa == 'reloj') { haces.forEach(h => h.userData.obj = null); P.sinLogo = true; led.rot = null; pintaLED(); logo.visible = false; logo.userData.k = 0; objOscuro = .72; irA('reloj', {vel: 1.3}); foco.intensity = 0; }
  else if (etapa == 'feliz') { objOscuro = 0; irA('feliz', {vel: 1.5}); led.fOn = true; led.rot = {tipo: 'luces', u: .42, texto: (S.jug[g] ? S.jug[g].n : '').toUpperCase(), sub: ''}; pintaLED(); P.color('#ffd45c'); tiras.forEach(t => t.userData.pulso = 1.6);
    publico.forEach(p => { anim(.7, t => { p.y = suave(t) * .42; }); }); anim(1.2, t => { luzAcento.intensity = 60 + Math.sin(t * Math.PI) * 240; }); }
  else if (etapa == 'podio') { P.sinLogo = true; ponPodio(); irA('podio', {vel: 1.4}); objDesvio = {x: innerWidth > innerHeight ? innerWidth * .22 : 0, y: 0}; objOscuro = .3; led.fOn = true; led.rot = {tipo: 'luces', u: .42, texto: (S.jug[g] ? S.jug[g].n : '').toUpperCase(), sub: ''}; pintaLED(); } ultMov = performance.now(); };
P.campanada = k => { relojSol.userData.marcas = k; D.pintaReloj(relojSol.userData.cv, k, 0); relojSol.material.map.needsUpdate = true; tiras.forEach(t => t.userData.pulso = .8); anim(.5, t => { relojSol.scale.setScalar(1 + Math.sin(t * Math.PI) * .12); }); ultMov = performance.now(); };
/* Podio en 3D: tres cajones con retrato grande, medalla y nombre de los tres primeros. */
let gPodio = null;
function quitaPodio() { if (gPodio) { esc.remove(gPodio); gPodio = null; ultMov = performance.now(); } }
function ponPodio() { quitaPodio(); const S = U.S, orden = S.jug.map((j, i) => ({j, i})).sort((a, b) => (b.i == S.ganador) - (a.i == S.ganador) || U.total(b.j) - U.total(a.j)).slice(0, 3); gPodio = new THREE.Group(); gPodio.position.set(0, 0, 7.6); esc.add(gPodio);
  const F = window.Fotos, tit = getComputedStyle(document.documentElement).getPropertyValue('--titulo'), col = ['#f5c518', '#c9ced6', '#cd8b4e'];
  [[0, 0, 1.5], [1, -2.36, 1.05], [2, 2.36, .75]].forEach(([k, px, alto]) => { const o = orden[k]; if (!o) return;
    const caj = malla(new THREE.BoxGeometry(2.2, alto, 1.5), fis({color: 0x0c5c47, roughness: .15, clearcoat: 1, emissive: 0x0a4032, emissiveIntensity: .6}), [px, alto / 2, 0]); gPodio.add(caj);
    gPodio.add(malla(new THREE.BoxGeometry(2.34, .1, 1.64), laton(), [px, alto + .05, 0]));
    const cv = D.lienzo(512, 640), x = cv.getContext('2d'), foto = F && F.imagen ? F.imagen(o.j.id) : null, ini = U.inicial(o.j).replace(/&[a-z]+;/g, '');
    x.save(); x.beginPath(); x.arc(256, 250, 230, 0, 7); x.fillStyle = '#fbf6e9'; x.fill(); x.clip(); if (foto) x.drawImage(foto, 26, 20, 460, 460); else { x.fillStyle = '#1c1a17'; x.font = `800 ${ini.length > 1 ? 190 : 270}px ${tit}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ini, 256, 266); } x.restore();
    x.beginPath(); x.arc(256, 250, 230, 0, 7); x.lineWidth = 22; x.strokeStyle = col[k]; x.stroke();
    x.beginPath(); x.arc(256, 510, 64, 0, 7); x.fillStyle = col[k]; x.fill(); x.lineWidth = 8; x.strokeStyle = '#1c1a17'; x.stroke(); x.fillStyle = '#1c1a17'; x.font = `800 84px ${tit}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k + 1, 256, 516);
    const esc2 = k == 0 ? 2.5 : 2.05, ret = malla(new THREE.PlaneGeometry(esc2, esc2 * 1.25), bas({map: D.textura(cv), transparent: true, toneMapped: false}), [px, alto + .2 + esc2 * .62, .1]); gPodio.add(ret);
    const cn = D.lienzo(512, 128), y = cn.getContext('2d'); y.fillStyle = '#fbf6e9'; y.textAlign = 'center'; y.textBaseline = 'middle'; let tam = 84; y.font = `800 ${tam}px ${tit}`; while (y.measureText(o.j.n).width > 490 && tam > 30) { tam -= 4; y.font = `800 ${tam}px ${tit}`; } y.fillText(o.j.n, 256, 68);
    gPodio.add(malla(new THREE.PlaneGeometry(2.1, .52), bas({map: D.textura(cn), transparent: true, toneMapped: false}), [px, alto * .52, .76]));
    anim(.7 + k * .25, t => { const e = suave(Math.max(0, (t * (.7 + k * .25) - k * .25) / .7)); caj.scale.y = Math.max(.02, e); caj.position.y = alto * e / 2; }); });
  ultMov = performance.now(); }
/* Presentación de los concursantes: luces abajo, dos focos que convergen en cada atril, cámara cerca y retrato grande en la pantalla. */
P.presInicio = () => { P.enSorteo = true; pintaAtriles(true); irA('general', {vel: 1.8}); objOscuro = .68; led.rot = null; P.sinLogo = false; pintaLED(); atriles.forEach(a => a.aro.visible = false); };
P.presJugador = (i, frase) => { const S = U.S, j = S.jug[i], c = centroAtril(i), F = window.Fotos; irA('pres', {i, vel: 3.2}); objOscuro = .68;
  const dx = objTgt.x - objPos.x, dz = objTgt.z - objPos.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, b = objPos.x * ux + objPos.z * uz, tt = -b + Math.sqrt(Math.max(0, b * b - (objPos.x * objPos.x + objPos.z * objPos.z - led.R * led.R))), hx = objPos.x + ux * tt, hz = objPos.z + uz * tt, uLed = Math.max(.17, Math.min(.83, .5 + Math.atan2(hx, -hz) / led.span + .035));
  foco.position.copy(c).add(V(0, 1.8, 1.6)); foco.color.set(0xfff2d0); foco.intensity = 85; atriles.forEach((a, k) => { a.aro.visible = k == i; a.aro.material.color.set(ORO); });
  haces.slice(0, 2).forEach(h => { h.userData.obj = c.clone(); });
  led.rot = {tipo: 'retrato', grande: true, u: uLed, nombre: j.n, ini: U.inicial(j).replace(/&[a-z]+;/g, ''), foto: F && F.imagen ? F.imagen(j.id) : null, sub: frase || ''}; pintaLED(); tiras.forEach(t => t.userData.pulso = .8); };
P.presGeneral = () => { irA('general', {vel: 1.6}); objOscuro = .25; foco.intensity = 0; led.rot = null; pintaLED(); atriles.forEach(a => a.aro.visible = false); haces.forEach(h => h.userData.obj = null); tiras.forEach((t, k) => setTimeout(() => t.userData.pulso = 1.2, k * 120)); };
P.presFin = () => { haces.forEach(h => h.userData.obj = null); foco.intensity = 0; if (led.rot) { led.rot = null; pintaLED(); } };
P.suspense = () => { objOscuro = .86; ultMov = performance.now(); };
P.ruta = cam => { (cam || []).forEach((n, k) => setTimeout(() => iluminaCasilla(n), k * 70)); };
P.refrescar = () => { atriles.forEach(a => a.firma = ''); fichas.forEach(f => f.firma = ''); if (P.listo) P.estado(); };

/* ---------- arranque ---------- */
function iniciar() { U = window.uvas; if (!U || P.listo || /[?&]2d\b/.test(location.search)) return;
  try { canvas = document.createElement('canvas'); canvas.id = 'plato'; canvas.setAttribute('aria-hidden', 'true'); document.body.insertBefore(canvas, document.body.firstChild);
    ren = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'}); ren.outputColorSpace = THREE.SRGBColorSpace; ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = 1.0;
    construir(); tamano(); irA('portada', {ya: true});
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); P.listo = false; document.documentElement.classList.remove('p3d'); document.querySelectorAll('.rcaja svg').forEach(s => s.style.transform = ''); U.mostrar(); });
    addEventListener('resize', tamano); document.addEventListener('visibilitychange', () => { reloj3.getDelta(); ultMov = performance.now(); });
    P.listo = true; document.documentElement.classList.add('p3d'); window.Plato = P; P.estado(); requestAnimationFrame(cuadro); document.dispatchEvent(new Event('plato-listo'));
  } catch (e) { if (window.console) console.warn('Sin plató 3D, se juega en 2D:', e); P.listo = false; document.documentElement.classList.remove('p3d'); if (canvas) canvas.remove(); } }
window.Plato = P;
const fuentes = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
fuentes.then(() => { if (window.uvas) iniciar(); else document.addEventListener('uvas-listo', iniciar, {once: true}); });
