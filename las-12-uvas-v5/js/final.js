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

function pintarFin(){const g=S.jug[S.ganador],N=objetivo(),m=S.cfg.meta,anio=S.edicion||anioFiesta(),lema=m==2?'Doce campanadas, doce uvas':'Seis uvas, doce campanadas';
  const orden=clasifica(),des=textoDesempate(orden);
  const parcial=k=>{const u=[0,0,0,0,0,0];for(let s=0;s<k;s++)u[Math.floor(s/m)]++;return u};
  const uvas=j=>total(j)+(total(j)==1?' uva':' uvas'),pr=premios(),resu=resumenPartida(),p3=orden.slice(0,3),resto=orden.slice(3);
  if(!S.celebrado)apuntarPartida({f:Date.now(),g:g.n,modo:S.cfg.modo,meta:m,jug:S.jug.map(j=>({n:j.n,u:total(j)})),np:S.nPreg||0,min:S.t0?Math.max(1,Math.round((Date.now()-S.t0)/60000)):0});
  const hoy=victorias(Date.now()-14*3600e3),marcador=hoy.reduce((a,x)=>a+x.v,0)>1?`<p class="fin-hoy">Victorias de hoy: ${hoy.map(x=>`<b>${esc(x.n)}</b> ${x.v}`).join(' · ')}</p>`:'';
  const cajon=(o,k)=>`<div class="cajon c${k+1}" style="animation-delay:${(.25+[.5,.25,.75][k]).toFixed(2)}s"><span class="medalla" style="background:${MEDALLA[k]}">${k+1}</span>${Fotos.url(o.j.id)?Fotos.avatar(o.j.id,'','podio'):''}<b>${esc(o.j.n)}</b>${racimo(o.j.u,m==2?5:7,false,m)}<small>${uvas(o.j)}</small><i class="peana"></i></div>`;
  $('finCont').className='final2';
  $('finCont').innerHTML=`<div class="noche">${cieloSvg()}</div>
   <section class="fin-acto" id="finActo"><p class="fin-ante tit" id="finAnte"></p>
     <div class="fin-reloj" id="finReloj">${relojSvg()}<div class="fin-rac" id="finRac"></div><div class="fin-num tit" id="finNum"></div></div></section>
   <h1 class="tit fin-feliz" id="finFeliz" hidden><span>¡Feliz</span><span>${anio}!</span></h1>
   <section class="fin-res" id="finRes" hidden>
     <header class="fin-cab"><div class="trofeo">${trofeoSvg()}</div>${Fotos.url(g.id)?Fotos.avatar(g.id,'','gana'):''}<div><p class="fin-lema">¡Feliz ${anio}! · Gana la partida</p><h1 class="tit">${esc(g.n)}</h1><p class="sub">${S.cfg.modo=='tablero'?'Racimo completo y pregunta final acertada':'Se ha comido las '+N+' uvas'}${resu?' · '+resu:''}</p>${marcador}</div></header>
     <div class="fin-cols"><div class="podio3 n${p3.length}">${[1,0,2].filter(k=>p3[k]).map(k=>cajon(p3[k],k)).join('')}</div>
     <div class="fin-lado">${des?`<p class="fin-des">${des}.</p>`:''}${resto.length?`<div class="podio resto">${resto.map((o,k)=>`<div><span class="pos">${k+4}.º</span>${Fotos.url(o.j.id)?Fotos.avatar(o.j.id,'','mini'):''}<span class="nom">${esc(o.j.n)}</span><span class="tot">${uvas(o.j)}</span>${racimo(o.j.u,m==2?4:5.4,true,m)}</div>`).join('')}</div>`:''}
     ${pr.length?`<h2 class="tit fin-h2">Premios de la noche</h2><div class="premios">${pr.map((p,k)=>`<div class="premio" style="animation-delay:${(1.2+k*.14).toFixed(2)}s${p.c?';--c:'+p.c:''}"><b class="tit">${p.t}</b><span>${esc(p.n)}</span><small>${p.d}</small></div>`).join('')}</div>`:''}</div></div>
     <div class="fin-bot"><button class="boton" id="otra">Revancha</button><button class="boton sec" id="recuerdo">Guardar recuerdo</button><button class="boton sec" id="cambiar">Cambiar jugadores</button></div>
   </section>
   <div class="premio-uno" id="finPrem" hidden></div>
   <button class="boton sec fin-repe" id="finRepe" hidden>Ver la repetición</button>
   <button class="fin-salta" id="finSalta" hidden>Saltar las campanadas</button>`;
  $('recuerdo').onclick=()=>postal(orden,pr,anio);
  $('otra').onclick=()=>{Son.tocar();Voz.calla();fx.revancha=1;nuevaPartida()};$('cambiar').onclick=()=>{Voz.calla();pant='ajustes';S.fase='inicio';mostrar()};
  const rac=(k,pop)=>{$('finRac').innerHTML=racimo(parcial(k),m==2?17:22,false,m,pop?{nueva:k-1}:null)},bombs=$('finReloj').querySelectorAll('.bomb');
  let hecho=false,fase=0;const tms=[],luego=(f,ms)=>tms.push(setTimeout(()=>{if(S.fase=='fin'&&!hecho)f()},ms));
  const victoria=()=>Son.musica('victoria',{fundido:.4,entrada:.02,alTerminar:()=>{if(S.fase=='fin')Son.musica('tema',{vol:.55,entrada:2})}});
  // Resultados: trofeo, podio, clasificación y premios.
  const camp=[];
  const resultados=salto=>{if(hecho)return;hecho=true;tms.forEach(clearTimeout);$('finSalta').hidden=true;if(S.fase!='fin')return;
    if(salto)camp.forEach(c=>{if(c)c.parar(.25)});$('finCont').insertBefore($('fxc'),$('finRes'));   // los fuegos, por detrás del podio y sus textos
    plato('final','podio');
    $('finActo').hidden=true;$('finFeliz').hidden=true;$('finPrem').hidden=true;$('finRepe').hidden=true;$('finRes').hidden=false;colaAvisos.length=0;
    if(salto){Voz.calla();if(fase<2){victoria();fuegos(9000)}}
    if(salto&&pr.length)Voz.di('premios',{espera:1})};
  if(S.celebrado||quieto()){const ya=S.celebrado;S.celebrado=1;hecho=true;$('finActo').hidden=true;$('finRes').hidden=false;$('finRes').classList.add('sin-anim');
    if(ya)Son.musica('tema',{vol:.55});else{victoria();Son.fx('ovacion',{bus:'ambiente',espera:1})}return}
  // Las doce campanadas: con cada una se enciende una bombilla y cae una uva en el racimo del ganador.
  S.celebrado=1;guardar();$('finSalta').hidden=false;plato('final','gana');bombs.forEach(b=>b.classList.add('apag'));rac(0);
  Son.musica(null,{fundido:.6});Son.fx('ovacion',{bus:'ambiente',espera:1});let plaza=null;
  $('finAnte').innerHTML=`¡${esc(g.n)} gana la partida!`;const dv=Voz.nombre('gana',g,{forzar:1,espera:.5})||Voz.di('victoria',{forzar:1,espera:.5})||1.5;
  // Durante unos segundos se ofrece ver otra vez la jugada; si nadie la pide, la gala sigue sola.
  const espRep=S.repe?Math.max(4200,Math.round(dv*1000+1300)):3000;
  if(S.repe){luego(()=>{$('finRepe').hidden=false},900);$('finRepe').onclick=()=>{tms.splice(0).forEach(clearTimeout);$('finRepe').hidden=true;$('finSalta').hidden=true;Voz.calla();repeticion(S.repe).then(()=>{if(S.fase!='fin'||hecho)return;$('finSalta').hidden=false;campanadas(300)})}}
  // Doce golpes. Con 12 uvas, una por golpe; con 6, el golpe impar dibuja el contorno de la uva y el par la enciende.
  const PASO=1250;function campanadas(d){luego(()=>{$('finRepe').hidden=true;$('finAnte').innerHTML=lema;plato('final','reloj');$('finAnte').classList.add('cambia');Voz.di('plaza',{forzar:1})||Voz.di('campanadas',{forzar:1});if(X.publico)plaza=Son.fx('plaza',{bus:'ambiente',cuando:1.6,vol:.55,espera:1})},d);
    const T0=d+5200;let puestas=0;
    for(let k=1;k<=12;k++)luego(()=>{camp.push(Son.fx('campana_sol',{vol:.95,espera:1}));plato('campanada',k);const b=bombs[k%12];b.classList.remove('apag');b.classList.add('on');
      const num=$('finNum'),rl=$('finReloj');num.textContent=k;num.classList.remove('pum');rl.classList.remove('pum');void num.offsetWidth;num.classList.add('pum');rl.classList.add('pum');
      if(m==1&&k%2){const e=$('finRac').querySelector(`.uva[data-s="${(k-1)/2}"]`);if(e)e.classList.add('contorno')}
      const uv=m==2?k:Math.floor(k/2);if(uv>puestas){puestas=uv;rac(uv,true);Son.fx('uva_llega'+(1+k%2),{vol:.22,cuando:.16,tono:.8})}},T0+(k-1)*PASO);
    const tFeliz=T0+12*PASO+700;
    // ¡Feliz año! en la plaza, con los fuegos por detrás del rótulo; después, regreso al plató con el nombre del ganador en luces, premios y podio
    luego(()=>{fase=2;$('finActo').classList.add('fuera');$('finFeliz').hidden=false;$('finNum').textContent='';plato('final','feliz');
      victoria();Voz.di(Voz.catalogo['feliz'+anio]?'feliz'+anio:'feliz',{forzar:1,espera:.35});if(X.publico)Son.fx('ovacion',{bus:'ambiente',espera:1});$('finCont').insertBefore($('fxc'),$('finFeliz'));
      if(!document.documentElement.classList.contains('p3d')){estallido(innerWidth/2,innerHeight*.45,CATS.map(c=>c.c).concat('#FBF6E9'),Math.round(140*calidad()),14);fuegos(16000)}else{lluvia(Math.round(60*calidad()));for(let q=0;q<9;q++)luego(()=>Son.fx('cohete'+(1+q%3),{vol:.1+Math.random()*.08,tono:.85+Math.random()*.2,pan:Math.random()*1.4-.7}),250+q*620)}},tFeliz);
    luego(()=>{if(plaza)plaza.parar(.8);$('finFeliz').hidden=true;plato('final','luces');if(X.publico)Son.fx('aplauso',{bus:'ambiente',espera:1,vol:.8});lluvia(Math.round(50*calidad()))},tFeliz+6200);
    luego(()=>premiosUno(0),tFeliz+9000)}
  // Premios de uno en uno: nombre del premio, a quién le toca y por qué. Se puede saltar al resumen.
  function premiosUno(k){if(hecho||S.fase!='fin')return;if(k==0){plato('final','podio');$('finSalta').textContent='Ver el resumen';if(!pr.length){resultados(false);return}}
    if(k>=pr.length){resultados(false);return}const p=pr[k],j=S.jug.find(x=>x.n==p.n)||S.jug[0],e=$('finPrem');e.hidden=false;e.style.setProperty('--c',p.c||'#F5C518');
    e.innerHTML=`<p>Premios de la noche · ${k+1} de ${pr.length}</p><h2 class="tit">${p.t}</h2><div class="pu-j">${Fotos.avatar(j.id,inicial(j))}<span>${esc(p.n)}</span></div><small>${p.d}</small>`;Son.fx('destello',{vol:.4});
    const id=PREMIO_VOZ[p.t],nom=Voz.idNombre('solo',j),ids=[id&&Voz.texto(id)?id:'',nom].filter(Boolean),t0=performance.now();
    if(X.publico)Son.fx(['aplauso_a','aplauso_c','aplauso_b'][k%3],{bus:'ambiente',cuando:1.3,vol:.5,espera:1});
    const sig=()=>luego(()=>premiosUno(k+1),Math.max(350,2700-(performance.now()-t0)));if(ids.length&&X.presentador)Voz.obligatoria(ids,{origen:'premios'}).then(sig);else sig()}
  luego(()=>{},0);campanadas(espRep);
  $('finSalta').onclick=()=>{if(plaza)plaza.parar(.3);resultados(true)}}
const PREMIO_VOZ={'Racha de la noche':'pr_racha','Respuesta relámpago':'pr_relampago','Mayor remontada':'pr_remontada','Especialista':'pr_especialista','Puntería fina':'pr_punteria','El rayo':'pr_rayo','Sin prisa ninguna':'pr_prisa'};
/* REPETICIÓN: una copia dibujada de la última jugada (pregunta, opción elegida y vuelo de la uva a cámara lenta).
   Trabaja con los datos guardados en S.repe; no llama a ninguna regla del juego ni cambia el marcador. Dura unos 5 s y se puede saltar. */
function repeticion(r){return new Promise(res=>{const c=CATS[r.c],j=S.jug[r.j],m=S.cfg.meta,antes=r.u.slice();if(r.gano)antes[r.c]=Math.max(0,antes[r.c]-1);const e=document.createElement('div');e.id='repe';let hecho=false;const tm=[],fin=()=>{if(hecho)return;hecho=true;tm.forEach(clearTimeout);e.remove();document.querySelectorAll('.repe-uva').forEach(x=>x.remove());res()};
  const carta=fase=>`<div class="carta"><div class="banda" style="background:${c.b};color:${c.t}"><span class="banda-cat">${icoCat(r.c)}<span><small>${c.col}</small>${c.n}</span></span></div><div class="preg${r.t[0].length>95?' larga':''}">${esc(r.t[0])}</div><div class="resps">${r.orden.map((o,p)=>{const bien=p==r.orden.indexOf(0),el=p==r.resp;return `<button class="resp ${fase?(bien?'ok':'apag'):(el?'eleg':'apag')}" disabled tabindex="-1"><i>${fase&&bien?'✓':'ABCD'[p]}</i>${esc(r.t[1+o])}</button>`}).join('')}</div></div>`;
  e.innerHTML=`<div class="repe-rot">REPETICIÓN</div><div id="repeC">${carta(0)}</div><div class="repe-j">${Fotos.avatar(j.id,inicial(j))}<span>${esc(j.n)}</span><span id="repeR">${racimo(antes,m==2?9:13,false,m)}</span></div><button class="fin-salta" id="repeS">Saltar la repetición</button>`;document.body.appendChild(e);$('repeS').onclick=fin;$('repeS').focus();
  Voz.di('repite',{forzar:1});Son.fx('barrido',{vol:.6,tono:.7});Son.fx('latido',{vol:.8,cuando:.9,tono:.8});
  tm.push(setTimeout(()=>{if(hecho)return;$('repeC').innerHTML=carta(1);const b=$('repeC').querySelector('.resp.ok'),s=r.c*m+r.u[r.c]-1,d=$('repeR').querySelector(`.uva[data-s="${s}"]`);Son.fx('acierto_uva',{vol:.7,tono:.72});if(!b)return;
    const u=document.createElement('div'),o=b.getBoundingClientRect(),q=(r.gano&&d?d:$('repeR')).getBoundingClientRect();u.className='repe-uva';u.style.background=`radial-gradient(circle at 35% 30%, #fff, ${c.c} 42%, ${mezcla(c.c,'#000000',.45)})`;document.body.appendChild(u);
    const x0=o.left+o.width/2-29,y0=o.top+o.height/2-29,x1=q.left+q.width/2-29,y1=q.top+q.height/2-29;u.animate([{transform:`translate(${x0}px,${y0}px) scale(.3)`},{transform:`translate(${x0}px,${y0-70}px) scale(1.9)`,offset:.3},{transform:`translate(${(x0+x1)/2}px,${Math.min(y0,y1)-90}px) scale(1.5)`,offset:.65},{transform:`translate(${x1}px,${y1}px) scale(${Math.max(.3,Math.min(1,q.width/58)).toFixed(2)})`}],{duration:2200,easing:'cubic-bezier(.45,0,.4,1)',fill:'forwards'}).onfinish=()=>{if(hecho)return;u.remove();$('repeR').innerHTML=racimo(r.u,m==2?9:13,false,m,r.gano?{nueva:s}:null);Son.fx('uva_llega1',{vol:.6,tono:.8})}},1700));
  tm.push(setTimeout(fin,5000))})}

/* Postal de recuerdo: una imagen horizontal con el título de la gala, la edición, quién ha ganado, el podio y los premios.
   Se dibuja y se descarga en el propio dispositivo; se puede elegir si lleva las fotos. */
function postal(orden,pr,anio){let conFotos=Fotos.hay;
  const dibuja=()=>{const W=1600,H=900,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),tit=getComputedStyle(document.documentElement).getPropertyValue('--titulo')||'Georgia,serif',txt=getComputedStyle(document.documentElement).getPropertyValue('--texto')||'sans-serif';
    const g=x.createRadialGradient(W*.3,H*.35,60,W*.5,H*.5,W*.75);g.addColorStop(0,'#1B6450');g.addColorStop(.55,'#0E4334');g.addColorStop(1,'#06241C');x.fillStyle=g;x.fillRect(0,0,W,H);
    let s=5;const az=()=>{s=(s*16807)%2147483647;return s/2147483647};for(let i=0;i<110;i++){x.globalAlpha=.5+az()*.4;x.fillStyle=i%7==6?'#FBF6E9':CATS[i%6].c;x.save();x.translate(az()*W,az()*H);x.rotate(az()*6);x.fillRect(-7,-3,14,6);x.restore()}x.globalAlpha=1;
    x.strokeStyle='#E8C15A';x.lineWidth=6;x.strokeRect(22,22,W-44,H-44);x.lineWidth=2;x.strokeRect(36,36,W-72,H-72);
    const cara=(j,cx,cy,r,oro)=>{const im=conFotos&&Fotos.imagen(j.id);x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle='#FBF6E9';x.fill();x.clip();
      if(im)x.drawImage(im,cx-r,cy-r,r*2,r*2);else{const ini=inicial(j).replace(/&[a-z]+;/g,'');x.fillStyle='#1C1A17';x.font=`800 ${r*(ini.length>1?.8:1.1)}px ${tit}`;x.textAlign='center';x.textBaseline='middle';x.fillText(ini,cx,cy+r*.06)}
      x.restore();x.beginPath();x.arc(cx,cy,r,0,7);x.lineWidth=Math.max(3,r*.07);x.strokeStyle=oro?'#F5C518':'#1C1A17';x.stroke()};
    const ajusta=(t,max,tam,peso,f)=>{x.font=`${peso} ${tam}px ${f}`;while(x.measureText(t).width>max&&tam>14){tam-=2;x.font=`${peso} ${tam}px ${f}`}return tam};
    x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#FFE7A6';const cab='Especial Nochevieja '+(anio-1)+(Fotos.gala?' · '+Fotos.gala:'');ajusta(cab,W-360,40,800,tit);x.fillText(cab,80,104);
    x.fillStyle='#FBF6E9';x.font=`800 30px ${tit}`;x.textAlign='right';x.fillText('Las 12 uvas',W-80,104);x.textAlign='left';
    const gan=orden[0].j;cara(gan,250,330,150,true);x.fillStyle='#FFE066';x.font=`800 44px ${tit}`;x.fillText(`¡Feliz ${anio}!`,440,250);
    x.fillStyle='#FBF6E9';ajusta(gan.n,1050,150,800,tit);x.fillText(gan.n,436,390);x.font=`500 34px ${txt}`;x.globalAlpha=.9;x.fillText('gana la partida de '+(S.cfg.modo=='tablero'?'tablero':'ruleta')+' a '+objetivo()+' uvas',440,444);x.globalAlpha=1;
    // podio
    x.fillStyle='#FFE7A6';x.font=`800 34px ${tit}`;x.fillText('Clasificación',80,560);
    const col=orden.length>4?2:1,ancho=col==2?360:720;
    orden.forEach((o,k)=>{const cx=80+(col==2?Math.floor(k/4)*380:0),cy=612+(k%4)*68;x.fillStyle=k<3?MEDALLA[k]:'rgba(251,246,233,.25)';x.beginPath();x.arc(cx+24,cy,22,0,7);x.fill();x.fillStyle='#1C1A17';x.font=`800 24px ${tit}`;x.textAlign='center';x.fillText(k+1,cx+24,cy+9);x.textAlign='left';
      cara(o.j,cx+86,cy,27,false);x.fillStyle='#FBF6E9';ajusta(o.j.n,ancho-250,32,700,tit);x.fillText(o.j.n,cx+126,cy+11);
      CATS.forEach((ct,i)=>{for(let u=0;u<S.cfg.meta;u++){x.beginPath();x.arc(cx+ancho-150+i*22,cy+(S.cfg.meta==2?(u-.5)*20:0),8,0,7);if((o.j.u[i]||0)>u){x.fillStyle=ct.c;x.fill()}else{x.strokeStyle='rgba(251,246,233,.4)';x.lineWidth=2;x.stroke()}}})});
    const desT=textoDesempate(orden);if(desT){x.fillStyle='rgba(251,246,233,.8)';x.font=`500 20px ${txt}`;x.fillText(desT+'.',290,560)}
    // premios
    if(pr.length){const px=880;x.fillStyle='#FFE7A6';x.font=`800 34px ${tit}`;x.fillText('Premios de la noche',px,560);
      pr.slice(0,6).forEach((p,k)=>{const cx=px+(k%2)*330,cy=600+Math.floor(k/2)*86;x.fillStyle='rgba(3,14,11,.55)';x.beginPath();x.roundRect(cx,cy,310,72,12);x.fill();x.fillStyle=p.c||'#F5C518';x.fillRect(cx,cy,7,72);
        x.fillStyle='#FFE066';ajusta(p.t,285,23,800,tit);x.fillText(p.t,cx+18,cy+29);x.fillStyle='#FBF6E9';ajusta(p.n,285,24,600,txt);x.fillText(p.n,cx+18,cy+58)})}
    return c};
  const pinta=()=>{const c=dibuja();abrir(`<h2>Guardar recuerdo</h2><img class="postal-prev" alt="Postal de la partida" src="${c.toDataURL('image/jpeg',.8)}">
     ${Fotos.hay?`<label class="marca-rec oscuro"><input type="checkbox" id="pFotos" ${conFotos?'checked':''}> Incluir las fotos de los concursantes</label>`:''}
     <p class="nota-red">La postal se crea en este dispositivo. No se envía a ningún sitio.</p>
     <div class="fila-bot"><button class="boton sec2" id="pDesc">Descargar la postal</button><button class="boton cerrar" id="mCerrar">Cerrar</button></div>`);
    if($('pFotos'))$('pFotos').onchange=e=>{conFotos=e.target.checked;pinta()};$('mCerrar').onclick=cerrar;
    $('pDesc').onclick=()=>dibuja().toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`Las 12 uvas - Nochevieja ${anio-1}.png`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800)},'image/png')};
  pinta()}
