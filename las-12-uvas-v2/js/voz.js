"use strict";
/* Las 12 uvas · Presentador (Voz).
   Las frases están en voz-catalogo.js (grupo -> frases) y los audios en audio/voz/<id>.mp3.
   Cada grupo tiene una probabilidad de sonar y un descanso mínimo, para que comente sin cansar.
   Voz.di('acierto') puede no decir nada; Voz.di('decisiva',{forzar:1}) habla siempre. */
const Voz=(()=>{
  const C=window.VOZ_CATALOGO||{},NOM=window.VOZ_NOMBRES||{};
  // p: probabilidad de hablar · cd: segundos de descanso antes de repetir frases de ese grupo
  const REGLAS={acierto:{p:.45,cd:10},uva:{p:.55,cd:8},fallo:{p:.5,cd:10},tiempo:{p:.8,cd:6},prisa:{p:.3,cd:45},
    giro:{p:.3,cd:22},dado:{p:.25,cd:25},turno:{p:.18,cd:35},comodin:{p:.7,cd:12},tira:{p:.7,cd:12},
    cat_his:{p:.65},cat_dep:{p:.65},cat_cin:{p:.65},cat_act:{p:.65},cat_cie:{p:.65},cat_geo:{p:.65},
    config:{p:1,cd:120},bienvenida:{p:1,cd:60},sorteo:{p:.8},sorteo_fin:{p:.7},empezar:{p:.6},final_eligen:{p:.8,cd:20},otra:{p:.7}};
  const ultimaVez={},ultimaFrase={};let ocupadoHasta=0,tm=0;
  const ahora=()=>performance.now()/1000;
  function di(grupo,o){o=o||{};
    if(!X.presentador&&!o.siempre)return 0;
    const lista=C[grupo];if(!lista||!lista.length)return 0;
    const r=Object.assign({p:1,cd:0},REGLAS[grupo]),t=ahora();
    if(!o.forzar){
      if(t<ocupadoHasta)return 0;                              // no pisa lo que esté diciendo
      if(ultimaVez[grupo]!=null&&t-ultimaVez[grupo]<r.cd)return 0;
      if(Math.random()>r.p)return 0}
    let cand=lista.filter(f=>f.id!==ultimaFrase[grupo]);if(!cand.length)cand=lista;
    const f=cand[Math.floor(Math.random()*cand.length)],esp=o.espera||0;
    ultimaVez[grupo]=t+esp;ultimaFrase[grupo]=f.id;ocupadoHasta=t+esp+f.d+.3;
    const suena=()=>{Son.voz(f.id,d=>Son.agachar(.38,d+.15))};
    clearTimeout(tm);if(esp)tm=setTimeout(suena,esp*1000);else suena();
    return f.d+esp}
  // Frases con nombre («Turno de Laura»). Solo existen para los nombres grabados; con cualquier otro no dice nada y devuelve 0.
  const clave=n=>String(n||'').trim().split(/\s+/)[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function nombre(tipo,jug,o){o=o||{};if(!X.presentador||!jug)return 0;const f=(NOM[clave(jug.n)]||{})[tipo];if(!f)return 0;
    const t=ahora(),esp=o.espera||0;if(!o.forzar){if(t<ocupadoHasta)return 0;if(o.p!=null&&Math.random()>o.p)return 0}
    ocupadoHasta=t+esp+f.d+.3;const suena=()=>{Son.voz(f.id,d=>Son.agachar(.38,d+.15))};clearTimeout(tm);if(esp)tm=setTimeout(suena,esp*1000);else suena();return f.d+esp}
  const tieneNombre=jug=>!!(jug&&NOM[clave(jug.n)]);
  function calla(){clearTimeout(tm);ocupadoHasta=0;Son.callar()}
  // Deja listas las frases de varios grupos (se descargan en segundo plano).
  function prepara(grupos){const l=[];grupos.forEach(g=>(C[g]||[]).forEach(f=>l.push('voz/'+f.id)));return Son.precargar(l)}
  function preparaNombres(jugadores){const l=[];jugadores.forEach(j=>{const k=NOM[clave(j.n)];if(k)Object.keys(k).forEach(t=>l.push('voz/'+k[t].id))});return Son.precargar(l)}
  return {di,nombre,tieneNombre,calla,prepara,preparaNombres,catalogo:C,nombres:NOM};
})();
