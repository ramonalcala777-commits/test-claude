"use strict";
/* Las 12 uvas · Ajustes de sonido y espectáculo.
   Se guardan aparte de la partida (clave propia), así que valen para todas las partidas. */
/* Modo demostración (dirección con ?demo): nada de lo que pase se guarda. Los datos del juego se leen del dispositivo,
   pero todo lo que se escribe (palmarés, preguntas usadas, partida, ajustes) se queda en memoria y se pierde al cerrar. */
const DEMO=/[?&]demo\b/.test(location.search);
if(DEMO){const mem={},P=Storage.prototype,g=P.getItem,s=P.setItem,r=P.removeItem,mia=k=>String(k).indexOf('uvas12v5_')==0;
  P.setItem=function(k,v){if(mia(k))mem[k]=String(v);else s.call(this,k,v)};P.getItem=function(k){return k in mem?mem[k]:g.call(this,k)};P.removeItem=function(k){if(mia(k))mem[k]=null;else r.call(this,k)}}
// La V5 escribe solo en sus propias claves. La primera vez copia (no mueve) lo de la V4: ajustes, palmarés, preguntas usadas, concursantes y fotos.
(function migrar(){try{['espectaculo','historial','partida_ajustes','usadas','familia','visto'].forEach(k=>{if(localStorage.getItem('uvas12v5_'+k)==null){const x=localStorage.getItem('uvas12v4_'+k);if(x!=null)localStorage.setItem('uvas12v5_'+k,x)}})}catch(e){}})();
const CLAVE_X='uvas12v5_espectaculo';
const PERFILES={
 espectaculo:{n:'Espectáculo',d:'música, público, presentador y todas las animaciones',
   v:{vol:{general:.9,musica:.7,efectos:.9,ambiente:.75,voz:1},presentador:1,publico:1,reducido:0,calidad:'auto',ritmo:'normal'}},
 agil:{n:'Ágil',d:'secuencias cortas, para que la partida vuele',
   v:{vol:{general:.9,musica:.6,efectos:.9,ambiente:.5,voz:.9},presentador:0,publico:1,reducido:0,calidad:'auto',ritmo:'agil'}},
 tranquilo:{n:'Tranquilo',d:'música baja, sin presentador ni público',
   v:{vol:{general:.7,musica:.4,efectos:.7,ambiente:0,voz:.8},presentador:0,publico:0,reducido:1,calidad:'baja',ritmo:'normal'}}};
const copia=o=>JSON.parse(JSON.stringify(o));
const X=Object.assign({perfil:'espectaculo',mudo:0,tele:0,lectura:0},copia(PERFILES.espectaculo.v));
function leerX(){try{const a=JSON.parse(localStorage.getItem(CLAVE_X));if(a){Object.assign(X,a);X.vol=Object.assign(copia(PERFILES.espectaculo.v.vol),a.vol||{})}}catch(e){}}
function guardarX(){try{localStorage.setItem(CLAVE_X,JSON.stringify(X))}catch(e){}}
// «Quieto»: sin secuencias ni movimiento, porque lo pide el sistema o porque se ha elegido en el menú.
const quieto=()=>!!X.reducido||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
const ritmo=()=>X.ritmo=='agil'?.6:1;
// Calidad de los efectos. En «auto» empieza en alta y baja sola un escalón si la pantalla va a trompicones.
let calAuto='alta',cuadrosLentos=0;
const calidad=()=>({alta:1,media:.6,baja:.3})[X.calidad=='auto'?calAuto:X.calidad]||1;
function medirCuadro(ms,carga){if(X.calidad!='auto'||calAuto=='baja'||carga<30)return;cuadrosLentos=ms>30?cuadrosLentos+1:Math.max(0,cuadrosLentos-2);
  if(cuadrosLentos>40){calAuto=calAuto=='alta'?'media':'baja';cuadrosLentos=0}}
/* Historial de partidas (se guarda en el propio dispositivo). */
const CLAVE_H='uvas12v5_historial';
function leerHistorial(){try{return JSON.parse(localStorage.getItem(CLAVE_H))||[]}catch(e){return []}}
function apuntarPartida(p){try{const h=leerHistorial();h.push(p);localStorage.setItem(CLAVE_H,JSON.stringify(h.slice(-60)))}catch(e){}}
function victorias(desde){const c={};leerHistorial().filter(p=>!desde||p.f>=desde).forEach(p=>{c[p.g]=(c[p.g]||0)+1});return Object.keys(c).map(n=>({n,v:c[n]})).sort((a,b)=>b.v-a.v)}
function palmares(){const h=leerHistorial().slice().reverse(),v=victorias(),fecha=f=>{const d=new Date(f);return d.toLocaleDateString('es-ES',{day:'numeric',month:'short'})+', '+d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})};
  abrir(`<h2>Palmarés</h2>`+(h.length?`<div class="palm-v">${v.map((x,i)=>`<div><b class="tit">${i+1}.º</b><span>${esc(x.n)}</span><i>${x.v} ${x.v==1?'victoria':'victorias'}</i></div>`).join('')}</div>
   <h3>Partidas jugadas</h3><ul class="palm-l">${h.slice(0,30).map(p=>`<li><b>${esc(p.g)}</b> · ${p.modo=='tablero'?'tablero':'ruleta'}, ${p.meta*6} uvas, ${p.jug.length} jugadores${p.min?', '+p.min+' min':''}<small>${fecha(p.f)}</small></li>`).join('')}</ul>
   <div class="fila-bot"><button class="boton sec2" id="hBorra">Borrar el historial</button><button class="boton cerrar" id="mCerrar">Cerrar</button></div>`
   :`<p>Todavía no hay partidas terminadas en este dispositivo. Cuando acabe la primera, aparecerá aquí quién ha ganado.</p><div class="fila-bot"><button class="boton cerrar" id="mCerrar">Cerrar</button></div>`));
  $('mCerrar').onclick=cerrar;if($('hBorra'))$('hBorra').onclick=()=>{abrir(`<h2>¿Borrar el historial?</h2><p>Se borran las ${h.length} partidas guardadas. No se puede deshacer.</p><br><div class="lista"><button id="siB" class="rojo">Sí, borrar</button><button id="noB">No, dejarlo</button></div>`);
    $('siB').onclick=()=>{try{localStorage.removeItem(CLAVE_H)}catch(e){}palmares()};$('noB').onclick=palmares}}
/* Sin conexión: los archivos del juego se van guardando en el dispositivo; sw.js los sirve cuando no hay red. */
const CACHE_JUEGO='uvas12v5-c2';let sinRed={hechos:0,total:(window.PRECACHE||[]).length,activo:false};
function guardarParaSinConexion(){if(!('caches' in window)||!('serviceWorker' in navigator)||sinRed.activo||!sinRed.total)return;sinRed.activo=true;
  caches.open(CACHE_JUEGO).then(async c=>{const ya=new Set((await c.keys()).map(r=>r.url));sinRed.hechos=0;
    for(const u of window.PRECACHE){const abs=new URL(u,location.href).href;if(ya.has(abs)){sinRed.hechos++;continue}
      try{const r=await fetch(u,{cache:'no-cache'});if(r.ok){await c.put(u,r);sinRed.hechos++}}catch(e){}
      const e=document.getElementById('xRed');if(e)e.textContent=textoSinRed()}
    sinRed.activo=false;const e=document.getElementById('xRed');if(e)e.textContent=textoSinRed()}).catch(()=>{sinRed.activo=false})}
function textoSinRed(){if(!('caches' in window)||!('serviceWorker' in navigator))return 'Este navegador no permite guardar el juego para usarlo sin conexión.';
  if(!sinRed.total)return '';return sinRed.hechos>=sinRed.total?'Listo para jugar sin conexión en este dispositivo.':`Guardando el juego para usarlo sin conexión: ${Math.round(100*sinRed.hechos/sinRed.total)} %.`}
function aplicarX(){const h=document.documentElement;h.classList.toggle('quieto',quieto());h.classList.toggle('tele',!!X.tele);if(window.Son)Son.volumenes()}
function pantallaCompleta(){const d=document,e=d.documentElement;try{
  if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);
  else{const p=(e.requestFullscreen||e.webkitRequestFullscreen).call(e);if(p&&p.catch)p.catch(()=>{})}}catch(err){}}
const hayPantallaCompleta=()=>{const e=document.documentElement;return !!(e.requestFullscreen||e.webkitRequestFullscreen)};
function silenciar(v){X.mudo=v==null?(X.mudo?0:1):v;guardarX();Son.volumenes()}

/* Menú de sonido y espectáculo. «volver» es la función a la que se regresa (el menú del juego o nada). */
function ajustesAV(volver){
  const pct=k=>Math.round(X.vol[k]*100);
  const fila=(k,n)=>`<label class="desl"><span>${n}</span><input type="range" min="0" max="100" step="5" value="${pct(k)}" data-k="${k}" aria-label="Volumen: ${n}"><b>${pct(k)}</b></label>`;
  const conm=(k,n,d)=>`<button class="conm" data-k="${k}" role="switch" aria-checked="${X[k]?'true':'false'}"><span>${n}<small>${d}</small></span><i></i></button>`;
  const grupo=(id,k,ops)=>`<div class="opc claro" id="${id}">${ops.map(o=>`<button data-v="${o[0]}" aria-pressed="${String(X[k])===o[0]}">${o[1]}${o[2]?`<small>${o[2]}</small>`:''}</button>`).join('')}</div>`;
  abrir(`<h2>Sonido y espectáculo</h2>
   <h3>Perfil</h3>${grupo('xPerfil','perfil',Object.keys(PERFILES).map(k=>[k,PERFILES[k].n,PERFILES[k].d]))}
   <h3>Volumen</h3>${fila('general','General')}${fila('musica','Música')}${fila('efectos','Efectos')}${fila('ambiente','Público')}${fila('voz','Presentador')}
   <h3>Espectáculo</h3><div class="conms">${conm('presentador','Presentador','una voz comenta la partida')}${conm('publico','Público','aplausos y ovaciones')}${conm('reducido','Menos animaciones','sin secuencias ni movimiento')}${conm('tele','Modo tele','letra más grande, para verlo de lejos')}${conm('lectura','Leer las preguntas','una voz del dispositivo lee la pregunta y las respuestas')}${conm('mudo','Silenciar todo','también con la tecla M')}</div>
   <h3>Ritmo</h3>${grupo('xRitmo','ritmo',[['normal','Con espectáculo','suspense y presentaciones completas'],['agil','Rápido','secuencias más cortas']])}
   <h3>Calidad de los efectos</h3>${grupo('xCal','calidad',[['auto','Automático','baja solo si va lento'],['alta','Alto','todos los reflejos y luces'],['baja','Ligero','para portátiles justos']])}
   <h3>Presentador</h3><div class="fila-bot izq"><button class="boton sec2" id="xProbar">Probar las seis categorías</button></div>
   <p class="nota-red" id="xRed">${textoSinRed()}</p>
   <div class="fila-bot">${hayPantallaCompleta()?'<button class="boton sec2" id="xPant">Pantalla completa</button>':''}<button class="boton cerrar" id="mCerrar">Hecho</button></div>`);
  const hoja=$('hoja'),repinta=()=>{guardarX();aplicarX();ajustesAV(volver)};
  hoja.querySelectorAll('.desl input').forEach(e=>{
    e.addEventListener('input',()=>{X.vol[e.dataset.k]=+e.value/100;X.perfil='';e.parentNode.querySelector('b').textContent=e.value;Son.volumenes()});
    e.addEventListener('change',()=>{guardarX();const k=e.dataset.k;if(k=='voz')Voz.di('acierto',{forzar:1,siempre:1});else if(k=='ambiente')Son.fx('aplauso_corto',{bus:'ambiente'});else if(k!='musica')Son.fx('selec')})});
  hoja.querySelectorAll('.conm').forEach(b=>b.onclick=()=>{const k=b.dataset.k;X[k]=X[k]?0:1;if(k!='tele'&&k!='mudo')X.perfil='';Son.fx('clic1');repinta()});
  $('xPerfil').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=PERFILES[b.dataset.v];Object.assign(X,copia(p.v));X.perfil=b.dataset.v;Son.fx('selec');repinta()};
  $('xRitmo').onclick=e=>{const b=e.target.closest('button');if(!b)return;X.ritmo=b.dataset.v;X.perfil='';Son.fx('clic1');repinta()};
  $('xCal').onclick=e=>{const b=e.target.closest('button');if(!b)return;X.calidad=b.dataset.v;X.perfil='';Son.fx('clic1');repinta()};
  if($('xPant'))$('xPant').onclick=pantallaCompleta;
  $('xProbar').onclick=()=>probarCategorias(()=>ajustesAV(volver));
  $('mCerrar').onclick=()=>{if(volver)volver();else cerrar()};
}

/* Prueba de las seis locuciones «¡Color! Categoría»: una a una o seguidas, con la música de pensar de fondo. Avisa si alguna falla. */
function probarCategorias(volver){let parar=false;const est={};
  const pinta=()=>{abrir(`<h2>Probar las seis categorías</h2><p>Toca una para oírla, o escúchalas seguidas con música de fondo. Así suenan durante la partida.</p><br>
    <div class="prueba-cat">${CATS.map((c,i)=>`<button data-c="${i}" class="cat-btn" style="--c:${c.c}">${icoCat(i)}<span><b>${c.col}</b>${c.n}</span><em>${est[i]==null?'':est[i]===true?'✓ suena':'✕ '+est[i]}</em></button>`).join('')}</div>
    <p class="nota-red" id="pcNota">${Object.keys(est).some(k=>est[k]!==true)?'Alguna locución no ha sonado. En la partida se sustituye por la voz del dispositivo, si la hay, y por un rótulo.':'&nbsp;'}</p>
    <div class="fila-bot"><button class="boton sec2" id="pcTodas">Escuchar las seis con música</button><button class="boton cerrar" id="mCerrar">Volver</button></div>`);
    $('hoja').querySelectorAll('.prueba-cat button').forEach(b=>b.onclick=()=>una(+b.dataset.c).then(pinta));
    $('pcTodas').onclick=async()=>{Son.musica('pregunta',{fundido:.3});await Voz.obligatoria(['seis_cat'],{origen:'prueba'});for(let i=0;i<6&&!parar;i++){await una(i);await new Promise(r=>setTimeout(r,350))}musicaFase();if(!parar)pinta()};
    $('mCerrar').onclick=()=>{parar=true;Voz.calla();musicaFase();if(volver)volver();else cerrar()}};
  const una=i=>{Son.tocar();Son.fx(CATS[i].sfx,{vol:.32,espera:1});return Voz.obligatoria([CATS[i].voz],{origen:'prueba',cat:CATS[i].k,siempre:1,subt:colCat(i)}).then(r=>{est[i]=r.fallos.length?(r.motivo||'no suena'):true})};
  pinta()}

/* «Conocer las categorías»: presentación breve y opcional de los seis colores, con su locución. Se ofrece la primera vez y está en el menú. */
function conocerCategorias(alCerrar,titulo){let parar=false;
  abrir(`<h2>${titulo||'Las seis categorías'}</h2><p>Cada categoría tiene su color y su símbolo. Si aciertas, te llevas la uva de ese color.</p><br>
    <div class="conoce">${CATS.map((c,i)=>`<div class="cat-btn" data-c="${i}" style="--c:${c.c}">${icoCat(i)}<span><b>${c.col}</b>${c.n}</span></div>`).join('')}</div>
    <div class="fila-bot"><button class="boton cerrar" id="mCerrar">${alCerrar?'Jugar ya':'Cerrar'}</button></div>`);
  const filas=$('hoja').querySelectorAll('.conoce .cat-btn'),fin=()=>{if(parar)return;parar=true;Voz.calla();cerrar();if(alCerrar)alCerrar()};$('mCerrar').onclick=fin;
  (async()=>{Son.tocar();await Voz.obligatoria(['seis_cat'],{origen:'presentación'});for(let i=0;i<6&&!parar;i++){filas.forEach((f,k)=>f.classList.toggle('on',k==i));Son.fx(CATS[i].sfx,{vol:.3,espera:1});await Voz.obligatoria([CATS[i].voz],{origen:'presentación',cat:CATS[i].k});await new Promise(r=>setTimeout(r,280))}filas.forEach(f=>f.classList.remove('on'))})()}
