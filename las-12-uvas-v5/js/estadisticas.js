"use strict";
/* Las 12 uvas · Estadísticas de la partida y premios del final.
   Cada jugador lleva su hoja (j.st). Se apunta al pulsar «Continuar», cuando la respuesta ya es definitiva
   (después de una posible discusión en la mesa). */
const nuevoSt=()=>({ok:0,ko:0,tout:0,ms:0,nms:0,rapida:0,maxSeg:0,cat:[[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]]});
function anotar(q){const j=S.jug[S.turno];if(!j||!q||q.anotada)return;q.anotada=1;
  const st=j.st=j.st||nuevoSt(),ok=acertada(q);
  S.nPreg=(S.nPreg||0)+1;st.cat[q.c][1]++;
  if(ok){st.ok++;st.cat[q.c][0]++;if(q.ms!=null&&!q.forzado){st.ms+=q.ms;st.nms++;if(!st.rapida||q.ms<st.rapida)st.rapida=q.ms}}
  else if(q.resp===-1&&!q.forzado)st.tout++;else st.ko++;
  st.maxSeg=Math.max(st.maxSeg,j.seg||0);
  (S.hist=S.hist||[]).push({j:S.turno,c:q.c,ok:ok?1:0,ms:q.ms||0,tot:S.jug.map(total)})}   // historial de respuestas ya definitivas (con sus correcciones)
/* Clasificación. Manda ganar; después, las uvas; y si hay empate a uvas: mejor porcentaje de acierto, mejor racha y respuesta media más rápida.
   Devuelve [{j,i,des}]; «des» explica con qué criterio se ha deshecho el empate con el siguiente (o si siguen iguales). */
const CRIT=[['mejor porcentaje de acierto',s=>{const t=s.ok+s.ko+s.tout;return t?s.ok/t:-1}],['mejor racha',s=>s.maxSeg||0],['respuestas más rápidas',s=>s.nms?-s.ms/s.nms:-1e9]];
function clasifica(){const l=S.jug.map((j,i)=>({j,i,des:''})),st=o=>o.j.st||nuevoSt(),cmp=(a,b)=>{if(a.i==S.ganador||b.i==S.ganador)return[(b.i==S.ganador)-(a.i==S.ganador),''];const d=total(b.j)-total(a.j);if(d)return[d,''];
    for(const [n,f] of CRIT){const v=f(st(b))-f(st(a));if(Math.abs(v)>1e-6)return[v,n]}return[a.i-b.i,'igualados en todo: orden de juego']};
  l.sort((a,b)=>cmp(a,b)[0]);for(let k=0;k<l.length-1;k++)l[k].des=cmp(l[k],l[k+1])[1];return l}
function textoDesempate(l){const c=[];l.forEach(o=>{if(o.des&&c.indexOf(o.des)<0)c.push(o.des)});return c.length?'Empate a uvas: decide '+c.map(x=>x.indexOf('igualados')==0?'el orden de juego (igualados en todo)':(x=='mejor racha'?'la mejor racha':x=='respuestas más rápidas'?'la media más rápida':'el mejor porcentaje de acierto')).join(', después '):''}
const seg1=ms=>(ms/1000).toFixed(1).replace('.',',')+' s';
// Premios «de la noche»: solo se dan si hay datos suficientes y el dato tiene gracia.
function premios(){const J=S.jug.map(j=>({n:j.n,st:j.st||nuevoSt()})),out=[];
  const mejor=f=>{let b=null;J.forEach(x=>{const v=f(x.st);if(v!=null&&(!b||v>b.v))b={x,v}});return b};
  let b=mejor(s=>{const t=s.ok+s.ko+s.tout;return t>=3?s.ok/t:null});
  if(b&&b.v>0){const s=b.x.st,t=s.ok+s.ko+s.tout;out.push({t:'Puntería fina',n:b.x.n,d:`${s.ok} de ${t} acertadas (${Math.round(b.v*100)} %)`})}
  b=mejor(s=>s.nms>=2?-s.ms/s.nms:null);
  if(b)out.push({t:'El rayo',n:b.x.n,d:seg1(-b.v)+' de media al acertar'});
  b=mejor(s=>s.maxSeg>=2?s.maxSeg:null);
  if(b)out.push({t:'Racha de la noche',n:b.x.n,d:b.v+' aciertos seguidos'});
  // Mayor remontada: quien llegó a ir más uvas por detrás del líder y recortó al menos dos.
  if(S.hist&&S.hist.length>3){let r=null;S.jug.forEach((j,i)=>{let mx=0;S.hist.forEach(h=>{mx=Math.max(mx,Math.max.apply(null,h.tot)-h.tot[i])});const f=Math.max.apply(null,S.jug.map(total))-total(j),rec=mx-f;if(rec>=2&&(!r||rec>r.rec))r={n:j.n,mx,f,rec}});
    if(r)out.push({t:'Mayor remontada',n:r.n,d:`llegó a ir ${r.mx} uvas por detrás y ${r.f?'acabó a '+r.f:'terminó en cabeza'}`})}
  let esp=null;J.forEach(x=>x.st.cat.forEach((c,i)=>{if(c[0]>=2&&(!esp||c[0]>esp.v))esp={x,v:c[0],i}}));
  if(esp)out.push({t:'Especialista',n:esp.x.n,d:`${esp.v} aciertos en ${CATS[esp.i].n}`,c:CATS[esp.i].c});
  b=mejor(s=>s.rapida?-s.rapida:null);
  if(b&&-b.v<4000)out.push({t:'Respuesta relámpago',n:b.x.n,d:'acertó una en '+seg1(-b.v)});
  b=mejor(s=>s.tout>=2?s.tout:null);
  if(b)out.push({t:'Sin prisa ninguna',n:b.x.n,d:`se le acabó el tiempo ${b.v} veces`});
  const orden=['Racha de la noche','Respuesta relámpago','Mayor remontada','Especialista'];
  return out.sort((a,b)=>((orden.indexOf(a.t)+1)||9)-((orden.indexOf(b.t)+1)||9)).slice(0,6)}
function resumenPartida(){const n=S.nPreg||0,min=S.t0?Math.max(1,Math.round((Date.now()-S.t0)/60000)):0;
  return n?`En toda la partida: ${n} ${n==1?'pregunta':'preguntas'}${min?' en '+(min>=60?Math.floor(min/60)+' h '+(min%60)+' min':min+' min'):''}${DEMO?' (demostración)':''}`:''}
