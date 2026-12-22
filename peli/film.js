/* Película: reloj propio, un fotograma cada vez */
(()=>{const F=window.FILM={ver:6};
F.VT=performance.now()+1000;F.on=false;
const rn=performance.now.bind(performance);performance.now=()=>F.on?F.VT:rn();
F.real=rn;
F.start=(w,h,ss)=>{ // w×h de salida, ss = sobremuestreo
  PRB.man=true;F.on=true;GOV.on=false;GOV.k=1;DR.s=1;FADE.ok=false;FADE.t0=1e15;CH.warm=true;S.quality!=='alta'&&setQual&&0;S.cam='libre';S.tour=false;tween=null;S.labels=false;controls.enabled=false;controls.enableDamping=false;controls.minDistance=0;controls.maxDistance=1e5;controls.maxPolarAngle=3.1;
  F.W=w;F.H=h;renderer.setPixelRatio(1);renderer.setSize(Math.round(w*ss),Math.round(h*ss),false);camera.aspect=w/h;camera.updateProjectionMatrix();setPR=()=>{};window.__syncBuild=true;
  ['mini','labels'].forEach(k=>{const e=$(k);if(e)e.style.visibility='hidden';});};
let K='';
F.date=(y,d,h,force)=>{d=clamp(Math.round(d),1,365);if(S.year!==y){S.year=y;buildField&&buildField();CH.dirtyRings=true;K='';}S.hour=h;const k=y+'|'+d;if(k!==K||force){K=k;setDoy(d,{force:true});}else applyTime();};
F.cam=(p,t,fov)=>{camera.position.set(p[0],p[1],p[2]);controls.target.set(t[0],t[1],t[2]);if(fov&&Math.abs(camera.fov-fov)>1e-3){camera.fov=fov;camera.updateProjectionMatrix();}camera.lookAt(controls.target);};
F.step=dt=>{F.VT+=(dt===undefined?1000/30:dt*1000);frameIn(F.VT);};
// deja todo preparado (árboles, siluetas lejanas, sombras) antes de guardar el fotograma
F.ready=()=>!BQ.bake.length&&BQ.set===CH.cur&&!CH.ab&&!CH.pb&&!UPD.t;
F.settle=n=>{TC.nr=true;for(let i=0;i<(n||40);i++){while(BQ.bake.length)bakeLayer(BQ.bake.shift());F.step(0);if(F.ready()&&i>0)break;}TC.nr=false;};
F.shoot=()=>{F.settle();BQ.shDirty=true;SHT.cool=0;F.step(0);};
})();
(()=>{const F=window.FILM;const c=document.createElement('canvas');F.grab=(w,q)=>{c.width=w||F.W;c.height=Math.round(c.width*F.H/F.W);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(renderer.domElement,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q||0.9);};})();

(()=>{const F=window.FILM;
// edad del árbol mandada desde la película
const aq0=aqNow;F.A=null;aqNow=()=>F.A===null?aq0():quantA(F.A);
// nubes con su propio reloj
labToday=()=>null;CH.limit=1;
F.sky={value:U.uTime.value};const own=o=>{o.traverse&&o.traverse(m=>{const M=m.material;if(M&&M.uniforms&&M.uniforms.uTime&&!M.uniforms.uWind)M.uniforms.uTime=F.sky;});};own(sky);own(CLD.sc);
const st0=F.step;F.cl=1;F.step=dt=>{const d=dt===undefined?1/30:dt;F.sky.value+=d*F.cl;CLD.key='';BQ.shDirty=true;SHT.cool=0;st0(d);};
F.shoot=()=>{F.settle();F.step(0);};
})();
/* Vibrador de paraguas azul, hecho a partir de sus fotos (sin marcas). Origen: el tronco; el tractor queda hacia +x */
FILM.vibra=()=>{const g=new THREE.Group(),K=txKit(g),{M,V,add,box,rbox,cyl,rod,tube}=K,DS=THREE.DoubleSide;
  const az=M('#2f7fc4',0.45,0.05,{},{dust:0.6,gloss:0.6}),azD=M('#256aa8',0.5,0.05,{side:DS},{dust:0.65,gloss:0.5}),blk=M('#1a1b1c',0.6,0,{},{dust:0.6,gloss:0.3}),red=M('#c23a2a',0.45,0.05,{},{dust:0.45,gloss:0.6}),gr=M('#8d8f90',0.5,0.35,{},{dust:0.55,gloss:0.5}),rub=M('#151515',0.9,0,{},{dust:0.4,gloss:0.1}),rust=M('#6e4a33',0.9,0.1,{},{dust:0.8,gloss:0.1});
  const S=new THREE.Group();g.add(S);
  // bastidor desde el enganche hasta el cabezal
  [-1,1].forEach(z=>{rod([3.05,0.62,z*0.46],[0.62,0.44,z*0.50],0.055,az,S,10);rod([3.05,1.05,z*0.40],[2.55,0.62,z*0.46],0.04,az,S,8);tube([[0.75,0.44,z*0.50],[0.45,0.40,z*0.60],[0.22,0.40,z*0.74]],0.05,blk,S,14,8);
    // tolvas laterales
    {const b=box(1.05,0.42,0.50,azD,2.25,0.72,z*0.98,S);b.rotation.x=z*0.22;box(1.09,0.05,0.54,az,2.25,0.94,z*0.96,S);}
    // punta redondeada
    add(new THREE.TorusGeometry(0.17,0.045,8,18,Math.PI),az,0.20,0.40,z*0.72,S).rotation.set(Math.PI/2,0,z>0?-Math.PI/2:Math.PI/2);});
  box(0.10,0.95,1.05,az,3.05,0.78,0,S);box(0.5,0.08,0.95,az,2.0,0.56,0,S);
  // cabezal: placa roja, motor y pinza gris que abraza el tronco
  const H=new THREE.Group();H.userData.keep=true;g.add(H);const hy=0.80;
  rbox(0.95,0.50,0.07,0.08,red,1.12,0,0,H).rotation.x=Math.PI/2;H.children[0].position.y=hy;rbox(0.95,0.50,0.05,0.08,red,1.12,0,0,H).rotation.x=Math.PI/2;H.children[1].position.y=hy-0.20;
  cyl(0.10,0.10,0.20,gr,1.05,hy+0.12,0.0,'y',H,18);cyl(0.055,0.055,0.12,blk,1.05,hy+0.26,0,'y',H,14);
  [[0.75,0.17],[0.75,-0.17],[1.48,0.17],[1.48,-0.17]].forEach(([x,z])=>cyl(0.045,0.045,0.06,gr,x,hy+0.055,z,'y',H,12));
  const J=[-1,1].map(z=>{const j=new THREE.Group();j.position.set(0.72,hy-0.10,z*0.17);H.add(j);rbox(0.86,0.15,0.13,0.04,gr,-0.38,0,z*0.03,j).rotation.x=Math.PI/2;rbox(0.30,0.17,0.10,0.04,rub,-0.70,0,-z*0.035,j).rotation.x=Math.PI/2;return j;});
  for(let k=0;k<4;k++)tube([[1.05+0.03*k,hy+0.25,0.05*(k-1.5)],[1.35,hy+0.52-0.04*k,0.10*(k-1.5)],[1.9,hy+0.30,0.14*(k-1.5)],[2.6,0.75,0.16*(k-1.5)]],0.016,blk,H,24,6);
  [-1,1].forEach(z=>rod([2.45,0.62,z*0.20],[1.35,hy-0.2,z*0.14],0.045,gr,H,10));
  // señales rojas y blancas
  const sg=txCanvas(128,128,(x,w,h)=>{x.fillStyle='#eceae4';x.fillRect(0,0,w,h);x.fillStyle='#c4262a';for(let i=-3;i<5;i++){x.beginPath();x.moveTo(i*46,h);x.lineTo(i*46+23,h);x.lineTo(i*46+23+h,0);x.lineTo(i*46+h,0);x.fill();}});
  [-1,1].forEach(z=>{const b=box(0.02,0.34,0.34,txPaint(new THREE.MeshStandardMaterial({map:sg,roughness:0.6}),{dust:0.4,gloss:0.3}),2.86,1.38,z*0.62,S);b.rotation.y=0;rod([2.90,0.9,z*0.62],[2.88,1.25,z*0.62],0.018,blk,S,6);});
  // paraguas: tela plisada entre varillas
  const NA=192,NR=12,NV=11,P=new Float32Array((NA+1)*(NR+1)*3),UVA=new Float32Array((NA+1)*(NR+1)*2),I=[];
  for(let i=0;i<=NA;i++)for(let j=0;j<=NR;j++){UVA.set([i/NA*24,j/NR*3],(i*(NR+1)+j)*2);if(i<NA&&j<NR){const a=i*(NR+1)+j,b=a+NR+1;I.push(a,b,a+1,b,b+1,a+1);}}
  const ug=new THREE.BufferGeometry();ug.setAttribute('position',new THREE.BufferAttribute(P,3));ug.setAttribute('uv',new THREE.BufferAttribute(UVA,2));ug.setIndex(I);
  const tela=txPaint(new THREE.MeshStandardMaterial({color:C('#2a7ad0'),roughness:0.52,side:DS,emissive:C('#0a2c55'),emissiveIntensity:0.35}),{dust:0.32,gloss:0.55});
  const U0=new THREE.Mesh(ug,tela);U0.castShadow=U0.receiveShadow=true;U0.frustumCulled=false;g.add(U0);
  const ribs=[];for(let k=0;k<=NV*2+1;k++){const r=add(new THREE.CylinderGeometry(0.017,0.024,1,7),blk,0,0,0,g);r.userData.keep=true;ribs.push(r);}
  const rim=new THREE.Mesh(new THREE.BufferGeometry(),blk);rim.frustumCulled=false;g.add(rim);
  const R0=0.30,R1=2.55,Y0=0.60,Y1=1.52,ang=(s,o)=>s*(0.16+(Math.PI-0.17)*o),rad=(s,o)=>R1*(0.93+0.07*o)*(1+0.0*s);
  // punto de la tela: s de -1 a 1 alrededor, r de 0 a 1 hacia fuera, o = apertura
  const pt=(s,r,o,t)=>{const a=ang(s,o),R=R0+(rad(s,o)-R0)*r,fr=((s+1)/2*(NV*2+1))%1,sg=Math.sin(fr*Math.PI);const lift=0.10*(1-o);
    let y=Y0+(Y1-Y0)*(0.35*r+0.65*r*r*0.75+0.16*r)-sg*0.13*r*(0.35+0.65*o)-(1-o)*sg*0.55*r+lift;const w=0.012*Math.sin(t*5+s*17+r*6)*r;return [Math.cos(a)*R,y+w,Math.sin(a)*R];};
  const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_y=new THREE.Vector3(0,1,0);
  g.userData.set=(o,cl,t)=>{for(let i=0;i<=NA;i++)for(let j=0;j<=NR;j++){P.set(pt(i/NA*2-1,j/NR,o,t),(i*(NR+1)+j)*3);}ug.attributes.position.needsUpdate=true;ug.computeVertexNormals();
    ribs.forEach((r,k)=>{const s=k/(ribs.length-1)*2-1,p=pt(s,0,o,t),q=pt(s,1,o,t);_a.set(p[0],p[1]-0.02,p[2]);_b.set(q[0],q[1]-0.015,q[2]);r.position.copy(_a).add(_b).multiplyScalar(0.5);const L=_a.distanceTo(_b);r.scale.set(1,L,1);r.quaternion.setFromUnitVectors(_y,_b.sub(_a).normalize());});
    const c=[];for(let i=0;i<=96;i++)c.push(new THREE.Vector3(...pt(i/96*2-1,1,o,t)));rim.geometry.dispose();rim.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),192,0.014,5,false);
    J.forEach((j,k)=>{j.rotation.y=(k?1:-1)*0.42*(1-cl);});};
  g.userData.H=H;g.userData.pt=pt;txMerge(S);
  // pistachos que caen, golpean la tela y ruedan al centro
  const N=1500,ng=new THREE.IcosahedronGeometry(0.0125,1);ng.scale(1.35,0.95,0.95);const nm=new THREE.InstancedMesh(ng,new THREE.MeshStandardMaterial({roughness:0.75,color:0xffffff}),N);nm.castShadow=true;nm.receiveShadow=true;nm.frustumCulled=false;g.add(nm);
  const lf=new THREE.InstancedMesh(new THREE.CircleGeometry(0.036,9).scale(1.25,0.8,1),new THREE.MeshStandardMaterial({roughness:0.8,color:0xffffff,side:DS}),70);lf.frustumCulled=false;g.add(lf);
  const rn=rng(4711),col=new THREE.Color(),nu=[];for(let i=0;i<N;i++){const a=rn()*6.283,r=0.25+0.75*Math.sqrt(rn())*1.0;nu.push({a,r,h:rn(),t:Math.pow(rn(),1.25),k:rn(),e:rn(),vx:(rn()-0.5)*0.8,vz:(rn()-0.5)*0.8});nm.setColorAt(i,col.set(['#b04a44','#a83c40','#c27a4e','#c9a06a','#9c3038'][Math.floor(rn()*5)]).convertSRGBToLinear().multiplyScalar(1.25));}
  const ll=[];for(let i=0;i<70;i++){ll.push({a:rn()*6.283,r:0.2+rn()*0.9,h:rn(),t:rn(),k:rn()});lf.setColorAt(i,col.set(['#2c4414','#3f5219','#5d6420'][i%3]).convertSRGBToLinear());}
  const Mx=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),Sc=new THREE.Vector3(1,1,1),Pp=new THREE.Vector3(),G=9.0;
  // T = segundos desde que empieza la sacudida, D = lo que dura, W/Ht = copa
  g.userData.nuts=(T,D,W,Hb,Ht)=>{const ya=r=>pt(0.5*0,r,1,0)[1]+0.012;
    nu.forEach((n,i)=>{const t=T-n.t*D*0.92;let x=0,y=-5,z=0,s=1;if(t>0){const y0=Hb+(Ht-Hb)*n.h,r0=W*n.r;let fall=Math.sqrt(2*Math.max(0.05,y0-1.0)/G);const xx=Math.cos(n.a)*r0,zz=Math.sin(n.a)*r0,x1=xx+n.vx*fall,z1=zz+n.vz*fall,R=Math.hypot(x1,z1),rr=clamp((R-0.30)/2.25,0,1),yl=ya(rr);fall=Math.sqrt(2*Math.max(0.05,y0-yl)/G);
        if(t<fall){x=xx+n.vx*t;z=zz+n.vz*t;y=y0-G*t*t/2;}
        else{const u=t-fall,a=Math.atan2(z1,x1)+(n.k-0.5)*0.5*Math.min(1,u*2),Rf=0.36+0.42*Math.sqrt(n.e),v=1.25+0.9*n.k,Rn=R<=Rf?R:Math.max(Rf,R-v*u*u*1.1-0.15*u);x=Math.cos(a)*Rn;z=Math.sin(a)*Rn;const b=0.16*n.k,tb=0.30+0.12*n.k,h1=u<tb?4*b*(u/tb)*(1-u/tb):0;y=ya(clamp((Rn-0.30)/2.25,0,1))+h1+(Rn<0.85?0.055*(1-(Rn-0.3)/0.55)*n.e*Math.min(1,T/D):0);}}else s=0.0001;
      E.set(n.k*9+T*7*(1-n.e),n.e*7+T*5,n.h*8);Q.setFromEuler(E);Mx.compose(Pp.set(x,y,z),Q,Sc.set(s,s,s));nm.setMatrixAt(i,Mx);});nm.instanceMatrix.needsUpdate=true;
    ll.forEach((n,i)=>{const t=T-n.t*D*0.9;let s=1,x=0,y=-5,z=0;if(t>0){const y0=Hb+(Ht-Hb)*n.h,r=W*n.r;y=Math.max(pt(0,clamp((r-0.3)/2.25,0,1),1,0)[1]+0.02,y0-1.15*t);x=Math.cos(n.a)*r+0.10*Math.sin(t*5+n.k*6);z=Math.sin(n.a)*r+0.10*Math.cos(t*4+n.k*9);}else s=0.0001;E.set(n.k*6+t*3,n.a,Math.sin(t*4)*0.8);Q.setFromEuler(E);Mx.compose(Pp.set(x,y,z),Q,Sc.set(s,s,s));lf.setMatrixAt(i,Mx);});lf.instanceMatrix.needsUpdate=true;};
  return g;};
/* tractor + vibrador puestos en un árbol, a un ángulo de la fila */
FILM.cosecha=(t,ang)=>{if(!FILM.cx){buildTractor();if(!SPR.p)sprInit();const G=new THREE.Group();world.add(G);const v=FILM.vibra();G.add(v);world.remove(TRK.g);const T0=TRK.g;const hold=new THREE.Group();hold.add(T0);G.add(hold);T0.position.set(4.05,0,0);T0.rotation.set(0,0,0);
    Object.values(TRK.att).forEach(o=>o.visible=false);T0.visible=true;FILM.cx={G,v,T0};TRK.g=null;TRK.on=null;}
  const c=FILM.cx;c.G.visible=true;c.G.position.set(t.u,0,t.v);c.G.rotation.y=-ang;return c;};
(()=>{const F=window.FILM,T0=()=>TREES[51];const L=(a,b,q)=>a+(b-a)*q,ss=q=>{q=clamp(q,0,1);return q*q*(3-2*q);},s5=q=>{q=clamp(q,0,1);return q*q*q*(q*(q*6-15)+10);};
const dirAz=()=>vSun();
F.age=(y,d)=>{const st=d>86&&d<214?0.02:0.01;return Math.round(ageOf(y,d)/st)*st;};
F.G=0.12;F.mez=(y,d)=>{const a0=ageOf(y,1),a1=ageOf(y,300),a=ageOf(y,d),n=Math.max(1,Math.ceil((a1-a0)/F.G)),x=clamp((a-a0)/(a1-a0),0,1)*n,k=Math.min(n-1,Math.floor(x)),w=x-k,K=i=>Math.round((a0+(a1-a0)*i/n)*100)/100;return w>0.985?[K(k+1),K(k+1),0]:w<0.015?[K(k),K(k),0]:[K(k),K(k+1),w];};
F.fecha=(y,d,h,A)=>{F.B=null;if(Array.isArray(A)){if(A[2]>0)F.B=A;A=A[0];}F.A=A===undefined?null:A;S.clouds=F.nub===undefined?seasonClouds(d):F.nub;F.date(y,d,h);FOGD*=F.fog||0.5;U.uFrost.value=0;};
// el árbol de siempre: mismo encuadre, la cámara se retira despacio según crece
F.camArbol=Y=>{const t=T0(),a=2.42+0.05*Math.sin(Y*1.1),R=3.7+0.62*Math.max(0,Y-0.4),p=[t.u+Math.cos(a)*R,1.35+0.06*Y,t.v+clamp(Math.sin(a)*R,-3.35,3.35)];F.cam(p,[t.u+0.55,0.95+0.20*Y,t.v],38);};
const anio=(y,d0,d1,q)=>{ // el invierno pasa deprisa
  const w=[[1,0],[75,0.10],[125,0.36],[215,0.62],[290,0.72],[345,0.95],[365,1]],f=x=>pw(w.map(k=>k),x),a=f(d0),b=f(d1),z=L(a,b,q);const inv=w.map(k=>[k[1],k[0]]);return pw(inv,z);};
const arbol=(tr,n,mz)=>({n,ini(){CH.limit=mz?90:1;},fin(){CH.limit=1;},f(i,q){let k=0,x=q*tr.length;k=Math.min(tr.length-1,Math.floor(x));const [y,d0,d1]=tr[k],z=x-k,d=anio(y,d0,d1,z);const w=smooth(60,130,d)*(1-smooth(270,330,d));F.fecha(y,d,L(L(10.2,9.0,w),L(16.2,19.0,w),z),mz?F.mez(y,d):F.age(y,d));F.camArbol(y-2025+d/365);F.info={y,d};}});
const P=F.P={};
P.tierra={n:144,f(i,q){F.nub=0.42;F.fecha(2025,20,L(8.50,8.78,q));const s=dirAz(),t=T0();F.desnuda=true;const c=[t.u-6,t.v+10];F.cam([c[0]-s[0]*L(46,28,q)+8*q,L(2.0,6.5,ss(q)),c[1]-s[1]*L(46,28,q)],[c[0]+s[0]*60,L(3.5,2.5,q),c[1]+s[1]*60],44);}};
P.filas={n:216,f(i,q){F.nub=0.30;F.fecha(2025,31,L(9.55,10.3,q));const t=T0(),e=ss(q);F.cam([t.u-34+20*q,L(5.5,23,e),t.v-27+8*q],[t.u+10,0,t.v+L(6,24,e)],46);F.front=t.v-24+Math.pow(clamp((q-0.03)/0.86,0,1),1.9)*620;}};
P.arbol25=arbol([[2025,42,365]],144);
P.arbol26=arbol([[2026,1,114]],72);
P.amapolas={n:168,f(i,q){F.nub=0.10;F.fecha(2026,116,L(19.35,19.6,q));const c=F.foto||{p:[-13.15,1.62,18.8],t:[-13.15,0.92,28.8],fov:42.5},m=s5((i-34)/(168-34)),m2=ss((i-26)/142);const p=c.p,t=c.t;F.cam([p[0]+L(0,18,m2)*m2,p[1]+L(0,5.2,m),p[2]+26*m*m],[t[0]+L(0,30,m2)*m2,t[1]-0.9*m,t[2]+40*m],c.fov);}};
P.gomas={n:144,ini(){const t=T0();S.riego='seco';S.year=2027;F.corte=true;const X=CanvasRenderingContext2D.prototype;F.ft=X.fillText;F.st=X.strokeText;X.fillText=function(){};X.strokeText=function(){};
  if(!F.gm){F.gm=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:0x141414,roughness:0.42}),w=new THREE.MeshStandardMaterial({color:0x7fc4e8,roughness:0.05,metalness:0,emissive:0x1c5f86,emissiveIntensity:0.9});F.gt=[];
    [-1,1].forEach(z=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(0.026,0.026,0.95,18),m);c.rotation.z=Math.PI/2;c.position.set(0.42,-0.17,z);c.castShadow=true;F.gm.add(c);
      for(let k=0;k<14;k++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.017,10,8),w);d.userData={z,k};F.gm.add(d);F.gt.push(d);}});world.add(F.gm);}
  F.gm.position.set(t.u,0,t.v);F.gm.visible=true;},f(i,q){const g=ss((q-0.45)/0.5),y=2027,d=L(14,152,s5((q-0.38)/0.5));F.nub=0.25;S.riego=q>0.62?'regando':'seco';F.fecha(y,d,L(11,13,q),F.age(y,d));if(!CUT.on)setCut(true);tween=null;CUT.hours=8;CUT.anim=clamp((q-0.62)/0.36,0,1)*12;refreshCut();
  const t=T0(),e=s5(q/0.42);F.gm.position.x=t.u-1.3*(1-s5((q-0.16)/0.30));{const wq=clamp((q-0.60)/0.05,0,1),T=i/30;F.gt.forEach(d=>{const u=d.userData,f=(T*1.25+u.k/14*3+(u.k%3)*0.13)%1,g2=u.k%2?0.18:0.72;d.position.set(g2,-0.19-1.05*f*f*0.8,u.z+0.004*(u.k%5-2));const s=wq*(0.7+0.5*((u.k*7)%5)/5);d.scale.set(s,s*(1+0.8*f),s);d.visible=wq>0&&d.position.y>-1.2;});}F.cam([t.u+L(7.6,4.7,e),L(2.3,0.86,e),t.v+L(-3.2,1.0,ss(q))],[t.u,L(0.95,0.02,e),t.v+0.05],L(42,40,e));},fin(){CanvasRenderingContext2D.prototype.fillText=F.ft;CanvasRenderingContext2D.prototype.strokeText=F.st;F.gm.visible=false;setCut.noBack=true;setCut(false);S.riego='seco';F.corte=false;}};
P.arbol27=arbol([[2027,1,365],[2028,1,244]],144,1);
const cos=(i0,f)=>({n:72,ini(){F.nub=0.06;},f(i,q){F.fecha(2028,250,L(18.9,19.15,(i+i0)/216));const t=T0(),c=F.cosecha(t,0.86),tt=(i+i0)/30,u=c.v.userData;
  const o=s5((i+i0-6)/50),cl=ss((i+i0-52)/16),ts=tt-2.45,D=3.6,on=ts>0&&ts<D?1:0;u.set(o,cl,tt);u.nuts(Math.max(0,ts),D,F.copa?F.copa[1]:1.0,1.35,F.copa?F.copa[0]:2.6);
  if(!t._u0){t._u0=t.u;t._v0=t.v;}const k=on*Math.min(1,ts*3)*Math.min(1,(D-ts)*3),w=Math.sin(tt*83.0),w2=Math.cos(tt*71.0);t.u=t._u0+0.030*k*w;t.v=t._v0+0.026*k*w2;u.H.position.set(0.02*k*w,0.006*k*w2,0.018*k*w2);c.T0.position.y=0.004*k*w;c.G.position.set(t._u0,0,t._v0);f(q,{u:t._u0,v:t._v0},tt);},
  fin(){const t=T0();if(t._u0){t.u=t._u0;t.v=t._v0;}if(F.cx)F.cx.G.visible=false;}});
P.cosecha1=cos(0,(q,t)=>F.cam([t.u-6.3+0.9*q,1.45+0.45*q,t.v-3.5+0.5*q],[t.u+0.9,1.35,t.v+0.55],42));
P.cosecha2=cos(72,(q,t)=>F.cam([t.u-2.75+0.35*q,2.05-0.12*q,t.v-1.7+0.7*q],[t.u+0.05,1.55,t.v+0.05],44));
P.cosecha3=cos(144,(q,t)=>F.cam([t.u-3.2-3.4*ss(q),4.6+3.4*ss(q),t.v-2.6-3.2*ss(q)],[t.u+1.4*q+0.4,0.9,t.v+0.5+1.8*q],42));
P.arbol29=arbol([[2028,255,365],[2029,1,365]],144,1);
P.tutores={n:144,ini(){F.nub=0.22;},f(i,q){const t=T0();F.fecha(2029,358,L(10.6,11.4,q));F.cam([t.u-4.6+3.6*q,1.05+0.25*q,t.v+1.75],[t.u+3.5+3.6*q,1.25+0.35*q,t.v-0.1],40);
  F.lift=(u)=>{const x=q*3.0-0.45-Math.max(0,(u-t.u+6))*0.052;return x<=0?0:x;};}};
P.dron={n:216,f(i,q){const x=q*1.42+0.10,y=x<1?2030:2031,d=x<1?anio(2030,1,365,x):anio(2031,1,365,x-1);F.nub=undefined;const w=smooth(60,130,d)*(1-smooth(270,330,d));F.fecha(y,Math.min(d,232),L(L(10.5,9.5,w),L(16,18.5,w),x%1),F.age(y,d));const t=T0(),a=2.7-1.15*q,R=L(24,17,ss(q));F.cam([t.u+6+Math.cos(a)*R,L(9.5,6.8,ss(q)),t.v+Math.sin(a)*R],[t.u+6,1.6,t.v+2],42);F.info={y,d};}};
P.dron.f=(f0=>function(i,q){const x=q*1.42+0.10,y=x<1?2030:2031,d=x<1?anio(2030,1,365,x):anio(2031,1,365,x-1);F.nub=undefined;const w=smooth(60,130,d)*(1-smooth(270,330,d));F.fecha(y,d,L(L(10.5,9.5,w),L(16,18.5,w),x%1),Math.round(F.age(y,d)*20)/20);const t=T0(),a=2.7-1.15*q,R=L(24,17,ss(q));F.cam([t.u+6+Math.cos(a)*R,L(9.5,6.8,ss(q)),t.v+Math.sin(a)*R],[t.u+6,1.6,t.v+2],42);F.info={y,d};})();
P.racimo={n:72,f(i,q){F.nub=0.05;F.fecha(2031,246,18.4);const c=F.rac||[T0().u,1.6,T0().v];F.cam([c[0]-1.02+0.26*q,1.62+0.05*q,c[2]+2.80-0.42*q],[c[0]-0.73,1.655,c[2]+1.4],27);}};
P.final={n:360,ini(){F.fog=0.28;S.expo=0.35;},fin(){F.fog=0.5;S.expo=0;},f(i,q){F.nub=0.30;F.fecha(2031,246,L(19.92,20.24,q));const t=T0(),s=dirAz(),e=s5(q*0.98+0.01),D=FARM.x1-FARM.x0;const c=[FARM.cx,FARM.cz];const p0=[t.u-13,1.6,t.v+3.2],p1=[c[0]-s[0]*330,95,c[1]-s[1]*330];const ep=Math.pow(e,2.1);F.cam([L(p0[0]+5*q,p1[0],ep),L(p0[1]+1.2*q,p1[1],Math.pow(e,1.7)),L(p0[2],p1[2],ep)],[L(t.u+30*1,c[0]+s[0]*140,e),L(2.6,6,e),L(t.v+3.2,c[1]+s[1]*140,e)],L(46,40,e));}};
// quitar árboles, gomas y protectores (la tierra antes de plantar)
const objs=()=>{const o=[BG.near,BG.imp,PFAR.m,PFAR.s,SHADE.mesh,RING.group];for(const c of CH.active.values())o.push(c.group);dynF.traverse(m=>{if(m.material===MAT.farLine)o.push(m);});return o.filter(Boolean);};
F.bare=on=>{if(on){F._v=objs().map(o=>[o,o.visible]);F._v.forEach(([o])=>o.visible=false);sun.castShadow=false;}else if(F._v){F._v.forEach(([o,v])=>o.visible=v);F._v=null;sun.castShadow=true;}};
const c2=document.createElement('canvas'),cb=document.createElement('canvas');
// dibuja el fotograma i del plano id sobre un lienzo de salida
F.foto1=(id,i,out)=>{const p=P[id];if(F.cur!==id){if(F.cur&&P[F.cur].fin)P[F.cur].fin();F.cur=id;F.A=null;F.nub=undefined;F.desnuda=false;F.front=null;F.lift=null;if(p.ini)p.ini();p.f(i,p.n>1?i/(p.n-1):0);F.settle(12);}
  p.f(i,p.n>1?i/(p.n-1):0);F.settle(6);const real=renderer.render.bind(renderer);
  if(F.lift){for(const ch of CH.active.values())for(const m of [ch.stkM,ch.tieM])if(m&&m.isInstancedMesh){if(!m.userData.m0)m.userData.m0=m.instanceMatrix.array.slice();const a=m.instanceMatrix.array,b=m.userData.m0;for(let k=0;k<m.count;k++){const x=F.lift(b[k*16+12]);const y=x*x*3.2;a[k*16+13]=b[k*16+13]+y;const s=clamp(1-(x-0.95)*2.6,0,1);for(const j of [0,1,2,4,5,6,8,9,10])a[k*16+j]=b[k*16+j]*s;}m.instanceMatrix.needsUpdate=true;}}
  F.step();const x=out.getContext('2d'),k=renderer.domElement;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  if(F.desnuda){F.bare(true);renderer.render(scene,camera);F.bare(false);}
  x.drawImage(k,0,0,out.width,out.height);
  if(F.B){F.A=F.B[1];CH.dirtyRings=true;F.settle(6);F.step(0);x.globalAlpha=F.B[2];x.drawImage(k,0,0,out.width,out.height);x.globalAlpha=1;F.A=F.B[0];}
  if(F.front!==null&&F.front!==undefined&&i<p.n*0.93){F.bare(true);renderer.render(scene,camera);F.bare(false);
    const W=out.width,H=out.height,pr=u=>{const v=new THREE.Vector3(u,0,F.front+SLOPE*u).project(camera);return [(v.x+1)/2*W,(1-v.y)/2*H];};const cd=new THREE.Vector3();camera.getWorldDirection(cd);
    const cu=camera.position.x+cd.x/Math.max(0.2,cd.z)*(F.front-camera.position.z),a=pr(cu-5),b=pr(cu+5),mm=(b[1]-a[1])/(b[0]-a[0]),yy=X=>a[1]+(X-a[0])*mm;
    c2.width=cb.width=W;c2.height=cb.height=H;const m=c2.getContext('2d'),n=cb.getContext('2d');n.filter='blur('+(H/270).toFixed(1)+'px)';n.beginPath();n.moveTo(-60,yy(-60));n.lineTo(W+60,yy(W+60));n.lineTo(W+60,Math.min(-80,yy(W+60)));n.lineTo(-60,Math.min(-80,yy(-60)));n.closePath();n.fill();
    m.drawImage(k,0,0,W,H);m.globalCompositeOperation='destination-in';m.drawImage(cb,0,0);x.drawImage(c2,0,0);}
  return out;};
F.out=document.createElement('canvas');
/* rodaje: cada plano a un trozo de H.264; todo junto en un solo archivo */
F.TOMAS={};F.est='';
F.rodar=async(ids,w,h,ss,mbps)=>{F.err=null;try{if(!F.on)F.start(w,h,ss);F.out.width=w;F.out.height=h;try{F.wl=await navigator.wakeLock.request('screen');}catch(e){}
  const ch=new MessageChannel();let go=null;ch.port1.onmessage=()=>go&&go();const tick=()=>new Promise(r=>{go=r;ch.port2.postMessage(0);});
  let cfg={codec:'avc1.640033',width:w,height:h,framerate:30,bitrate:mbps*1e6,bitrateMode:'variable',latencyMode:'quality',avc:{format:'annexb'},hardwareAcceleration:'prefer-hardware'};if(!(await VideoEncoder.isConfigSupported(cfg)).supported){cfg.hardwareAcceleration='no-preference';}
  F.t0=F.real();for(const id of ids){const L=[];let sz=0;const enc=new VideoEncoder({output:c=>{const b=new Uint8Array(c.byteLength);c.copyTo(b);L.push(b);sz+=b.length;},error:e=>{F.err='enc '+e.message;}});enc.configure(cfg);const n=P[id].n,t0=F.real();
    for(let i=0;i<n;i++){F.foto1(id,i,F.out);const vf=new VideoFrame(F.out,{timestamp:Math.round(i*1e6/30),duration:33333});enc.encode(vf,{keyFrame:i%30===0});vf.close();F.est=id+' '+(i+1)+'/'+n+' '+((F.real()-t0)/(i+1)).toFixed(0)+'ms/f '+(sz/1e6).toFixed(1)+'MB';while(enc.encodeQueueSize>4)await new Promise(r=>setTimeout(r,4));await tick();if(F.err||F.stop)throw new Error(F.err||'parado');}
    await enc.flush();enc.close();F.TOMAS[id]=new Blob(L);}
  F.est='FIN '+Object.entries(F.TOMAS).map(([k,b])=>k+':'+b.size).join(' ')+' '+((F.real()-F.t0)/1000).toFixed(0)+'s';}catch(e){F.err=String(e&&e.stack||e).slice(0,600);F.est='ERROR '+F.est;}};
F.bajar=async nombre=>{const ks=Object.keys(F.TOMAS),head=new TextEncoder().encode(JSON.stringify(ks.map(k=>[k,F.TOMAS[k].size]))),ln=new Uint8Array(new Uint32Array([head.length]).buffer),b=new Blob([ln,head,...ks.map(k=>F.TOMAS[k])],{type:'application/octet-stream'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nombre;document.body.appendChild(a);a.click();return b.size;};
F.prueba=(id,qs,w)=>{const r={};F.out.width=w||960;F.out.height=(w||960)*9/16;qs.forEach(q=>{const i=Math.round(q*(P[id].n-1));if(i>0&&F.cur===id){P[id].f(Math.max(0,i-1),(i-1)/(P[id].n-1));}F.foto1(id,i,F.out);r[id+'_'+Math.round(q*100)]=F.out.toDataURL('image/jpeg',0.9);});return {img:r};};
})();
