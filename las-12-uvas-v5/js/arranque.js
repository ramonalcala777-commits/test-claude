"use strict";
/* Las 12 uvas · Teclado (modo tele) y arranque. Va el último: necesita todos los módulos cargados.
   Teclas: A B C D o 1 2 3 4 responden · Espacio o Intro, la acción principal (girar, tirar, continuar, saltar)
   · 1 a 6 eligen categoría en los comodines · Esc abre o cierra el menú · M silencia · F pantalla completa.
   Mientras se escribe un nombre no hace nada. */
addEventListener('keydown',e=>{const t=e.target,tag=t&&t.tagName;
  if(tag=='INPUT'||tag=='TEXTAREA'||tag=='SELECT'||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key.length==1?e.key.toLowerCase():e.key,si=k=='Enter'||k==' ',modal=!$('modal').hidden,capaFx=!$('fx').hidden;
  if(!$('telon').hidden){if(si){e.preventDefault();abrirTelon()}return}
  if(k=='m'){silenciar();aviso(X.mudo?'Sonido apagado':'Sonido activado',{cl:'turno',siempre:1,dur:900});if(modal&&$('mSon'))menu();return}
  if(k=='f'){pantallaCompleta();return}
  if(k=='Escape'){if(modal)cerrar();else if(capaFx){if($('fx').onclick)$('fx').onclick()}else if(EN_JUEGO.indexOf(S.fase)>=0)$('btnMenu').click();return}
  if(modal)return;
  if(capaFx){if(si&&$('fx').onclick){e.preventDefault();$('fx').onclick()}return}
  if(k.indexOf('Arrow')==0&&!capaFx&&EN_JUEGO.indexOf(S.fase)>=0){const l=Array.from(S.fase=='pregunta'?document.querySelectorAll('#vPregunta .resp:not(:disabled)'):S.fase=='elige'?document.querySelectorAll('#vElige button'):S.fase=='mover'?document.querySelectorAll('#tabDin .destino'):S.fase=='resultado'?document.querySelectorAll('#sigue'):[]);
    if(l.length){e.preventDefault();let i=l.indexOf(document.activeElement);const d=k=='ArrowRight'?1:k=='ArrowLeft'?-1:k=='ArrowDown'?(S.fase=='mover'?1:2):(S.fase=='mover'?-1:-2);i=i<0?0:(i+d+l.length*2)%l.length;l[i].focus()}return}
  if(S.fase=='pregunta'&&k.length==1){const p='abcd'.indexOf(k)>=0?'abcd'.indexOf(k):'1234'.indexOf(k);if(p>=0){e.preventDefault();responder(p);return}}
  if(S.fase=='elige'&&k.length==1&&'123456'.indexOf(k)>=0){const b=$('vElige').querySelectorAll('button')['123456'.indexOf(k)];if(b)b.click();return}
  if(!si)return;
  const act=document.activeElement;if(act&&act!==document.body&&act.getClientRects().length&&(act.tagName=='BUTTON'||act.getAttribute('role')=='button'))return; // el botón enfocado ya responde solo
  e.preventDefault();
  if(S.fase=='inicio'){if(pant=='portada')$('jugar').click();else if(k=='Enter')$('empezar').click()}
  else if(S.fase=='ruleta'){if(S.cfg.modo=='tablero')tirar();else girar()}
  else if(S.fase=='resultado'){const b=$('sigue');if(b)b.click()}
  else if(S.fase=='fin'){const b=$('finSalta');if(b&&!b.hidden)b.click()}
});

const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>S);
if(hot&&hot.ready)hot.ready(arrancar);else arrancar((hot&&hot.data)||{});
window.uvas={get S(){return S},get pant(){return pant},mostrar,X,Son,Voz,fx,get girando(){return girando},CATS,ICONOS,inicial,total,objetivo,calidad,quieto,ritmo,posFichas,lideres,racimo,clasifica,textoDesempate,responder,revelar,
  geo:{nodo,esUva,esTira,catCasilla,NC,CENTRO,AGUJAS,TR0,TR1,RC},get fotos(){return window.Fotos||null}};
if(DEMO){const e=document.createElement('div');e.className='demo-chapa';e.textContent='Demostración · no se guarda nada';document.body.appendChild(e)}
$('telMudo').hidden=!X.mudo;$('telMudo').onclick=e=>{e.stopPropagation();silenciar(0);$('telMudo').hidden=true;Son.tocar();Son.fx('selec',{espera:1})};   // si en otra partida se dejó sin sonido, se ve y se arregla desde el telón
try{pintarTelonFam()}catch(e){}   // el telón dice quién juega esta noche si ya hay concursantes guardados
document.dispatchEvent(new Event('uvas-listo'));
addEventListener('resize',()=>{lienzo()});
if('serviceWorker' in navigator&&location.protocol.indexOf('http')==0){addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(()=>setTimeout(guardarParaSinConexion,6000)).catch(()=>{})})}
