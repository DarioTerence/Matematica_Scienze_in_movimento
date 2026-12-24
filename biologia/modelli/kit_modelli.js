/* © 2026 Prof. T. Attrezzi comuni per i modelli realistici dei viventi (Three.js r187).
   KitModelli.leggi(url)      legge un file .bin (forma scolpita, colori, lunghezza e verso del pelo)
   KitModelli.geometria(p)    ne ricava la geometria
   KitModelli.pelo(geo, ...)  pelliccia a strati: la stessa pelle ridisegnata piu' volte, un po' piu' in fuori,
                              e in ogni strato restano solo i puntini dove passa un pelo */
(function(){
 var K=window.KitModelli={};
 K.leggi=function(url){return fetch(url).then(function(r){if(!r.ok)throw new Error(url);return r.arrayBuffer()}).then(function(b){
   var n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,T={u1:Uint8Array,i1:Int8Array,u2:Uint16Array,u4:Uint32Array};
   h.parti.forEach(function(p){p.dati={};Object.keys(p.attr).forEach(function(k){var a=p.attr[k];p.dati[k]=new T[a[1]](b,o+a[0],(k==='t'?p.nt*3:p.nv)*a[2])})});return h})};
 K.geometria=function(h,p){
   var g=new THREE.BufferGeometry(),v=p.dati.v,P=new Float32Array(v.length),i,c=new THREE.Color();
   for(i=0;i<v.length;i++)P[i]=h.min[i%3]+(h.max[i%3]-h.min[i%3])*v[i]/65535;
   g.setAttribute('position',new THREE.BufferAttribute(P,3));
   g.setAttribute('normal',new THREE.BufferAttribute(p.dati.n,3,true));
   if(p.dati.col){var C=new Float32Array(v.length);for(i=0;i<v.length;i+=3){c.setRGB(p.dati.col[i]/255,p.dati.col[i+1]/255,p.dati.col[i+2]/255,THREE.SRGBColorSpace);C[i]=c.r;C[i+1]=c.g;C[i+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(C,3))}
   if(p.dati.comb)g.setAttribute('verso',new THREE.BufferAttribute(p.dati.comb,3,true));
   if(p.dati.misc)g.setAttribute('dati',new THREE.BufferAttribute(p.dati.misc,4,true)); /* lunghezza, ombra nelle pieghe, coda, testa */
   g.setIndex(new THREE.BufferAttribute(p.dati.t,1));return g};
 /* movimento comune a pelle, pelo e ombra: la coda oscilla, la testa si gira, il torace respira */
 var MOTO='uniform float uT;uniform vec3 uPT,uPC;\n#ifdef HA_DATI\nattribute vec4 dati;\n#endif\n'+
  'vec3 giraY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}\nvec3 giraX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}\n'+
  'uniform vec2 uTesta;uniform float uCoda;\n'+
  'vec3 muoviP(vec3 p,vec4 d){vec3 q=p-uPC;q=giraY(q,uCoda*d.z*(.7+.3*sin(uT*1.7-d.z*2.5)));p=q+uPC;q=p-uPT;q=giraX(giraY(q,uTesta.x*d.w),uTesta.y*d.w);return q+uPT;}\n'+
  'vec3 muoviN(vec3 n,vec4 d){return giraX(giraY(giraY(n,uCoda*d.z*(.7+.3*sin(uT*1.7-d.z*2.5))),uTesta.x*d.w),uTesta.y*d.w);}\n';
 K.moto=function(h){return {uT:{value:0},uPT:{value:new THREE.Vector3().fromArray(h.meta.pivot)},uPC:{value:new THREE.Vector3().fromArray(h.meta.coda)},uTesta:{value:new THREE.Vector2()},uCoda:{value:0}}};
 var OMBRA='attribute vec4 dati;varying float vAO;\n';
 K.pelle=function(U,o){var m=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.85},o||{}));
   m.onBeforeCompile=function(s){Object.assign(s.uniforms,U);
     s.vertexShader='#define HA_DATI\nvarying float vAO;\n'+MOTO+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=muoviN(objectNormal,dati);').replace('#include <begin_vertex>','vec3 transformed=muoviP(position,dati);vAO=dati.y;');
     s.fragmentShader='varying float vAO;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.35,1.,vAO);')};return m};
 K.profondita=function(U){var m=new THREE.MeshDepthMaterial();m.onBeforeCompile=function(s){Object.assign(s.uniforms,U);s.vertexShader='#define HA_DATI\n'+MOTO+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=muoviP(position,dati);')};return m};
 K.pelo=function(geo,U,o){
   o=Object.assign({strati:22,cella:.0135,lunghezza:.25,caduta:.5},o||{});
   var g=new THREE.InstancedBufferGeometry();g.index=geo.index;Object.keys(geo.attributes).forEach(function(k){g.setAttribute(k,geo.attributes[k])});
   var L=new Float32Array(o.strati);for(var i=0;i<o.strati;i++)L[i]=(i+1)/o.strati;
   g.setAttribute('strato',new THREE.InstancedBufferAttribute(L,1));g.instanceCount=o.strati;
   var m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78});
   m.onBeforeCompile=function(s){Object.assign(s.uniforms,U,{uCella:{value:o.cella},uLun:{value:o.lunghezza},uCad:{value:o.caduta}});
     s.vertexShader='#define HA_DATI\nattribute float strato;attribute vec3 verso;uniform float uLun,uCad;varying vec3 vB;varying float vS,vAO,vL;\n'+MOTO+s.vertexShader
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 vv=verso;objectNormal=normalize(objectNormal*.9+vv*.35*strato);objectNormal=muoviN(objectNormal,dati);')
      .replace('#include <begin_vertex>','float len=dati.x*uLun;float h=strato;vec3 dd=normal*h*(1.-uCad*h*.55)+vv*h*(.35+uCad*h);vec3 transformed=muoviP(position+dd*len,dati);vB=position;vS=strato;vAO=dati.y;vL=len;');
     s.fragmentShader='uniform float uCella;varying vec3 vB;varying float vS,vAO,vL;\n'+
      'vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}\n'+
      s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
      'if(vL<.004)discard;float cel=uCella*(vL<.05?.5:.85);vec3 q=vB/cel;vec3 ci=floor(q);float best=9.;float alt=0.;float tin=0.;\n'+
      'for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 c=ci+vec3(x,y,z);vec3 r=h3(c+57.);float d=length(q-c-r);if(d<best){best=d;alt=.45+.55*h3(c+11.).x;tin=h3(c+91.).y;}}\n'+
      'float u=vS/alt;if(u>1.||best>.62*sqrt(1.-u)+.10)discard;\n'+
      'diffuseColor.rgb*=mix(.42,1.12,pow(vS,.75))*mix(.45,1.,vAO)*(.80+.40*tin);')};
   var M=new THREE.Mesh(g,m);M.frustumCulled=false;return M};
})();
/* ---- seconda parte del kit: materiale universale, movimento, costruttore di forme ---- */
(function(){
 var K=window.KitModelli;K.crea={};
 var RUM='vec3 kh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}\n'+
  'float kn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i).x,kh(i+vec3(1,0,0)).x,f.x),mix(kh(i+vec3(0,1,0)).x,kh(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(kh(i+vec3(0,0,1)).x,kh(i+vec3(1,0,1)).x,f.x),mix(kh(i+vec3(0,1,1)).x,kh(i+vec3(1,1,1)).x,f.x),f.y),f.z);}\n'+
  'vec2 kw(vec3 p){vec3 c=floor(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 q=c+vec3(x,y,z);float d=length(p-q-.5-.38*(kh(q)*2.-1.));if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}\n';
 /* rilievi della pelle calcolati dal punto della superficie: h altezza, k tinta */
 var GR={
  scaglie:'vec2 w=kw(vR*gS);float e=clamp((w.y-w.x)*2.2,0.,1.);h=sqrt(e)*.5;k=mix(.62,1.06,smoothstep(0.,.35,e));',
  granuli:'vec2 w=kw(vR*gS);h=clamp(1.-w.x*1.25,0.,1.)*.6+.25*kn(vR*gS*.35);k=mix(.80,1.08,h);',
  rughe:'float a=kn(vR*gS)+.5*kn(vR*gS*2.1)+.25*kn(vR*gS*4.3);h=a*.55;k=mix(.80,1.12,a/1.75);',
  macchie:'float a=kn(vR*gS)*.6+.4*kn(vR*gS*2.7);h=.2*kn(vR*gS*5.);k=mix(.55,1.15,smoothstep(.32,.62,a));',
  tegole:'float R=max(.001,length(vR.xy*vec2(1.6,1.)));vec2 q=vec2(vR.z,atan(vR.y,abs(vR.x)*1.6)*.62)*gS;float r=floor(q.x);q.y+=.5*mod(r,2.);vec2 f=vec2(fract(q.x),fract(q.y)-.5);float d=length(vec2(f.x*.95,f.y*1.15));float in1=step(d,.98);float d2=in1>.5?d:d-.7;h=d2*.6;k=mix(.70,1.12,smoothstep(1.,.72,d))*(.92+.12*f.x);float lt=smoothstep(.80,.62,vR.z);h*=lt;k=mix(1.,k,lt);'
 };
 K.mat=function(o){ /* o: opzioni di MeshPhysicalMaterial piu' moto, grana, scala, forza, U (uniform comuni) */
  o=Object.assign({},o);var moto=o.moto,gr=o.grana,sc=o.scala||20,fo=o.forza==null?1:o.forza,U=o.U||{},tinta=o.tinta==null?1:o.tinta;['moto','grana','scala','forza','U','tinta'].forEach(function(k){delete o[k]});
  var m=new THREE.MeshPhysicalMaterial(Object.assign({roughness:.6},o));if(!moto&&!gr){return m}
  m.userData.firma=(moto||'')+(gr||'');m.customProgramCacheKey=function(){return 'k'+(moto||'')+'|'+(gr||'')};
  m.onBeforeCompile=function(s){Object.assign(s.uniforms,U,{gS:{value:sc},gF:{value:fo},gT:{value:tinta}});
   var v='uniform float uT;varying vec3 vR;\n'+(moto?'vec3 muovi(vec3 p){'+moto+'}\n':'');
   s.vertexShader=v+s.vertexShader;
   if(moto)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 p0=position;\n#ifdef USE_INSTANCING\np0=(instanceMatrix*vec4(position,1.)).xyz;objectNormal=normalize(mat3(instanceMatrix)*objectNormal);\n#endif\nvec3 q0=muovi(p0);{vec3 nn=normalize(objectNormal),aa=abs(nn.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),t1=normalize(cross(nn,aa)),t2=cross(nn,t1);float e=.01;vec3 a1=muovi(p0+t1*e)-q0,a2=muovi(p0+t2*e)-q0;vec3 cc=cross(a1,a2);objectNormal=length(cc)>1e-9?normalize(cc):nn;}')
     .replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalMatrix*objectNormal;\n#ifdef FLIP_SIDED\ntransformedNormal=-transformedNormal;\n#endif')
     .replace('#include <begin_vertex>','vec3 transformed=q0;vR=p0;')
     .replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;')
     .replace('#include <worldpos_vertex>','vec4 worldPosition=modelMatrix*vec4(transformed,1.);');
   else s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;');
   if(gr)s.fragmentShader='varying vec3 vR;uniform float gS,gF,gT;\n'+RUM+s.fragmentShader
     .replace('#include <color_fragment>','#include <color_fragment>\nfloat h=0.,k=1.;{'+GR[gr]+'}float sfu=1.-smoothstep(.25,.9,fwidth(vR.x*gS)+fwidth(vR.y*gS)+fwidth(vR.z*gS));diffuseColor.rgb*=mix(1.,k,gT*mix(.35,1.,sfu));')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float H=h*gF*sfu/gS;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*(gl_FrontFacing?1.:-1.);vec2 dh=vec2(dFdx(H),dFdy(H));vec3 gg=sign(det)*(dh.x*r1+dh.y*r2);normal=normalize(abs(det)*normal-gg);}')};
  return m};
 K.ombra=function(moto,U){var m=new THREE.MeshDepthMaterial();m.customProgramCacheKey=function(){return 'o'+moto};m.onBeforeCompile=function(s){Object.assign(s.uniforms,U);s.vertexShader='uniform float uT;vec3 muovi(vec3 p){'+moto+'}\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 p0=position;\n#ifdef USE_INSTANCING\np0=(instanceMatrix*vec4(position,1.)).xyz;\n#endif\nvec3 transformed=muovi(p0);').replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;')};return m};
 /* Forma: raccoglie pezzi in un'unica geometria con colori */
 var V=K.V=function(x,y,z){return new THREE.Vector3(x,y,z)};
 K.caso=function(s){return function(){s=(s*16807)%2147483647;return s/2147483647}};
 var F=K.Forma=function(){this.p=[];this.n=[];this.c=[];this.i=[]};
 function rgb(c){if(c instanceof Array)return c;var k=new THREE.Color(c);return [k.r,k.g,k.b]}K.rgb=rgb;
 K.mesc=function(a,b,t){a=rgb(a);b=rgb(b);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
 F.prototype.geo=function(liscia){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);if(this.n.length===this.p.length&&!liscia)g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));else g.computeVertexNormals();return g};
 /* superficie u,v: f(u,v) -> punto; col colore fisso o funzione(u,v,punto); chiusa: v fa il giro */
 F.prototype.sup=function(nu,nv,f,col,chiusa){var b=this.p.length/3,i,j,P=[],e=1e-3,nor=[];for(i=0;i<=nu;i++)for(j=0;j<=nv;j++){var u=i/nu,v=j/nv,q=f(u,v),c=typeof col==='function'?rgb(col(u,v,q)):rgb(col);this.p.push(q.x,q.y,q.z);this.c.push(c[0],c[1],c[2]);
   var u1=Math.max(0,u-e),u2=Math.min(1,u+e),v1=chiusa?v-e:Math.max(0,v-e),v2=chiusa?v+e:Math.min(1,v+e);if(u<.0005)u2=.012;if(u>.9995)u1=.988;var du=f(u2,v).sub(f(u1,v)),dv=f(Math.min(1-1e-4,Math.max(1e-4,u)),v2).sub(f(Math.min(1-1e-4,Math.max(1e-4,u)),v1)),n=du.cross(dv);if(n.lengthSq()<1e-22)n.set(0,1,0);n.normalize();this.n.push(n.x,n.y,n.z);
   if(i<nu&&j<nv){var a=b+i*(nv+1)+j;this.i.push(a,a+nv+1,a+1,a+1,a+nv+1,a+nv+2)}}return this};
 /* tubo lungo punti con raggio r(u) o [ra,rb], sezione schiacciabile */
 F.prototype.tubo=function(pts,r,col,ns,nl,o){o=o||{};ns=ns||16;nl=nl||8;var cu=pts.getPoint?pts:new THREE.CatmullRomCurve3(pts),fr=cu.computeFrenetFrames(ns,!!o.chiuso),b=this.p.length/3,i,j,R=typeof r==='function'?r:function(u){return r[0]+(r[1]-r[0])*u};
   for(i=0;i<=ns;i++){var u=i/ns,q=cu.getPointAt(u),rr=R(u),dr=(R(Math.min(1,u+.01))-R(Math.max(0,u-.01)))/(.02*Math.max(.001,cu.getLength())),c0=typeof col==='function'?null:rgb(col);for(j=0;j<=nl;j++){var a=j/nl*Math.PI*2,N=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a)),c=c0||rgb(col(u,j/nl));this.p.push(q.x+N.x*rr,q.y+N.y*rr,q.z+N.z*rr);N.addScaledVector(fr.tangents[i],-dr).normalize();this.n.push(N.x,N.y,N.z);this.c.push(c[0],c[1],c[2]);if(i<ns&&j<nl){var k=b+i*(nl+1)+j;this.i.push(k,k+1,k+nl+1,k+1,k+nl+2,k+nl+1)}}}
   if(o.tappo!==false){[0,1].forEach(function(z){var q=cu.getPointAt(z),rr=R(z);if(rr>.003)this.palla(q,[rr,rr,rr],typeof col==='function'?col(z,0):col,null,nl,Math.max(4,nl>>1))},this)}return this};
 F.prototype.palla=function(c,r,col,q,ns,nr){var g=new THREE.SphereGeometry(1,ns||14,nr||10),m=new THREE.Matrix4().compose(c,q||new THREE.Quaternion(),V(r[0],r[1],r[2]));g.applyMatrix4(m);return this.agg(g,col)};
 F.prototype.agg=function(g,col,m){if(m){g=g.clone();g.applyMatrix4(m)}var b=this.p.length/3,P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,i,c=typeof col==='function'||col==null?null:rgb(col);for(i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));var k=c||(col?rgb(col(V(P.getX(i),P.getY(i),P.getZ(i)))):[C.getX(i),C.getY(i),C.getZ(i)]);this.c.push(k[0],k[1],k[2])}var I=g.index;if(I)for(i=0;i<I.count;i++)this.i.push(b+I.getX(i));else for(i=0;i<P.count;i++)this.i.push(b+i);return this};
 K.verso=function(a,b){return new THREE.Quaternion().setFromUnitVectors(a,b.clone().normalize())};
 /* Modello: contenitore uniforme per la pagina */
 K.Modello=function(o){var self=this;this.root=new THREE.Group();this.parti={};this.cam=o.cam;this.a=o.a||{};this.suolo=o.suolo;this.U={uT:{value:0}};this.moto=o.moto;this.agg=[];if(o.moto)this.dep=K.ombra(o.moto,this.U);this.update=function(t,dt){self.U.uT.value=t;self.agg.forEach(function(f){f(t,dt)})}};
 K.Modello.prototype.mat=function(o){return K.mat(Object.assign({U:this.U,moto:this.moto},o))};
 K.Modello.prototype.metti=function(id,geo,mat,o){o=o||{};var m=geo.isObject3D?geo:new THREE.Mesh(geo,mat);m.userData.part=id;m.frustumCulled=false;var tr=m.material.transparent;m.castShadow=o.ombra!==false&&!tr;m.receiveShadow=!tr;if(this.dep&&!o.libero)m.customDepthMaterial=this.dep;if(o.ordine)m.renderOrder=o.ordine;(o.in||this.root).add(m);(this.parti[id]=this.parti[id]||[]).push(m);return m};
 K.istanze=function(geo,mat,li){var m=new THREE.InstancedMesh(geo,mat,li.length),c=new THREE.Color();li.forEach(function(q,i){m.setMatrixAt(i,q.m||q);if(q.c){var k=rgb(q.c);m.setColorAt(i,c.setRGB(k[0],k[1],k[2]))}});return m};
 K.M4=function(p,q,s){return new THREE.Matrix4().compose(p,q||new THREE.Quaternion(),typeof s==='number'?V(s,s,s):s||V(1,1,1))};
 /* occhio con iride disegnata; tipo di pupilla: tonda, oriz, vert */
 K.irideTex=function(ir,bordo,px,py){var c=document.createElement('canvas');c.width=c.height=256;var x=c.getContext('2d'),g=x.createRadialGradient(128,128,16,128,128,120);g.addColorStop(0,ir[0]);g.addColorStop(.6,ir[1]);g.addColorStop(.92,ir[2]);g.addColorStop(1,'#0c0806');x.fillStyle=bordo||'#0c0806';x.fillRect(0,0,256,256);x.fillStyle=g;x.beginPath();x.arc(128,128,120,0,7);x.fill();x.globalAlpha=.28;for(var i=0;i<100;i++){var a=i/100*6.283;x.strokeStyle=i%2?'#fff4cc':'#2a1808';x.lineWidth=1.4;x.beginPath();x.moveTo(128+30*Math.cos(a),128+30*Math.sin(a));x.lineTo(128+112*Math.cos(a+.04),128+112*Math.sin(a+.04));x.stroke()}x.globalAlpha=1;x.fillStyle='#040303';x.beginPath();x.ellipse(128,128,px||44,py||44,0,0,7);x.fill();var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 K.occhio=function(M,id,pos,dir,r,tex,k,su){var g=new THREE.SphereGeometry(r,28,20),p=g.attributes.position,u=g.attributes.uv,f=k||.8;for(var i=0;i<p.count;i++){var z=p.getZ(i);if(z<0)u.setXY(i,0,0);else u.setXY(i,.5+p.getX(i)/r/f*.5,.5+p.getY(i)/r/f*.5)}var m=new THREE.Matrix4().lookAt(dir.clone().normalize(),V(0,0,0),su||V(0,1,0));m.setPosition(pos);g.applyMatrix4(m);return M.metti(id,g,M.mat({map:tex,roughness:.12,clearcoat:1,clearcoatRoughness:.04}))};
 K.tela=function(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 /* mesh scolpite da un .bin: ogni parte prende l'id dal nome (prima del trattino) */
 K.scolpito=function(M,h,mats){h.parti.forEach(function(p){if(!p.nt)return;var id=p.nome.split('-')[0],g=K.geometria(h,p);M.metti(id,g,mats.isMaterial?mats:typeof mats==='function'?mats(p.nome):(mats[p.nome]||mats[id]||mats['*']))})};
 /* sasso irregolare */
 K.sasso=function(rx,ry,rz,seme,col,det){var g=new THREE.IcosahedronGeometry(1,det||20),p=g.attributes.position,s=seme,F1=new F(),k=[];for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=1+.13*Math.sin(x*3+s)*Math.sin(y*2.6+s*2)+.09*Math.sin(z*4.3+x*2+s*3)+.03*Math.sin(x*11+z*9+s)+.02*Math.sin(y*17+x*13);p.setXYZ(i,x*d*rx,Math.max(-.55,y*d)*ry,z*d*rz)}g.deleteAttribute('uv');g.computeVertexNormals();for(i=0;i<p.count;i++){var n=V(p.getX(i)/rx/rx,p.getY(i)/ry/ry,p.getZ(i)/rz/rz).normalize();g.attributes.normal.setXYZ(i,n.x,n.y,n.z)}var c=rgb(col||0x8d857a);for(i=0;i<p.count;i++)k.push(c[0],c[1],c[2]);g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));return g};
})();
