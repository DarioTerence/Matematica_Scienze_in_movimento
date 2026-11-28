/* molecole_3d.js - atomi e molecole in 3D condivisi dalle pagine di Chimica.
   Usato da atomi_molecole_elementi.html e miscugli_soluzioni.html.
   © 2026 Prof. T. Tutti i diritti riservati.

   Il vetro (materiali con userData.vetro) non scrive mai la profondità, così si vede ciò che c'è dentro.
   Uso:  var M3 = Molecole3D(THREE, {T_VOLO:.9, T_ATOMO:.32, T_SMONTA:1.1});
   I tempi restano scritti in cima a ogni pagina e arrivano qui come parametri,
   così azioni uguali hanno la stessa durata in tutta la pagina.
   La pagina prende i nomi che usa:  var Scena = M3.Scena, Molecola = M3.Molecola, ...
   Ogni modifica a questo file va provata in tutte le pagine di Chimica. */
(function(){
'use strict';
function Molecole3D(THREE, T){
T=T||{};
var T_VOLO=T.T_VOLO||.9,       /* s, protone o neutrone che entra o esce dal nucleo */
    T_ATOMO=T.T_ATOMO||.32,    /* s, comparsa di un atomo quando si costruisce una molecola */
    T_SMONTA=T.T_SMONTA||1.1;  /* s, la molecola si smonta o si ricompone */
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};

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
 scene.add(new THREE.AmbientLight(0xffffff,.6));
 var l1=new THREE.DirectionalLight(0xffffff,.8);l1.position.set(4,6,7);scene.add(l1);
 var l2=new THREE.DirectionalLight(0xbfd4ff,.3);l2.position.set(-5,-2,-4);scene.add(l2);
 var V0={th:.35,ph:1.3},th=V0.th,ph=V0.ph,rad=7,rad0=7,fit=1,auto=false,mondo=null,agg=null;
 function usa(g,r,aggiorna){if(mondo)scene.remove(mondo);mondo=g;if(g)scene.add(g);rad0=r;rad=r;th=V0.th;ph=V0.ph;agg=aggiorna;}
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
 var last=performance.now();
 (function loop(now){requestAnimationFrame(loop);
  var dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;     /* intervallo mai negativo */
  if(el.offsetParent===null&&!el.closest('.intero'))return;
  if(auto&&!reduce)th+=dt*.25;
  if(agg)agg(dt);
  var d=rad*fit;cam.position.set(d*Math.sin(ph)*Math.sin(th),d*Math.cos(ph),d*Math.sin(ph)*Math.cos(th));cam.lookAt(0,0,0);R.render(scene,cam);})(last);
 resize();
 return {usa:usa,resize:resize,reset:function(){th=V0.th;ph=V0.ph;rad=rad0;},zoom:function(f){rad=clamp(rad*f,rad0*.35,rad0*2.2);},
  ruota:function(on){auto=on;},raggio:function(r){rad0=r;rad=r;}};
}
var GS=null,GC=null,matC={};
function mat(c,op){var k=c+'|'+(op||1);if(!matC[k])matC[k]=new THREE.MeshStandardMaterial({color:c,roughness:.42,metalness:.05,transparent:op!==undefined,opacity:op===undefined?1:op});return matC[k];}
function geo(){if(!GS){GS=new THREE.SphereGeometry(1,28,20);GC=new THREE.CylinderGeometry(1,1,1,14);}}
function palla(c,r,p,m){geo();var me=new THREE.Mesh(GS,m||mat(c));me.scale.setScalar(r);if(p)me.position.copy(p);return me;}
function cil(a,b,r,m){geo();var me=new THREE.Mesh(GC,m);posCil(me,a,b,r);return me;}
function posCil(me,a,b,r){var d=b.clone().sub(a),L=d.length();me.position.copy(a).add(b).multiplyScalar(.5);
 if(L>1e-6)me.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());me.scale.set(r,Math.max(1e-4,L),r);}
function testo(t,c,h){var cv=document.createElement('canvas'),x=cv.getContext('2d'),fs=64;x.font='700 '+fs+'px Calibri, Carlito, sans-serif';
 var w=Math.ceil(x.measureText(t).width)+28;cv.width=w;cv.height=fs+24;x.font='700 '+fs+'px Calibri, Carlito, sans-serif';
 x.fillStyle='rgba(10,15,26,.72)';var rr=20;x.beginPath();x.moveTo(rr,0);x.arcTo(w,0,w,cv.height,rr);x.arcTo(w,cv.height,0,cv.height,rr);x.arcTo(0,cv.height,0,0,rr);x.arcTo(0,0,w,0,rr);x.fill();
 x.fillStyle=c||'#fff';x.textBaseline='middle';x.fillText(t,14,cv.height/2+2);
 var tx=new THREE.CanvasTexture(cv);tx.minFilter=THREE.LinearFilter;
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.renderOrder=10;
 var hh=h||.32;sp.scale.set(hh*w/cv.height,hh,1);return sp;}
function fibo(i,n){var y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996;return V(r*Math.cos(a),y,r*Math.sin(a));}

/* ---- atomo nel modello a gusci: nucleo di protoni e neutroni, elettroni su anelli ---- */
var NEUTRONI=[0,0,2,4,5,6,6,7,8,10,10,12,12,14,14,16,16,18,22,20,20];   /* isotopo più comune, da H (1) a Ca (20) */
function gusci(z){if(z<=20){var g=[],r=z,cap=[2,8,8,2];for(var k=0;k<4&&r>0;k++){var q=Math.min(cap[k],r);g.push(q);r-=q;}return g;}
 return z===26?[2,8,14,2]:[2,8,18,8];}
function posNucleo(n){var o=[];for(var i=0;i<n;i++){var r=.16*Math.cbrt(n)*Math.cbrt((i+.5)/n)*1.25;o.push(fibo(i,n).multiplyScalar(r));}return o;}
function tipiNucleo(p,nn){var t=[],a=0,b=0,n=p+nn;for(var i=0;i<n;i++){if(a*nn<=b*p&&a<p||b>=nn){t.push('p');a++;}else{t.push('n');b++;}}return t;}
function RG(k){return 1+.5*k;}
function Atomo(z,nn,eti){
 var g=new THREE.Group(),nuc=new THREE.Group(),elg=new THREE.Group();g.add(nuc);g.add(elg);
 var A={g:g,z:z,nn:nn,part:[],el:[],anelli:[],tempo:0,eti:!!eti};
 function anello(k){var t=new THREE.Mesh(new THREE.TorusGeometry(RG(k),.008,6,120),new THREE.MeshBasicMaterial({color:0x4a5f86,transparent:true,opacity:.55}));
  t.rotation.set(Math.PI/2+.5+k*.35,k*.9,0);return t;}
 A.imposta=function(z,nn,anima){
  var pos=posNucleo(z+nn),tip=tipiNucleo(z,nn),usati={p:[],n:[]};
  A.part.forEach(function(q){usati[q.t].push(q);});
  var nuovo=[];
  for(var i=0;i<pos.length;i++){var t=tip[i],q=usati[t].shift();
   if(!q){q={t:t,m:palla(t==='p'?C_P:C_N,.125)};nuc.add(q.m);q.da=anima?fibo(Math.floor(Math.random()*40),40).multiplyScalar(RG(3)+1.2):pos[i].clone();q.m.position.copy(q.da);q.u=anima?0:1;}
   else{q.da=q.m.position.clone();q.u=anima?0:1;}
   q.a=pos[i];q.via=false;nuovo.push(q);}
  ['p','n'].forEach(function(t){usati[t].forEach(function(q){q.da=q.m.position.clone();q.a=q.da.clone().normalize().multiplyScalar(RG(3)+1.5);q.u=anima?0:1;q.via=true;if(!anima)nuc.remove(q.m);else nuovo.push(q);});});
  A.part=nuovo;
  var gs=gusci(z);
  while(A.anelli.length<gs.length){var an=anello(A.anelli.length);A.anelli.push(an);elg.add(an);}
  while(A.anelli.length>gs.length){elg.remove(A.anelli.pop());}
  var vecchi=A.el;A.el=[];
  gs.forEach(function(q,k){for(var j=0;j<q;j++){var e=vecchi.filter(function(x){return x.k===k&&!x.preso;})[0];
   if(e){e.preso=true;e.cresce=e.cresce===undefined?1:e.cresce;}else{e={k:k,m:palla(C_E,.05),cresce:anima?0:1};elg.add(e.m);}
   e.j=j;e.n=q;A.el.push(e);}});
  vecchi.forEach(function(e){if(!e.preso)elg.remove(e.m);e.preso=false;});
  A.el.forEach(function(e){e.preso=false;});
  A.z=z;A.nn=nn;};
 A.agg=function(dt){A.tempo+=dt;
  A.part=A.part.filter(function(q){if(q.u<1){q.u=Math.min(1,q.u+dt/T_VOLO);var s=q.u*q.u*(3-2*q.u);q.m.position.lerpVectors(q.da,q.a,s);
    if(q.via){q.m.scale.setScalar(.125*(1-s));if(q.u>=1){nuc.remove(q.m);return false;}}}return true;});
  A.el.forEach(function(e){var an=A.anelli[e.k];if(!an)return;var w=.9/(e.k+1),ang=e.j/e.n*Math.PI*2+A.tempo*w;
   var p=V(Math.cos(ang)*RG(e.k),Math.sin(ang)*RG(e.k),0).applyEuler(an.rotation);e.m.position.copy(p);
   if(e.cresce<1){e.cresce=Math.min(1,e.cresce+dt/T_VOLO);}e.m.scale.setScalar(.05*e.cresce);});
  if(!reduce)nuc.rotation.y+=dt*.3;};
 A.imposta(z,nn,false);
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
 Object.keys(gruppi).forEach(function(k){var gr=gruppi[k];gr.im=new THREE.InstancedMesh(GS,new THREE.MeshStandardMaterial({color:gr.c,roughness:.4}),gr.n);gr.i=0;g.add(gr.im);});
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

return {V:V,clamp:clamp,COLA:COLA,RA:RA,C_P:C_P,C_N:C_N,C_E:C_E,NOME_EL:NOME_EL,NEUTRONI:NEUTRONI,MOL:MOL,
 Scena:Scena,mat:mat,geo:geo,sfera:sfera,palla:palla,cil:cil,posCil:posCil,testo:testo,fibo:fibo,
 gusci:gusci,posNucleo:posNucleo,tipiNucleo:tipiNucleo,RG:RG,Atomo:Atomo,reticolo:reticolo,contaAtomi:contaAtomi,Molecola:Molecola,
 strato:strato,regMat:regMat,tappe:tappe,Particelle:Particelle};
}
window.Molecole3D=Molecole3D;
})();
