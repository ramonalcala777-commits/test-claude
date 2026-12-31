"use strict";
/* Las 12 uvas · Ajustes de sonido y espectáculo.
   Se guardan aparte de la partida (clave propia), así que valen para todas las partidas. */
const CLAVE_X='uvas12v2_espectaculo';
const PERFILES={
 espectaculo:{n:'Espectáculo',d:'música, público, presentador y todas las animaciones',
   v:{vol:{general:.9,musica:.7,efectos:.9,ambiente:.75,voz:1},presentador:1,publico:1,reducido:0,calidad:'alta',ritmo:'normal'}},
 agil:{n:'Ágil',d:'secuencias cortas, para que la partida vuele',
   v:{vol:{general:.9,musica:.6,efectos:.9,ambiente:.5,voz:.9},presentador:0,publico:1,reducido:0,calidad:'media',ritmo:'agil'}},
 tranquilo:{n:'Tranquilo',d:'música baja, sin presentador ni público',
   v:{vol:{general:.7,musica:.4,efectos:.7,ambiente:0,voz:.8},presentador:0,publico:0,reducido:1,calidad:'baja',ritmo:'normal'}}};
const copia=o=>JSON.parse(JSON.stringify(o));
const X=Object.assign({perfil:'espectaculo',mudo:0,tele:0},copia(PERFILES.espectaculo.v));
function leerX(){try{const a=JSON.parse(localStorage.getItem(CLAVE_X));if(a){Object.assign(X,a);X.vol=Object.assign(copia(PERFILES.espectaculo.v.vol),a.vol||{})}}catch(e){}}
function guardarX(){try{localStorage.setItem(CLAVE_X,JSON.stringify(X))}catch(e){}}
// «Quieto»: sin secuencias ni movimiento, porque lo pide el sistema o porque se ha elegido en el menú.
const quieto=()=>!!X.reducido||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
const ritmo=()=>X.ritmo=='agil'?.6:1;
const calidad=()=>({alta:1,media:.6,baja:.3})[X.calidad]||1;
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
   <h3>Espectáculo</h3><div class="conms">${conm('presentador','Presentador','una voz comenta la partida')}${conm('publico','Público','aplausos y ovaciones')}${conm('reducido','Menos animaciones','sin secuencias ni movimiento')}${conm('tele','Modo tele','letra más grande, para verlo de lejos')}${conm('mudo','Silenciar todo','también con la tecla M')}</div>
   <h3>Ritmo</h3>${grupo('xRitmo','ritmo',[['normal','Con espectáculo','suspense y presentaciones completas'],['agil','Rápido','secuencias más cortas']])}
   <h3>Calidad de los efectos</h3>${grupo('xCal','calidad',[['alta','Alta'],['media','Media'],['baja','Baja','si la tableta va justa']])}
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
  $('mCerrar').onclick=()=>{if(volver)volver();else cerrar()};
}
