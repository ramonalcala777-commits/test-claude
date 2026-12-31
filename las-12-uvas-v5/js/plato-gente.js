/* Las 12 uvas · V5 · Gente en 3D: el público del plató y la plaza. Cada grupo es una sola malla instanciada (una llamada de dibujo).
   Cada persona tiene su altura, ropa, pelo, postura y ritmo; aplaudir o levantar los brazos se calcula en la tarjeta gráfica. */
import * as THREE from '../lib/three.module.min.js';
let base = null;
function geometria() { if (base) return base; const P = [], N = [], Z = [], B = [];
  const mete = (g, zona, brazo) => { const h = g.index ? g.toNonIndexed() : g, p = h.attributes.position, n = h.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); Z.push(zona < 0 ? (p.getY(i) > .8 ? 1 : 0) : zona); B.push(brazo || 0); } };
  let g = new THREE.CylinderGeometry(.2, .22, .85, 7); g.scale(1, 1, .75); g.translate(0, .42, 0); mete(g, 3);
  g = new THREE.CylinderGeometry(.235, .185, .6, 9); g.scale(1, 1, .66); g.translate(0, 1.1, 0); mete(g, 0);
  g = new THREE.SphereGeometry(.24, 9, 6); g.scale(1.06, .42, .7); g.translate(0, 1.39, 0); mete(g, 0);
  g = new THREE.CylinderGeometry(.055, .06, .12, 6); g.translate(0, 1.49, 0); mete(g, 1);
  g = new THREE.SphereGeometry(.122, 10, 8); g.scale(.92, 1.14, 1); g.translate(0, 1.63, 0); mete(g, 1);
  g = new THREE.SphereGeometry(.136, 10, 6, 0, Math.PI * 2, 0, Math.PI * .56); g.rotateX(-.35); g.translate(0, 1.65, -.012); mete(g, 2);
  [-1, 1].forEach(l => { g = new THREE.CylinderGeometry(.04, .056, 1, 5, 4); g.translate(0, .5, 0); mete(g, -1, l); });
  base = {P: new THREE.Float32BufferAttribute(P, 3), N: new THREE.Float32BufferAttribute(N, 3), Z: new THREE.Float32BufferAttribute(Z, 1), B: new THREE.Float32BufferAttribute(B, 1)}; return base; }
const ROPA = ['#5b3a4a', '#2b4a5c', '#7a2f36', '#33513d', '#8c7650', '#5a5f70', '#93503c', '#3a3a4a', '#a89468', '#6a2f55', '#28595a', '#c9b48a'], PIEL = ['#f0c4a0', '#e0ac86', '#c98d66', '#f4d0b2', '#a86f4c'], PELO = ['#2a1c14', '#4a2f1c', '#7a5230', '#1a1614', '#b08a4e', '#8a8580', '#5a3222'];
export function azar(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
/* lista: [{x, y, z, ry, h}] (h: altura relativa). Devuelve {malla, u}: u.uAp (aplauso 0-1), u.uEu (brazos arriba y saltos 0-1), u.uT (tiempo). */
export function crearGente(lista, semilla, luz) { const b = geometria(), g = new THREE.InstancedBufferGeometry(), n = lista.length, r = azar(semilla || 7), c = new THREE.Color();
  g.setAttribute('position', b.P); g.setAttribute('normal', b.N); g.setAttribute('aZona', b.Z); g.setAttribute('aBrazo', b.B);
  const R = [], S = [], H = [], D = []; const tinte = (a, arr) => { c.set(a); c.offsetHSL((r() - .5) * .03, (r() - .5) * .12, (r() - .5) * .08); arr.push(c.r, c.g, c.b); };
  for (let i = 0; i < n; i++) { tinte(ROPA[Math.floor(r() * ROPA.length)], R); tinte(PIEL[Math.floor(r() * PIEL.length)], S); tinte(PELO[Math.floor(r() * PELO.length)], H); D.push(r(), r() * 6.283, 1.5 + r() * 1.5, r()); }
  g.setAttribute('iRopa', new THREE.InstancedBufferAttribute(new Float32Array(R), 3)); g.setAttribute('iPiel', new THREE.InstancedBufferAttribute(new Float32Array(S), 3)); g.setAttribute('iPelo', new THREE.InstancedBufferAttribute(new Float32Array(H), 3)); g.setAttribute('iDat', new THREE.InstancedBufferAttribute(new Float32Array(D), 4));
  const u = {uT: {value: 0}, uAp: {value: 0}, uEu: {value: 0}}, m = new THREE.MeshLambertMaterial({color: new THREE.Color().setScalar(luz || 1)});
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute float aZona, aBrazo; attribute vec3 iRopa, iPiel, iPelo; attribute vec4 iDat; uniform float uT, uAp, uEu; varying vec3 vCol;\n' + s.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = position; float ph = iDat.y, w = iDat.z, k = sin(uT * w * 6.2831 + ph), aire = sin(uT * (.35 + iDat.w * .4) + ph);
      if (abs(aBrazo) > .5) { float dobla = position.y; vec3 hombro = vec3(aBrazo * .245, 1.39, 0.);
        vec3 baja = vec3(aBrazo * .27, .88, .1), palma = vec3(aBrazo * (.035 + .075 * (1. + k)), 1.2 + iDat.w * .16, .4), alta = vec3(aBrazo * (.3 + .08 * k), 1.93 + .06 * k, .04), mano = baja;
        mano = mix(mano, palma, uAp * smoothstep(.12, .22, iDat.x)); mano = mix(mano, alta, uEu * smoothstep(.3, .45, iDat.w));
        vec3 eje = mano - hombro, uu = normalize(cross(eje, vec3(.02, .1, 1.))), vv = normalize(cross(eje, uu)), codo = vec3(aBrazo * .1, -.09, -.03) * sin(dobla * 3.1416) * (1. - uEu * .7);
        transformed = hombro + eje * dobla + codo + uu * position.x + vv * position.z; }
      transformed.x += aire * .018 * transformed.y; transformed.y += uEu * abs(sin(uT * w * 2.4 + ph)) * .13 * step(.35, iDat.x);
      vCol = aZona < .5 ? iRopa : aZona < 1.5 ? iPiel : aZona < 2.5 ? iPelo : iRopa * .32;`);
    s.fragmentShader = 'varying vec3 vCol;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vCol;'); };
  const me = new THREE.InstancedMesh(g, m, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  lista.forEach((o, i) => { const h = o.h || (.9 + r() * .2); e.set(0, (o.ry || 0) + (r() - .5) * .35, 0); q.setFromEuler(e); p.set(o.x, o.y || 0, o.z); sc.set(.92 + r() * .16, h, .95); M.compose(p, q, sc); me.setMatrixAt(i, M); });
  me.frustumCulled = false; return {malla: me, u, n}; }
