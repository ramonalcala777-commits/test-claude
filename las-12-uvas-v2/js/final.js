"use strict";
/* Las 12 uvas · Final de Nochevieja.
   Secuencia (unos 25 s, se puede saltar): noche sobre la ciudad, doce campanadas con una uva por campanada,
   «¡Feliz año!» con fuegos artificiales y, después, trofeo, podio, clasificación y premios. */
// Año que se celebra: de julio a diciembre, el que viene; de enero a junio, el que acaba de empezar.
function anioFiesta(){const d=new Date();return d.getMonth()>=6?d.getFullYear()+1:d.getFullYear()}
function cieloSvg(){let h='<svg class="cielo" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="gNoche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050B1E"/><stop offset=".62" stop-color="#0B2238"/><stop offset="1" stop-color="#114B3C"/></linearGradient></defs><rect width="1200" height="700" fill="url(#gNoche)"/>';
  let s=7;const azar=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let i=0;i<90;i++)h+=`<circle class="estrella" cx="${(azar()*1200).toFixed(0)}" cy="${(azar()*430).toFixed(0)}" r="${(.7+azar()*1.5).toFixed(1)}" fill="#FBF6E9" style="animation-delay:${(-azar()*4).toFixed(2)}s"/>`;
  // ciudad inventada: bloques de alturas distintas con ventanas encendidas y una torre con reloj a las doce
  let x=0,edif='',vent='';while(x<1200){const w=46+azar()*70,al=70+azar()*150,y=700-al;edif+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(w+1).toFixed(0)}" height="${al.toFixed(0)}"/>`;
    for(let vy=y+14;vy<686;vy+=20)for(let vx=x+9;vx<x+w-10;vx+=16)if(azar()<.3)vent+=`<rect class="${azar()<.25?'ventana parp':'ventana'}" x="${vx.toFixed(0)}" y="${vy.toFixed(0)}" width="7" height="9" style="animation-delay:${(-azar()*6).toFixed(1)}s"/>`;x+=w}
  h+=`<g fill="#06131F">${edif}</g><g fill="#F5C518" opacity=".8">${vent}</g>`;
  h+='<g transform="translate(250 0)"><path d="M-46 700V400h92v300z" fill="#081826"/><path d="M-54 400h108l-14-26h-80z" fill="#0C2233"/><path d="M-30 374V330h60v44z" fill="#081826"/><path d="M-36 330h72L0 262z" fill="#0C2233"/><path d="M0 262v-36" stroke="#F5C518" stroke-width="4"/><circle class="bola-torre" cx="0" cy="222" r="10" fill="#F5C518"/><circle cx="0" cy="452" r="34" fill="#FBF6E9" stroke="#F5C518" stroke-width="5"/><path d="M0 452V428M0 452V434" stroke="#1C1A17" stroke-width="4.5" stroke-linecap="round"/><circle cx="0" cy="452" r="4" fill="#1C1A17"/></g>';
  return h+'</svg>'}
const trofeoSvg=()=>'<svg viewBox="0 0 120 130" aria-hidden="true"><path d="M30 14h60v30a30 30 0 0 1-60 0z" fill="#F5C518" stroke="#1C1A17" stroke-width="5" stroke-linejoin="round"/><path d="M30 22H12c0 22 8 32 22 34M90 22h18c0 22-8 32-22 34" fill="none" stroke="#1C1A17" stroke-width="5" stroke-linecap="round"/><path d="M52 72h16v20H52z" fill="#F5C518" stroke="#1C1A17" stroke-width="5"/><path d="M34 92h52v14H34zM26 106h68v16H26z" fill="#FBF6E9" stroke="#1C1A17" stroke-width="5" stroke-linejoin="round"/><path d="M46 24c0 16 3 24 8 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/></svg>';
const MEDALLA=['#F5C518','#C9CED6','#CD8B4E'];

function pintarFin(){const g=S.jug[S.ganador],N=objetivo(),m=S.cfg.meta,anio=anioFiesta();
  const orden=S.jug.map((j,i)=>({j,i})).sort((a,b)=>(b.i==S.ganador)-(a.i==S.ganador)||total(b.j)-total(a.j));
  const parcial=k=>{const u=[0,0,0,0,0,0];for(let s=0;s<k;s++)u[Math.floor(s/m)]++;return u};
  const uvas=j=>total(j)+(total(j)==1?' uva':' uvas'),pr=premios(),resu=resumenPartida(),p3=orden.slice(0,3),resto=orden.slice(3);
  if(!S.celebrado)apuntarPartida({f:Date.now(),g:g.n,modo:S.cfg.modo,meta:m,jug:S.jug.map(j=>({n:j.n,u:total(j)})),np:S.nPreg||0,min:S.t0?Math.max(1,Math.round((Date.now()-S.t0)/60000)):0});
  const hoy=victorias(Date.now()-14*3600e3),marcador=hoy.reduce((a,x)=>a+x.v,0)>1?`<p class="fin-hoy">Victorias de hoy: ${hoy.map(x=>`<b>${esc(x.n)}</b> ${x.v}`).join(' · ')}</p>`:'';
  const cajon=(o,k)=>`<div class="cajon c${k+1}" style="animation-delay:${(.25+[.5,.25,.75][k]).toFixed(2)}s"><span class="medalla" style="background:${MEDALLA[k]}">${k+1}</span><b>${esc(o.j.n)}</b>${racimo(o.j.u,m==2?5:7,false,m)}<small>${uvas(o.j)}</small><i class="peana"></i></div>`;
  $('finCont').className='final2';
  $('finCont').innerHTML=`<div class="noche">${cieloSvg()}</div>
   <section class="fin-acto" id="finActo"><p class="fin-ante tit" id="finAnte"></p>
     <div class="fin-reloj" id="finReloj">${relojSvg()}<div class="fin-rac" id="finRac"></div><div class="fin-num tit" id="finNum"></div></div></section>
   <h1 class="tit fin-feliz" id="finFeliz" hidden><span>¡Feliz</span><span>${anio}!</span></h1>
   <section class="fin-res" id="finRes" hidden>
     <header class="fin-cab"><div class="trofeo">${trofeoSvg()}</div><div><p class="fin-lema">¡Feliz ${anio}! · Gana la partida</p><h1 class="tit">${esc(g.n)}</h1><p class="sub">${S.cfg.modo=='tablero'?'Racimo completo y pregunta final acertada':'Se ha comido las '+N+' uvas'}${resu?' · '+resu:''}</p>${marcador}</div></header>
     <div class="fin-cols"><div class="podio3 n${p3.length}">${[1,0,2].filter(k=>p3[k]).map(k=>cajon(p3[k],k)).join('')}</div>
     <div class="fin-lado">${resto.length?`<div class="podio resto">${resto.map((o,k)=>`<div><span class="pos">${k+4}.º</span><span class="nom">${esc(o.j.n)}</span><span class="tot">${uvas(o.j)}</span>${racimo(o.j.u,m==2?4:5.4,true,m)}</div>`).join('')}</div>`:''}
     ${pr.length?`<h2 class="tit fin-h2">Premios de la noche</h2><div class="premios">${pr.map((p,k)=>`<div class="premio" style="animation-delay:${(1.2+k*.14).toFixed(2)}s${p.c?';--c:'+p.c:''}"><b class="tit">${p.t}</b><span>${esc(p.n)}</span><small>${p.d}</small></div>`).join('')}</div>`:''}</div></div>
     <div class="fin-bot"><button class="boton" id="otra">Otra partida</button><button class="boton sec" id="cambiar">Cambiar jugadores</button></div>
   </section>
   <button class="fin-salta" id="finSalta" hidden>Saltar las campanadas</button>`;
  $('otra').onclick=()=>{Son.tocar();Voz.calla();Voz.di('otra');nuevaPartida()};$('cambiar').onclick=()=>{Voz.calla();pant='ajustes';S.fase='inicio';mostrar()};
  const rac=(k,pop)=>{$('finRac').innerHTML=racimo(parcial(k),m==2?17:22,false,m,pop?{nueva:k-1}:null)},bombs=$('finReloj').querySelectorAll('.bomb');
  let hecho=false,fase=0;const tms=[],luego=(f,ms)=>tms.push(setTimeout(()=>{if(S.fase=='fin'&&!hecho)f()},ms));
  const victoria=()=>Son.musica('victoria',{fundido:.4,entrada:.02,alTerminar:()=>{if(S.fase=='fin')Son.musica('tema',{vol:.55,entrada:2})}});
  // Resultados: trofeo, podio, clasificación y premios.
  const resultados=salto=>{if(hecho)return;hecho=true;tms.forEach(clearTimeout);$('finSalta').hidden=true;if(S.fase!='fin')return;
    $('finActo').hidden=true;$('finFeliz').hidden=true;$('finRes').hidden=false;colaAvisos.length=0;
    if(salto){Voz.calla();if(fase<2){victoria();fuegos(9000)}}
    if(pr.length)Voz.di('premios',{espera:salto?1:1.4})};
  if(S.celebrado||quieto()){const ya=S.celebrado;S.celebrado=1;hecho=true;$('finActo').hidden=true;$('finRes').hidden=false;$('finRes').classList.add('sin-anim');
    if(ya)Son.musica('tema',{vol:.55});else{victoria();Son.fx('ovacion',{bus:'ambiente',espera:1})}return}
  // Las doce campanadas: con cada una se enciende una bombilla y cae una uva en el racimo del ganador.
  S.celebrado=1;guardar();$('finSalta').hidden=false;bombs.forEach(b=>b.classList.add('apag'));rac(0);
  Son.musica(null,{fundido:.6});Son.fx('ovacion',{bus:'ambiente',espera:1});
  $('finAnte').innerHTML=`¡${esc(g.n)} gana la partida!`;Voz.nombre('gana',g,{forzar:1,espera:.5})||Voz.di('victoria',{forzar:1,espera:.5});
  luego(()=>{$('finAnte').innerHTML='Doce campanadas, doce uvas';$('finAnte').classList.add('cambia');Voz.di('campanadas',{forzar:1})},3000);
  const T0=5600,PASO=1150;let puestas=0;
  for(let k=1;k<=12;k++)luego(()=>{Son.fx('campana',{vol:.9,espera:1});const b=bombs[k%12];b.classList.remove('apag');b.classList.add('on');
    const num=$('finNum'),rl=$('finReloj');num.textContent=k;num.classList.remove('pum');rl.classList.remove('pum');void num.offsetWidth;num.classList.add('pum');rl.classList.add('pum');
    const uv=Math.round(k*N/12);if(uv>puestas){puestas=uv;rac(uv,true);Son.fx('uva_llega'+(1+k%2),{vol:.7,cuando:.12});
      const r=$('finRac').getBoundingClientRect();estallido(r.left+r.width/2,r.top+r.height/2,[CATS[Math.floor((uv-1)/m)].c,'#FBF6E9'],Math.round(16*calidad()),5)}},T0+(k-1)*PASO);
  const tFeliz=T0+12*PASO+500;
  luego(()=>{fase=2;$('finActo').classList.add('fuera');$('finFeliz').hidden=false;$('finNum').textContent='';
    victoria();Voz.di(Voz.catalogo['feliz'+anio]?'feliz'+anio:'feliz',{forzar:1,espera:.35});Son.fx('ovacion',{bus:'ambiente',espera:1});
    estallido(innerWidth/2,innerHeight*.45,CATS.map(c=>c.c).concat('#FBF6E9'),Math.round(140*calidad()),14);fuegos(26000)},tFeliz);
  luego(()=>resultados(false),tFeliz+4600);
  $('finSalta').onclick=()=>resultados(true)}
