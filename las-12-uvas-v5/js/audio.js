"use strict";
/* Las 12 uvas · Motor de sonido (Son).
   Un único AudioContext con cuatro buses (música, efectos, ambiente y voz), volumen general y limitador final.
   - Son.musica(nombre)  cambia la música con fundido cruzado; las piezas en bucle usan los puntos de audio-manifiesto.js
   - Son.fx(nombre)      dispara un efecto de audio/sfx
   - Son.voz(id)         dice una frase de audio/voz (una cada vez)
   - Son.agachar()       baja la música un momento para que se oiga la voz o un efecto importante
   Los archivos se descargan y descodifican la primera vez que hacen falta, y la música vieja se suelta para no llenar la memoria. */
const Son=(()=>{
  const RUTA='audio/',MAN=(window.AUDIO_MANIFIESTO||{}).musica||{};
  const BASE={musica:.8,efectos:.85,ambiente:.8,voz:1.7},MAX_SEG_MUSICA=250; // niveles de mezcla de cada canal y segundos de música que se guardan descodificados
  let roto=false,avisoTm=0;   // roto: el sistema ha dejado mudo el motor (pasa al cerrar y volver a abrir, sobre todo en iPhone y iPad)
  let ctx=null,N=null,mus=null,deseada=null,opDeseada=null,vozAct=null,despierto=false;
  const bufs=new Map(),pend=new Map(),fallos={},usoMus=[],turnoVar={};
  // Si una pieza tiene dos versiones (nombre_1 y nombre_2), cada vez que vuelve a sonar toca la otra.
  function archivo(n){if(MAN[n])return n;const v=[1,2,3,4,5].filter(k=>MAN[n+'_'+k]);if(!v.length)return n;turnoVar[n]=turnoVar[n]==null?Math.floor(Math.random()*v.length):(turnoVar[n]+1)%v.length;return n+'_'+v[turnoVar[n]]}

  function crear(){
    if(ctx)return ctx;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    try{ctx=new AC({latencyHint:'interactive'})}catch(e){try{ctx=new AC()}catch(e2){ctx=null;return null}}
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}   // en iPhone y iPad: se oye aunque esté puesto el botón de silencio
    const este=ctx;ctx.onstatechange=()=>{if(ctx===este&&despierto&&!document.hidden&&ctx.state!=='running')vigila(500)};
    const lim=ctx.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=3;lim.ratio.value=14;lim.attack.value=.003;lim.release.value=.22;
    const general=ctx.createGain();general.connect(lim);lim.connect(ctx.destination);
    N={general,bus:{}};
    Object.keys(BASE).forEach(k=>{const g=ctx.createGain(),duck=ctx.createGain();g.connect(duck);duck.connect(general);N.bus[k]={g,duck}});
    volumenes(true);
    return ctx}
  function volumenes(ya){if(!N)return;const t=ctx.currentTime,pon=(p,v)=>{if(ya)p.value=v;else p.setTargetAtTime(v,t,.04)};
    pon(N.general.gain,X.mudo?0:X.vol.general);
    for(const k in N.bus)pon(N.bus[k].g.gain,(k=='ambiente'&&!X.publico)?0:X.vol[k]*BASE[k])}
  // Hay que llamarlo dentro de un gesto del usuario (toque o tecla): es lo que deja sonar en iPad y en el resto de navegadores.
  function tocar(){if(roto)reiniciar();const c=crear();if(!c)return null;
    if(c.state!=='running'){try{const p=c.resume();if(p&&p.then)p.then(alDespertar,()=>{})}catch(e){}}else alDespertar();
    vigila(700);
    if(!despierto){despierto=true;try{const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0)}catch(e){}}
    return c}
  /* Vigilante: comprueba que el motor suena de verdad (en marcha y con su reloj avanzando). Si no, lo marca como roto, lo avisa
     y lo rehace entero en el siguiente toque, con la música por donde tocaba. Los sonidos ya descargados se aprovechan. */
  let vigTm=0;
  function vigila(ms){if(!ctx||vigTm)return;const c=ctx,t0=c.currentTime;vigTm=setTimeout(()=>{vigTm=0;if(c!==ctx||document.hidden||!despierto)return;
    if(c.state==='running'&&c.currentTime-t0>.03){roto=false;rotulo(false);return}
    roto=true;rotulo(true)},ms||500)}
  function rotulo(si){const e=document.getElementById('sinSonido');if(e)e.hidden=!si}
  function reiniciar(){const viejo=ctx,d=deseada,o=opDeseada;roto=false;ctx=null;N=null;mus=null;vozAct=null;if(viejo)try{viejo.onstatechange=null;viejo.close().catch(()=>{})}catch(e){}
    clearTimeout(vigTm);vigTm=0;if(!crear())return;try{const p=ctx.resume();if(p&&p.catch)p.catch(()=>{})}catch(e){}
    try{const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,22050);s.connect(ctx.destination);s.start(0)}catch(e){}
    deseada=null;if(d)musica(d,Object.assign({},o,{entrada:.3,desde:0}));vigila(800)}
  function vuelve(){if(!ctx||!despierto||document.hidden)return;try{const p=ctx.resume();if(p&&p.then)p.then(alDespertar,()=>{})}catch(e){}vigila(600)}
  function alDespertar(){if(deseada&&!mus){const d=deseada;musica(d,opDeseada)}}

  function cargar(ruta){
    if(bufs.has(ruta))return Promise.resolve(bufs.get(ruta));
    if(pend.has(ruta))return pend.get(ruta);
    const p=fetch(RUTA+ruta+'.mp3?v=52').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer()})
      .then(a=>new Promise((ok,ko)=>{const c=crear();if(!c){ko(new Error('sin audio'));return}const pr=c.decodeAudioData(a,ok,ko);if(pr&&pr.catch)pr.catch(()=>{})}))
      .then(b=>{bufs.set(ruta,b);pend.delete(ruta);return b})
      .catch(e=>{pend.delete(ruta);fallos[ruta]=String(e&&e.message||e);return null});
    pend.set(ruta,p);return p}
  // Descarga en fila (no todo a la vez) para no competir con lo que hace falta ya.
  function precargar(lista){return lista.reduce((p,r)=>p.then(()=>cargar(r)),Promise.resolve())}
  function recordar(ruta){const i=usoMus.indexOf(ruta);if(i>=0)usoMus.splice(i,1);usoMus.push(ruta);
    let seg=usoMus.reduce((a,r)=>a+(bufs.has(r)?bufs.get(r).duration:0),0);
    for(let k=0;k<usoMus.length-1&&seg>MAX_SEG_MUSICA;){const r=usoMus[k];if(mus&&'musica/'+mus.arch===r){k++;continue}
      if(bufs.has(r)){seg-=bufs.get(r).duration;bufs.delete(r)}usoMus.splice(k,1)}}

  function sonar(b,o){try{
    const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;if(o.tono)s.playbackRate.value=o.tono;g.gain.value=o.vol==null?1:o.vol;
    let sal=g;if(o.pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));g.connect(p);sal=p}
    s.connect(g);sal.connect(N.bus[o.bus||'efectos'].g);s.start(ctx.currentTime+(o.cuando||0));
    return {dur:b.duration,parar(f){f=f||.08;try{const t=ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+f);s.stop(t+f+.03)}catch(e){}}}
  }catch(e){return null}}
  function fx(nombre,o){o=o||{};if(!ctx||ctx.state!=='running')return null;
    const ruta='sfx/'+nombre,b=bufs.get(ruta);
    if(!b){cargar(ruta).then(b=>{if(b&&o.espera&&ctx.state==='running')sonar(b,o)});return null}
    return sonar(b,o)}
  function voz(id,alEmpezar){if(!ctx||ctx.state!=='running')return false;
    const ruta='voz/'+id,suena=b=>{if(vozAct)vozAct.parar(.05);vozAct=sonar(b,{bus:'voz'});if(alEmpezar)alEmpezar(b.duration)};
    const b=bufs.get(ruta);if(b)suena(b);else cargar(ruta).then(b=>{if(b&&ctx.state==='running')suena(b)});
    return true}
  // Clip de voz con resultado: resuelve al EMPEZAR a sonar con {ok,d} o con el motivo del fallo. No espera más de 2,5 s a que cargue.
  function vozClip(id){return new Promise(res=>{let hecho=false;const fin=r=>{if(!hecho){hecho=true;res(r)}};
    if(!ctx||ctx.state!=='running'){fin({ok:false,error:'el audio no está activo'});return}
    const ruta='voz/'+id,tm=setTimeout(()=>fin({ok:false,error:'no ha cargado a tiempo'}),2500);
    cargar(ruta).then(b=>{clearTimeout(tm);if(hecho)return;if(!b){fin({ok:false,error:fallos[ruta]||'no se pudo cargar'});return}
      if(ctx.state!=='running'){fin({ok:false,error:'el audio no está activo'});return}
      if(vozAct)vozAct.parar(.09);vozAct=sonar(b,{bus:'voz'});fin(vozAct?{ok:true,d:b.duration}:{ok:false,error:'no se pudo reproducir'})})})}
  function callar(f){if(vozAct){vozAct.parar(f||.05);vozAct=null}}
  // Mientras habla el presentador la música baja unos 8 dB y el público unos 10; después recuperan el nivel en medio segundo.
  function agachar(nivel,seg){if(!ctx)return;const t=ctx.currentTime;[[N.bus.musica.duck.gain,nivel],[N.bus.ambiente.duck.gain,nivel*.8]].forEach(([p,v])=>{try{p.cancelScheduledValues(t);p.setTargetAtTime(v,t,.05);p.setTargetAtTime(1,t+seg,.32)}catch(e){}})}

  /* Música: una pieza cada vez. Opciones: fundido (salida de la anterior, s), entrada (s), vol, desde (s o función), alTerminar. */
  function musica(nombre,o){o=o||{};deseada=nombre||null;opDeseada=o;if(!ctx)return;
    if(mus&&mus.nombre===nombre){if(o.vol!=null||mus.vol!==1){const v=o.vol==null?1:o.vol,t=ctx.currentTime;mus.vol=v;try{mus.g.gain.cancelScheduledValues(t);mus.g.gain.setTargetAtTime(v,t,.3)}catch(e){}}return}
    const f=o.fundido==null?.8:o.fundido;
    if(mus){const m=mus;mus=null;try{const t=ctx.currentTime;m.s.onended=null;m.g.gain.cancelScheduledValues(t);m.g.gain.setValueAtTime(m.g.gain.value,t);m.g.gain.linearRampToValueAtTime(0,t+f);m.s.stop(t+f+.05)}catch(e){}}
    if(!nombre)return;
    const arch=archivo(nombre),ruta='musica/'+arch;
    cargar(ruta).then(b=>{
      if(!b||deseada!==nombre||(mus&&mus.nombre===nombre))return;
      const info=MAN[arch]||{},s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;
      let desde=Math.max(0,typeof o.desde=='function'?o.desde():(o.desde||0));
      if(info.bucle){s.loop=true;s.loopStart=info.bucle[0];s.loopEnd=Math.min(info.bucle[1],b.duration)}
      else if(desde>=b.duration-.05){deseada=null;return}
      const t=ctx.currentTime,ent=o.entrada==null?(info.bucle?.5:.02):o.entrada;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol==null?1:o.vol,t+ent);
      s.connect(g);g.connect(N.bus.musica.g);s.start(t,desde);
      const yo={nombre,arch,s,g,vol:o.vol==null?1:o.vol};mus=yo;recordar(ruta);
      s.onended=()=>{if(mus!==yo)return;mus=null;if(deseada===nombre)deseada=null;if(o.alTerminar)o.alTerminar()}})}

  document.addEventListener('visibilitychange',()=>{if(!ctx)return;try{if(document.hidden)ctx.suspend().catch(()=>{});else vuelve()}catch(e){}});
  addEventListener('pageshow',vuelve);addEventListener('focus',vuelve);
  ['pointerdown','touchend','click','keydown'].forEach(ev=>addEventListener(ev,tocar,{capture:true,passive:true}));

  return {crear,tocar,volumenes,cargar,precargar,fx,voz,vozClip,callar,agachar,musica,
    climax:n=>(MAN[n]||MAN[n+'_1']||{}).climax||0,versiones:n=>MAN[n]?[n]:[1,2,3,4,5].filter(k=>MAN[n+'_'+k]).map(k=>n+'_'+k),
    estado:()=>({ctx:ctx?ctx.state:'sin crear',musica:mus?mus.nombre:null,archivo:mus?mus.arch:null,deseada,cargados:Array.from(bufs.keys()),fallos:Object.assign({},fallos)})};
})();
