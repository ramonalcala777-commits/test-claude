"use strict";
/* Las 12 uvas · Presentador (Voz).
   Hay dos clases de frases:
   · de AMBIENTE (Voz.di, Voz.nombre): comentarios. Tienen probabilidad y descanso para no cansar, y no pisan lo que se esté diciendo.
   · OBLIGATORIAS (Voz.obligatoria): las que explican la partida, sobre todo «¡Color! Categoría». Suenan siempre y una sola vez,
     sin probabilidad ni descanso; si hay un comentario de ambiente sonando lo cortan con un fundido corto.
     Si el audio falla, se intenta la voz del propio dispositivo y se muestra un rótulo; la partida nunca se queda esperando.
   Las frases están en voz-catalogo.js y los audios en audio/voz/<id>.mp3. */
const Voz=(()=>{
  const C=window.VOZ_CATALOGO||{},NOM=window.VOZ_NOMBRES||{},TXT={},DUR={};
  Object.keys(C).forEach(g=>C[g].forEach(f=>{TXT[f.id]=f.t;DUR[f.id]=f.d}));
  // p: probabilidad de hablar · cd: segundos de descanso antes de repetir frases de ese grupo (solo ambiente)
  const REGLAS={acierto:{p:.45,cd:10},uva:{p:.55,cd:8},fallo:{p:.5,cd:10},tiempo:{p:.8,cd:6},prisa:{p:.3,cd:45},
    giro:{p:.3,cd:22},dado:{p:.25,cd:25},turno:{p:.18,cd:35},comodin:{p:.7,cd:12},tira:{p:.7,cd:12},
    config:{p:1,cd:120},bienvenida:{p:1,cd:60},sorteo:{p:.8},sorteo_fin:{p:.7},empezar:{p:.6},final_eligen:{p:.8,cd:20},otra:{p:.7}};
  const ultimaVez={},ultimaFrase={},registro=[];let ocupadoHasta=0,tm=0,serie=0;
  const ahora=()=>performance.now()/1000,dev=/[?&]dev\b/.test(location.search);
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
    const suena=()=>{Son.voz(f.id,d=>Son.agachar(.4,d+.1))};
    clearTimeout(tm);if(esp)tm=setTimeout(suena,esp*1000);else suena();
    return f.d+esp}
  // Frases con nombre («Turno de Laura»). Solo existen para los nombres grabados; con cualquier otro no dice nada y devuelve 0.
  const clave=n=>String(n||'').trim().split(/\s+/)[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const fNombre=(tipo,jug)=>jug&&(NOM[clave(jug.n)]||{})[tipo];
  function nombre(tipo,jug,o){o=o||{};if(!X.presentador||!jug)return 0;const f=fNombre(tipo,jug);if(!f)return 0;
    const t=ahora(),esp=o.espera||0;if(!o.forzar){if(t<ocupadoHasta)return 0;if(o.p!=null&&Math.random()>o.p)return 0}
    ocupadoHasta=t+esp+f.d+.3;const suena=()=>{Son.voz(f.id,d=>Son.agachar(.4,d+.1))};clearTimeout(tm);if(esp)tm=setTimeout(suena,esp*1000);else suena();return f.d+esp}
  const tieneNombre=jug=>!!(jug&&NOM[clave(jug.n)]);
  const idNombre=(tipo,jug)=>{const f=fNombre(tipo,jug);return f?f.id:''},durNombre=(tipo,jug)=>{const f=fNombre(tipo,jug);return f?f.d:0};
  // Rótulo de apoyo cuando una locución obligatoria no puede sonar.
  function rotulo(t){const e=document.getElementById('subt');if(!e||!t)return;e.textContent=t;e.hidden=false;clearTimeout(e._tm);e._tm=setTimeout(()=>{e.hidden=true},3200)}
  // Voz del propio dispositivo, como alternativa. Resuelve al terminar o a los 4 s, lo que llegue antes.
  function local(texto){return new Promise(res=>{try{const sy=window.speechSynthesis;if(!sy||!texto||X.mudo||Son.estado().ctx!='running'){res(false);return}
    const u=new SpeechSynthesisUtterance(texto.replace(/[¡!]/g,''));u.lang='es-ES';u.rate=1.05;const v=sy.getVoices().find(v=>/^es(-|_)ES/i.test(v.lang))||sy.getVoices().find(v=>/^es/i.test(v.lang));if(v)u.voice=v;
    let h=false;const fin=x=>{if(!h){h=true;res(x)}};u.onend=()=>fin(true);u.onerror=()=>fin(false);setTimeout(()=>fin(true),4000);sy.speak(u)}catch(e){res(false)}})}
  /* Locución obligatoria: reproduce los clips seguidos. Devuelve una promesa que se cumple cuando acaba el último
     (o «solape» segundos antes, para que la tarjeta pueda ir entrando). Cada clip queda apuntado en Voz.registro. */
  function obligatoria(ids,m){m=m||{};const mia=++serie,res={dicho:false,fallos:[],motivo:''};clearTimeout(tm);
    const apunta=(id,extra)=>{const r=Object.assign({pregunta:m.qid||null,origen:m.origen||'',categoria:m.cat||'',archivo:id,inicio:+ahora().toFixed(2)},extra);registro.push(r);if(registro.length>400)registro.shift();if(dev)console.log('[voz]',JSON.stringify(r));return r};
    if(!X.presentador&&!m.siempre){ids.forEach(id=>apunta(id,{fin:null,estado:'omitida',motivo:'presentador desactivado'}));return Promise.resolve(res)}
    let p=Promise.resolve();
    ids.forEach((id,k)=>{const ultimo=k==ids.length-1;p=p.then(()=>{
      if(mia!==serie){apunta(id,{fin:null,estado:'cancelada',motivo:'ha entrado otra locución'});return}
      return Son.vozClip(id).then(r=>{
        if(!r.ok){res.fallos.push(id);res.motivo=r.error;const reg=apunta(id,{fin:null,estado:'fallo',motivo:r.error});rotulo(m.subt||TXT[id]);
          return local(TXT[id]).then(ok=>{reg.alternativa=ok?'voz del dispositivo':'solo rótulo'})}
        res.dicho=true;const reg=apunta(id,{fin:+(ahora()+r.d).toFixed(2),estado:'ok',dur:+r.d.toFixed(2)});Son.agachar(.4,r.d+.1);ocupadoHasta=ahora()+r.d+.25;
        const espera=Math.max(0,r.d-(ultimo?(m.solape||0):-.12));
        return new Promise(ok=>setTimeout(ok,espera*1000))})})});
    return p.then(()=>res)}
  function calla(){clearTimeout(tm);serie++;ocupadoHasta=0;Son.callar(.12);try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}
  // Deja listas las frases de varios grupos (se descargan en segundo plano).
  function prepara(grupos){const l=[];grupos.forEach(g=>(C[g]||[]).forEach(f=>l.push('voz/'+f.id)));return Son.precargar(l)}
  function preparaNombres(jugadores){const l=[];jugadores.forEach(j=>{const k=NOM[clave(j.n)];if(k)Object.keys(k).forEach(t=>l.push('voz/'+k[t].id))});return Son.precargar(l)}
  return {di,nombre,tieneNombre,idNombre,durNombre,obligatoria,calla,prepara,preparaNombres,catalogo:C,nombres:NOM,registro,dur:id=>DUR[id]||0,texto:id=>TXT[id]||''};
})();
