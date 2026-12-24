/* molecole_3d.js - atomi e molecole in 3D condivisi dalle pagine di Chimica.
   Usato da atomi_molecole_elementi.html, miscugli_soluzioni.html, trasformazioni_reazioni.html e acidi_basi.html.
   © 2026 Prof. T. Tutti i diritti riservati.

   Il vetro (materiali con userData.vetro) non scrive mai la profondità, così si vede ciò che c'è dentro.
   Uso:  var M3 = Molecole3D(THREE, {T_VOLO:.9, T_ATOMO:.32, T_SMONTA:1.1, T_ELET:1.5});
   I tempi restano scritti in cima a ogni pagina e arrivano qui come parametri,
   così azioni uguali hanno la stessa durata in tutta la pagina.
   La pagina prende i nomi che usa:  var Scena = M3.Scena, Molecola = M3.Molecola, ...
   Ogni modifica a questo file va provata in tutte le pagine di Chimica.
   Il costruttore Mol e saccarosio() vengono da biologia/biomolecole.html: se si cambia lì, valutare se allineare qui. */
(function(){
'use strict';
function Molecole3D(THREE, T){
T=T||{};
var T_VOLO=T.T_VOLO||.9,       /* s, protone o neutrone che entra o esce dal nucleo */
    T_ATOMO=T.T_ATOMO||.32,    /* s, comparsa di un atomo quando si costruisce una molecola */
    T_SMONTA=T.T_SMONTA||1.1,  /* s, la molecola si smonta o si ricompone */
    T_ELET=T.T_ELET||1.5;      /* s, un elettrone passa da un atomo all'altro */
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};

/* le pagine migrate caricano Three.js r187 e il kit luce, Atomi resta su r128: qui si distinguono */
var R187=typeof THREE!=='undefined'&&parseInt(THREE.REVISION,10)>150&&!!window.KitLuce;
/* ---- scena, materiali e forme di base ---- */
var V=function(x,y,z){return new THREE.Vector3(x,y,z);};
var COLA={H:'#f4f4f4',C:'#3d434c',N:'#3b6fe0',O:'#e0393e',Na:'#ab5cf2',Cl:'#3fbf5a',Fe:'#e08a3a',Ar:'#6fd0c9'};
var RA={H:.2,C:.3,N:.29,O:.29,Na:.36,Cl:.36,Fe:.32,Ar:.3};
var C_P='#4f86e8',C_N='#c3cad6',C_E='#e2504a';   /* protoni blu (positivi), neutroni grigio chiaro, elettroni rossi (negativi) */
function Scena(el){
 if(typeof THREE==='undefined'){el.insertAdjacentHTML('beforeend','<div class="fail">Il modello 3D richiede la connessione a internet. Riprova più tardi.</div>');return null;}
 var R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){el.insertAdjacentHTML('beforeend','<div class="fail">Questo browser non supporta il 3D (WebGL).</div>');return null;}
 R.setPixelRatio(Math.min(devicePixelRatio,2));el.insertBefore(R.domElement,el.firstChild);
 var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.05,200);
 var kit=null;
 if(R187){var lento=window.matchMedia&&matchMedia('(pointer:coarse)').matches;R.setPixelRatio(Math.min(devicePixelRatio||1,lento?1.6:2));
  kit=window.KitLuce(R,scene,{esposizione:1,ambiente:.5,hemi:.3,key:.72,fill:.22,mappa:lento?1024:2048,raggioOmbra:5});
  var oc=kit.key.shadow.camera;oc.left=-5.2;oc.right=5.2;oc.top=5;oc.bottom=-5;oc.updateProjectionMatrix();kit.key.position.set(-3.4,7.5,5.5);}
 else{
 scene.add(new THREE.AmbientLight(0xffffff,.6));
 var l1=new THREE.DirectionalLight(0xffffff,.8);l1.position.set(4,6,7);scene.add(l1);
 var l2=new THREE.DirectionalLight(0xbfd4ff,.3);l2.position.set(-5,-2,-4);scene.add(l2);}
 var V0={th:.35,ph:1.3},th=V0.th,ph=V0.ph,rad=7,rad0=7,fit=1,auto=false,mondo=null,agg=null;
 function usa(g,r,aggiorna){if(mondo)scene.remove(mondo);mondo=g;if(g){scene.add(g);if(R187)prepara(g);}rad0=r;rad=r;th=V0.th;ph=V0.ph;agg=aggiorna;}
 /* r187: ombre dalle parti piene (vetro, liquidi, fumo e scritte non ne fanno); gli oggetti ripetuti cambiano posto, quindi si disegnano sempre */
 function prepara(g){g.traverse(function(o){if(o.isInstancedMesh)o.frustumCulled=false;if(!o.isMesh||o.userData.senzaOmbra)return;var m=o.material;
  o.castShadow=!m.transparent&&!m.isMeshBasicMaterial&&!m.isShaderMaterial;o.receiveShadow=!m.isMeshBasicMaterial&&!m.isShaderMaterial;});}
 var cv=R.domElement,ptr=new Map(),pd=0;
 var dist=function(){var a=Array.from(ptr.values());return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);};
 cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);});
 cv.addEventListener('pointermove',function(e){if(!ptr.has(e.pointerId))return;var o=ptr.get(e.pointerId),n=[e.clientX,e.clientY];
  if(ptr.size===1){th-=(n[0]-o[0])*.008;ph=clamp(ph-(n[1]-o[1])*.008,.15,Math.PI-.15);}
  ptr.set(e.pointerId,n);if(ptr.size===2){var d=dist();if(pd)rad=clamp(rad*pd/d,rad0*.35,rad0*2.2);pd=d;}});
 var su=function(e){ptr.delete(e.pointerId);pd=0;};
 cv.addEventListener('pointerup',su);cv.addEventListener('pointercancel',su);
 cv.addEventListener('wheel',function(e){e.preventDefault();rad=clamp(rad*(1+e.deltaY*.001),rad0*.35,rad0*2.2);},{passive:false});
 function resize(){var w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();fit=Math.max(1,1.25/cam.aspect);}
 if(window.ResizeObserver)new ResizeObserver(resize).observe(el);else window.addEventListener('resize',resize);
 /* se i fotogrammi sono lenti la risoluzione scende da sola, a gradini */
 var pr0=R.getPixelRatio(),qual=1,somma=0,conta=0;
 function passo(dt){if(!R187||dt<=0||dt>.5)return;somma+=dt;if(++conta<40)return;var m=somma/conta;somma=conta=0;if(m>.042&&qual>.5){qual-=.25;R.setPixelRatio(Math.max(.75,pr0*qual));resize();}}
 var last=performance.now();
 (function loop(now){requestAnimationFrame(loop);
  var dt0=Math.max(0,(now-last)/1000),dt=Math.min(.05,dt0);last=now;     /* intervallo mai negativo */
  if(el.offsetParent===null&&!el.closest('.intero'))return;passo(dt0);
  if(auto&&!reduce)th+=dt*.25;
  if(agg)agg(dt);
  var d=rad*fit;cam.position.set(d*Math.sin(ph)*Math.sin(th),d*Math.cos(ph),d*Math.sin(ph)*Math.cos(th));cam.lookAt(0,0,0);R.render(scene,cam);})(last);
 resize();
 return {usa:usa,resize:resize,reset:function(){th=V0.th;ph=V0.ph;rad=rad0;},zoom:function(f){rad=clamp(rad*f,rad0*.35,rad0*2.2);},
  ruota:function(on){auto=on;},raggio:function(r){rad0=r;rad=r;}};
}
var GS=null,GC=null,matC={};
/* sfere degli atomi: lucide come palline smaltate con r187 */
function smalto(o){return R187?new THREE.MeshPhysicalMaterial(Object.assign({roughness:.34,clearcoat:.6,clearcoatRoughness:.22},o)):new THREE.MeshStandardMaterial(Object.assign({roughness:.4},o));}
function mat(c,op){var k=c+'|'+(op||1);if(!matC[k])matC[k]=R187?smalto({color:c,transparent:op!==undefined,opacity:op===undefined?1:op}):new THREE.MeshStandardMaterial({color:c,roughness:.42,metalness:.05,transparent:op!==undefined,opacity:op===undefined?1:op});return matC[k];}
function geo(){if(!GS){GS=new THREE.SphereGeometry(1,R187?32:28,R187?24:20);GC=new THREE.CylinderGeometry(1,1,1,14);}}
function palla(c,r,p,m){geo();var me=new THREE.Mesh(GS,m||mat(c));me.scale.setScalar(r);if(p)me.position.copy(p);return me;}
function cil(a,b,r,m){geo();var me=new THREE.Mesh(GC,m);posCil(me,a,b,r);return me;}
function posCil(me,a,b,r){var d=b.clone().sub(a),L=d.length();me.position.copy(a).add(b).multiplyScalar(.5);
 if(L>1e-6)me.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());me.scale.set(r,Math.max(1e-4,L),r);}
function testo(t,c,h){var cv=document.createElement('canvas'),x=cv.getContext('2d'),fs=64;x.font='700 '+fs+'px Calibri, Carlito, sans-serif';
 var w=Math.ceil(x.measureText(t).width)+28;cv.width=w;cv.height=fs+24;x.font='700 '+fs+'px Calibri, Carlito, sans-serif';
 x.fillStyle='rgba(10,15,26,.72)';var rr=20;x.beginPath();x.moveTo(rr,0);x.arcTo(w,0,w,cv.height,rr);x.arcTo(w,cv.height,0,cv.height,rr);x.arcTo(0,cv.height,0,0,rr);x.arcTo(0,0,w,0,rr);x.fill();
 x.fillStyle=c||'#fff';x.textBaseline='middle';x.fillText(t,14,cv.height/2+2);
 var tx=new THREE.CanvasTexture(cv);tx.minFilter=THREE.LinearFilter;if(R187)tx.colorSpace=THREE.SRGBColorSpace;
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false,toneMapped:false}));sp.renderOrder=10;
 var hh=h||.32;sp.scale.set(hh*w/cv.height,hh,1);return sp;}
function fibo(i,n){var y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996;return V(r*Math.cos(a),y,r*Math.sin(a));}

/* ---- atomo nel modello a gusci: nucleo di protoni e neutroni, elettroni su anelli ---- */
var NEUTRONI=[0,0,2,4,5,6,6,7,8,10,10,12,12,14,14,16,16,18,22,20,20];   /* isotopo più comune, da H (1) a Ca (20) */
function gusci(z){if(z<=20){var g=[],r=z,cap=[2,8,8,2];for(var k=0;k<4&&r>0;k++){var q=Math.min(cap[k],r);g.push(q);r-=q;}return g;}
 return z===26?[2,8,14,2]:[2,8,18,8];}
function posNucleo(n){var o=[];for(var i=0;i<n;i++){var r=.16*Math.cbrt(n)*Math.cbrt((i+.5)/n)*1.25;o.push(fibo(i,n).multiplyScalar(r));}return o;}
function tipiNucleo(p,nn){var t=[],a=0,b=0,n=p+nn;for(var i=0;i<n;i++){if(a*nn<=b*p&&a<p||b>=nn){t.push('p');a++;}else{t.push('n');b++;}}return t;}
function RG(k){return 1+.5*k;}
/* ne = numero di elettroni (default z, atomo neutro); con ne diverso da z l'atomo è uno ione.
   cedi(n) stacca gli n elettroni più esterni e ne dà le posizioni nel mondo; ricevi(pos) aggiunge un elettrone che arriva volando
   da quella posizione (tempo T_ELET); alone(q) accende un alone blu (carica positiva) o rosso (negativa), alone(0) lo spegne. */
var haloTex=null;
function haloTexture(){if(!haloTex){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),gr=x.createRadialGradient(64,64,8,64,64,64);
 gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.5)');gr.addColorStop(.78,'rgba(255,255,255,.2)');gr.addColorStop(1,'rgba(255,255,255,0)');
 x.fillStyle=gr;x.fillRect(0,0,128,128);haloTex=new THREE.CanvasTexture(c);}return haloTex;}
function giro(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}
function Atomo(z,nn,eti,ne){
 var g=new THREE.Group(),nuc=new THREE.Group(),elg=new THREE.Group();g.add(nuc);g.add(elg);
 var A={g:g,z:z,nn:nn,ne:ne===undefined?z:ne,part:[],el:[],anelli:[],tempo:0,eti:!!eti,hq:0,ha:0,ultimo:null};
 var halo=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTexture(),color:0xffffff,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));
 halo.renderOrder=-1;g.add(halo);
 function anello(k){var t=new THREE.Mesh(new THREE.TorusGeometry(RG(k),.008,6,120),new THREE.MeshBasicMaterial({color:0x4a5f86,transparent:true,opacity:.55}));
  t.rotation.set(Math.PI/2+.5+k*.35,k*.9,0);return t;}
 A.imposta=function(z,nn,anima,ne){
  ne=ne===undefined?z:ne;
  var pos=posNucleo(z+nn),tip=tipiNucleo(z,nn),usati={p:[],n:[]};
  A.part.forEach(function(q){usati[q.t].push(q);});
  var nuovo=[];
  for(var i=0;i<pos.length;i++){var t=tip[i],q=usati[t].shift();
   if(!q){q={t:t,m:palla(t==='p'?C_P:C_N,.125)};nuc.add(q.m);q.da=anima?fibo(Math.floor(Math.random()*40),40).multiplyScalar(RG(3)+1.2):pos[i].clone();q.m.position.copy(q.da);q.u=anima?0:1;}
   else{q.da=q.m.position.clone();q.u=anima?0:1;q.m.scale.setScalar(.125);}
   q.a=pos[i];q.via=false;nuovo.push(q);}
  ['p','n'].forEach(function(t){usati[t].forEach(function(q){q.da=q.m.position.clone();q.a=q.da.clone().normalize().multiplyScalar(RG(3)+1.5);q.u=anima?0:1;q.via=true;if(!anima)nuc.remove(q.m);else nuovo.push(q);});});
  A.part=nuovo;
  var gs=gusci(ne);
  while(A.anelli.length<gs.length){var an=anello(A.anelli.length);A.anelli.push(an);elg.add(an);}
  while(A.anelli.length>gs.length){elg.remove(A.anelli.pop());}
  var vecchi=A.el;A.el=[];A.ultimo=null;
  gs.forEach(function(q,k){for(var j=0;j<q;j++){var e=vecchi.filter(function(x){return x.k===k&&!x.preso;})[0];
   if(e){e.preso=true;e.cresce=e.cresce===undefined?1:e.cresce;
    if(e.n!==q||e.j!==j){e.off=giro((e.off||0)+e.j/e.n*2*Math.PI-j/q*2*Math.PI);}}   /* gli elettroni si rispaziano senza saltare */
   else{e={k:k,m:palla(C_E,.05),cresce:anima?0:1,off:0};elg.add(e.m);A.ultimo=e;}
   e.j=j;e.n=q;A.el.push(e);}});
  vecchi.forEach(function(e){if(!e.preso)elg.remove(e.m);e.preso=false;});
  A.el.forEach(function(e){e.preso=false;});
  A.z=z;A.nn=nn;A.ne=ne;};
 A.cedi=function(n){
  var ord=A.el.slice().sort(function(a,b){return b.k-a.k||b.j-a.j;}).slice(0,n);
  g.updateMatrixWorld(true);
  var pos=ord.map(function(e){return e.m.getWorldPosition(new THREE.Vector3());});
  A.imposta(A.z,A.nn,false,A.ne-n);return pos;};
 A.ricevi=function(pw){
  g.updateMatrixWorld(true);var da=elg.worldToLocal(pw.clone());
  A.imposta(A.z,A.nn,false,A.ne+1);var e=A.ultimo;if(e)e.volo={u:0,da:da,arco:.9};};
 A.alone=function(q,subito){A.hq=q;if(subito)A.ha=q?1:0;};
 A.agg=function(dt){A.tempo+=dt;
  A.part=A.part.filter(function(q){if(q.u<1){q.u=Math.min(1,q.u+dt/T_VOLO);var s=q.u*q.u*(3-2*q.u);q.m.position.lerpVectors(q.da,q.a,s);
    if(q.via){q.m.scale.setScalar(.125*(1-s));if(q.u>=1){nuc.remove(q.m);return false;}}}return true;});
  A.el.forEach(function(e){var an=A.anelli[e.k];if(!an)return;if(e.off){e.off*=Math.exp(-dt*3.5);if(Math.abs(e.off)<.002)e.off=0;}
   var w=.9/(e.k+1),ang=e.j/e.n*Math.PI*2+A.tempo*w+(e.off||0);
   var p=V(Math.cos(ang)*RG(e.k),Math.sin(ang)*RG(e.k),0).applyEuler(an.rotation);
   if(e.volo){var v=e.volo;v.u=Math.min(1,v.u+dt/T_ELET);var s=v.u*v.u*(3-2*v.u);p=v.da.clone().lerp(p,s);p.y+=Math.sin(Math.PI*s)*v.arco;if(v.u>=1)e.volo=null;}
   e.m.position.copy(p);
   if(e.cresce<1){e.cresce=Math.min(1,e.cresce+dt/T_VOLO);}e.m.scale.setScalar(.05*e.cresce);});
  /* alone dello ione */
  var t=A.hq?1:0;A.ha+=(t-A.ha)*(1-Math.exp(-dt*3));if(!A.hq&&A.ha<.01)A.ha=0;
  halo.visible=A.ha>0;if(halo.visible){var col=A.hq>0?C_P:C_E;halo.material.color.set(col);halo.material.opacity=.7*A.ha;
   var R=2*(RG(Math.max(0,A.anelli.length-1))+.55);halo.scale.set(R,R,1);}
  if(!reduce)nuc.rotation.y+=dt*.3;};
 A.imposta(z,nn,false,A.ne);
 return A;}

/* ---- molecole: atomi [elemento, x, y, z] e legami [i, j, ordine] ---- */
var MOL=[
 {k:'H2',n:'Idrogeno',f:'H₂',tipo:0,at:[['H',-.37,0,0],['H',.37,0,0]],lg:[[0,1,1]],d:'Due atomi di idrogeno legati. È una sostanza semplice, perché ha un solo tipo di atomo. È il gas più leggero che esista.'},
 {k:'O2',n:'Ossigeno',f:'O₂',tipo:0,at:[['O',-.6,0,0],['O',.6,0,0]],lg:[[0,1,2]],d:'Due atomi di ossigeno uniti da un legame doppio. È l\'ossigeno dell\'aria che respiriamo.'},
 {k:'O3',n:'Ozono',f:'O₃',tipo:0,at:[['O',0,.33,0],['O',-1.09,-.34,0],['O',1.09,-.34,0]],lg:[[0,1,2],[0,2,1]],d:'Tre atomi di ossigeno. È ancora l\'elemento ossigeno, ma è un\'altra sostanza, l\'ozono. In alto nell\'atmosfera ci protegge dai raggi ultravioletti del Sole.'},
 {k:'N2',n:'Azoto',f:'N₂',tipo:0,at:[['N',-.55,0,0],['N',.55,0,0]],lg:[[0,1,3]],d:'Due atomi di azoto uniti da un legame triplo, molto forte. Quasi quattro quinti dell\'aria sono azoto.'},
 {k:'Fe',n:'Ferro',f:'Fe',tipo:0,ret:'fe',d:'Nei metalli non ci sono molecole. Gli atomi di ferro stanno impilati uno accanto all\'altro in un reticolo ordinato.'},
 {k:'H2O',n:'Acqua',f:'H₂O',tipo:1,at:[['O',0,.12,0],['H',-.76,-.47,0],['H',.76,-.47,0]],lg:[[0,1,1],[0,2,1]],d:'Due atomi di idrogeno e uno di ossigeno. È una sostanza composta, perché ha atomi di elementi diversi legati insieme.'},
 {k:'CO2',n:'Anidride carbonica',f:'CO₂',tipo:1,at:[['C',0,0,0],['O',-1.16,0,0],['O',1.16,0,0]],lg:[[0,1,2],[0,2,2]],d:'Un atomo di carbonio e due di ossigeno. La buttiamo fuori respirando, le piante la usano per la fotosintesi.'},
 {k:'CH4',n:'Metano',f:'CH₄',tipo:1,at:[['C',0,0,0],['H',.63,.63,.63],['H',.63,-.63,-.63],['H',-.63,.63,-.63],['H',-.63,-.63,.63]],lg:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],d:'Un atomo di carbonio e quattro di idrogeno. È il gas dei fornelli di casa.'},
 {k:'NH3',n:'Ammoniaca',f:'NH₃',tipo:1,at:[['N',0,.12,0],['H',.94,-.27,0],['H',-.47,-.27,.81],['H',-.47,-.27,-.81]],lg:[[0,1,1],[0,2,1],[0,3,1]],d:'Un atomo di azoto e tre di idrogeno. Ha un odore pungente e serve a fare i concimi.'},
 {k:'NaCl',n:'Sale da cucina',f:'NaCl',tipo:1,ret:'nacl',d:'Sodio e cloro alternati in un reticolo a cubetti. Da solo il sodio è un metallo che reagisce con l\'acqua e il cloro è un gas velenoso, legati formano il sale che mangiamo.'}];
function reticolo(tipo){var at=[];
 if(tipo==='fe'){for(var i=0;i<3;i++)for(var j=0;j<3;j++)for(var k=0;k<3;k++)at.push(['Fe',(i-1)*.95,(j-1)*.95,(k-1)*.95]);
  for(i=0;i<2;i++)for(j=0;j<2;j++)for(k=0;k<2;k++)at.push(['Fe',(i-.5)*.95,(j-.5)*.95,(k-.5)*.95]);}
 else for(i=0;i<3;i++)for(j=0;j<3;j++)for(k=0;k<3;k++)at.push([(i+j+k)%2?'Na':'Cl',(i-1)*.9,(j-1)*.9,(k-1)*.9]);
 return at;}
function contaAtomi(at){var c={};at.forEach(function(a){c[a[0]]=(c[a[0]]||0)+1;});return c;}
var NOME_EL={H:'idrogeno',C:'carbonio',N:'azoto',O:'ossigeno',Na:'sodio',Cl:'cloro',Fe:'ferro',Ar:'argon'};
function Molecola(M){
 var g=new THREE.Group(),at=M.ret?reticolo(M.ret):M.at,lg=M.lg||[],O={g:g,atomi:[],leg:[],t:0,sm:0,smA:0,sp:[]};
 var MB=new THREE.MeshStandardMaterial({color:0xa9b2bd,roughness:.5,transparent:true,opacity:1});O.MB=MB;
 var sc=M.ret?.62:1;
 at.forEach(function(a,i){var p=V(a[1],a[2],a[3]),m=palla(COLA[a[0]],RA[a[0]]*(M.ret?1.25:1),p,new THREE.MeshStandardMaterial({color:COLA[a[0]],roughness:.42,metalness:a[0]==='Fe'?.35:.05}));
  m.scale.setScalar(0.0001);g.add(m);var s=testo(a[0],'#fff',.26);s.position.copy(p);s.visible=false;g.add(s);O.sp.push(s);
  O.atomi.push({m:m,p:p,r:RA[a[0]]*(M.ret?1.25:1),el:a[0],t0:i*T_ATOMO*(M.ret?.25:1)});});
 lg.forEach(function(l){var a=O.atomi[l[0]].p,b=O.atomi[l[1]].p,d=b.clone().sub(a).normalize(),pe=V(-d.y,d.x,0);if(pe.length()<.1)pe=V(0,0,1);pe.normalize();
  for(var q=0;q<l[2];q++){var off=pe.clone().multiplyScalar((q-(l[2]-1)/2)*.12);var me=cil(a.clone().add(off),b.clone().add(off),l[2]>1?.045:.07,MB);me.visible=false;g.add(me);
   O.leg.push({m:me,i:l[0],j:l[1],off:off,r:l[2]>1?.045:.07});}});
 O.durata=(at.length-1)*T_ATOMO*(M.ret?.25:1)+T_ATOMO;
 var cen=V(0,0,0);O.atomi.forEach(function(a){cen.add(a.p);});cen.multiplyScalar(1/O.atomi.length);O.cen=cen;
 O.simboli=function(on){O.on=on;};O.on=true;
 O.agg=function(dt){O.t+=dt;
  if(O.smA!==O.sm){O.smA=O.sm>O.smA?Math.min(O.sm,O.smA+dt/T_SMONTA):Math.max(O.sm,O.smA-dt/T_SMONTA);}
  var s=O.smA*O.smA*(3-2*O.smA);
  O.atomi.forEach(function(a,i){var u=clamp((O.t-a.t0)/T_ATOMO,0,1),e=u<1?u*u*(3-2*u)*1.12-(u>.8?(u-.8)*.6:0):1;
   var dir=a.p.clone().sub(O.cen);if(dir.length()<.05)dir.set(0,0,0);
   var p=a.p.clone().add(dir.multiplyScalar(s*(M.ret?.6:.8)));a.m.position.copy(p);a.m.scale.setScalar(a.r*Math.max(.0001,e));
   O.sp[i].position.copy(p).add(V(0,a.r+.12,0));O.sp[i].visible=O.on&&u>=1;});
  O.leg.forEach(function(l){var A=O.atomi[l.i],B=O.atomi[l.j],ok=O.t>=Math.max(A.t0,B.t0)+T_ATOMO;l.m.visible=ok&&s<.98;
   if(ok)posCil(l.m,A.m.position.clone().add(l.off),B.m.position.clone().add(l.off),l.r*(1-s));});
  MB.opacity=1-s;};
 var maxr=0;O.atomi.forEach(function(a){maxr=Math.max(maxr,a.p.length()+a.r);});O.raggio=maxr;
 return O;}


/* ---- zoom a tappe: ogni tappa è uno strato che si ingrandisce e sfuma nel successivo ---- */
function strato(){var g=new THREE.Group();g.userData.mat=[];return g;}
function regMat(g){g.traverse(function(o){if(o.material&&g.userData.mat.indexOf(o.material)<0){o.material=o.material.clone();o.material.transparent=true;g.userData.mat.push(o.material);}});}
/* u va da 0 all'ultima tappa; ogni strato k è pieno quando u = k, poi cresce di "fattore" volte e sparisce */
function tappe(L,u,fattore){fattore=fattore||7;
 L.forEach(function(l,k){var d=u-k,o=clamp(1-Math.abs(d)*1.6,0,1);l.visible=o>.01;if(!l.visible)return;l.scale.setScalar(Math.pow(fattore,d));
  l.userData.mat.forEach(function(m){m.opacity=o*(m.userData.op0||(m.userData.op0=m.opacity||1));m.depthWrite=o>.95&&!m.userData.vetro;});});}
function sfera(){geo();return GS;}

/* ---- tante particelle che si muovono in un recipiente ----
   opz.forme  elenco di forme, ognuna {n, parti:[[colore, raggio, x, y, z], ...]} (una molecola = più sfere rigide)
   opz.box    mezze misure [x, y, z] del recipiente (le particelle rimbalzano sulle pareti)
   opz.moto   'solido' (vibrano ferme), 'liquido' (scorrono una sull'altra), 'aeriforme' (corrono dritte)
   opz.pos    facoltativo, posizioni iniziali (servono per il solido)
   opz.vel    facoltativo, velocità (unità al secondo)
   Ogni particella in P.part ha p (posizione), q (rotazione), forma; con libera = false la pagina
   la muove da sé (per esempio uno ione che si stacca dal cristallo) e P.agg la disegna soltanto. */
function Particelle(opz){
 var g=new THREE.Group(),box=opz.box||[1.7,1.7,1.7],moto=opz.moto||'liquido',
  vel=opz.vel||(moto==='aeriforme'?1.4:(moto==='liquido'?.5:0)),P={g:g,part:[],t:0},dummy=new THREE.Object3D(),gruppi={};
 geo();
 opz.forme.forEach(function(f,fi){f.parti.forEach(function(s){var k=s[0]+'|'+s[1];if(!gruppi[k])gruppi[k]={c:s[0],r:s[1],n:0};gruppi[k].n+=f.n;});});
 Object.keys(gruppi).forEach(function(k){var gr=gruppi[k];gr.im=new THREE.InstancedMesh(GS,smalto({color:gr.c}),gr.n);gr.i=0;g.add(gr.im);});
 var rnd=function(){return V(Math.random()-.5,Math.random()-.5,Math.random()-.5);};
 opz.forme.forEach(function(f,fi){for(var i=0;i<f.n;i++){var j=P.part.length,
   p=opz.pos&&opz.pos[j]?opz.pos[j].clone():V((Math.random()*2-1)*box[0],(Math.random()*2-1)*box[1],(Math.random()*2-1)*box[2]);
   P.part.push({forma:fi,p:p,p0:p.clone(),v:rnd().normalize().multiplyScalar(vel),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random()*6,Math.random()*6,Math.random()*6)),
    w:rnd().normalize(),fase:Math.random()*6,libera:true,s:1});}});
 P.agg=function(dt){P.t+=dt;var q=new THREE.Quaternion();
  Object.keys(gruppi).forEach(function(k){gruppi[k].i=0;});
  P.part.forEach(function(m,j){
   if(m.libera){
    if(moto==='solido'){m.p.set(m.p0.x+Math.sin(P.t*9+m.fase)*.025,m.p0.y+Math.sin(P.t*8+m.fase*1.3)*.025,m.p0.z+Math.sin(P.t*10+m.fase*.7)*.025);}
    else{m.p.addScaledVector(m.v,dt);
     if(moto==='liquido'){m.v.add(rnd().multiplyScalar(dt*2));m.v.clampLength(0,vel);}
     ['x','y','z'].forEach(function(a,ia){if(Math.abs(m.p[a])>box[ia]){m.p[a]=Math.sign(m.p[a])*box[ia];m.v[a]*=-1;}});
     if(!reduce){q.setFromAxisAngle(m.w,dt*(moto==='aeriforme'?2.5:1.5));m.q.premultiply(q);}}}
   opz.forme[m.forma].parti.forEach(function(s){var gr=gruppi[s[0]+'|'+s[1]];
    dummy.position.copy(m.p).add(V(s[2],s[3],s[4]).multiplyScalar(m.s).applyQuaternion(m.q));dummy.quaternion.copy(m.q);dummy.scale.setScalar(s[1]*m.s);dummy.updateMatrix();
    gr.im.setMatrixAt(gr.i++,dummy.matrix);});});
  Object.keys(gruppi).forEach(function(k){gruppi[k].im.instanceMatrix.needsUpdate=true;});};
 P.agg(0);
 return P;}


/* ---- costruttore di molecole con la geometria dei legami (lo stesso di biologia/biomolecole.html) ----
   Mol: atomi (elemento, posizione) e legami; idrogeni() aggiunge gli idrogeni mancanti con la geometria tetraedrica.
   saccarosio(): glucosio e fruttosio uniti da un ossigeno, come in Le biomolecole. */
var LUNG={CC:1,CH:.72,OH:.66,CO:.95,CN:.95,NH:.68,PO:1.05};
function lung(a,b){return LUNG[a+b]||LUNG[b+a]||1;}
function Mol(){this.at=[];this.bo=[];this.extra=[];this.acqua=[];this.etich=[];this.aloni=[];}
Mol.prototype.atomo=function(el,p,parte){this.at.push({el:el,p:p.clone(),parte:parte||0,leg:[]});return this.at.length-1;};
Mol.prototype.lega=function(a,b,o){this.bo.push({a:a,b:b,o:o||1});this.at[a].leg.push(b);this.at[b].leg.push(a);};
Mol.prototype.attacca=function(a,el,dir,parte){var A=this.at[a];var i=this.atomo(el,A.p.clone().add(dir.clone().normalize().multiplyScalar(lung(A.el,el))),parte==null?A.parte:parte);this.lega(a,i,1);return i;};
Mol.prototype.dirs=function(a){var A=this.at[a],me=this;return A.leg.map(function(k){return me.at[k].p.clone().sub(A.p).normalize();});};
function perp(v){var t=Math.abs(v.x)<.9?V(1,0,0):V(0,1,0);return t.cross(v).normalize();}
/* direzioni libere: tot legami in tutto, geometria 'tet' o 'trig'; rif orienta la scelta quando c'è un solo legame */
Mol.prototype.libere=function(a,tot,geo,rif){
 var b=this.dirs(a),k=b.length,out=[];
 if(geo==='trig'){
  if(k===2){out.push(b[0].clone().add(b[1]).negate().normalize());}
  else if(k===1){var u=rif?rif.clone().sub(b[0].clone().multiplyScalar(rif.dot(b[0]))).normalize():perp(b[0]);
   [1,-1].forEach(function(s){out.push(b[0].clone().multiplyScalar(-.5).add(u.clone().multiplyScalar(s*.866)));});}
  return out;}
 if(k===3){out.push(b[0].clone().add(b[1]).add(b[2]).negate().normalize());}
 else if(k===2){var m=b[0].clone().add(b[1]).negate().normalize(),n=b[0].clone().cross(b[1]).normalize(),a2=.955;
  out.push(m.clone().multiplyScalar(Math.cos(a2)).add(n.clone().multiplyScalar(Math.sin(a2))));
  out.push(m.clone().multiplyScalar(Math.cos(a2)).add(n.clone().multiplyScalar(-Math.sin(a2))));}
 else if(k===1){var u2=rif?rif.clone().sub(b[0].clone().multiplyScalar(rif.dot(b[0]))).normalize():perp(b[0]),v2=b[0].clone().cross(u2).normalize();
  for(var j=0;j<3;j++){var f=j*2.0944;out.push(b[0].clone().multiplyScalar(-1/3).add(u2.clone().multiplyScalar(.9428*Math.cos(f))).add(v2.clone().multiplyScalar(.9428*Math.sin(f))));}}
 else if(k===0){[V(1,1,1),V(1,-1,-1),V(-1,1,-1),V(-1,-1,1)].forEach(function(d){out.push(d.normalize());});}
 return out.slice(0,Math.max(0,tot-k));};
/* riempie con idrogeni tutti gli atomi che hanno legami liberi */
Mol.prototype.idrogeni=function(){
 var VAL={C:4,N:3,O:2},me=this,n=this.at.length;
 for(var i=0;i<n;i++){var A=this.at[i];if(!VAL[A.el]||A.noH)continue;
  var ord=0;this.bo.forEach(function(b){if(b.a===i||b.b===i)ord+=b.o;});
  var manca=VAL[A.el]-ord;if(manca<=0)continue;
  var doppio=this.bo.some(function(b){return (b.a===i||b.b===i)&&b.o===2;});
  var geo=doppio&&A.el==='C'?'trig':'tet',tot=geo==='trig'?3:(A.el==='O'?2:(A.el==='N'?3:4));
  if(A.el==='O'){/* ossigeno con un legame: l'idrogeno a 105 gradi circa */
   var b0=this.dirs(i)[0],u=perp(b0);this.attacca(i,'H',b0.clone().multiplyScalar(-.26).add(u.multiplyScalar(.97)));continue;}
  if(A.el==='N'&&A.leg.length===1){var bN=this.dirs(i)[0],uN=perp(bN),vN=bN.clone().cross(uN);
   for(var j=0;j<2;j++){var f=j*2.0944+.5;this.attacca(i,'H',bN.clone().multiplyScalar(-1/3).add(uN.clone().multiplyScalar(.9428*Math.cos(f))).add(vN.clone().multiplyScalar(.9428*Math.sin(f))));}continue;}
  var d=this.libere(i,tot,geo,A.rif);
  d.slice(0,manca).forEach(function(v){me.attacca(i,'H',v);});}
 return this;};
/* catena a zig zag di n carboni da p0 lungo dir, nel piano con la normale nor */
Mol.prototype.catena=function(n,p0,dir,nor,parte,doppi,piega){
 var idx=[],d=dir.clone().normalize(),s=nor.clone().cross(d).normalize(),p=p0.clone(),lato=1;
 for(var i=0;i<n;i++){
  if(i>0){if(piega&&piega[i]){d.applyAxisAngle(nor,piega[i]);s=nor.clone().cross(d).normalize();}
   p=p.clone().add(d.clone().multiplyScalar(.82)).add(s.clone().multiplyScalar(.57*lato));lato=-lato;}
  idx.push(this.atomo('C',p,parte));
  if(i>0)this.lega(idx[i-1],idx[i],doppi&&doppi[i]?2:1);}
 return idx;};
Mol.prototype.orizzontale=function(ang){var q=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),ang==null?-Math.PI/2*.8:ang);
 this.at.forEach(function(a){a.p.applyQuaternion(q);});this.acqua.forEach(function(w){w.p.applyQuaternion(q);w.d.applyQuaternion(q);});
 if(this.parti)this.parti.forEach(function(v){v.applyQuaternion(q);});return this;};
Mol.prototype.centra=function(){var c=V(0,0,0),n=0;this.at.forEach(function(a){c.add(a.p);n++;});this.extra.forEach(function(e){c.add(e.p);n++;});
 if(n)c.multiplyScalar(1/n);this.at.forEach(function(a){a.p.sub(c);});this.extra.forEach(function(e){e.p.sub(c);});this.acqua.forEach(function(w){w.p.sub(c);});
 this.etich.forEach(function(e){e.p.sub(c);});this.aloni.forEach(function(e){e.p.sub(c);});return this;};
/* --- carboidrati (anelli semplificati, ossidrili sopra o sotto il piano come negli schemi) --- */
/* anello di n atomi nel piano xy; el[i] elemento; sost[i] per ogni carbonio dice cosa va 'su' e 'giu' */
function anello(m,n,R,c0,el,sost,parte){
 var idx=[];for(var i=0;i<n;i++){var f=Math.PI/2+i*2*Math.PI/n;idx.push(m.atomo(el[i],c0.clone().add(V(R*Math.cos(f),R*Math.sin(f),n===6?(i%2?.2:-.2):0)),parte));}
 for(i=0;i<n;i++)m.lega(idx[i],idx[(i+1)%n]);
 idx.forEach(function(a,i){if(!sost[i])return;var d=m.libere(a,4,'tet');if(d.length<2)return;
  var su=d[0].z>d[1].z?d[0]:d[1],giu=su===d[0]?d[1]:d[0];
  [['su',su],['giu',giu]].forEach(function(q){var cosa=sost[i][q[0]];if(!cosa)return;
   if(cosa==='OH'){m.attacca(a,'O',q[1]);}
   else if(cosa==='CH2OH'){var c=m.attacca(a,'C',q[1]);var dd=m.libere(c,4,'tet',V(0,0,q[0]==='su'?1:-1));m.attacca(c,'O',dd[0]);}
   else if(cosa==='LINK'){m.link={a:a,d:q[1].clone()};}});});
 return idx;}
/* alfa-glucosio: anello O, C1..C5 */
var SOST_GLU=[null,{giu:'OH'},{giu:'OH'},{su:'OH'},{giu:'OH'},{su:'CH2OH'}];
function glucosio(){var m=new Mol();anello(m,6,1,V(0,0,0),['O','C','C','C','C','C'],SOST_GLU);return m.idrogeni().orizzontale();}
/* beta-fruttosio: anello O, C2, C3, C4, C5 */
var SOST_FRU=[null,{su:'OH',giu:'CH2OH'},{su:'OH'},{giu:'OH'},{su:'CH2OH'}];
function fruttosio(){var m=new Mol();anello(m,5,.85,V(0,0,0),['O','C','C','C','C'],SOST_FRU);return m.idrogeni().orizzontale();}
/* saccarosio: glucosio (C1, sotto) e fruttosio (C2) uniti da un ossigeno; esce una molecola d'acqua */
function saccarosio(){
 var g=new Mol();var sg=SOST_GLU.slice();sg[1]={giu:'LINK'};anello(g,6,1,V(0,0,0),['O','C','C','C','C','C'],sg,0);
 var Lg=g.link,Ob=g.attacca(Lg.a,'O',Lg.d,0);
 var f=new Mol();var sf=SOST_FRU.slice();sf[1]={giu:'CH2OH',su:'LINK'};anello(f,5,.85,V(0,0,0),['O','C','C','C','C'],sf,1);
 /* ruota il fruttosio perché si allontani dal glucosio, con il suo carbonio legato vicino all'ossigeno del ponte */
 var Lf=f.link,cf=V(0,0,0),cg=V(0,0,0);f.at.forEach(function(a){cf.add(a.p);});cf.multiplyScalar(1/f.at.length);
 g.at.forEach(function(a){cg.add(a.p);});cg.multiplyScalar(1/g.at.length);
 var u=g.at[Ob].p.clone().sub(cg).normalize();
 var q=new THREE.Quaternion().setFromUnitVectors(cf.clone().sub(f.at[Lf.a].p).normalize(),u);
 f.at.forEach(function(a){a.p.applyQuaternion(q);});
 var spost=g.at[Ob].p.clone().add(u.clone().multiplyScalar(lung('O','C'))).sub(f.at[Lf.a].p);
 var base=g.at.length;f.at.forEach(function(a){g.atomo(a.el,a.p.clone().add(spost),1);});
 f.bo.forEach(function(b){g.lega(b.a+base,b.b+base,b.o);});
 g.lega(Ob,Lf.a+base);g.idrogeni();
 g.acqua.push({p:g.at[Ob].p.clone(),d:g.at[Ob].p.clone().normalize().add(V(0,-.6,.6)).normalize()});
 g.parti=[V(-3.2,1.6,0),V(3.2,-1.6,0)];g.orizzontale();g.acqua[0].d=V(0,1,.8).normalize();return g.centra();}
/* molecola costruita con Mol come gruppo 3D a sfere e bastoncini; scala s; restituisce anche gli idrogeni degli OH */
var R_EL={C:.3,H:.2,O:.29,N:.29};
function daMol(m,s){var g=new THREE.Group(),mb=new THREE.MeshStandardMaterial({color:0xa9b2bd,roughness:.5});
 m.at.forEach(function(a){g.add(palla(COLA[a.el],R_EL[a.el]*s*.85,a.p.clone().multiplyScalar(s)));});
 m.bo.forEach(function(b){g.add(cil(m.at[b.a].p.clone().multiplyScalar(s),m.at[b.b].p.clone().multiplyScalar(s),.035*s,mb));});
 var oh=[];m.at.forEach(function(a,i){if(a.el!=='H')return;var o=m.at[a.leg[0]];if(o.el==='O')oh.push({h:a.p.clone().multiplyScalar(s),dir:a.p.clone().sub(o.p).normalize()});});
 g.userData.oh=oh;return g;}

return {V:V,clamp:clamp,COLA:COLA,RA:RA,C_P:C_P,C_N:C_N,C_E:C_E,NOME_EL:NOME_EL,NEUTRONI:NEUTRONI,MOL:MOL,
 Scena:Scena,mat:mat,geo:geo,sfera:sfera,palla:palla,cil:cil,posCil:posCil,testo:testo,fibo:fibo,
 gusci:gusci,posNucleo:posNucleo,tipiNucleo:tipiNucleo,RG:RG,Atomo:Atomo,reticolo:reticolo,contaAtomi:contaAtomi,Molecola:Molecola,
 strato:strato,regMat:regMat,tappe:tappe,Particelle:Particelle,Mol:Mol,saccarosio:saccarosio,daMol:daMol};
}
window.Molecole3D=Molecole3D;
})();
