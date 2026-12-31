"use strict";
/* Las 12 uvas · V3 · Fotos de los concursantes.
   Todo ocurre en el propio dispositivo: las imágenes no se envían a ningún sitio ni forman parte de la web publicada.
   Cada retrato va unido al identificador de su jugador (no a su posición), así lo acompaña en el marcador, el atril, el sorteo y el podio.
   Se pueden cargar una a una o importar de golpe un «paquete familiar» (un archivo .json con nombres, fotos y encuadres). */
const Fotos=(()=>{
  const CLAVE='uvas12v4_familia',LADO=720;
  let D={recordar:true,gala:'',ids:[],fotos:{},frases:{}},version=1;const cache={};
  const nuevoId=()=>'j'+Math.random().toString(36).slice(2,9);
  function leer(){try{const a=JSON.parse(localStorage.getItem(CLAVE));if(a&&a.fotos)D=Object.assign(D,a)}catch(e){}Object.keys(D.fotos).forEach(preparar)}
  function guardar(){try{if(D.recordar)localStorage.setItem(CLAVE,JSON.stringify(D));else localStorage.setItem(CLAVE,JSON.stringify({recordar:false,gala:D.gala,ids:D.ids,fotos:{},frases:D.frases}))}catch(e){aviso&&aviso('No caben más fotos en este dispositivo',{cl:'turno',siempre:1,dur:1800})}}
  const idRanura=i=>{while(D.ids.length<=i)D.ids.push(nuevoId());return D.ids[i]};
  // Recorte cuadrado según el encuadre (x,y: centro, de 0 a 1 · z: ampliación). Nunca deforma la imagen.
  function recortar(img,enc,lado){const c=document.createElement('canvas');c.width=c.height=lado;const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,m=Math.min(w,h)/Math.max(1,enc.z||1);
    const sx=Math.max(0,Math.min(w-m,(enc.x==null?.5:enc.x)*w-m/2)),sy=Math.max(0,Math.min(h-m,(enc.y==null?.5:enc.y)*h-m/2));c.getContext('2d').drawImage(img,sx,sy,m,m,0,0,lado,lado);return c}
  function preparar(id){const f=D.fotos[id];if(!f||!f.src){delete cache[id];return Promise.resolve()}
    return new Promise(res=>{const im=new Image();im.onload=()=>{const cv=recortar(im,f.enc||{},256);cache[id]={img:im,cv,url:cv.toDataURL('image/jpeg',.86)};version++;refrescar();res()};im.onerror=()=>res();im.src=f.src})}
  let tmR=0;function refrescar(){clearTimeout(tmR);tmR=setTimeout(()=>{try{if(typeof pintarInicio=='function'&&S.fase=='inicio'&&pant=='ajustes'){ $('nombres').innerHTML='';pintarInicio()}else if(typeof pintarMarcador=='function'&&EN_JUEGO.indexOf(S.fase)>=0)pintarMarcador();if(window.Plato&&Plato.refrescar)Plato.refrescar()}catch(e){}},60)}
  // Lee un archivo de imagen respetando su orientación y lo reduce para que ocupe poco.
  function deArchivo(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,LADO/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.85))};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('No se ha podido leer la imagen'))};im.src=u})}
  function poner(id,src,enc){D.fotos[id]={src,enc:enc||{x:.5,y:.42,z:1}};guardar();return preparar(id)}
  function quitar(id){delete D.fotos[id];delete cache[id];version++;guardar();refrescar()}
  function borrarTodo(){D.fotos={};Object.keys(cache).forEach(k=>delete cache[k]);version++;guardar();refrescar()}
  const imagen=id=>id&&cache[id]?cache[id].cv:null,url=id=>id&&cache[id]?cache[id].url:'';
  const avatar=(id,ini,cl)=>{const u=url(id);return u?`<span class="avatar ${cl||''}" style="background-image:url(${u})"></span>`:`<span class="avatar sin ${cl||''}${String(ini).length>1?' dos':''}">${ini}</span>`};
  /* Editor de un retrato: elegir, desplazar (arrastrando) y ampliar, sin deformar. */
  function editar(i,volver){const id=idRanura(i),nom=(S.nombres[i]||'').trim()||'Jugador '+(i+1);let f=D.fotos[id]?JSON.parse(JSON.stringify(D.fotos[id])):null,img=cache[id]?cache[id].img:null;
    abrir(`<h2>Foto de ${esc(nom)}</h2><p>Arrastra la foto para colocarla y usa el deslizador para acercarla. Se guarda solo en este dispositivo.</p><br>
      <div class="foto-ed"><canvas id="feCv" width="360" height="360"></canvas><div class="foto-bot"><label class="boton sec2">Elegir foto<input type="file" id="feArch" accept="image/*" hidden></label>
      <label class="desl"><span>Acercar</span><input type="range" id="feZoom" min="100" max="400" step="5" value="${Math.round(((f&&f.enc.z)||1)*100)}" aria-label="Acercar la foto"><b></b></label>
      <button class="boton sec2" id="feQuita">Quitar la foto</button></div></div>
      <label class="fe-frase">Frase de presentación (opcional)<input type="text" id="feFrase" class="campo" maxlength="46" placeholder="Por ejemplo: la reina de la paella" value="${esc((D.frases||{})[id]||'')}"></label>
      <div class="fila-bot"><button class="boton sec2" id="feCanc">Cancelar</button><button class="boton cerrar" id="mCerrar">Guardar</button></div>`);
    const cv=$('feCv'),x=cv.getContext('2d'),pinta=()=>{x.clearRect(0,0,360,360);x.fillStyle='#e9e2cf';x.fillRect(0,0,360,360);
        if(img&&f)x.drawImage(recortar(img,f.enc,360),0,0);else{x.fillStyle='#1c1a17';x.font='800 170px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(nom[0].toUpperCase(),180,190)}};
    pinta();
    $('feArch').onchange=e=>{const a=e.target.files[0];if(!a)return;deArchivo(a).then(src=>{const im=new Image();im.onload=()=>{img=im;f={src,enc:{x:.5,y:.42,z:1}};$('feZoom').value=100;pinta()};im.src=src}).catch(()=>{$('hoja').querySelector('p').textContent='No se ha podido leer esa imagen. Prueba con otra.'})};
    $('feZoom').oninput=e=>{if(f){f.enc.z=+e.target.value/100;pinta()}};
    let arr=null;cv.onpointerdown=e=>{if(!f||!img)return;arr={x:e.clientX,y:e.clientY,ex:f.enc.x,ey:f.enc.y};cv.setPointerCapture(e.pointerId)};
    cv.onpointermove=e=>{if(!arr)return;const r=cv.getBoundingClientRect(),w=img.naturalWidth,h=img.naturalHeight,m=Math.min(w,h)/f.enc.z,k=m/r.width,lim=(v,a)=>Math.max(m/2/a,Math.min(1-m/2/a,v));
      f.enc.x=lim(arr.ex-(e.clientX-arr.x)*k/w,w);f.enc.y=lim(arr.ey-(e.clientY-arr.y)*k/h,h);pinta()};cv.onpointerup=cv.onpointercancel=()=>{arr=null};
    const fin=()=>{if(volver)volver();else cerrar()};
    $('feQuita').onclick=()=>{quitar(id);fin()};$('feCanc').onclick=fin;$('mCerrar').onclick=()=>{D.frases=D.frases||{};const t=$('feFrase').value.trim();if(t)D.frases[id]=t;else delete D.frases[id];guardar();if(f)poner(id,f.src,f.enc).then(fin);else fin()}}
  /* Paquete familiar: un .json con título, nombres, fotos y encuadres. Se importa de una vez y no sale del dispositivo. */
  function importar(file){return file.text().then(t=>{const p=JSON.parse(t);if(!p||p.tipo!='las-12-uvas-familia'||!Array.isArray(p.jugadores))throw new Error('formato');
    const js=p.jugadores.slice(0,8);S.n=Math.max(2,js.length);D.ids=[];if(p.titulo!=null)D.gala=String(p.titulo).slice(0,40);
    D.fotos={};D.frases={};js.forEach((j,i)=>{S.nombres[i]=String(j.nombre||'').slice(0,14);const id=idRanura(i);if(j.foto)D.fotos[id]={src:j.foto,enc:j.enc||{x:.5,y:.42,z:1}};if(j.frase)D.frases[id]=String(j.frase).slice(0,46)});for(let i=js.length;i<8;i++)S.nombres[i]='';
    guardar();return Promise.all(D.ids.map(preparar)).then(()=>js.length)})}
  function exportar(){const js=[];for(let i=0;i<S.n;i++){const id=idRanura(i),f=D.fotos[id];js.push({nombre:(S.nombres[i]||'').trim(),foto:f?f.src:'',enc:f?f.enc:null,frase:(D.frases||{})[id]||''})}
    const b=new Blob([JSON.stringify({tipo:'las-12-uvas-familia',version:1,titulo:D.gala,jugadores:js})],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='familia-las-12-uvas.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
  leer();
  return {frase:id=>(D.frases||{})[id]||'',idRanura,imagen,url,avatar,editar,poner,quitar,borrarTodo,importar,exportar,deArchivo,get version(){return version},get recordar(){return D.recordar},set recordar(v){D.recordar=!!v;guardar()},get gala(){return D.gala},set gala(v){D.gala=String(v||'').slice(0,40);guardar()},get hay(){return Object.keys(D.fotos).length>0},_d:()=>D};
})();
window.Fotos=Fotos;
