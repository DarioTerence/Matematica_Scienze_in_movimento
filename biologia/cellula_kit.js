/* © 2026 Prof. T. Materiali e forme comuni a La cellula e La divisione cellulare (Three.js r187).
   CellulaKit.mat(colore, opacità, opzioni) crea un materiale "vivo":
   grana   rilievo calcolato nello shader, senza immagini: lipidi, morbida, granuli, pori, fibre, cromatina
   scala, forza, tinta   dimensione della grana, altezza del rilievo, quanto cambia il colore
   bordo   quanto la superficie trasparente diventa piena sul contorno (come una vera membrana)
   dietro  opacità della faccia interna rispetto a quella esterna: la parete di fondo fa da conca agli organuli
   dentro  colore della faccia interna
   rif     true se la geometria ha l'attributo "rif": la grana resta ferma quando la forma si deforma */
(function(){
'use strict';
var RUM=[
'vec3 kH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}',
'float kN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
' return mix(mix(mix(kH(i).x,kH(i+vec3(1,0,0)).x,f.x),mix(kH(i+vec3(0,1,0)).x,kH(i+vec3(1,1,0)).x,f.x),f.y),',
'  mix(mix(kH(i+vec3(0,0,1)).x,kH(i+vec3(1,0,1)).x,f.x),mix(kH(i+vec3(0,1,1)).x,kH(i+vec3(1,1,1)).x,f.x),f.y),f.z);}',
'float kW(vec3 p,float j){vec3 b=floor(p-.5),f=p-b;float d=9.;',
' for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){vec3 g=vec3(x,y,z),r=g+.5+(kH(b+g+100.)-.5)*j-f;d=min(d,dot(r,r));}return sqrt(d);}'
].join('\n');
/* h altezza del rilievo, k moltiplicatore del colore */
var GR={
 lipidi:'float w=kW(q+.35*vec3(kN(q*.4),kN(q*.4+9.),kN(q*.4+17.)),.85);h=(1.-smoothstep(0.,.75,w))*.8+kN(q*.12)*2.;k=mix(1.06,.8,smoothstep(.25,.7,w))*(.94+.12*kN(q*.12));',
 morbida:'float a=kN(q),b=kN(q*.35+5.);h=a*.8+b*.8;k=.9+.1*a+.12*b;',
 granuli:'float a=kN(q),b=kN(q*2.7),c=kN(q*.22);h=a*.7+b*.3;k=.86+.12*a+.1*b+.12*c;float s=kW(q*.6,.9);k*=mix(.86,1.,smoothstep(.12,.24,s));',
 pori:'float w=kW(q,.35);h=.25*kN(q*2.)+smoothstep(.16,.24,w)*(1.-smoothstep(.24,.4,w))*.9-(1.-smoothstep(.06,.2,w))*.6;k=mix(.5,1.,smoothstep(.1,.22,w))*(.94+.1*kN(q*.5));',
 fibre:'float a=kN(vec3(q.x*.3+q.z*.25,q.y*1.3+q.x*.35+q.z*.2,q.z*.3-q.x*.2)),b=kN(vec3(q.x*1.2-q.y*.45,q.y*.3+4.,q.z*1.2+q.y*.45)),c=kN(q*.3+3.);h=.6*a+.6*b;k=.82+.16*a+.16*b+.08*c;',
 cromatina:'float w=kW(q+.4*vec3(kN(q),kN(q+9.),kN(q+17.)),.9);h=(1.-smoothstep(0.,.8,w));k=mix(1.16,.62,smoothstep(.2,.78,w));',
 liscio:'h=kN(q*.5)*1.4;k=.96+.08*kN(q*.4);'
};
function mat(c,o,x){
 x=Object.assign({},x);o=o==null?1:o;
 var p={};['grana','scala','forza','tinta','bordo','dietro','dentro','rif'].forEach(function(k){p[k]=x[k];delete x[k];});
 /* le opzioni dei vecchi materiali Phong si traducono in rugosità */
 if(x.shininess!=null){if(x.roughness==null)x.roughness=Math.max(.22,.72-x.shininess/200);delete x.shininess;}
 var m=new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.5,metalness:0,transparent:o<1,opacity:o},x));
 var g=p.grana,vela=p.bordo!=null||p.dietro!=null||p.dentro!=null;
 if(!g&&!vela)return m;
 var U={kS:{value:p.scala||20},kF:{value:p.forza==null?1:p.forza},kT:{value:p.tinta==null?1:p.tinta},
  kB:{value:p.bordo||0},kD:{value:p.dietro==null?1:p.dietro},kC:{value:new THREE.Color(p.dentro==null?c:p.dentro)},kV:{value:p.dentro==null?0:1}};
 m.userData.U=U;
 m.customProgramCacheKey=function(){return 'cel|'+(g||'')+'|'+vela+'|'+!!p.rif;};
 m.onBeforeCompile=function(s){Object.assign(s.uniforms,U);
  s.vertexShader='varying vec3 vK;\n'+(p.rif?'attribute vec3 rif;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK='+(p.rif?'rif':'position')+';');
  var f='varying vec3 vK;uniform float kS,kF,kT,kB,kD,kV;uniform vec3 kC;\n'+RUM+'\n'+s.fragmentShader;
  f=f.replace('#include <color_fragment>','#include <color_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,kC,kV);\nfloat h=0.,k=1.,sfu=0.;'
   +(g?'{vec3 q=vK*kS;'+GR[g]+'vec3 fw=fwidth(q);sfu=1.-smoothstep(.35,1.1,max(fw.x,max(fw.y,fw.z)));}diffuseColor.rgb*=mix(1.,k,kT*mix(.3,1.,sfu));':''));
  if(g)f=f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float H=h*kF*sfu/kS;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 gg=sign(det)*(dFdx(H)*r1+dFdy(H)*r2);normal=normalize(abs(det)*normal-gg);}');
  if(vela)f=f.replace('#include <opaque_fragment>','{float nv=abs(dot(normalize(normal),normalize(vViewPosition)));float a=diffuseColor.a;if(gl_FrontFacing)a=mix(a,min(1.,a*2.6),kB*pow(1.-nv,2.2));else a=min(1.,a*kD);diffuseColor.a=a;}\n#include <opaque_fragment>');
  s.fragmentShader=f;};
 return m;}

/* direzioni dei vertici come riferimento fisso della grana */
function rif(g,arr){g.setAttribute('rif',new THREE.BufferAttribute(arr||new Float32Array(g.attributes.position.array),3));return g;}

/* unisce geometrie con la stessa struttura (posizioni e normali) */
function unisci(li){
 var P=[],N=[],I=[],b=0;li.forEach(function(g){var p=g.attributes.position,n=g.attributes.normal,i,ix=g.index;
  for(i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));}
  if(ix)for(i=0;i<ix.count;i++)I.push(ix.getX(i)+b);else for(i=0;i<p.count;i++)I.push(i+b);b+=p.count;});
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g;}

/* ribosoma: due subunità, una grande e una piccola */
function ribosoma(r){
 var a=new THREE.SphereGeometry(r,9,6),b=new THREE.SphereGeometry(r*.72,7,5);
 a.scale(1,.86,1);b.scale(1.12,.62,.95);b.translate(r*.12,r*.92,0);return unisci([a,b]);}

/* tratto di braccio di cromosoma tra le quote y0 e y1: filo di cromatina avvolto a spirale, con anse.
   La superficie è una sola funzione, quindi i due tratti combaciano. punta: chiude l'estremità arrotondata */
var bracci={};
function braccio(L,R,y0,y1,punta){
 var ch=[L,R,y0,y1,punta].join();if(bracci[ch])return bracci[ch];
 var ns=Math.round((y1-y0)/R*11),nc=punta?7:0,na=26,pos=[],idx=[],i,j;
 function ragg(y,f){
  var c=Math.min(1,Math.max(0,y/(R*1.9))),pr=.66+.34*c*c*(3-2*c);
  var g=2*Math.PI*y/(R*.62)+f,e=Math.pow(.5+.5*Math.sin(g),.8);
  var a=Math.sin(f*7+y/R*2.3)*Math.sin(g*2+f*4)*.05+Math.sin(f*5-y/R*5)*.03;
  return R*pr*(.9+.15*e+a);}
 for(i=0;i<=ns+nc;i++){var t=i<=ns?0:(i-ns)/nc*Math.PI/2,y=i<=ns?y0+(y1-y0)*i/ns:y1;
  for(j=0;j<=na;j++){var f=j/na*2*Math.PI,r=ragg(y+Math.sin(t)*R*.9,f)*Math.cos(t);pos.push(r*Math.cos(f),y+Math.sin(t)*R*.95,-r*Math.sin(f));}}
 for(i=0;i<ns+nc;i++)for(j=0;j<na;j++){var a=i*(na+1)+j,b=a+na+1;idx.push(a,a+1,b,b,a+1,b+1);}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 var n=g.attributes.normal,u=new THREE.Vector3(),v=new THREE.Vector3();
 for(i=0;i<=ns+nc;i++){var p=i*(na+1),q=p+na;u.fromBufferAttribute(n,p);v.fromBufferAttribute(n,q);u.add(v).normalize();n.setXYZ(p,u.x,u.y,u.z);n.setXYZ(q,u.x,u.y,u.z);}
 return (bracci[ch]=g);}

/* fibre: molti cilindri sottili in un solo oggetto, riposizionati a ogni fotogramma */
function Fibre(N,m){
 var g=new THREE.CylinderGeometry(1,1,1,7,1,true),me=new THREE.InstancedMesh(g,m,N),V=THREE.Vector3,d=new V(),p=new V(),s=new V(),q=new THREE.Quaternion(),Y=new V(0,1,0),M=new THREE.Matrix4(),n=0;
 me.frustumCulled=false;me.count=0;
 return {me:me,via:function(){n=0;},
  add:function(ax,ay,az,bx,by,bz,r){if(n>=N)return;d.set(bx-ax,by-ay,bz-az);var l=d.length();if(l<1e-5)return;p.set((ax+bx)/2,(ay+by)/2,(az+bz)/2);q.setFromUnitVectors(Y,d.divideScalar(l));M.compose(p,q,s.set(r,l,r));me.setMatrixAt(n++,M);},
  fine:function(){me.count=n;me.instanceMatrix.needsUpdate=true;}};}

/* risoluzione che si adatta: se i fotogrammi sono lenti si riduce, una volta sola per gradino */
function Passo(cambia){var q=1,s=0,n=0;return {get q(){return q;},segna:function(dt){if(dt<=0||dt>.5)return;s+=dt;if(++n<40)return;var m=s/n;s=n=0;if(m>.042&&q>.5){q=Math.max(.5,q-.25);cambia(q);}}};}

window.CellulaKit={mat:mat,rif:rif,unisci:unisci,ribosoma:ribosoma,braccio:braccio,Fibre:Fibre,Passo:Passo,leggero:!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)};
})();
