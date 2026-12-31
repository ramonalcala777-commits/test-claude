"use strict";
/* Las 12 uvas · Núcleo del juego: estado, reglas, ruleta, tablero, preguntas y menú.
   El sonido está en audio.js (Son), el presentador en voz.js (Voz), los ajustes en ajustes.js (X),
   las estadísticas en estadisticas.js y el final de las campanadas en final.js. */
/* ---------- Datos fijos ---------- */
/* Catálogo único de categorías. Lo usan la lógica, la ruleta, el tablero, la leyenda, los atriles, los comodines, las tarjetas y el sonido.
   k: identificador estable (también en las partidas guardadas) · n: nombre · col: nombre del color · c: color · uva: adjetivo de la uva
   · ico: símbolo · voz: locución «¡Color! Categoría» (audio/voz/cc_<k>.mp3) · sfx: detalle sonoro (audio/sfx/cat_<k>.mp3). */
const CATS=[
 {k:'his',b:'#7447CC',t:'#fff',n:'Historia de España',l:['Historia','de España'],c:'#8457D9',col:'Morado',uva:'morada',ico:'castillo'},
 {k:'dep',b:'#F47B20',t:'#1C1A17',n:'Deportes',l:['Deportes'],c:'#F47B20',col:'Naranja',uva:'naranja',ico:'balón'},
 {k:'cin',b:'#C92A5B',t:'#fff',n:'Cine y series',l:['Cine','y series'],c:'#E23B6D',col:'Rosa',uva:'rosa',ico:'claqueta'},
 {k:'act',b:'#1F68CC',t:'#fff',n:'Actualidad y sucesos',l:['Actualidad','y sucesos'],c:'#2F80ED',col:'Azul',uva:'azul',ico:'periódico'},
 {k:'cie',b:'#F5C518',t:'#1C1A17',n:'Ciencia y tecnología',l:['Ciencia','y tecnología'],c:'#F5C518',col:'Amarillo',uva:'amarilla',ico:'átomo'},
 {k:'geo',b:'#19B7A8',t:'#1C1A17',n:'Geografía',l:['Geografía'],c:'#19B7A8',col:'Turquesa',uva:'turquesa',ico:'globo'}];
CATS.forEach(c=>{c.voz='cc_'+c.k;c.sfx='cat_'+c.k});
const colCat=i=>CATS[i].col+' · '+CATS[i].n;
// El plató 3D es un adorno: si no está (o falla), el juego sigue igual en 2D.
const plato=(m,...a)=>{try{return window.Plato&&Plato.listo&&Plato[m]?Plato[m](...a):undefined}catch(e){if(window.console)console.warn('plató:',m,e)}};
const Q=window.PREGUNTAS||{};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MAX_RACHA=3, CLAVE='uvas12v5_partida', CLAVE_USADAS='uvas12v5_usadas';

/* ---------- Estado ---------- */
let S={fase:'inicio',n:4,nombres:['','','','','','','',''],cfg:{modo:'ruleta',meta:2,tiempo:20,seguir:1,sonido:1},jug:[],turno:0,racha:0,rot:0,q:null,cat:null};
let usadas={}; let girando=false, reloj=null;
const EN_JUEGO=['ruleta','mover','elige','pregunta','resultado'];
// La partida en curso se guarda aparte de los nombres y ajustes, para poder seguirla tras recargar.
function guardar(){try{
  if(EN_JUEGO.indexOf(S.fase)>=0)localStorage.setItem(CLAVE,JSON.stringify(S));
  else if(S.fase=='fin')localStorage.removeItem(CLAVE);
  localStorage.setItem(CLAVE+'_ajustes',JSON.stringify({n:S.n,nombres:S.nombres,cfg:S.cfg}))}catch(e){}}
function borrarGuardada(){try{localStorage.removeItem(CLAVE)}catch(e){}}
function leerAjustes(){try{const a=JSON.parse(localStorage.getItem(CLAVE+'_ajustes'));if(a&&a.cfg){S.n=a.n||S.n;S.nombres=a.nombres||S.nombres;S.cfg=Object.assign(S.cfg,a.cfg)}}catch(e){}}
function leerGuardada(){try{const t=localStorage.getItem(CLAVE);return t?JSON.parse(t):null}catch(e){return null}}
function leerUsadas(){try{usadas=JSON.parse(localStorage.getItem(CLAVE_USADAS))||{}}catch(e){usadas={}}}
function guardarUsadas(){try{localStorage.setItem(CLAVE_USADAS,JSON.stringify(usadas))}catch(e){}}

/* ---------- Sonido: lo llevan audio.js (Son) y voz.js (Voz). Aquí solo quedan unos atajos ---------- */
const audio=()=>Son.tocar();
const sTic=()=>Son.fx('tic1',{vol:.5});
const sPop=()=>Son.fx('clic1');

/* ---------- Efectos: partículas, capas a pantalla completa y uvas que vuelan ---------- */
// Estado pasajero de los efectos (no se guarda con la partida).
const fx={uva:null,oculta:null,res:'',final:'',tmRev:0,tmMus:0,seg:'',sinMusica:false,susp:null,pausa:0,tCohete:0};
let revelando=false;
function mezcla(hex,con,t){const a=parseInt(hex.slice(1),16),b=parseInt(con.slice(1),16),c=k=>Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t);return `rgb(${c(16)},${c(8)},${c(0)})`}
function pintarDefs(){$('defs').innerHTML='<defs>'+CATS.map((c,i)=>`<radialGradient id="uvaG${i}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${mezcla(c.c,'#ffffff',.55)}"/><stop offset=".45" stop-color="${c.c}"/><stop offset="1" stop-color="${mezcla(c.c,'#000000',.4)}"/></radialGradient>`).join('')+
  '<radialGradient id="brillo" cx=".3" cy=".2" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>'}
const parts=[];let animando=false;
function lienzo(){const c=$('fxc');if(c.width!=innerWidth||c.height!=innerHeight){c.width=innerWidth;c.height=innerHeight}return c}
function bucle(t){const c=lienzo(),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);if(t&&fx.tCuadro)medirCuadro(t-fx.tCuadro,parts.length);fx.tCuadro=t||0;
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.vy+=p.g;p.vx*=p.roce;p.vy*=p.roce;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;p.vida--;
    if(p.estela&&p.vida%2==0)parts.push({x:p.x,y:p.y,vx:0,vy:.4,g:.012,roce:1,rot:0,vr:0,vida:18,s:p.s*.75,c:p.c,tira:false});
    if(p.alApice&&p.vy>=0){parts.splice(i,1);p.alApice(p);continue}
    if(p.vida<=0||p.y>c.height+40){parts.splice(i,1);continue}
    x.globalAlpha=Math.min(1,p.vida/22);
    if(p.cola&&fx.caras&&fx.caras.some(z=>(p.x-z.x)*(p.x-z.x)+(p.y-z.y)*(p.y-z.y)<z.r*z.r))continue;
    if(p.cola){x.strokeStyle=p.c;x.lineWidth=p.s;x.lineCap='round';x.beginPath();x.moveTo(p.x-p.vx*3.2,p.y-p.vy*3.2);x.lineTo(p.x,p.y);x.stroke();continue}
    if(fx.caras&&fx.caras.some(z=>(p.x-z.x)*(p.x-z.x)+(p.y-z.y)*(p.y-z.y)<z.r*z.r))continue;
    x.fillStyle=p.c;
    if(p.tira){x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.fillRect(-p.s,-p.s*.35,p.s*2,p.s*.7);x.restore()}else{x.beginPath();x.arc(p.x,p.y,p.s,0,6.3);x.fill()}}
  x.globalAlpha=1;if(parts.length)requestAnimationFrame(bucle);else{animando=false;fx.tCuadro=0}}
function soltar(p){if(quieto()||parts.length>560*calidad())return;parts.push(Object.assign({vx:0,vy:0,g:.25,roce:.985,rot:0,vr:0,vida:60,s:5,c:'#fff',tira:false},p));if(!animando){animando=true;requestAnimationFrame(bucle)}}
function estallido(x,y,colores,n,fuerza){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(fuerza||7)*(.35+Math.random()*.9);
  soltar({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,c:colores[i%colores.length],s:3+Math.random()*5,vida:45+Math.random()*30,tira:Math.random()<.5,vr:Math.random()*.4-.2})}}
// Fuegos artificiales: el cohete sube dejando estela y, al llegar arriba, estalla en una palmera con colas.
function explota(x,y,col,n){const c=lienzo();n=Math.round((n||72)*calidad());
  for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.2,v=2.6+Math.random()*5.2;soltar({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:i%4==0?'#FBF6E9':col,s:2+Math.random()*2,g:.055,roce:.966,vida:50+Math.random()*38,cola:true})}
  for(let i=0;i<n/5;i++){const a=Math.random()*6.283,v=1+Math.random()*2.5;soltar({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:'#FFE9A8',s:1.6,g:.03,roce:.98,vida:80+Math.random()*30})}
  const t=performance.now();if(t-fx.tCohete>260){fx.tCohete=t;Son.fx('cohete'+(1+Math.floor(Math.random()*3)),{vol:.16+Math.random()*.14,pan:(x/c.width)*1.5-.75,tono:.9+Math.random()*.25})}}
function cohete(){if(quieto())return;const c=lienzo(),x=c.width*(.08+Math.random()*.84),y1=c.height*(.1+Math.random()*.4),col=CATS[Math.floor(Math.random()*6)].c,g=.17;
  parts.push({x,y:c.height+8,vx:(Math.random()-.5)*1.6,vy:-Math.sqrt(2*g*(c.height-y1)),g,roce:1,rot:0,vr:0,vida:400,s:2.6,c:'#FFE9A8',tira:false,estela:true,alApice:p=>explota(p.x,p.y,col)});
  if(!animando){animando=true;requestAnimationFrame(bucle)}
  if(Math.random()<.4)Son.fx('cohete_sube',{vol:.13,pan:(x/c.width)*1.5-.75})}
function lluvia(n){const c=lienzo();for(let i=0;i<n;i++)soltar({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,vx:Math.random()*2-1,vy:1.4+Math.random()*2.4,g:.015,roce:1,c:i%7==6?'#FBF6E9':CATS[i%6].c,s:4+Math.random()*5,vida:420,tira:i%2==0,vr:Math.random()*.2-.1})}
function fuegos(ms){if(quieto())return;const t0=Date.now();lluvia(Math.round(70*calidad()));
  (function otro(){if(S.fase!='fin'||Date.now()-t0>ms)return;cohete();if(Math.random()<.35)setTimeout(cohete,130);setTimeout(otro,300+Math.random()*520)})()}
function capa(html,clase){const f=$('fx');f.className=clase||'';f.innerHTML=html;f.onclick=null;f.hidden=false;return f}
function cerrarCapa(){const f=$('fx');f.hidden=true;f.innerHTML='';f.onclick=null}
/* ---------- Avisos: cintas que cruzan la parte alta de la pantalla sin parar el juego (rachas, nuevo líder, cambio de turno) ---------- */
const colaAvisos=[];let avisando=false;
function aviso(txt,o){o=o||{};if(quieto()&&!o.siempre){if(o.sfx)Son.fx(o.sfx);if(o.alSonar)o.alSonar();else if(o.voz)Voz.di(o.voz,{forzar:1});return}
  colaAvisos.push({txt,o});if(!avisando)sigAviso()}
function sigAviso(){const a=colaAvisos.shift(),e=$('avisos');if(!a){avisando=false;e.innerHTML='';return}avisando=true;const d=a.o.dur||1500;
  const fila=a.o.fila!=null&&document.querySelector(`#marcador .jug[data-j="${a.o.fila}"]`),r=fila&&fila.getBoundingClientRect();
  e.className=r?'en-fila':'';e.style.cssText=r?`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`:'';
  e.innerHTML=`<div class="aviso ${a.o.cl||''}" style="--d:${d}ms${a.o.color?';--c:'+a.o.color:''}"><span class="tit">${a.txt}</span>${a.o.sub?`<small>${a.o.sub}</small>`:''}</div>`;
  if(a.o.sfx)Son.fx(a.o.sfx);if(a.o.alSonar)a.o.alSonar();else if(a.o.voz)Voz.di(a.o.voz,{forzar:1,espera:.15});
  if(a.o.chispas)estallido(innerWidth/2,innerHeight*.17,CATS.map(c=>c.c),Math.round(46*calidad()),9);
  setTimeout(sigAviso,d)}
/* ---------- Presentación de cada categoría: un segundo de color, dibujo y sintonía propios ---------- */
const TR='stroke="#1C1A17" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const ICONOS={
 his:`<svg viewBox="0 0 120 120"><path class="mueve" d="M60 26V4l22 8-22 8" fill="#FBF6E9" ${TR}/><path d="M28 108V50h-8V26h14v10h12V26h28v10h12V26h14v24h-8v58z" fill="#FBF6E9" ${TR}/><path d="M48 108V84a12 12 0 0 1 24 0v24z" fill="#1C1A17"/><path d="M40 62h8M72 62h8" ${TR}/></svg>`,
 dep:`<svg viewBox="0 0 120 120"><g class="mueve"><circle cx="60" cy="60" r="46" fill="#FBF6E9" ${TR}/><path d="M60 40l19 14-7 22H48l-7-22z" fill="#1C1A17"/><path d="M60 40V16M79 54l22-8M72 76l14 20M48 76L34 96M41 54l-22-8" ${TR} fill="none"/></g></svg>`,
 cin:`<svg viewBox="0 0 120 120"><rect x="16" y="52" width="88" height="54" rx="6" fill="#FBF6E9" ${TR}/><path d="M30 70h60M30 86h38" ${TR}/><g class="mueve"><rect x="16" y="28" width="88" height="20" rx="4" fill="#1C1A17" ${TR}/><path d="M34 30l-8 16M56 30l-8 16M78 30l-8 16M100 30l-8 16" stroke="#FBF6E9" stroke-width="6"/></g></svg>`,
 act:`<svg viewBox="0 0 120 120"><path d="M14 24h78v72a10 10 0 0 0 20 0V40H92" fill="#FBF6E9" ${TR}/><path d="M14 24v72a10 10 0 0 0 10 10h78" fill="none" ${TR}/><g class="mueve"><rect x="26" y="36" width="54" height="16" fill="#1C1A17"/><path d="M26 64h24M26 76h24M26 88h24M60 64h20v24H60z" ${TR} fill="none"/></g></svg>`,
 cie:`<svg viewBox="0 0 120 120"><g class="mueve" fill="none" ${TR}><ellipse cx="60" cy="60" rx="52" ry="19"/><ellipse cx="60" cy="60" rx="52" ry="19" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="52" ry="19" transform="rotate(120 60 60)"/></g><circle cx="60" cy="60" r="11" fill="#1C1A17"/></svg>`,
 geo:`<svg viewBox="0 0 120 120"><circle cx="60" cy="64" r="44" fill="#FBF6E9" ${TR}/><g fill="none" ${TR}><ellipse cx="60" cy="64" rx="19" ry="44"/><path d="M16 64h88M24 42h72M24 86h72"/></g><g class="mueve"><path d="M60 52c-12-16-16-22-16-30a16 16 0 0 1 32 0c0 8-4 14-16 30z" fill="#1C1A17" stroke="#FBF6E9" stroke-width="3"/><circle cx="60" cy="22" r="6" fill="#FBF6E9"/></g></svg>`};
const icoCat=(i,t)=>`<span class="ico-cat" style="--c:${CATS[i].c}${t?';--t:'+t+'px':''}">${ICONOS[CATS[i].k]}</span>`;
/* Entrada única a cualquier pregunta. Aquí, y solo aquí, se anuncia «¡Color! Categoría»: una vez por pregunta (q.anun),
   venga de una tirada, de un comodín, de la elección automática, de una casilla del tablero, de los rivales o sea la decisiva.
   En la decisiva va antes el aviso («Atención: Laura se juega la partida») y después la categoría. */
function anunciar(q,solape){if(q.anun)return Promise.resolve();q.anun=1;const c=CATS[q.c],j=S.jug[S.turno],ids=[];
  if(q.dec)ids.push(Voz.idNombre('decide',j)||'dec_at');ids.push(c.voz);
  Son.fx(c.sfx,{vol:.32,espera:1});
  return Voz.obligatoria(ids,{qid:q.id,origen:q.origen,cat:c.k,solape:solape||0,subt:(q.dec?'Pregunta decisiva · ':'')+colCat(q.c)})}
function presentar(q){const c=CATS[q.c],j=S.jug[S.turno];let hecho=false;
  return new Promise(res=>{const fin=()=>{if(hecho)return;hecho=true;cerrarCapa();res()};
    if(q.dec){const d1=Voz.durNombre('decide',j)||Voz.dur('dec_at');
      capa(`<div class="decis"><p class="decis-ante">Atención, ${esc(j.n)}</p><h2 class="tit">Si aciertas, ganas la partida</h2><p class="decis-cat tit" style="--c:${c.c};animation-delay:${(1.5+d1).toFixed(2)}s">${icoCat(q.c)}<span>${c.col} · ${c.n}</span></p></div>`,'negro');
      const salta=()=>{Voz.calla();q.anun=1;fin()};setTimeout(()=>{if(!hecho&&S.q===q)$('fx').onclick=salta},900);   // se puede saltar tocando; se cancelan la voz y lo pendiente
      Son.fx('decisiva_intro');
      setTimeout(()=>{if(S.q!==q||hecho)return;Promise.all([anunciar(q,.5),new Promise(r=>setTimeout(r,2400))]).then(fin)},1500);setTimeout(fin,9000);return}
    const T=Math.round(1000*ritmo());
    capa(`<div class="cat3 cat3-${c.k}" style="--c:${c.c};--t:${T}ms">${icoCat(q.c)}<div class="cat3-txt"><b class="tit">${c.col}</b><span class="tit">${c.n}</span></div></div>`,'velo');
    Promise.all([anunciar(q,.12),new Promise(r=>setTimeout(r,T))]).then(fin);setTimeout(fin,5200)})}
// Sorteo de quién empieza: la luz salta de jugador en jugador, cada vez más despacio, y cae justo con el golpe de la música (3,4 s).
function sorteo(idx){if(quieto())return Promise.resolve();return new Promise(res=>{
  const f=capa(`<div class="sorteo"><h2 class="tit">¿Quién empieza?</h2><div class="sor-fichas">${S.jug.map((j,i)=>`<div class="sor-j" data-i="${i}" style="animation-delay:${(i*.06).toFixed(2)}s"><div class="ficha${inicial(j).length>1?' dos':''}${Fotos.url(j.id)?' foto':''}"${Fotos.url(j.id)?` style="background-image:url(${Fotos.url(j.id)})"`:''}>${Fotos.url(j.id)?'':inicial(j)}</div><span>${esc(j.n)}</span></div>`).join('')}</div><p class="sor-pie" id="sorPie">&nbsp;</p></div>`,'solido');
  const n=S.jug.length,els=f.querySelectorAll('.sor-j'),razon=1.12,T=3350,t0=performance.now();let k=Math.floor(Math.random()*n),pasos=n*2+(((idx-k)%n)+n)%n,hecho=false,tm=0;
  while(pasos<16)pasos+=n;let t=T*(razon-1)/(Math.pow(razon,pasos)-1);
  Son.musica(null,{fundido:.3});const red=Son.fx('redoble',{cuando:Math.max(0,T/1000-2.12),espera:1});Voz.di('sorteo_ya',{forzar:1});   // el acento del redoble cae al pararse la luz
  const fin=salto=>{if(hecho)return;hecho=true;clearTimeout(tm);els.forEach((e,i)=>e.classList.toggle('on',i==idx));els[idx].classList.add('gana');
    $('sorPie').innerHTML=`Empieza <b>${esc(S.jug[idx].n)}</b>`;plato('foco',idx,1);if(salto===true&&red)red.parar(.05);Son.fx('acierto_uva');
    if(X.publico)Son.fx('aplauso_corto',{bus:'ambiente',cuando:.2});Voz.nombre('empieza',S.jug[idx],{forzar:1,espera:.45})||Voz.di('sorteo_fin',{espera:.5})||Voz.di('empezar',{espera:.5});
    const r=els[idx].getBoundingClientRect();estallido(r.left+r.width/2,r.top+r.height/2,CATS.map(c=>c.c),Math.round(60*calidad()),9);
    setTimeout(()=>{cerrarCapa();res()},1900)};
  const paso=()=>{els.forEach((e,i)=>e.classList.toggle('on',i==k%n));plato('foco',k%n);Son.fx('tic'+(1+(k&1)),{vol:.45});if(pasos--<=0){fin();return}k++;tm=setTimeout(paso,t);t*=razon};
  f.onclick=()=>fin(true);paso()})}
function racimoCompleto(j){if(quieto())return Promise.resolve();return new Promise(res=>{let hecho=false;
  const f=capa(`<div class="logro">${racimo(j.u,26,false,S.cfg.meta,{pop:1})}<h2 class="tit">¡Racimo completo!</h2><p><b>${esc(j.n)}</b>, al centro: te espera la pregunta final.</p></div>`,'oscuro');
  Son.fx('racha8');if(X.publico)Son.fx('aplauso',{bus:'ambiente',cuando:.3});Voz.di('racimo',{forzar:1,espera:.9});estallido(innerWidth/2,innerHeight*.4,CATS.map(c=>c.c),Math.round(80*calidad()),10);
  const fin=()=>{if(hecho)return;hecho=true;cerrarCapa();res()};f.onclick=fin;setTimeout(fin,3400)})}
// La uva ganada vuela desde la respuesta hasta su hueco del racimo dejando estela. El marcador no cuenta la uva hasta que llega.
function vuelaUva(desde,jug,slot,cat){
  const llega=()=>{fx.oculta=null;if(fx.uva)fx.uva.hasta=Date.now()+900;if(EN_JUEGO.indexOf(S.fase)>=0)pintarMarcador()};
  const dst=document.querySelector(`#marcador .jug[data-j="${jug}"] .uva[data-s="${slot}"]`);
  if(quieto()||!desde||!dst||!document.body.animate){llega();return}
  const o=desde.getBoundingClientRect(),d=dst.getBoundingClientRect(),e=document.createElement('div'),col=CATS[cat].c;e.className='uva-vuela';
  e.style.background=`radial-gradient(circle at 35% 30%, ${mezcla(col,'#ffffff',.6)}, ${col} 45%, ${mezcla(col,'#000000',.4)})`;
  const x0=o.left+o.width/2-23,y0=o.top+o.height/2-23,x1=d.left+d.width/2-23,y1=d.top+d.height/2-23,k=Math.max(.2,d.width/46);
  document.body.appendChild(e);Son.fx('uva_vuela');
  const estela=setInterval(()=>{const r=e.getBoundingClientRect();soltar({x:r.left+r.width/2,y:r.top+r.height/2,vx:Math.random()-.5,vy:Math.random()-.5,g:.02,roce:.96,c:Math.random()<.5?col:'#FBF6E9',s:2+Math.random()*3.5,vida:22+Math.random()*14})},26);
  e.animate([{transform:`translate(${x0}px,${y0}px) scale(.3)`,offset:0},{transform:`translate(${x0}px,${y0-46}px) scale(1.6)`,offset:.28},{transform:`translate(${(x0+x1)/2}px,${Math.min(y0,y1)-100}px) scale(1.25)`,offset:.62},{transform:`translate(${x1}px,${y1}px) scale(${k})`,offset:1}],{duration:950,easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>{
    clearInterval(estela);e.remove();llega();Son.fx('uva_llega'+(1+slot%2));estallido(d.left+d.width/2,d.top+d.height/2,[col,'#FBF6E9'],Math.round(18*calidad()),4)}}
// Dado en 3D: un cubo de verdad que cae rodando, rebota y se queda con la cara que ha salido hacia arriba.
const CARA={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
function caraHtml(n){const on={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n];let h='';for(let i=0;i<9;i++)h+=on.indexOf(i)>=0?'<i class="p"></i>':'<i></i>';return h}
/* Dado con física. Se lanza con velocidad y giro al azar; la gravedad, los botes y el rozamiento hacen el resto,
   y la cara que queda arriba es el resultado (no está decidido de antemano). Devuelve una promesa con el número. */
const DADO_CARAS={1:[0,0,1],6:[0,0,-1],3:[1,0,0],4:[-1,0,0],2:[0,1,0],5:[0,-1,0]};   // hacia dónde mira cada cara del cubo (y hacia arriba)
const qMul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qNorm=q=>{const n=Math.hypot(q[0],q[1],q[2],q[3])||1;return [q[0]/n,q[1]/n,q[2]/n,q[3]/n]};
const qMat=q=>{const [x,y,z,w]=q;return [[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]};
function matQ(m){const t=m[0][0]+m[1][1]+m[2][2];let q;
  if(t>0){const s=Math.sqrt(t+1)*2;q=[(m[2][1]-m[1][2])/s,(m[0][2]-m[2][0])/s,(m[1][0]-m[0][1])/s,s/4]}
  else if(m[0][0]>m[1][1]&&m[0][0]>m[2][2]){const s=Math.sqrt(1+m[0][0]-m[1][1]-m[2][2])*2;q=[s/4,(m[0][1]+m[1][0])/s,(m[0][2]+m[2][0])/s,(m[2][1]-m[1][2])/s]}
  else if(m[1][1]>m[2][2]){const s=Math.sqrt(1+m[1][1]-m[0][0]-m[2][2])*2;q=[(m[0][1]+m[1][0])/s,s/4,(m[1][2]+m[2][1])/s,(m[0][2]-m[2][0])/s]}
  else{const s=Math.sqrt(1+m[2][2]-m[0][0]-m[1][1])*2;q=[(m[0][2]+m[2][0])/s,(m[1][2]+m[2][1])/s,s/4,(m[1][0]-m[0][1])/s]}
  return qNorm(q)}
function qMezcla(a,b,t){let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(v=>-v);d=-d}
  if(d>.9995)return qNorm(a.map((v,i)=>v+(b[i]-v)*t));const th=Math.acos(d),s=Math.sin(th),ka=Math.sin((1-t)*th)/s,kb=Math.sin(t*th)/s;return a.map((v,i)=>v*ka+b[i]*kb)}
// Las 24 posturas en las que un cubo descansa plano; al asentarse, el dado va a la más cercana.
const DADO_POSTURAS=(()=>{const out=[],e=[[1,0,0],[0,1,0],[0,0,1]];
  for(let a=0;a<3;a++)for(let sa=-1;sa<=1;sa+=2)for(let b=0;b<3;b++){if(b==a)continue;for(let sb=-1;sb<=1;sb+=2){
    const u=e[a].map(v=>v*sa),v=e[b].map(x=>x*sb),w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    out.push([[u[0],v[0],w[0]],[u[1],v[1],w[1]],[u[2],v[2],w[2]]])}}return out})();
function lanzarDado(){const azar=()=>1+Math.floor(Math.random()*6);
  if(quieto()||!window.requestAnimationFrame)return Promise.resolve(azar());
  return new Promise(res=>{
  const caja=$('vTablero').querySelector('.rcaja').getBoundingClientRect(),L=Math.round(Math.min(caja.width,caja.height)*.2),f=$('dado3d'),zona=document.querySelector('.zona');
  f.style.setProperty('--l',L+'px');f.style.left=(caja.left+caja.width/2)+'px';f.style.top=(caja.top+caja.height*.56)+'px';f.style.opacity=1;
  f.innerHTML=`<div class="d3-vista"><div class="d3-sombra"></div><div class="d3-cubo">${[1,2,3,4,5,6].map(k=>`<div class="d3-cara c${k}">${caraHtml(k)}</div>`).join('')}</div></div>`;f.hidden=false;
  const cubo=f.querySelector('.d3-cubo'),som=f.querySelector('.d3-sombra'),R=L*.62,G=L*27,r=()=>Math.random()*2-1;
  const p={x:-caja.width*.34,y:caja.height*.62,z:-L*.4},v={x:caja.width*(.5+Math.random()*.3),y:-L*(1+Math.random()*2),z:L*r()*1.5},w={x:r()*9,y:r()*9,z:-(6+Math.random()*8)};
  const gs=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
  let q=qNorm([gs(),gs(),gs(),gs()]),botes=0,ult=performance.now(),fin=null,hecho=false;const lim=caja.width*.36;
  Son.fx('dado_agita');
  const pinta=()=>{const m=qMat(q);   // el mundo tiene la y hacia arriba; en pantalla va hacia abajo
    plato('dado',p,q,caja.width,L);cubo.style.transform=`matrix3d(${m[0][0]},${-m[1][0]},${m[2][0]},0,${-m[0][1]},${m[1][1]},${-m[2][1]},0,${m[0][2]},${-m[1][2]},${m[2][2]},0,${p.x.toFixed(1)},${(-p.y).toFixed(1)},${p.z.toFixed(1)},1)`;
    const k=Math.max(.35,1-(p.y-L/2)/(caja.height*.9));som.style.transform=`translate3d(${p.x.toFixed(1)}px,0,${p.z.toFixed(1)}px) rotateX(90deg) scale(${k.toFixed(2)})`;som.style.opacity=(.55*k).toFixed(2)};
  const acaba=n=>{if(hecho)return;hecho=true;setTimeout(()=>{f.style.opacity=0;f.hidden=true;f.innerHTML='';plato('dadoFin',n);res(n)},750)};
  const paso=now=>{if(hecho)return;const dt=Math.min(.034,Math.max(.001,(now-ult)/1000));ult=now;
    if(!fin){v.y-=G*dt;p.x+=v.x*dt;p.y+=v.y*dt;p.z+=v.z*dt;
      q=qNorm(qMul([w.x*dt/2,w.y*dt/2,w.z*dt/2,1],q));
      if(Math.abs(p.x)>lim&&p.x*v.x>0){p.x=Math.sign(p.x)*lim;v.x*=-.45}
      if(p.y<R&&v.y<0){const golpe=-v.y;p.y=R;v.y=golpe*.45;v.x*=.7;v.z*=.7;botes++;
        w.x=w.x*.5+(v.z/R)*.7+r()*3*golpe/(L*10);w.z=w.z*.5-(v.x/R)*.7+r()*3*golpe/(L*10);w.y*=.55;
        Son.fx('dado'+(1+botes%3),{vol:Math.min(1,.2+golpe/(L*11)),tono:.92+Math.random()*.16});
        if(botes==1&&zona.animate)zona.animate([{transform:'translateY(5px)'},{transform:'translateY(-2px)'},{transform:'none'}],{duration:170});
        if(golpe<L*2.2||botes>=6){   // ya no tiene fuerza para otro bote: cae sobre la cara más cercana
          const m=qMat(q);let mejor=0,val=-9;DADO_POSTURAS.forEach((c,i)=>{let t=0;for(let a=0;a<3;a++)for(let b=0;b<3;b++)t+=c[a][b]*m[a][b];if(t>val){val=t;mejor=i}});
          const c=DADO_POSTURAS[mejor];let n=1,alto=-9;for(const k in DADO_CARAS){const d=DADO_CARAS[k],y=c[1][0]*d[0]+c[1][1]*d[1]+c[1][2]*d[2];if(y>alto){alto=y;n=+k}}
          fin={t:0,q0:q,q1:matQ(c),y0:p.y,n}}}}
    else{fin.t=Math.min(1,fin.t+dt/.26);const e=1-Math.pow(1-fin.t,3);q=qMezcla(fin.q0,fin.q1,e);p.y=fin.y0+(L/2-fin.y0)*e;p.x+=v.x*dt*(1-e);p.z+=v.z*dt*(1-e);
      if(fin.t>=1){pinta();Son.fx('dado2',{vol:.35});acaba(fin.n);return}}
    pinta();requestAnimationFrame(paso)};
  pinta();requestAnimationFrame(paso);setTimeout(()=>{if(!hecho){acaba(fin?fin.n:azar())}},6000)})}

/* ---------- Dibujo: racimo ---------- */
// Racimo: 2-4-3-2-1 uvas (12) o 3-2-1 (6), con rabito y hoja. Cada categoría ocupa uvas contiguas, de arriba abajo.
function racimo(u,r,claro,meta,o){meta=meta||S.cfg.meta;o=o||{};const filas=meta==2?[2,4,3,2,1]:[3,2,1],ancho=Math.max.apply(null,filas),d=r*2.14,tallo=r*1.9,w=ancho*d,h=(filas.length-1)*d*.86+d+tallo,cx=w/2;
  const tinta='#1C1A17',borde=Math.max(.9,r*.13),n2=v=>v.toFixed(2);let s=0;
  let g=`<svg class="racimo" width="${n2(w)}" height="${n2(h)}" viewBox="0 0 ${n2(w)} ${n2(h)}" aria-hidden="true">`+
   `<path d="M${n2(cx)},${n2(tallo+r*.4)} C${n2(cx)},${n2(tallo*.5)} ${n2(cx+r*.2)},${n2(tallo*.3)} ${n2(cx+r*.9)},${n2(r*.15)}" fill="none" stroke="${claro?'#6B4423':'#C89B62'}" stroke-width="${n2(Math.max(1.4,r*.3))}" stroke-linecap="round"/>`+
   `<path d="M${n2(cx-r*.1)},${n2(tallo*.74)} C${n2(cx-r*1.2)},${n2(tallo*.08)} ${n2(cx-r*2.8)},${n2(tallo*.14)} ${n2(cx-r*3)},${n2(tallo*.96)} C${n2(cx-r*2.1)},${n2(tallo*1.16)} ${n2(cx-r*.9)},${n2(tallo*1.2)} ${n2(cx-r*.1)},${n2(tallo*.74)}Z" fill="#5FB548" stroke="${tinta}" stroke-width="${n2(borde)}" stroke-linejoin="round"/>`;
  filas.forEach((n,f)=>{const x0=cx-(n-1)*d/2,y=tallo+r*1.07+f*d*.86;for(let i=0;i<n;i++,s++){const c=Math.floor(s/meta),on=(s%meta)<(u[c]||0),x=x0+i*d;
    let cl='uva'+(on?' on':''),st='';if(on&&o.nueva===s)cl+=' nueva'+(o.tarde?' tarde':'');if(on&&o.pop){cl+=' pop';st=` style="animation-delay:${(.35+s*.1).toFixed(2)}s"`}
    g+=`<g class="${cl}" data-s="${s}"${st}>`+(on?`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="url(#uvaG${c})" stroke="${tinta}" stroke-width="${n2(borde)}"/>`+(r>4.5?`<ellipse cx="${n2(x-r*.33)}" cy="${n2(y-r*.38)}" rx="${n2(r*.27)}" ry="${n2(r*.17)}" fill="#fff" opacity=".72" transform="rotate(-35 ${n2(x-r*.33)} ${n2(y-r*.38)})"/>`:'')
      :`<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r-borde/2)}" fill="${claro?'rgba(28,26,23,.07)':'rgba(251,246,233,.08)'}" stroke="${claro?'rgba(28,26,23,.34)':'rgba(251,246,233,.38)'}" stroke-width="${n2(borde)}"/>`)+'</g>'}});
  return g+'</svg>'}
// Esfera de reloj con bombillas, para la portada y el final.
function relojSvg(){let h='<svg class="reloj-g" viewBox="-200 -200 400 400" aria-hidden="true"><circle r="198" fill="#0B3529"/><circle r="186" fill="#1C1A17"/><circle r="160" fill="#114B3C"/><circle r="160" fill="url(#brillo)"/>';
  for(let k=0;k<12;k++){const q=P(173,k*30-90);h+=`<circle class="bomb" cx="${f2(q[0])}" cy="${f2(q[1])}" r="6.5" style="animation-delay:${(-k*1.6/12).toFixed(2)}s"/>`}
  for(let k=0;k<60;k++){const a=P(k%5?150:141,k*6),b=P(156,k*6);h+=`<line x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke="#FBF6E9" stroke-width="${k%5?1.5:4}" opacity="${k%5?.3:.7}" stroke-linecap="round"/>`}
  return h+'</svg>'}
const total=j=>j.u.reduce((a,b)=>a+b,0);
// Etiqueta de la ficha: la inicial; si dos jugadores empiezan igual, dos letras; si aun así coinciden, inicial y número.
function inicial(j){const m=/^Jugador (\d)$/.exec(j.n);if(m)return m[1];
  const letras=x=>Array.from(x.n.trim()),ini=x=>letras(x)[0].toUpperCase(),dos=x=>ini(x)+(letras(x)[1]||'').toLowerCase();
  const iguales=S.jug.filter(x=>!/^Jugador \d$/.test(x.n)&&ini(x)==ini(j));
  if(iguales.length<2)return esc(ini(j));
  const mismas=iguales.filter(x=>dos(x)==dos(j));
  return mismas.length<2?esc(dos(j)):esc(ini(j))+(mismas.indexOf(j)+1)}
const objetivo=()=>6*S.cfg.meta;

/* ---------- Dibujo: ruleta ---------- */
const P=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)],f2=n=>n.toFixed(2);
function sector(r,a0,a1){const [x0,y0]=P(r,a0),[x1,y1]=P(r,a1);return `M0,0 L${f2(x0)},${f2(y0)} A${r},${r} 0 0 1 ${f2(x1)},${f2(y1)} Z`}
function pintarRuleta(){const R=292;let h=`<circle r="${R+34}" fill="#0B3529"/><circle r="${R+22}" fill="#1C1A17"/>`;
  for(let k=0;k<24;k++){const [x,y]=P(R+11,k*15+7.5);h+=`<circle class="bomb" cx="${f2(x)}" cy="${f2(y)}" r="5.5" style="animation-delay:${(-k*1.6/24).toFixed(3)}s"/>`}
  $('fondoRueda').innerHTML=h;h='';
  CATS.forEach((c,i)=>{const m=-90+i*60;h+=`<path d="${sector(R,m-30,m+30)}" fill="${c.c}" stroke="#1C1A17" stroke-width="5"/><g transform="rotate(${i*60})">`;
    h+=ICONOS[c.k].replace('<svg ',`<svg x="-66" y="${-R+38}" width="132" height="132" `)+'</g>'});
  // clavos: uno cada 15 grados. Al girar son los que golpean el puntero y marcan el tictac.
  for(let k=0;k<24;k++){const [x,y]=P(R-13,k*15);h+=`<circle cx="${f2(x)}" cy="${f2(y)}" r="5.5" fill="#FBF6E9" stroke="#1C1A17" stroke-width="2.5"/>`}
  $('rueda').innerHTML=h;
  $('centroRueda').innerHTML=`<circle r="${R-2}" fill="url(#brillo)" pointer-events="none"/><path id="destello" d="${sector(R,-120,-60)}" fill="#fff" opacity="0" pointer-events="none"/>
   <g id="puntero"><path d="M-26,${-R-40} L26,${-R-40} L0,${-R+20} Z" fill="#FBF6E9" stroke="#1C1A17" stroke-width="5" stroke-linejoin="round"/><circle cy="${-R-32}" r="6" fill="#1C1A17"/></g>
   <circle class="latido" r="92" fill="none" stroke="#FBF6E9" stroke-width="5"/>
   <g id="btnGirar" role="button" tabindex="0" aria-label="Girar la ruleta"><circle class="foco-aro" r="104" fill="none" stroke="#fff" stroke-width="6"/><circle r="92" fill="#1C1A17"/><circle r="80" fill="#FBF6E9"/><circle r="80" fill="url(#brillo)"/><text class="rueda-txt" id="txtGirar" y="12" text-anchor="middle" font-size="36">Girar</text></g><g id="saleCat" pointer-events="none"></g>`;
  $('btnGirar').addEventListener('click',girar);
  $('btnGirar').addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();e.stopPropagation();girar()}});
  $('rueda').style.transform=`rotate(${S.rot}deg)`}

/* ---------- Pantalla de inicio ---------- */
const OPCIONES=[['oModo','modo'],['oMeta','meta'],['oTiempo','tiempo'],['oSeguir','seguir']];
function pintarInicio(){
  $('nJug').textContent=S.n;
  const caja=$('nombres');
  if(caja.children.length!=S.n){caja.innerHTML='';for(let i=0;i<S.n;i++){const d=document.createElement('div'),b=document.createElement('button'),e=document.createElement('input');d.className='nom';
    const pb=()=>{const n=(e.value||'').trim();b.innerHTML=Fotos.avatar(Fotos.idRanura(i),esc(n?Array.from(n)[0].toUpperCase():String(i+1)))+'<i>'+(Fotos.url(Fotos.idRanura(i))?'✎':'+')+'</i>'};
    b.type='button';b.className='nom-foto';b.setAttribute('aria-label','Foto del jugador '+(i+1));b.onclick=()=>{Son.fx('clic1');Fotos.editar(i)};
    e.id='nombre'+i;e.type='text';e.maxLength=14;e.autocomplete='off';
    e.placeholder='Jugador '+(i+1);e.setAttribute('aria-label','Nombre del jugador '+(i+1));e.value=S.nombres[i]||'';e.addEventListener('input',()=>{S.nombres[i]=e.value;pb();plato('estado')});pb();d.appendChild(b);d.appendChild(e);caja.appendChild(d)}}
  $('fRec').checked=Fotos.recordar;$('fBorra').hidden=$('fExporta').hidden=!Fotos.hay;
  OPCIONES.forEach(([id,k])=>$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===String(S.cfg[k])))));
  // Estimación a partir de partidas simuladas (6 de cada 10 aciertos, unos 40 s por pregunta)
  const tab=S.cfg.modo=='tablero',dos=S.cfg.meta==2,preg=tab?(dos?32+34.5*S.n:21+15.2*S.n):(dos?17+10*S.n:9+3.5*S.n),min=Math.max(10,Math.round(preg*40/60/5)*5);
  $('dura').innerHTML=`Duración aproximada con ${S.n} jugadores: <b>${min>=60?Math.floor(min/60)+' h'+(min%60?' '+min%60+' min':''):min+' min'}</b>`+(min>150?'. Es una partida muy larga: con 6 uvas o en modo ruleta se acorta mucho.':'.');
  const g=leerGuardada();$('continuar').hidden=!(g&&g.fase&&g.fase!='inicio'&&g.fase!='fin'&&g.jug&&g.jug.length);
}
$('fRec').onchange=e=>{Fotos.recordar=e.target.checked};
$('fBorra').onclick=()=>{abrir(`<h2>¿Borrar las fotos?</h2><p>Se quitan todas las fotos guardadas en este dispositivo. Los nombres se quedan.</p><br><div class="lista"><button id="siB" class="rojo">Sí, borrar las fotos</button><button id="noB">No, dejarlas</button></div>`);$('siB').onclick=()=>{Fotos.borrarTodo();cerrar();$('nombres').innerHTML='';pintarInicio()};$('noB').onclick=cerrar};
$('fExporta').onclick=()=>Fotos.exportar();
$('fImporta').onchange=e=>{const a=e.target.files[0];e.target.value='';if(!a)return;Fotos.importar(a).then(n=>{$('nombres').innerHTML='';pintarInicio();pintarPortada();guardar();$('fNota').textContent=`Paquete importado: ${n} jugadores con sus fotos.`;plato('estado')}).catch(()=>{$('fNota').textContent='Ese archivo no es un paquete familiar de Las 12 uvas.'})};
$('galaEd').onclick=()=>{abrir(`<h2>Título de la gala</h2><p>Aparece en la portada y en la postal de recuerdo. Por ejemplo: «Familia Alcalá».</p><br><input type="text" id="galaIn" maxlength="40" class="campo" placeholder="Especial Nochevieja" value="${esc(Fotos.gala)}"><div class="fila-bot"><button class="boton cerrar" id="mCerrar">Guardar</button></div>`);$('mCerrar').onclick=()=>{Fotos.gala=$('galaIn').value.trim();cerrar();pintarPortada()}};
const tituloGala=()=>'Especial Nochevieja'+(Fotos.gala?' · '+Fotos.gala:'');
$('menos').onclick=()=>{if(S.n>2){S.n--;Son.fx('clic2');pintarInicio()}};
$('mas').onclick=()=>{if(S.n<8){S.n++;Son.fx('clic1');pintarInicio()}};
OPCIONES.forEach(([id,k])=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.cfg[k]=isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v;Son.fx('selec');pintarInicio()}));
$('empezar').onclick=()=>{audio();const g=leerGuardada();
  // la primera vez se ofrece conocer los seis colores (también está en el menú)
  let visto=1;try{visto=localStorage.getItem('uvas12v5_visto');localStorage.setItem('uvas12v5_visto','1')}catch(e){}
  if(!visto&&!(g&&EN_JUEGO.indexOf(g.fase)>=0)){abrir(`<h2>Antes de empezar</h2><p>¿Queréis ver en medio minuto las seis categorías y sus colores?</p><br><div class="lista"><button id="siCat">Conocer las categorías</button><button id="noCat">Jugar ya</button></div>`);
    $('siCat').onclick=()=>conocerCategorias(()=>nuevaPartida(),'Las seis categorías');$('noCat').onclick=()=>{cerrar();nuevaPartida()};return}
  if(!(g&&EN_JUEGO.indexOf(g.fase)>=0&&g.jug&&g.jug.length)){nuevaPartida();return}
  abrir(`<h2>Hay una partida guardada</h2><p>Si empiezas una nueva, la guardada se borra.</p><br><div class="lista"><button id="siNueva" class="rojo">Empezar una partida nueva</button><button id="noNueva">Seguir con la guardada</button></div><button class="boton cerrar" id="mCerrar">Cancelar</button>`);
  $('siNueva').onclick=()=>{$('modal').hidden=true;nuevaPartida()};$('noNueva').onclick=()=>{$('modal').hidden=true;$('continuar').click()};$('mCerrar').onclick=()=>{$('modal').hidden=true}};
// Al volver a una partida se conserva la fase en la que estaba (misma pregunta, mismo turno); solo se reinicia el reloj.
function reanudar(g){S=g;if(!S.cfg.modo)S.cfg.modo='ruleta';
  (S.jug||[]).forEach(j=>{if(j.pos==null)j.pos=CENTRO;if(!j.st)j.st=nuevoSt();j.seg=j.seg||0});
  if((S.fase=='pregunta'||S.fase=='resultado')&&!(S.q&&CATS[S.q.c]&&Q[CATS[S.q.c].k]&&Q[CATS[S.q.c].k][S.q.idx]))S.fase='ruleta';
  if(S.fase=='mover'&&!S.dest)S.fase='ruleta';
  if(S.fase=='elige'&&S.cat==null)S.fase='ruleta';
  if(S.fase=='resultado'&&S.q&&S.q.resp!=null&&!S.q.apl){S.q.apl=1;aplicar(acertada(S.q))}   // se recargó en pleno suspense: se aplica ahora, una sola vez
  if(S.fase=='pregunta'){delete S.q.resto;S.q.listo=1;S.q.t0=Date.now();S.q.g0=0;S.q.fin=S.cfg.tiempo?Date.now()+S.cfg.tiempo*1000:0}}
$('continuar').onclick=()=>{const g=leerGuardada();if(g&&g.jug&&g.jug.length){reanudar(g);$('rueda').style.transition='none';$('rueda').style.transform=`rotate(${S.rot}deg)`;Son.tocar();Son.precargar(recursosPartida());mostrar()}};
let pant='portada',serpTm=0;
function pintarPortada(){$('anio').textContent=anioFiesta()-1;$('galaTxt').textContent=tituloGala();
  if(!$('portReloj').firstChild)$('portReloj').innerHTML=relojSvg()+`<div class="port-rac">${racimo([2,2,2,2,2,2],30,false,2,{pop:1})}</div>`;
  const g=leerGuardada();$('seguir').hidden=!(g&&EN_JUEGO.indexOf(g.fase)>=0&&g.jug&&g.jug.length);
  if(!serpTm&&!quieto()){lluvia(24);serpTm=setInterval(()=>{if(S.fase!='inicio'||pant!='portada'){clearInterval(serpTm);serpTm=0;return}if(parts.length<200*calidad())lluvia(7)},750)}}
// Telón de entrada: además de dar paso al espectáculo, el toque es lo que permite al navegador empezar a sonar.
function abrirTelon(){const t=$('telon');if(t.hidden||t.classList.contains('abre'))return;Son.tocar();
  if(quieto()){t.hidden=true;$('portada').classList.add('viva');musicaFase();return}
  Son.fx('entrar',{espera:1});t.classList.add('abre');
  // cabecera (solo con plató y una vez por sesión): la cámara recorre el decorado antes de mostrar la portada; se salta con un toque
  const cab=!fx.cabecera&&plato('cabecera');fx.cabecera=1;
  if(cab&&cab.then){const p=$('portada');p.classList.add('en-cabecera');const salta=()=>plato('saltarCabecera');p.addEventListener('pointerdown',salta,{once:true});fx.saltaCab=salta;
    cab.then(()=>{p.classList.remove('en-cabecera');p.classList.add('viva');p.removeEventListener('pointerdown',salta);fx.saltaCab=null})}
  else setTimeout(()=>$('portada').classList.add('viva'),450);
  setTimeout(()=>{t.hidden=true},1300);setTimeout(()=>{if(S.fase=='inicio')Son.musica(pant=='portada'?'tema':'config',{fundido:.2,entrada:1.4});Voz.di(S.nombres.slice(0,S.n).some(x=>(x||'').trim())?'bien_fam':cab?'bien_esp':'bienvenida',{forzar:1,espera:cab?.9:.5})},2300)}
$('telon').onclick=e=>{if(e.target.closest&&e.target.closest('.tel-fam'))return;abrirTelon()};
function pintarTelonFam(){const n=[];for(let i=0;i<S.n;i++){const x=(S.nombres[i]||'').trim();if(x)n.push(x)}
  $('telFamN').textContent=n.length?'Esta noche juegan: '+n.join(', '):'';$('telFamT').textContent=n.length?'Cambiar el paquete familiar':'Cargar el paquete familiar'}
$('fImportaT').onchange=e=>{const a=e.target.files[0];e.target.value='';if(!a)return;Fotos.importar(a).then(()=>{$('nombres').innerHTML='';guardar();pintarTelonFam();plato('estado')}).catch(()=>{$('telFamN').textContent='Ese archivo no es un paquete familiar de Las 12 uvas.'})};
$('jugar').onclick=()=>{Son.tocar();Son.fx('selec');parts.length=0;clearInterval(serpTm);serpTm=0;pant='ajustes';mostrar();Voz.di('config',{espera:.5});
  Son.precargar(Son.versiones('config').map(a=>'musica/'+a).slice(0,1).concat(['sfx/redoble','sfx/tic1','sfx/tic2','sfx/aplauso_corto','sfx/acierto_uva','sfx/aplauso_a','sfx/aplauso_b','sfx/aplauso_c','sfx/vitores_a','sfx/silbidos','sfx/ovacion','sfx/destello','sfx/racha2','sfx/racha3','sfx/racha5','sfx/lider','musica/presentacion_1','musica/presentacion_2','voz/recibamos'])).then(()=>Voz.prepara(Object.keys(Voz.catalogo)))};
$('btnAV').onclick=()=>{Son.fx('clic1');ajustesAV()};
$('btnPalm').onclick=()=>{Son.fx('clic1');palmares()};
$('seguir').onclick=()=>$('continuar').click();
$('volver').onclick=()=>{Son.fx('atras');pant='portada';mostrar()};
// Lo que hay que tener descargado para la partida, por orden de urgencia.
function recursosPartida(){const tab=S.cfg.modo=='tablero',l=x=>x.split(' ').map(n=>'sfx/'+n),mus=n=>Son.versiones(n).map(a=>'musica/'+a);
  return l('redoble acierto_uva tic1 tic2 aplauso_corto').concat(mus(tab?'tablero':'ruleta').slice(0,1),l(tab?'dado_agita dado1 dado2 dado3 paso1 paso2 paso3 llegar turno':'barrido rueda_para'),CATS.map(c=>'sfx/cat_'+c.k),
    l('barrido resp1 resp2 resp3 resp4 elegir suspense tic3 latido'),mus('urgencia'),mus('pregunta').slice(0,1),l('acierto fallo tiempo ohh ohh2 uva_vuela uva_llega1 uva_llega2 turno comodin clic1 racha2 racha3 lider destello'),
    mus(tab?'tablero':'ruleta').slice(1),mus('pregunta').slice(1),l('racha5 racha8 decisiva_intro suspense_largo golpe_cine'),mus('decisiva').slice(0,1),l('ovacion campana_sol plaza aplauso aplauso_a aplauso_b aplauso_c cohete1 cohete2 cohete3 cohete_sube'),mus('victoria'))}
function nuevaPartida(){parts.length=0;Voz.calla();S.celebrado=0;S.jug=[];for(let i=0;i<S.n;i++)S.jug.push({id:Fotos.idRanura(i),n:(S.nombres[i]||'').trim()||('Jugador '+(i+1)),u:[0,0,0,0,0,0],pos:CENTRO,seg:0,st:nuevoSt()});
  S.dado=0;S.dest=null;S.aviso='';S.elige='';S.t0=Date.now();S.nPreg=0;S.qn=0;S.hist=[];S.edicion=anioFiesta();
  S.turno=Math.floor(Math.random()*S.n);S.racha=0;S.q=null;S.cat=null;S.fase='ruleta';fx.uva=null;fx.oculta=null;colaAvisos.length=0;
  Son.precargar(CATS.map(c=>'voz/'+c.voz).concat(['voz/dec_at','voz/com_elige','voz/com_unica','voz/ultima'])).then(()=>Son.precargar(recursosPartida())).then(()=>Voz.preparaNombres(S.jug));
  if(quieto()){mostrar();return}
  // Hasta que el sorteo no revela quién empieza, el marcador, la leyenda y los controles quedan ocultos (no se desvela el turno).
  fx.sinMusica=true;fx.previo=1;$('juego').classList.add('previo');mostrar();girando=true;
  const corta=!!fx.revancha;fx.revancha=0;
  presentacion(corta).then(()=>sorteo(S.turno)).then(()=>{girando=false;fx.sinMusica=false;fx.previo=0;$('juego').classList.remove('previo');mostrar()})}
/* Presentación de los concursantes. Completa (unos 3 s por persona): «¡Recibamos a los protagonistas de esta noche!», luces abajo,
   dos focos sobre cada atril, retrato grande con el nombre en la pantalla, el presentador dice el nombre, golpe musical y aplauso.
   En la revancha, una versión breve. Se puede saltar; saltarla cancela sus sonidos pendientes. */
function presentacion(corta){if(quieto())return Promise.resolve();
  return new Promise(res=>{let hecho=false;const tms=[],n=S.jug.length,paso=corta?850:3100,t0=corta?700:2900;
    const fin=()=>{if(hecho)return;hecho=true;tms.forEach(clearTimeout);Voz.calla();cerrarCapa();plato('presFin');res()};
    const arranca=()=>{tms.forEach(clearTimeout);tms.length=0;Voz.calla();$('presJ').innerHTML='';plato('presInicio');
      // la base crece hasta el último nombre: se entra en la pieza por el punto que hace coincidir su final con el de la presentación
      const durT=(t0+n*paso)/1000;Son.musica(null,{fundido:.15});if(!corta)Son.musica('presentacion',{entrada:.5,desde:()=>Math.max(0,Son.climax('presentacion')-durT)});
      if(corta)Voz.di('revancha',{forzar:1,espera:.1});else Voz.obligatoria(['recibamos'],{origen:'presentación'});
      S.jug.forEach((j,i)=>tms.push(setTimeout(()=>{if(hecho)return;const fr=Fotos.frase(j.id);plato('presJugador',i,fr);
        $('presJ').innerHTML=`<div class="pres-c">${Fotos.avatar(j.id,inicial(j),'pres-av')}<b class="tit">${esc(j.n)}</b>${fr?`<span>${esc(fr)}</span>`:''}</div>`;
        if(corta){Son.fx('tic'+(1+(i&1)),{vol:.5});return}
        const id=Voz.idNombre('solo',j);if(id)Voz.obligatoria([id],{origen:'presentación'});
        const ult=i==n-1,G=['destello','racha2','lider','racha3','destello','racha5'],R=['aplauso_a','aplauso_b','vitores_a','aplauso_c','silbidos','aplauso_b'];
        Son.fx(G[i%6],{vol:.2+.05*i,cuando:.04,tono:1+.02*i,espera:1});
        if(X.publico)Son.fx(ult?'ovacion':R[i%6],{bus:'ambiente',cuando:ult?.5:.42,vol:ult?.95:.62+.05*i,tono:.96+.02*(i%4),espera:1})},t0+i*paso)));
      tms.push(setTimeout(()=>{if(!hecho){plato('presGeneral');$('presJ').innerHTML=''}},t0+n*paso));
      tms.push(setTimeout(fin,t0+n*paso+(corta?500:1500)))};
    capa(`<div class="pres"><h2 class="tit">${corta?'¡Revancha!':'Los protagonistas de esta noche'}</h2><div class="pres-j" id="presJ"></div><div class="pres-bot">${corta?'':'<button class="boton sec" id="presRep">Repetir</button>'}<button class="boton sec" id="presSalta">Saltar presentación</button></div></div>`,'solido');
    $('presSalta').onclick=()=>{Son.musica(null,{fundido:.25});fin()};if($('presRep'))$('presRep').onclick=arranca;arranca()})}

/* ---------- Mostrar según la fase ---------- */
function mostrar(){
  clearInterval(reloj);if(S.fase!='fin'&&$('fxc').parentNode!==document.body)document.body.appendChild($('fxc'));
  $('portada').hidden=!(S.fase=='inicio'&&pant=='portada');$('inicio').hidden=!(S.fase=='inicio'&&pant=='ajustes');$('juego').hidden=EN_JUEGO.indexOf(S.fase)<0;$('fin').hidden=S.fase!='fin';
  if(S.fase=='inicio'){if(pant=='portada')pintarPortada();else pintarInicio();guardar();musicaFase();plato('estado');return}
  if(S.fase=='fin'){pintarFin();guardar();plato('estado');return}
  const j=S.jug[S.turno],q=S.q,enPreg=S.fase=='pregunta'||S.fase=='resultado';
  $('juego').classList.toggle('dram',(S.fase=='elige'&&S.elige=='final')||!!(q&&(q.final||q.dec)&&enPreg));$('juego').classList.remove('apuro');
  $('turno').innerHTML=(enPreg?'Responde ':'Le toca a ')+`<b>${esc(j.n)}</b>`;
  pintarMarcador();
  const tab=S.cfg.modo=='tablero',enTab=tab&&(S.fase=='ruleta'||S.fase=='mover');
  $('vRuleta').hidden=tab||S.fase!='ruleta';$('vTablero').hidden=!enTab;$('vElige').hidden=S.fase!='elige';
  if(enTab){pintarTableroDin();$('pieT').innerHTML=S.fase=='mover'?`Ha salido un <b>${S.dado}</b>. Elige una casilla iluminada`:S.aviso=='tira'?'Casilla de «tira otra vez»: vuelve a tirar':completo(j)?`<b>${esc(j.n)}</b> tiene el racimo completo: al centro, a por la pregunta final`:S.racha>0?`¡Acierto! <b>${esc(j.n)}</b> vuelve a tirar`:'Tira el dado para mover tu ficha'}$('vPregunta').hidden=!enPreg;
  if(S.fase=='ruleta'){$('pie').innerHTML=S.racha>0?`<b>${esc(j.n)}</b> vuelve a girar`:`Gira <b>${esc(j.n)}</b>`}
  if($('telFamN'))pintarTelonFam();
  if(S.fase=='elige')pintarElige();
  if(enPreg)pintarPregunta();
  pintarLeyenda();guardar();musicaFase();plato('estado');
}
// Qué música toca según el momento: portada, ajustes, ruleta o tablero, y tensión cuando alguien se juega la partida.
function musicaFase(){if(fx.sinMusica)return;
  if(S.fase=='inicio'){if(!$('telon').hidden)return;Son.musica(pant=='portada'?'tema':'config',{fundido:.7});return}
  if(S.fase=='fin'||S.fase=='pregunta'||S.fase=='resultado')return;
  Son.musica(S.fase=='elige'&&S.elige=='final'?'decisiva':S.cfg.modo=='tablero'?'tablero':'ruleta',{fundido:.6})}
/* Leyenda: seis filas, siempre en el mismo orden y con texto horizontal. Cada una lleva la uva del color, su símbolo y el nombre.
   Para el jugador del turno indica el progreso (0/1 o 1/2), distingue «completa» y resalta la categoría que está en juego. */
function pintarLeyenda(){const e=$('leyenda');if(!e)return;const j=S.jug[S.turno];if(!j)return;const m=S.cfg.meta,act=(S.fase=='pregunta'||S.fase=='resultado')&&S.q?S.q.c:(S.fase=='elige'&&S.elige=='auto'&&S.auto)?S.auto.a:-1;
  e.innerHTML=`<div class="ley-cab tit"><span id="logoTop">${racimo([2,2,2,2,2,2],3.3,false,2)}</span>Las 12 uvas</div><p class="ley-de">Uvas de <b>${esc(j.n)}</b></p>`+CATS.map((c,i)=>{const u=j.u[i]||0,comp=u>=m;
    return `<div class="ley-f${i==act?' act':''}${comp?' comp':''}" style="--c:${c.c}">${icoCat(i)}<span class="ley-n"><b>${c.col}</b>${c.n}</span><span class="ley-p" aria-label="${comp?'completa':u+' de '+m}">${comp?'✓':u+'/'+m}</span></div>`}).join('')+
    `<p class="ley-act">${act>=0?`<i style="background:${CATS[act].c}"></i>${colCat(act)}`:''}</p>`}
// Jugadores que van en cabeza (ninguno mientras nadie tenga uvas).
function lideres(){const mx=Math.max.apply(null,S.jug.map(total));return mx>0?S.jug.map((j,i)=>total(j)==mx?i:-1).filter(i=>i>=0):[]}
const CORONA='<svg class="corona" viewBox="0 0 30 22" aria-hidden="true"><path d="M2 20L1 5l8 7 6-11 6 11 8-7-1 15z" fill="#F5C518" stroke="#1C1A17" stroke-width="2.4" stroke-linejoin="round"/></svg>';
function pintarMarcador(){const m=$('marcador');m.classList.toggle('pocos',S.jug.length<=4);
  const dos=S.cfg.meta==2,vert=!!(window.matchMedia&&matchMedia('(orientation:portrait)').matches),alto=vert?66:Math.min(104,(m.clientHeight-16)/S.jug.length)-12,rr=Math.max(4.6,Math.min(dos?8:10.5,alto/(dos?11.42:7.73)));
  const nv=i=>fx.uva&&fx.uva.j==i&&!fx.oculta&&Date.now()<fx.uva.hasta&&!quieto()?{nueva:fx.uva.s}:null,N=objetivo();
  const vis=S.jug.map((j,i)=>total(j)-(fx.oculta&&fx.oculta.j==i?1:0)),mx=Math.max.apply(null,vis),lid=mx>0?vis.map((v,i)=>v==mx?i:-1).filter(i=>i>=0):[];
  m.innerHTML=S.jug.map((j,i)=>{const oc=fx.oculta&&fx.oculta.j==i,u=oc?j.u.map((v,k)=>k==fx.oculta.c?Math.max(0,v-1):v):j.u,tot=u.reduce((a,b)=>a+b,0),ini=inicial(j);
    return `<div class="jug${i==S.turno?' activo':''}" data-j="${i}"><div class="ficha${ini.length>1?' dos':''}${Fotos.url(j.id)?' foto':''}"${Fotos.url(j.id)?` style="background-image:url(${Fotos.url(j.id)})"`:''}>${Fotos.url(j.id)?'':ini}${lid.length==1&&lid[0]==i?CORONA:''}</div><div class="nombre${j.n.length>9?' largo':''}">${esc(j.n)}<span class="cuenta">${S.cfg.modo=='tablero'&&tot>=N?'Racimo lleno':tot+' de '+N+' uvas'}${(j.seg||0)>=2?` <i class="en-racha">${j.seg} seguidas</i>`:''}</span></div>${racimo(u,rr,i==S.turno,S.cfg.meta,nv(i))}</div>`}).join('')}

/* ---------- Ruleta ---------- */
// Ruleta con física: arranca rápida y el rozamiento la va frenando durante 3,6 s. Cada clavo que pasa dobla el puntero y suena.
function girar(){
  if(girando||S.fase!='ruleta'||S.cfg.modo=='tablero')return;girando=true;Son.tocar();
  const i=fx.forzar&&fx.forzar.length?fx.forzar.shift():Math.floor(Math.random()*6),jit=Math.random()*38-19,obj=-i*60+jit,d=(((obj-S.rot)%360)+360)%360,q=quieto(),r=$('rueda'),sv=r.ownerSVGElement,pun=$('puntero');
  const rot0=S.rot,giro=360*(q?1:4)+d,T=Math.round(2500*Math.max(.72,ritmo()));$('saleCat').innerHTML='';S.rot=rot0+giro;r.style.transition='none';let hecho=false;
  const fin=()=>{if(hecho)return;hecho=true;r.style.transform=`rotate(${S.rot}deg)`;pun.removeAttribute('transform');S.cat=i;const j=S.jug[S.turno];sv.classList.remove('girando');fx.sinMusica=false;
    $('pie').innerHTML=`Ha salido <b>${colCat(i)}</b>`;if(!q)Son.fx('rueda_para');plato('rueda',S.rot,0,1);plato('color',CATS[i].c);
    $('saleCat').innerHTML=`<circle r="96" fill="${CATS[i].c}" stroke="#1C1A17" stroke-width="5"/>`+ICONOS[CATS[i].k].replace('<svg ','<svg x="-52" y="-74" width="104" height="104" ')+`<text class="rueda-txt" y="56" text-anchor="middle" font-size="26">${CATS[i].col}</text>`;setTimeout(()=>{const e=$('saleCat');if(e)e.innerHTML=''},q?600:1500);
    if(!q&&$('destello').animate)$('destello').animate([{opacity:.85},{opacity:0},{opacity:.7},{opacity:0},{opacity:.5},{opacity:0}],{duration:700});
    setTimeout(()=>{girando=false;if(j.u[i]>=S.cfg.meta)comodin('grande');else preguntar(i,false,'tirada')},q?250:Math.round(420*ritmo()))};
  if(q){Son.fx('tic1');fin();return}
  fx.sinMusica=true;Son.musica(null,{fundido:.25});Son.fx('barrido');Voz.di('giro');
  $('pie').textContent='Girando…';sv.classList.add('girando');
  const t0=performance.now(),curva=x=>1-Math.pow(1-x,3.3);let clavo=Math.floor(rot0/15),flex=0,ultTic=0;
  const cuadro=now=>{if(hecho)return;const x=Math.max(0,Math.min(1,(now-t0)/T)),a=rot0+giro*curva(x),c=Math.floor(a/15);
    if(c!==clavo){clavo=c;flex=-16*Math.max(.35,1-x);if(now-ultTic>34){ultTic=now;Son.fx('tic'+(1+(c&1)),{vol:.45+.5*x,tono:.94+Math.random()*.12})}}
    flex*=.8;plato('rueda',a,flex);r.style.transform=`rotate(${a.toFixed(2)}deg)`;pun.setAttribute('transform',`rotate(${flex.toFixed(1)} 0 -332)`);
    if(x<1)requestAnimationFrame(cuadro);else fin()};
  requestAnimationFrame(cuadro);setTimeout(fin,T+600)}
/* Comodín. Si la categoría que ha salido ya está completa, el jugador elige otra. Si solo le queda una posible, se elige sola
   y se explica qué está en juego (así se ahorra una pulsación que no decide nada). */
const opcionesComodin=j=>CATS.map((x,i)=>i).filter(i=>j.u[i]<S.cfg.meta);
function comodin(tipo){const j=S.jug[S.turno],ops=opcionesComodin(j);S.elige=tipo;
  if(tipo=='grande'&&ops.length==1){const c=ops[0],de=S.cat;S.cat=c;Son.fx('comodin');plato('color',CATS[c].c);
    if(quieto()){preguntar(c,false,'comodín automático');return}
    girando=true;S.fase='elige';S.elige='auto';S.auto={de,a:c};mostrar();const d=Voz.di('com_unica',{forzar:1,espera:.15})||0;
    setTimeout(()=>{girando=false;if(S.fase=='elige'&&S.elige=='auto')preguntar(c,false,'comodín automático')},Math.max(1500,Math.round(d*1000+250)));return}
  S.fase='elige';Son.fx('comodin');Voz.di(tipo=='grande'?'com_elige':'comodin',{forzar:tipo=='grande'?1:0,espera:.15});mostrar()}
function pintarElige(){const j=S.jug[S.turno],tipo=S.elige||'grande';let tit,txt,ops;
  if(tipo=='final'){tit=`Pregunta final para ${esc(j.n)}`;txt='El resto de jugadores elige la categoría. Si acierta, gana la partida.';ops=[0,1,2,3,4,5]}
  else if(tipo=='centro'){tit=`${esc(j.n)} ha caído en el centro`;txt='Comodín: elige la categoría que quieras. Aquí no se gana uva.';ops=[0,1,2,3,4,5]}
  else if(tipo=='auto'){const a=S.auto||{de:S.cat,a:S.cat};$('vElige').classList.remove('pfinal');
    $('vElige').innerHTML=`<h2 class="tit">${esc(j.n)} ya tiene ${S.cfg.meta==2?'las dos uvas':'la uva'} ${CATS[a.de].uva}${S.cfg.meta==2?'s':''}</h2><p>Solo le queda una categoría por completar. Va directamente a por ella:</p><div class="cats una"><span class="cat-btn" style="--c:${CATS[a.a].c}">${icoCat(a.a)}<span><b>${CATS[a.a].col}</b>${CATS[a.a].n}</span></span></div>`;return}
  else{tit=`${esc(j.n)} ya tiene ${S.cfg.meta==2?'las dos uvas':'la uva'} de ${CATS[S.cat].n}`;txt='Comodín: elige tú la categoría de la pregunta.';ops=opcionesComodin(j)}
  $('vElige').classList.toggle('pfinal',tipo=='final');
  if(tipo=='final'){const k=S.turno+'/'+S.jug.map(total).join('');if(fx.final!=k){fx.final=k;Son.fx('golpe_cine');Voz.di('final_eligen',{espera:.6})}}
  $('vElige').innerHTML=`<h2 class="tit">${tit}</h2><p>${txt}</p><div class="cats">`+ops.map((i,k)=>`<button class="cat-btn" data-c="${i}" style="--c:${CATS[i].c};animation-delay:${(k*.05).toFixed(2)}s" aria-label="${colCat(i)}"><kbd>${k+1}</kbd>${icoCat(i)}<span><b>${CATS[i].col}</b>${CATS[i].n}</span></button>`).join('')+'</div>';
  $('vElige').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(girando)return;Son.tocar();Son.fx('selec');S.cat=+b.dataset.c;preguntar(S.cat,tipo=='final',tipo=='final'?'final elegida por rivales':tipo=='centro'?'comodín del centro':'comodín elegido')})}

/* ---------- Tablero: esfera de reloj. Anillo de 24 casillas y dos agujas (a las 10 y a las 2) que llevan al centro ---------- */
const NC=24,PASO=4,GR=360/NC,CENTRO=24,TR0=206,TR1=318,RC=56;
const AGUJAS=[{ang:210,anillo:20,nodos:[25,26,27],cats:[2,0,4]},{ang:-30,anillo:4,nodos:[28,29,30],cats:[3,5,1]}];
const esUva=i=>i<NC&&i%PASO==0,esTira=i=>i<NC&&i%PASO==2;
// Categoría de cada casilla (-1: centro y «tira otra vez»). En el anillo, tras la casilla grande g van g+2, «tira otra vez» y g+4.
function catCasilla(i){if(i<NC){const g=Math.floor(i/PASO),r=i%PASO;return r==0?g:r==1?(g+2)%6:r==3?(g+4)%6:-1}
  for(const a of AGUJAS){const k=a.nodos.indexOf(i);if(k>=0)return a.cats[k]}return -1}
const VEC=(()=>{const v={};for(let i=0;i<NC;i++)v[i]=[(i+1)%NC,(i+NC-1)%NC];
  AGUJAS.forEach(a=>{const c=[a.anillo].concat(a.nodos,[CENTRO]);for(let k=0;k<c.length-1;k++){(v[c[k]]=v[c[k]]||[]).push(c[k+1]);(v[c[k+1]]=v[c[k+1]]||[]).push(c[k])}});return v})();
const completo=j=>total(j)>=objetivo();
function anillo(r0,r1,a0,a1){const [x0,y0]=P(r1,a0),[x1,y1]=P(r1,a1),[x2,y2]=P(r0,a1),[x3,y3]=P(r0,a0);
  return `M${f2(x0)},${f2(y0)} A${r1},${r1} 0 0 1 ${f2(x1)},${f2(y1)} L${f2(x2)},${f2(y2)} A${r0},${r0} 0 0 0 ${f2(x3)},${f2(y3)} Z`}
function nodo(i){if(i==CENTRO)return{x:0,y:0,a:0};
  if(i<NC){const a=-90+i*GR,[x,y]=P(esUva(i)?246:(TR0+TR1)/2,a);return{x,y,a}}
  for(const g of AGUJAS){const k=g.nodos.indexOf(i);if(k>=0){const [x,y]=P(182-k*48,g.ang);return{x,y,a:g.ang}}}}
const premioXY=i=>P(305,-90+i*GR);   // sitio de la uva luminosa, en el borde de fuera de las casillas de premio
function forma(i,attrs){if(i==CENTRO)return `<circle r="${RC}" ${attrs}/>`;
  if(i<NC){const a=-90+i*GR,u=esUva(i);return `<path d="${anillo(u?TR0-12:TR0,u?TR1+12:TR1,a-GR/2,a+GR/2)}" ${attrs}/>`}
  const n=nodo(i);return `<rect x="-22.5" y="-33" width="45" height="66" rx="8" transform="translate(${f2(n.x)},${f2(n.y)}) rotate(${n.a})" ${attrs}/>`}
function pintarTableroBase(){let h=`<circle r="340" fill="#0B3529"/><circle r="${TR1+10}" fill="#1C1A17"/><circle r="${TR0-14}" fill="#114B3C"/>`;
  for(let k=1;k<=12;k++){if(k==10||k==2)continue;const [x,y]=P(164,-90+k*30);h+=`<text class="rueda-txt" x="${f2(x)}" y="${f2(y+10)}" text-anchor="middle" font-size="25" style="fill:#FBF6E9" opacity=".28">${k}</text>`}
  AGUJAS.forEach(g=>h+=`<rect x="0" y="-39" width="${TR0-6}" height="78" rx="12" transform="rotate(${g.ang})" fill="#1C1A17"/>`);
  for(let i=0;i<NC;i++){const n=nodo(i);h+=forma(i,`fill="${esTira(i)?'#FBF6E9':CATS[catCasilla(i)].c}" stroke="#1C1A17" stroke-width="4"`);
    // cada casilla lleva impreso su símbolo; las de premio, además, una uva luminosa en el borde de fuera; las blancas dicen lo que hacen
    if(esTira(i))h+=`<g transform="translate(${f2(n.x)},${f2(n.y)})"><g transform="translate(0,-13)"><rect x="-12" y="-12" width="24" height="24" rx="6" fill="#1C1A17"/><circle cx="-5" cy="-5" r="2.7" fill="#FBF6E9"/><circle cx="5" cy="5" r="2.7" fill="#FBF6E9"/></g><text class="rueda-txt" text-anchor="middle" font-size="14" y="16" style="fill:#1C1A17">Tira</text><text class="rueda-txt" text-anchor="middle" font-size="14" y="30" style="fill:#1C1A17">otra vez</text></g>`;
    else h+=ICONOS[CATS[catCasilla(i)].k].replace('<svg ',`<svg x="${f2(n.x-19)}" y="${f2(n.y-19)}" width="38" height="38" `);
    if(esUva(i)){const [x,y]=premioXY(i);h+=`<circle cx="${f2(x)}" cy="${f2(y)}" r="21" fill="#1C1A17" stroke="#F5C518" stroke-width="4"/>`+[[-6.5,-5],[6.5,-5],[0,6]].map(q=>`<circle cx="${f2(x+q[0])}" cy="${f2(y+q[1])}" r="7" fill="url(#uvaG${catCasilla(i)})" stroke="#FBF6E9" stroke-width="1.6"/>`).join('')}}
  AGUJAS.forEach(g=>g.nodos.forEach(n=>{const d=nodo(n);h+=forma(n,`fill="${CATS[catCasilla(n)].c}" stroke="#1C1A17" stroke-width="4"`)+ICONOS[CATS[catCasilla(n)].k].replace('<svg ',`<svg x="${f2(d.x-15)}" y="${f2(d.y-15)}" width="30" height="30" `)}));
  h+=`<circle r="${TR1+6}" fill="url(#brillo)" pointer-events="none"/><circle r="${RC+7}" fill="#1C1A17"/>`+forma(CENTRO,`fill="#FBF6E9" stroke="#1C1A17" stroke-width="4"`)+'<text class="rueda-txt" text-anchor="middle" font-size="19" y="-3" style="fill:#1C1A17">Comodín</text><text class="rueda-txt" text-anchor="middle" font-size="19" y="18" style="fill:#1C1A17">y final</text>';
  $('tabBase').innerHTML=h}
function svgDado(n,s){s=s||52;const p=s*.27,pt={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[n]||[];
  return `<svg width="${s+8}" height="${s+12}" viewBox="${-s/2-4} ${-s/2-4} ${s+8} ${s+12}" aria-label="Dado: ${n}"><rect x="${-s/2}" y="${-s/2+5}" width="${s}" height="${s}" rx="${s*.2}" fill="rgba(0,0,0,.3)"/><rect x="${-s/2}" y="${-s/2}" width="${s}" height="${s}" rx="${s*.2}" fill="#FBF6E9" stroke="#1C1A17" stroke-width="3.5"/>`+
    pt.map(q=>`<circle cx="${q[0]*p}" cy="${q[1]*p}" r="${s*.095}" fill="#1C1A17"/>`).join('')+'</svg>'}
// Casillas a las que se llega con la tirada exacta, sin volver sobre los propios pasos.
// Con el racimo completo se puede parar en el centro aunque sobren pasos.
function destinos(pos,n,lleno){const out={};
  (function ir(v,pasos,cam){if(pasos==0){out[v]=cam;return}
    VEC[v].forEach(w=>{if(w==pos||cam.indexOf(w)>=0)return;const c2=cam.concat(w);
      if(w==CENTRO&&lleno&&pasos>1&&!out[w])out[w]=c2;
      ir(w,pasos-1,c2)})})(pos,n,[]);
  return Object.keys(out).map(k=>({n:+k,cam:out[k]}))}
function nombreCasilla(i,j){if(i==CENTRO)return completo(j)?'Centro · Pregunta final':'Centro · Comodín sin uva';if(esTira(i))return 'Tira otra vez';
  const c=catCasilla(i);return colCat(c)+(esUva(i)?' · Para ganar uva':' · Pregunta normal')}
// Dónde va cada ficha: las que comparten casilla se reparten dentro de ella sin tapar el centro. Lo usan el tablero 2D y el plató 3D.
function posFichas(){const por={};S.jug.forEach((j,i)=>{(por[j.pos]=por[j.pos]||[]).push(i)});const fichas=[];
  Object.keys(por).forEach(c=>{const l=por[c],n=l.length,nd=nodo(+c);
    l.forEach((i,k)=>{let x,y,r;
      if(+c==CENTRO){r=n==1?34:n==2?25:n<=4?23:n<=6?20:17;if(n==1){x=0;y=0}else{const q=P(n==2?26:n<=4?33:n<=6?41:45,-90+k*360/n);x=q[0];y=q[1]}}
      else{const an=+c<NC,ag=(nd.a||0)*Math.PI/180;let rad,tan;
        if(n==1){r=an?30:24;rad=0;tan=0}else if(n==2){r=an?22:17;rad=an?(k?22:-22):0;tan=an?0:(k?16:-16)}
        else{const filas=Math.ceil(n/2);r=an?(filas==2?17:filas==3?15:12.5):(filas==2?14:11);const pr=an?(filas==2?34:filas==3?30:25):(filas==2?22:15);rad=(Math.floor(k/2)-(filas-1)/2)*pr;tan=(k%2?1:-1)*(k==n-1&&n%2?0:r+.5)}
        x=nd.x+rad*Math.cos(ag)-tan*Math.sin(ag);y=nd.y+rad*Math.sin(ag)+tan*Math.cos(ag)}
      fichas.push({i,x,y,r})})});
  return fichas}
function pintarTableroDin(){let h='';const eligiendo=S.fase=='mover'&&!girando&&S.dest,yo=S.jug[S.turno];
  if(eligiendo)S.dest.forEach((d,k)=>h+=forma(d.n,`class="destino" data-d="${k}" role="button" tabindex="0" aria-label="Ir a ${nombreCasilla(d.n,yo)}" fill="${d.n==CENTRO||esTira(d.n)?'#1C1A17':'#fff'}" stroke="#fff" stroke-width="7" stroke-linejoin="round"`));
  const fichas=posFichas();
  fichas.sort((a,b)=>(a.i==S.turno)-(b.i==S.turno)).forEach(q=>{const act=q.i==S.turno,r=q.r+(act?2:0);
    h+=`<g class="ficha-t${act&&saltando?' salta':''}"><circle cx="${f2(q.x)}" cy="${f2(q.y+3)}" r="${r}" fill="rgba(0,0,0,.35)"/><circle cx="${f2(q.x)}" cy="${f2(q.y)}" r="${r}" fill="${act?'#1C1A17':'#FBF6E9'}" stroke="${act?'#FBF6E9':'#1C1A17'}" stroke-width="3"/><text class="rueda-txt" x="${f2(q.x)}" y="${f2(q.y+(inicial(S.jug[q.i]).length>1?r*.3:r*.36))}" text-anchor="middle" font-size="${inicial(S.jug[q.i]).length>1?r*.86:r+2}" style="fill:${act?'#FBF6E9':'#1C1A17'}">${inicial(S.jug[q.i])}</text></g>`});
  const g=$('tabDin');g.innerHTML=h;plato('fichas');
  // Preseleccionar un destino (pasar el ratón, enfocarlo o un primer toque) solo lo señala y dice qué hay: «Naranja · Deportes · Para ganar uva».
  // No suena el anuncio ni gasta el turno. Se va con un clic, con Intro o con un segundo toque.
  const rot=$('destRot');if(rot)rot.hidden=true;$('pieT').style.visibility='';if(!eligiendo)fx.pre=null;
  g.querySelectorAll('.destino').forEach(e=>{const k=+e.dataset.d,pre=()=>{if(fx.pre===k&&rot&&!rot.hidden)return;fx.pre=k;g.querySelectorAll('.destino').forEach(x=>x.classList.toggle('pre',x===e));const n=S.dest[k].n,c=catCasilla(n);
      if(rot){const [tt,qh]=c>=0?[esUva(n)?'Para ganar uva':'Pregunta normal',colCat(c)]:n==CENTRO?(completo(yo)?['Pregunta final','Centro']:['Comodín sin uva','Centro']):['Tira otra vez','Casilla blanca'];rot.className='destino-rot'+(c>=0&&esUva(n)?' con-uva':'');rot.innerHTML=`<b class="tit">${tt}</b><span>${c>=0?`<i style="background:${CATS[c].c}"></i>`:''}${qh}</span><small>Toca otra vez para ir</small>`;rot.hidden=false;$('pieT').style.visibility='hidden'}
      g.querySelectorAll('.ruta').forEach(x=>x.remove());S.dest[k].cam.slice(0,-1).forEach((p,m)=>{const nd=nodo(p),ci=document.createElementNS('http://www.w3.org/2000/svg','circle');ci.setAttribute('class','ruta');ci.setAttribute('cx',f2(nd.x));ci.setAttribute('cy',f2(nd.y));ci.setAttribute('r','13');ci.style.animationDelay=(m*.07)+'s';g.insertBefore(ci,g.firstChild)});
      plato('ruta',S.dest[k].cam)};
    e.addEventListener('pointerenter',ev=>{if(ev.pointerType=='mouse')pre()});e.addEventListener('focus',pre);
    e.addEventListener('click',()=>{if(fx.pre===k)mover(k);else pre()});e.addEventListener('keydown',ev=>{if(ev.key=='Enter'||ev.key==' '){ev.preventDefault();mover(k)}})});
  $('tDado').innerHTML=svgDado(S.dado||5);$('tabTirar').hidden=!(S.fase=='ruleta'&&!girando)}
let saltando=false;
function tirar(){if(girando||S.fase!='ruleta'||S.cfg.modo!='tablero')return;girando=true;Son.tocar();
  const j=S.jug[S.turno];
  const fin=n=>{girando=false;S.dado=n;S.dest=destinos(j.pos,n,completo(j));S.fase='mover';mostrar()};
  if(quieto()){Son.fx('dado1');lanzarDado().then(fin);return}
  $('pieT').textContent='Tirando…';$('tabTirar').hidden=true;Voz.di('dado');
  lanzarDado().then(fin)}
function mover(k){if(girando||S.fase!='mover'||!S.dest||!S.dest[k])return;girando=true;Son.tocar();fx.pre=null;
  const j=S.jug[S.turno],cam=S.dest[k].cam.slice();
  if(quieto()){j.pos=cam[cam.length-1];pintarTableroDin();Son.fx('llegar');setTimeout(llegar,250);return}
  $('pieT').innerHTML='&nbsp;';let n=0;
  saltando=true;const paso=()=>{j.pos=cam.shift();Son.fx('paso'+(1+n%3),{tono:1+n*.035});n++;pintarTableroDin();
    if(cam.length)setTimeout(paso,190);else{Son.fx('llegar',{cuando:.14});setTimeout(()=>{saltando=false;llegar()},650)}};paso()}
function llegar(){girando=false;S.dest=null;S.aviso='';const j=S.jug[S.turno],p=j.pos;
  if(esTira(p)){S.aviso='tira';S.fase='ruleta';Son.fx('turno');Voz.di('tira');aviso('¡Tira otra vez!',{cl:'turno',dur:1000});mostrar();return}
  if(p==CENTRO){if(completo(j)){S.elige='final';S.fase='elige';mostrar()}else comodin('centro');return}
  S.cat=catCasilla(p);
  if(esUva(p)&&j.u[S.cat]>=S.cfg.meta&&!completo(j)){comodin('grande');return}
  preguntar(S.cat,false,esUva(p)?'casilla de uva':'casilla ordinaria')}
$('tabTirar').onclick=tirar;

/* ---------- Preguntas ---------- */
function sacarPregunta(c){const k=CATS[c].k,lista=Q[k]||[];if(!lista.length)return null;
  let u=usadas[k]||[];if(u.length>=lista.length)u=[];
  const libres=[];for(let i=0;i<lista.length;i++)if(u.indexOf(i)<0)libres.push(i);
  const idx=libres[Math.floor(Math.random()*libres.length)];u.push(idx);usadas[k]=u;guardarUsadas();return idx}
function barajar(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// ¿Esta pregunta puede dar la partida? En el tablero, la final del centro; en la ruleta, la de la uva que falta.
function esDecisiva(q){const j=S.jug[S.turno];return S.cfg.modo=='tablero'?!!q.final:!!(q.uva&&j.u[q.c]<S.cfg.meta&&total(j)==objetivo()-1)}
function preguntar(c,final,origen){const idx=sacarPregunta(c);
  if(idx===null){S.fase='ruleta';mostrar();$('pie').textContent='No hay preguntas cargadas de esta categoría. Gira otra vez.';return}
  const q=S.q={id:(S.qn=(S.qn||0)+1),origen:origen||'tirada',c,idx,orden:barajar([0,1,2,3]),resp:null,fin:0,uva:S.cfg.modo!='tablero'||esUva(S.jug[S.turno].pos),final:!!final,t0:0,g0:0,listo:0};
  q.dec=esDecisiva(q)?1:0;S.fase='pregunta';S.cat=c;plato('color',CATS[c].c);plato('pregunta',q);
  if(quieto()){anunciar(q);mostrar();return}
  // primero la presentación (categoría o pregunta decisiva); la carta no aparece hasta que termina
  girando=true;fx.sinMusica=false;Son.musica(null,{fundido:.35});guardar();$('vElige').hidden=true;$('vElige').innerHTML='';colaAvisos.length=0;$('avisos').innerHTML='';
  presentar(q).then(()=>{girando=false;if(S.q===q&&S.fase=='pregunta')mostrar()})}
/* La pregunta pasa por tres momentos:
   1) entrada: aparece el enunciado y las respuestas van saliendo de una en una; el reloj no corre hasta que están las cuatro;
   2) suspense: al tocar una respuesta queda marcada y hay un redoble antes de saber si es buena;
   3) resultado: se descubre la correcta, con su secuencia de acierto o de fallo. */
function pintarPregunta(){const q=S.q,c=CATS[q.c],d=Q[c.k][q.idx],j=S.jug[S.turno],res=S.fase=='resultado',susp=res&&revelando,hecho=res&&!revelando;
  const posBuena=q.orden.indexOf(0),acierto=hecho&&acertada(q),nueva=!res&&!q.listo&&!quieto();
  clearTimeout(fx.tmRev);
  let h=`<div class="carta${nueva?' entra':''}${susp?' susp':''}${q.dec?' dec':''}${hecho&&fx.res=='ko'?' tiembla':''}${hecho&&fx.res=='ok'?' brilla':''}"><div class="banda" style="background:${c.b};color:${c.t}"><span class="banda-cat">${icoCat(q.c)}<span><small>${c.col}</small>${c.n}</span></span>${q.dec?'<span class="uva-aviso">Pregunta decisiva</span>':S.cfg.modo=='tablero'&&q.uva?'<span class="uva-aviso">Casilla de uva</span>':''}${S.cfg.tiempo&&!hecho?`<span class="reloj${susp?' parado':''}"><svg viewBox="0 0 58 58"><circle class="pista" cx="29" cy="29" r="24"/><circle class="arco" id="arco" cx="29" cy="29" r="24"${susp?` style="stroke-dashoffset:${fx.arco||0}"`:''}/></svg><b class="tit" id="reloj">${susp?fx.seg:nueva?S.cfg.tiempo:''}</b></span>`:''}</div>
   <div class="preg${d[0].length>95?' larga':''}">${esc(d[0])}</div><div class="resps">`;
  q.orden.forEach((o,p)=>{let cl='resp';if(hecho){if(p===posBuena)cl+=' ok';else if(p===q.resp)cl+=' ko';else cl+=' apag'}else if(susp)cl+=p===q.resp?' eleg':' apag';else if(nueva)cl+=' oculta';
    h+=`<button class="${cl}" data-p="${p}" ${hecho||susp||nueva?'disabled':''}><i>${hecho&&p===posBuena?'✓':hecho&&p===q.resp?'✕':'ABCD'[p]}</i>${esc(d[1+o])}</button>`});
  h+='</div>';
  if(hecho){let t;const bien=q.forzado=='bien'?'<b>Dada por buena.</b>':'<b>¡Correcto!</b>';
    if(acierto&&q.fin_partida)t=`${bien} ${esc(j.n)} gana la partida.`;
    else if(acierto){t=q.gano?`${bien} ${esc(j.n)} se lleva la uva ${c.uva}.`:bien;
      if(S.cfg.modo=='tablero'&&q.gano&&completo(j))t+=' Racimo completo: ahora, al centro.';
      t+=sigueJugando()?(S.cfg.modo=='tablero'?' Vuelve a tirar.':' Vuelve a girar.'):(S.cfg.seguir==1&&S.racha>=MAX_RACHA?' Tres aciertos seguidos: pasa el turno.':'')}
    else t=(q.forzado=='mal'?'<b>Acierto anulado.</b>':(q.resp===-1?'<b>Se acabó el tiempo.</b>':'<b>Fallo.</b>')+` La respuesta correcta era «${esc(d[1])}».`)+(q.final?' Tendrá que salir del centro y volver a entrar.':' Pasa el turno.');
    h+=`<div class="veredicto"><p>${t}</p><button class="boton" id="sigue">${q.fin_partida?'¡A las campanadas!':'Continuar'}</button></div>
     <div class="disputa"><button id="disputa">¿No estáis de acuerdo? ${acierto?'Anular este acierto':'Darla por buena'}</button></div>`}
  else h+='<div class="veredicto hueco" aria-hidden="true"><p>&nbsp;</p><button class="boton" tabindex="-1" disabled>Continuar</button></div><div class="disputa hueco" aria-hidden="true"><button tabindex="-1" disabled>&nbsp;</button></div>';
  h+='</div>';$('vPregunta').innerHTML=h;fx.res='';
  if(hecho){$('sigue').onclick=avanzar;
    $('disputa').onclick=()=>{Son.tocar();Voz.calla();clearTimeout(fx.tmMus);q.forzado=acertada(q)?'mal':'bien';aplicar(q.forzado=='bien');marcarUva();fx.oculta=null;colaAvisos.length=0;
      const vuela=fx.uva&&!quieto();if(vuela)fx.oculta={j:S.turno,c:q.c};Son.fx('selec');Voz.di('disputa');mostrar();
      if(fx.uva){const b=document.querySelector('#vPregunta .resp.ok');if(vuela&&b)vuelaUva(b,fx.uva.j,fx.uva.s,q.c);else{fx.oculta=null;fx.uva.hasta=Date.now()+900;pintarMarcador()}}};
    return}
  if(susp)return;
  const bs=$('vPregunta').querySelectorAll('.resp');bs.forEach(b=>b.onclick=()=>responder(+b.dataset.p));
  const empieza=()=>{q.listo=1;q.t0=Date.now();q.fin=S.cfg.tiempo?Date.now()+S.cfg.tiempo*1000:0};
  if(nueva){Son.fx('barrido',{vol:.7});const t0=Math.round(380*ritmo()),paso=Math.round(95*ritmo());
    bs.forEach((b,p)=>setTimeout(()=>{if(S.q!==q||S.fase!='pregunta'||q.listo)return;b.classList.remove('oculta');Son.fx('resp'+(p+1))},t0+p*paso));
    fx.tmRev=setTimeout(()=>{if(S.q!==q||S.fase!='pregunta'||q.listo)return;bs.forEach(b=>{b.disabled=false;b.classList.remove('oculta')});
      const ya=()=>{if(S.q!==q||S.fase!='pregunta'||q.fin)return;const e=$('saltaLec');if(e)e.remove();empieza();guardar();arrancarReloj()};
      if(!leerPregunta(q,d,ya)){empieza();guardar();arrancarReloj()}},t0+4*paso+200);return}
  if(!q.listo){empieza();q.g0=Date.now()}
  arrancarReloj()}
/* Lectura opcional (Sonido y espectáculo → «Leer las preguntas»). La hace la voz del propio dispositivo, no la del presentador.
   Mientras lee se puede contestar; el tiempo empieza al acabar la lectura o al pulsar «Saltar lectura». Si la voz no arranca, se sigue al momento. */
let lecEnCurso=0;
function callarLectura(){lecEnCurso++;try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}
function leerPregunta(q,d,alAcabar){try{const sy=window.speechSynthesis;if(!X.lectura||X.mudo||!sy||!window.SpeechSynthesisUtterance)return false;
    const vs=sy.getVoices(),v=vs.find(v=>/^es(-|_)ES/i.test(v.lang))||vs.find(v=>/^es/i.test(v.lang));
    const txt=d[0]+'. '+q.orden.map((o,p)=>'ABCD'[p]+': '+d[1+o]).join('. ')+'.',u=new SpeechSynthesisUtterance(txt),mia=++lecEnCurso;u.lang='es-ES';u.rate=1.08;if(v)u.voice=v;
    let hecho=false;const fin=()=>{if(hecho)return;hecho=true;clearTimeout(tm1);clearTimeout(tm2);if(mia===lecEnCurso)alAcabar()};
    q.listo=1;q.t0=Date.now();q.g0=0;q.fin=0;   // se puede contestar ya; el reloj espera
    const b=document.createElement('button');b.id='saltaLec';b.className='boton sec salta-lec';b.textContent='Saltar lectura';b.onclick=()=>{callarLectura();hecho=true;clearTimeout(tm1);clearTimeout(tm2);alAcabar()};$('vPregunta').appendChild(b);
    let empezo=false;u.onstart=()=>{empezo=true};u.onend=fin;u.onerror=fin;
    const tm1=setTimeout(()=>{if(!empezo)fin()},1800),tm2=setTimeout(fin,txt.length*95+4000);sy.cancel();sy.speak(u);Son.agachar(.4,Math.min(20,txt.length*.07));return true}catch(e){return false}}
// El reloj: ámbar a falta de 10 segundos, rojo a falta de 5 y latido en los 3 últimos. La música de suspense va clavada a esos segundos.
function arrancarReloj(){const q=S.q,T=S.cfg.tiempo;clearInterval(reloj);musicaPregunta();if(!T||!q.fin)return;
  let ult=-1;const tic=()=>{const ms=Math.max(0,q.fin-Date.now()),s=Math.ceil(ms/1000),e=$('reloj');if(!e)return;const cl=e.parentNode.classList;
    e.textContent=s;fx.seg=s;fx.arco=(150.8*(1-ms/(T*1000))).toFixed(1);cl.toggle('ambar',s<=10&&s>5);cl.toggle('prisa',s<=5);cl.toggle('pulso',s<=3);$('arco').style.strokeDashoffset=fx.arco;
    if(s!==ult){if(s<=5&&s>0){if(s==5){if(S.q.dec)Son.musica('decisiva',{vol:.55});else Son.musica('urgencia',{fundido:.35,entrada:.1})}Son.fx('tic3',{vol:.5+.07*(5-s)})}if(s==8)Voz.di('prisa');$('juego').classList.toggle('apuro',s<=3&&s>0);plato('apuro',s);ult=s}
    if(s<=0)responder(-1)};tic();reloj=setInterval(tic,100)}
function musicaPregunta(){const q=S.q,T=S.cfg.tiempo;
  if(q.dec){Son.musica('decisiva',{fundido:.3});return}
  Son.musica('pregunta',{fundido:.3,entrada:.4})}
const sigueJugando=()=>S.cfg.seguir==2||(S.cfg.seguir==1&&S.racha<MAX_RACHA);
function responder(p){const q=S.q;if(S.fase!='pregunta'||!q||q.resp!==null||!q.listo)return;
  if(p>=0&&Date.now()-(q.g0||0)<400)return; // evita que un doble toque en la pantalla anterior responda sin querer
  clearInterval(reloj);clearTimeout(fx.tmRev);callarLectura();Son.tocar();$('juego').classList.remove('apuro');
  const j=S.jug[S.turno];q.resp=p;q.rachaAntes=S.racha;q.seg0=j.seg||0;q.ms=p>=0?Date.now()-q.t0:null;q.lid0=lideres();
  // Elegir no es revelar: aquí solo se apunta la opción. El marcador, la leyenda, las rachas, los atriles y la corona no cambian hasta revelar().
  q.apl=0;S.fase='resultado';Son.musica(null,{fundido:.12});
  if(p<0||quieto()){revelar();return}
  // suspense: la respuesta elegida queda marcada y hay un redoble antes de descubrir si es buena (más largo si se juega la partida)
  const ms=q.dec?1950:Math.round(Math.max(520,760*ritmo()));if(q.dec){plato('suspense');Son.fx('latido',{vol:1,cuando:.15,espera:1});Son.fx('latido',{vol:1,cuando:1.0,espera:1})}
  revelando=true;girando=true;fx.uva=null;fx.oculta=null;mostrar();
  Son.fx('elegir');fx.susp=Son.fx(q.dec?'suspense_largo':'suspense',{vol:q.dec?.8:.7});
  if(q.dec)setTimeout(()=>{if(S.q===q&&fx.susp)fx.susp.parar(.12)},ms-330);
  setTimeout(()=>{if(S.q!==q)return;if(fx.susp&&!q.dec&&ritmo()<1)fx.susp.parar(.05);revelar()},ms)}
function aplicarUnaVez(q){if(q.apl)return;q.apl=1;aplicar(acertada(q));marcarUva()}
function revelar(){const q=S.q;revelando=false;girando=false;if(!q||S.fase!='resultado')return;aplicarUnaVez(q);
  const ok=acertada(q);fx.res=ok?'ok':'ko';if(fx.uva&&!quieto())fx.oculta={j:S.turno,c:q.c};mostrar();secuenciaResultado(ok)}
// Lo que pasa al descubrirse la respuesta: sintonía, público, confeti, la uva que vuela y, si toca, racha o nuevo líder.
function secuenciaResultado(ok){const q=S.q,gana=!!q.fin_partida,b=document.querySelector('#vPregunta .resp.ok');
  const ohh=()=>{if(X.publico&&Math.random()<.75)Son.fx(Math.random()<.5?'ohh':'ohh2',{bus:'ambiente',cuando:.3})};
  if(q.resp===-1){Son.fx('tiempo');ohh();Voz.di('tiempo',{espera:.3})}
  else if(ok){Son.fx(q.gano||gana?'acierto_uva':'acierto');if(q.gano||gana)Son.fx(gana?'ovacion':'aplauso_corto',{bus:'ambiente',cuando:.35})}
  else{const f=Son.fx('fallo',{vol:.34,tono:.94});if(f)setTimeout(()=>f.parar(.4),480);ohh()}
  plato('resultado',ok,!!q.gano,gana);
  if(ok&&!quieto()&&b){const r=b.getBoundingClientRect();estallido(r.left+r.width/2,r.top+r.height/2,[CATS[q.c].c,'#FBF6E9','#F5C518'],Math.round((gana?90:46)*calidad()),gana?12:9)}
  if(fx.uva){if(quieto()||!b){fx.oculta=null;fx.uva.hasta=Date.now()+900;pintarMarcador()}else vuelaUva(b,fx.uva.j,fx.uva.s,q.c)}
  const dicho=momentos(ok);
  if(gana)Voz.di('ultima',{forzar:1,espera:.45});   // la última uva tiene su propia frase; al ganador se le proclama al confirmar
  else if(!dicho&&q.resp!==-1){if(ok)Voz.nombre('bien',S.jug[S.turno],{p:.3,espera:.3})||Voz.di(q.gano?'uva':'acierto',{espera:.3});else Voz.di(q.dec?'fallo_decisiva':'fallo',{espera:.55,forzar:q.dec?1:0})}
  if(!gana){const modo=S.cfg.modo=='tablero'?'tablero':'ruleta';clearTimeout(fx.tmMus);
    fx.tmMus=setTimeout(()=>{if(S.q===q&&S.fase=='resultado')Son.musica(modo,{fundido:.3,entrada:1.8,vol:.65})},q.dec?3400:2500)}}
// Momentos especiales tras un acierto: racha, nuevo líder, a una uva de ganar o categoría completa.
// Se funden en UNA banda sobre la fila del jugador en el marcador y UNA intervención de voz. Devuelve true si el presentador ya tiene frase.
function momentos(ok){const q=S.q,j=S.jug[S.turno];if(!ok||q.fin_partida)return false;
  const n=j.seg||0,R={2:'¡En racha!',3:'¡Imparable!',5:'¡Menudo fenómeno!',8:'¡Leyenda de Nochevieja!'},tab=S.cfg.modo=='tablero',racha=R[n]?n:0,sg=n>=2?` · ${n} seguidas`:'';
  let casi=false,lider=false,catc=false;
  if(q.gano){casi=!tab&&total(j)==objetivo()-1;const lid=lideres();lider=S.jug.length>1&&total(j)>1&&lid.length==1&&lid[0]==S.turno&&!(q.lid0&&q.lid0.length==1&&q.lid0[0]==S.turno);
    catc=S.cfg.meta==2&&j.u[q.c]==2&&!(tab&&completo(j))}
  if(!racha&&!casi&&!lider&&!catc)return false;
  let t,o;const falta=casi?opcionesComodin(j)[0]:-1;
  if(casi)o={cl:'casi',sfx:'lider',alSonar:()=>Voz.nombre('falta',j,{forzar:1,espera:.15})||Voz.di('casi',{forzar:1,espera:.15}),dur:2600},t=`A ${esc(j.n)} solo le falta una uva${falta>=0?' · '+CATS[falta].col:''}`;
  else if(lider&&(S.hist||[]).some(h=>Math.max.apply(null,h.tot)-h.tot[S.turno]>=2))o={cl:'lider',sfx:'lider',voz:'remontada',dur:2400},t=`¡Qué remontada! ${esc(j.n)} se pone en cabeza`;   // llegó a ir dos uvas o más por detrás
  else if(lider&&n>=2)o={cl:'lider',sfx:'lider',alSonar:()=>Voz.nombre('cabeza',j,{forzar:1,espera:.15})||Voz.di('lider_racha',{forzar:1,espera:.15}),dur:2300},t=`${esc(j.n)} se pone en cabeza${sg}`;
  else if(lider)o={cl:'lider',sfx:'lider',alSonar:()=>Voz.nombre('cabeza',j,{forzar:1,espera:.15})||Voz.di('lider',{forzar:1,espera:.15}),dur:2200},t=`${esc(j.n)} se pone en cabeza`;
  else if(racha)o={cl:'racha r'+n,sfx:'racha'+n,alSonar:()=>(n==2&&Voz.nombre('racha',j,{forzar:1,espera:.15}))||(n==3&&Voz.nombre('tres',j,{forzar:1,espera:.15}))||Voz.di(n==3?'tres_seg':n==5?'cinco_seg':'racha'+n,{forzar:1,espera:.15}),dur:n>=5?2400:1900},t=`${R[n]} ${n} seguidas`;
  else o={cl:'catc',color:CATS[q.c].c,sfx:'destello',voz:'cat_completa',dur:1800},t=`Completa ${CATS[q.c].col} · ${CATS[q.c].n}`;
  o.fila=S.turno;if(lider)plato('lider',S.turno);
  setTimeout(()=>{if(S.q===q&&S.fase=='resultado')aviso(t,o)},quieto()?0:q.gano?1050:450);return true}
// Si la respuesta acaba de dar una uva, se anota cuál es para que vuele hasta el racimo del jugador.
function marcarUva(){const q=S.q;fx.uva=q&&q.gano?{j:S.turno,s:q.c*S.cfg.meta+S.jug[S.turno].u[q.c]-1,hasta:0}:null}
// ¿Cuenta como acertada? Lo que respondió, salvo que en la mesa se haya decidido lo contrario.
const acertada=q=>q.forzado?q.forzado=='bien':q.resp===q.orden.indexOf(0);
// Deshace el efecto que tuviera la respuesta y aplica el resultado indicado (uva, racha y final de partida).
function aplicar(bien){const q=S.q,j=S.jug[S.turno];
  if(q.gano){j.u[q.c]=Math.max(0,j.u[q.c]-1);q.gano=0}q.fin_partida=0;
  if(bien){S.racha=(q.rachaAntes||0)+1;j.seg=(q.seg0||0)+1;if(q.uva&&j.u[q.c]<S.cfg.meta){j.u[q.c]++;q.gano=1}
    if(S.cfg.modo=='tablero'?q.final:total(j)>=objetivo())q.fin_partida=1}
  else{S.racha=0;j.seg=0}}
function avanzar(){const q=S.q,acierto=acertada(q),j=S.jug[S.turno];Son.tocar();clearTimeout(fx.tmMus);anotar(q);fx.uva=null;fx.oculta=null;colaAvisos.length=0;
  if(q.fin_partida){S.repe={c:q.c,t:Q[CATS[q.c].k][q.idx].slice(),orden:q.orden.slice(),resp:q.resp,j:S.turno,u:j.u.slice(),gano:q.gano?1:0};S.ganador=S.turno;S.celebrado=0;S.fase='fin';S.q=null;mostrar();return}
  if(S.cfg.modo!='tablero'){const g=S.jug.findIndex(completo);if(g>=0){S.ganador=g;S.celebrado=0;S.fase='fin';S.q=null;mostrar();return}}
  const sigue=()=>{S.aviso='';const cambia=!(acierto&&sigueJugando());if(cambia){S.turno=(S.turno+1)%S.jug.length;S.racha=0}S.q=null;S.fase='ruleta';mostrar();if(cambia)cambioTurno();else Son.fx('clic1')};
  if(S.cfg.modo=='tablero'&&acierto&&q.gano&&completo(j)&&!quieto()){girando=true;racimoCompleto(j).then(()=>{girando=false;sigue()})}else sigue()}
function cambioTurno(){const j=S.jug[S.turno];Son.fx('turno');Voz.nombre(Math.random()<.5?'turno':'toca',j,{forzar:1,espera:.25})||Voz.di('turno',{forzar:1,espera:.2});plato('turno',S.turno);   // siempre se dice a quién le toca
  const e=document.querySelector('#marcador .jug.activo');if(e&&!quieto())e.classList.add('entra-turno')}

/* ---------- Final ---------- */

/* ---------- Menú ---------- */
let corrigiendo=false;
function abrir(h){ // con una pregunta abierta, el reloj y la música de suspense se paran mientras el menú está a la vista
  const ya=!$('modal').hidden,sc=ya?$('hoja').scrollTop:0;
  if(!ya&&S.fase=='pregunta'&&S.q&&S.q.listo&&S.q.resto==null){clearInterval(reloj);if(!S.q.fin){callarLectura();const e=$('saltaLec');if(e)e.remove();S.q.fin=S.cfg.tiempo?Date.now()+S.cfg.tiempo*1000:0}Voz.calla();if(S.cfg.tiempo)S.q.resto=S.q.fin-Date.now();fx.pausa=1;Son.musica(null,{fundido:.2})}
  $('hoja').innerHTML=h;$('modal').hidden=false;$('hoja').scrollTop=sc}
function cerrar(){if($('modal').hidden)return;const foco=document.activeElement;if(foco&&$('modal').contains(foco))foco.blur();$('modal').hidden=true;
  const pausa=S.fase=='pregunta'&&S.q&&(S.q.resto!=null||fx.pausa);if(S.q&&S.q.resto!=null){S.q.fin=Date.now()+S.q.resto;delete S.q.resto}fx.pausa=0;
  if(corrigiendo){corrigiendo=false;trasCorregir()}else if(pausa)mostrar()}
// Tras corregir el marcador a mano, se recalcula lo que dependía de las uvas.
function trasCorregir(){const j=S.jug[S.turno],tab=S.cfg.modo=='tablero';if(!j){mostrar();return}
  if(tab){
    if(S.q&&S.q.final&&!completo(j)){S.q.final=false;S.q.fin_partida=0}
    if(S.fase=='mover')S.dest=destinos(j.pos,S.dado,completo(j));
    if(S.fase=='elige'){if(j.pos==CENTRO)S.elige=completo(j)?'final':'centro';
      else if(completo(j)||j.u[S.cat]<S.cfg.meta){preguntar(S.cat);return}}
  }else if(S.fase!='pregunta'){
    const g=completo(j)?S.turno:S.jug.findIndex(completo);
    if(g>=0){clearInterval(reloj);S.ganador=g;S.celebrado=0;S.fase='fin';S.q=null}
    else{if(S.q)S.q.fin_partida=0;if(S.fase=='elige'&&j.u[S.cat]<S.cfg.meta){preguntar(S.cat);return}}}
  mostrar()}
$('modal').addEventListener('click',e=>{if(e.target.id=='modal')cerrar()});
$('btnMenu').onclick=()=>{if(girando||(S.fase=='pregunta'&&S.q&&!S.q.listo))return;Son.fx('clic1');menu()};
function menu(){abrir(`<h2>Menú</h2><div class="lista"><button id="mReglas">Cómo se juega</button><button id="mCats">Las seis categorías</button>${S.fase=='ruleta'&&!quieto()?'<button id="mPres">Repetir la presentación</button>':''}<button id="mCorr">Corregir el marcador</button>
  <button id="mAV">Sonido y espectáculo</button><button id="mPalm">Palmarés</button><button id="mSon">${X.mudo?'Activar el sonido':'Silenciar'}</button><button id="mFin" class="rojo">Terminar esta partida</button></div><button class="boton cerrar" id="mCerrar">Volver al juego</button>`);
  $('mCerrar').onclick=cerrar;$('mReglas').onclick=reglas;$('mCats').onclick=()=>conocerCategorias();if($('mPres'))$('mPres').onclick=()=>{cerrar();girando=true;fx.sinMusica=true;fx.previo=1;$('juego').classList.add('previo');presentacion(false).then(()=>{girando=false;fx.sinMusica=false;fx.previo=0;$('juego').classList.remove('previo');mostrar()})};$('mCorr').onclick=corregir;$('mAV').onclick=()=>ajustesAV(menu);$('mPalm').onclick=palmares;
  $('mSon').onclick=()=>{silenciar();menu()};
  $('mFin').onclick=()=>{abrir(`<h2>¿Terminar la partida?</h2><p>Se borra el marcador y volvéis a la pantalla de inicio.</p><br><div class="lista"><button id="siFin" class="rojo">Sí, terminar</button><button id="noFin">No, seguir jugando</button></div>`);
    $('siFin').onclick=()=>{corrigiendo=false;fx.pausa=0;$('modal').hidden=true;clearInterval(reloj);borrarGuardada();pant='ajustes';S.fase='inicio';S.q=null;S.jug=[];mostrar()};$('noFin').onclick=cerrar}}
function reglas(){const m=S.cfg.meta,tab=S.cfg.modo=='tablero',sig=S.cfg.seguir==2?' (mientras sigas acertando)':S.cfg.seguir==1?' (como mucho, 3 aciertos seguidos)':'',falla=`Si fallas${S.cfg.tiempo?' o se acaba el tiempo':''}, pasa el turno.`;
  abrir(`<h2>Cómo se juega</h2><ul>`+(tab?`
  <li>Todas las fichas salen del centro. En tu turno tiras el dado y tocas la casilla iluminada a la que quieres ir.</li>
  <li>Respondes una pregunta de la categoría de la casilla. ${S.cfg.seguir?'Si aciertas, vuelves a tirar'+sig+'. ':''}${falla}</li>
  <li>Las uvas solo se ganan acertando en las seis casillas grandes. Si ya tienes ${m==2?'las dos uvas':'la uva'} de esa casilla, es comodín: eliges categoría.</li>
  <li>Las casillas blancas con un dado son «tira otra vez». El centro, antes de completar el racimo, es comodín sin uva.</li>
  <li>Con el racimo completo hay que volver al centro (no hace falta la tirada exacta). Allí los demás eligen la categoría de tu pregunta final: si aciertas, ganas; si fallas, sales y vuelves a entrar.</li>`:`
  <li>En tu turno, toca «Girar». La ruleta decide la categoría de tu pregunta.</li>
  <li>Si aciertas, ganas una uva del color de esa categoría${S.cfg.seguir?' y vuelves a girar'+sig:''}. ${falla}</li>
  <li>Si sale una categoría en la que ya tienes ${m==2?'las dos uvas':'la uva'}, es comodín: eliges tú la categoría.</li>`)+`
`+(tab?'':`
  <li>Gana quien complete antes su racimo: ${m==2?'12 uvas, dos':'6 uvas, una'} de cada categoría.</li>`)+`
  <li>Si hay discusión con una respuesta, debajo del resultado podéis anular el acierto o darla por buena. En el menú también se puede corregir el marcador a mano.</li></ul><button class="boton cerrar" id="mCerrar">Entendido</button>`);$('mCerrar').onclick=cerrar}
function corregir(){let h='<h2>Corregir el marcador</h2><p>Toca un número para cambiar las uvas de esa categoría.</p><br><table class="corr"><tr><th></th>'+CATS.map(c=>`<th style="color:${c.c};filter:brightness(.72)">${c.l.join('<br>')}</th>`).join('')+'</tr>';
  S.jug.forEach((j,i)=>{h+=`<tr><td>${esc(j.n)}</td>`+CATS.map((c,k)=>`<td><button data-j="${i}" data-c="${k}" style="background:${j.u[k]?c.c:'transparent'}">${j.u[k]}</button></td>`).join('')+'</tr>'});
  abrir(h+'</table><button class="boton cerrar" id="mCerrar">Hecho</button>');corrigiendo=true;
  $('hoja').querySelectorAll('.corr button').forEach(b=>b.onclick=()=>{const j=S.jug[+b.dataset.j],k=+b.dataset.c;j.u[k]=(j.u[k]+1)%(S.cfg.meta+1);pintarMarcador();guardar();corregir()});
  $('mCerrar').onclick=cerrar}

/* ---------- Arranque ---------- */
function arrancar(d){leerUsadas();leerX();aplicarX();
  if(d&&d.fase)reanudar(d);else leerAjustes();
  pintarDefs();$('logoIni').innerHTML=racimo([2,2,2,2,2,2],8,false,2);$('telonLogo').innerHTML=racimo([2,2,2,2,2,2],15,false,2);pintarRuleta();pintarTableroBase();mostrar();
  // lo primero que va a sonar se descarga ya; el resto, cuando se elige la partida
  Son.precargar(['sfx/entrar'].concat(Son.versiones('tema').map(a=>'musica/'+a).slice(0,1),['sfx/selec','sfx/clic1','sfx/clic2','sfx/atras'])).then(()=>Voz.prepara(['bienvenida','config']))}
