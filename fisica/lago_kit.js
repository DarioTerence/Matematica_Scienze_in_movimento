/* © 2026 Prof. T. Paesaggio, acqua e materiali della scena del lago (Massa, peso e densità, Three.js r187).
   I materiali sono calcolati nello shader in tre dimensioni: gli anelli del legno, i cristalli del granito e i pori
   della pomice attraversano davvero il cubo, da una faccia all'altra. */
(function(){
'use strict';
var U={uT:{value:0},uAmp:{value:.03},uAcq:{value:null},uFondo:{value:null},uOp:{value:.36},uTop:{value:null},uErba:{value:1},uSchiuma:{value:0},uSale:{value:0},
 uOnda:{value:null}};   /* uOnda: x, z, tempo e forza dell'ultimo tuffo */
/* stessa formula di waveH nella pagina: l'oggetto galleggia sulla superficie che si vede */
var ONDE='uniform float uT,uAmp;uniform vec4 uOnda;\nfloat onda(vec2 p){float d=length(p-uOnda.xy),r=uOnda.z*2.6;float s=uOnda.w*exp(-uOnda.z*1.5)*.11*sin((d-r)*7.)*exp(-pow((d-r)*1.5,2.));return uAmp*(sin(1.3*p.x+1.1*uT)+.6*sin(2.1*p.y+1.7*uT+1.)+.4*sin(.7*p.x+.9*p.y-.8*uT))+s;}\n';
var RUM=[
'vec3 lH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}',
'float lN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(lH(i).x,lH(i+vec3(1,0,0)).x,f.x),mix(lH(i+vec3(0,1,0)).x,lH(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(lH(i+vec3(0,0,1)).x,lH(i+vec3(1,0,1)).x,f.x),mix(lH(i+vec3(0,1,1)).x,lH(i+vec3(1,1,1)).x,f.x),f.y),f.z);}',
'float lF(vec3 p){return .5*lN(p)+.25*lN(p*2.03+7.)+.125*lN(p*4.1+3.)+.0625*lN(p*8.3+5.);}',
/* celle: distanza dal centro, distanza dal bordo, numero a caso della cella */
'vec4 lW(vec3 p,float j){vec3 b=floor(p),f=p-b;float d=9.,e=9.;vec3 id=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),r=g+.5+(lH(b+g+60.)-.5)*j-f;float q=dot(r,r);if(q<d){e=d;d=q;id=b+g;}else if(q<e)e=q;}return vec4(sqrt(d),sqrt(e)-sqrt(d),lH(id+9.).xy);}',
/* versione leggera delle celle, per le superfici grandi */
'vec4 lC(vec3 p,float j){vec3 b=floor(p-.5),f=p-b;float d=9.,e=9.;vec3 id=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){vec3 g=vec3(x,y,z),r=g+.5+(lH(b+g+60.)-.5)*j-f;float q=dot(r,r);if(q<d){e=d;d=q;id=b+g;}else if(q<e)e=q;}return vec4(sqrt(d),sqrt(e)-sqrt(d),lH(id+9.).xy);}',
/* luce rifratta dalle onde sul fondo */
'float caustica(vec2 u,float t){vec2 p=mod(u*2.1,6.28318)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float w=t*(1.-3.5/float(n+1));i=p+vec2(cos(w-i.x)+sin(w+i.y),sin(w-i.y)+cos(w+i.x));c+=1./length(vec2(p.x/(sin(i.x+w)/.005),p.y/(cos(i.y+w)/.005)));}c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}'
].join('\n');
/* ogni tipo calcola colore c, altezza del rilievo h, ruvidità rr e metallicità mm; p posizione locale, w nel mondo, n normale locale */
var TIPI={
 poli:'vec4 q=lW(p*13.,.55);c=mix(vec3(.60,.62,.64),vec3(.86,.865,.87),smoothstep(0.,.22,q.y))*(.96+.05*q.z);h=(1.-smoothstep(.1,.72,q.x))*.03;rr=.75;',
 sugh:'vec4 q=lW(p*vec3(15.,13.,15.)+lN(p*9.),.95),k=lW(p*5.+3.,1.);c=mix(vec3(.50,.28,.12),vec3(.74,.50,.27),q.z)*(.78+.3*smoothstep(0.,.18,q.y));float bu=smoothstep(.2,.11,k.x);c=mix(c,vec3(.17,.08,.035),bu*.85);h=smoothstep(0.,.25,q.y)*.022-bu*.04;rr=.92;',
 pino:'vec3 a=p+vec3(0.,.62,.35);float g=length(a.yz+.05*vec2(lN(vec3(p.x*1.2,1.,2.)),lN(vec3(p.x*1.4,5.,2.))))*17.+.8*lN(p*2.2);float s=fract(g);float an=smoothstep(.25,.9,s)*(1.-smoothstep(.93,1.,s));float fi=lN(p*vec3(5.,95.,95.));vec4 nd=lW(vec3(p.x*1.6+.3,p.y*2.2,.5),.7);c=mix(vec3(.80,.58,.32),vec3(.54,.30,.12),an*.8);c*=.86+.24*fi;h=an*.010+fi*.006;rr=.62;',
 ebo:'vec3 a=p+vec3(0.,.5,.4);float g=length(a.yz)*30.+1.6*lN(p*3.);float s=fract(g);float an=smoothstep(.3,.9,s)*(1.-smoothstep(.9,1.,s));float fi=lN(p*vec3(6.,110.,110.));c=mix(vec3(.030,.018,.012),vec3(.10,.052,.028),an*.55*lN(p*vec3(1.,6.,6.)))*(.75+.6*fi);h=fi*.004;rr=.32;',
 pom:'vec4 a=lW(p*vec3(7.,8.5,7.)+.7*lN(p*5.),1.),b=lW(p*19.+4.,1.);float f1=smoothstep(.36,.24,a.x),f2=smoothstep(.36,.22,b.x)*step(.4,b.z);c=mix(vec3(.33,.32,.29),vec3(.45,.435,.40),lN(p*9.));c*=1.-.62*f1;c*=1.-.45*f2;h=-f1*.055-f2*.016+.02*lN(p*24.);rr=.96;',
 ghi:'float f=lF(p*3.);vec4 b=lW(p*9.,1.);float bo=smoothstep(.16,.1,b.x)*step(.62,b.z);float cr=1.-smoothstep(.0,.035,abs(lN(p*2.4+3.)-.5));c=mix(vec3(.50,.76,.88),vec3(.86,.96,1.),f*.9+.10*cr+.6*bo);al=.55+.3*f+.07*cr+.3*bo;h=.03*lN(p*4.);rr=.08;',
 gra:'vec4 q=lW(p*15.+.5*lN(p*20.),1.),b=lW(p*32.,1.);float t=q.z;c=t<.34?vec3(.40,.38,.36):t<.62?vec3(.24,.24,.255):t<.82?vec3(.36,.20,.16):vec3(.13,.13,.145);c*=.85+.25*lN(p*50.);if(b.z>.78)c=mix(vec3(.035),c,smoothstep(.3,.42,b.x));h=.004*lN(p*40.)+.004*q.y;rr=mix(.28,.6,q.w);',
 fer:'float s=lN(p*vec3(3.,140.,140.)),r=smoothstep(.62,.84,lF(p*4.)+.25*lF(p*17.));c=mix(vec3(.42,.43,.45)*(.85+.3*s),vec3(.33,.12,.045)*(.7+.7*lN(p*30.)),r);h=s*.003+r*.012*lN(p*36.);rr=mix(.34,.9,r);mm=mix(.95,.1,r);',
 pio:'float a=lF(p*5.),s=lN(p*vec3(40.,3.,40.));c=mix(vec3(.155,.165,.19),vec3(.27,.28,.31),a)*(.9+.15*s);h=.035*lN(p*5.)+.003*s;rr=.5+.2*a;mm=.75;',
 sponda:[
  'float al1=.40;float sup=smoothstep(.55,.8,n.y);float bordoE=smoothstep(-.09,-.02,w.y-topY+.13*lN(w*vec3(7.,2.,7.)));',
  'float s=topY-w.y+.16*lN(w*vec3(.9,1.,.9))+.05*lN(w*4.);float hum=smoothstep(.55,.25,s),gh=smoothstep(1.9,2.2,s)*smoothstep(3.1,2.8,s),ro=smoothstep(3.3,3.5,s);',
  'vec4 sa=lC(w*vec3(5.5,7.,5.5),.85),sb=lC(w*vec3(2.1,3.2,2.1)+2.,.85);float g1=lF(w*9.);',
  'vec3 te=mix(vec3(.155,.092,.05),vec3(.225,.142,.08),lF(w*vec3(1.5,5.,1.5)));te=mix(te,vec3(.05,.031,.018),hum);te*=.72+.6*g1;',
  'float cio=smoothstep(.03,.12,sa.y)*step(mix(.90,.38,gh),sa.z)*(1.-hum*.8);te=mix(te,mix(vec3(.16,.145,.125),vec3(.30,.27,.23),sa.w)*(.8+.4*lN(w*22.)),cio);',
  'vec3 rc=mix(vec3(.13,.12,.112),vec3(.21,.195,.18),lF(w*vec3(2.,6.,2.)));float cr=smoothstep(.0,.07,sb.y);te=mix(te,rc*mix(.35,1.,cr),ro);',
  'float rad=1.-smoothstep(.0,.05,abs(lN(w*vec3(2.6,1.1,2.6)+w.y*.6)-.5));te=mix(te,vec3(.30,.20,.115),rad*smoothstep(1.35,.4,s)*(1.-hum*.3)*.6*step(.45,lN(w*1.3+4.)));',
  'h=g1*.05+cio*.05*(1.-sa.x)+cr*ro*.06;',
  'vec3 er=uTop*mix(.55,1.25,lF(w*vec3(6.,6.,6.)))*mix(vec3(1.),vec3(.85,1.05,.7),lN(w*vec3(1.3,1.,1.3))*uErba);h=mix(h,.05*lN(w*vec3(34.,34.,34.))*uErba+.03*lN(w*12.),max(sup,bordoE));',
  'c=mix(te,er,max(sup,bordoE*.9));rr=.95;'].join('\n'),
 fondo:'float d=sin(w.x*7.+2.5*lN(w*vec3(1.,1.,2.)*1.4)+w.z*1.8);c=mix(vec3(.50,.40,.23),vec3(.74,.63,.41),.5+.35*d*step(.5,n.y)+.3*lF(w*5.)-.15)*(.85+.3*lN(w*45.));h=.02*lN(w*50.);rr=.95;',
 roccia:'vec4 q=lC(w*vec3(1.1,2.,1.1),.85);float g=lF(w*vec3(2.,6.,2.));c=mix(vec3(.12,.11,.10),vec3(.21,.195,.175),g)*mix(.4,1.,smoothstep(0.,.08,q.y));h=.06*smoothstep(0.,.15,q.y)+.05*lF(w*9.);rr=.95;',
 sasso:'float g=lF(p*3.+vT.xyz*9.);c=diffuseColor.rgb*(.7+.6*g);h=.04*g;rr=.8;',
 tinta:'c=diffuseColor.rgb;rr=roughness;mm=metalness;'
};
function mat(tipo,o){
 var m=new THREE.MeshPhysicalMaterial(Object.assign({roughness:1,metalness:tipo==='fer'||tipo==='pio'||tipo==='tinta'?1:0},o||{}));
 if(tipo==='tinta'){m.roughness=o&&o.roughness!=null?o.roughness:.6;m.metalness=o&&o.metalness||0;}
 m.customProgramCacheKey=function(){return 'lago|'+tipo;};
 m.onBeforeCompile=function(s){Object.assign(s.uniforms,U);if(tipo==='sponda')s.uniforms.topY=m.userData.topY;
  s.vertexShader='varying vec3 vP,vW,vN0,vT;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvP=position;vN0=normal;{vec4 q=vec4(transformed,1.);vT=vec3(0.);\n#ifdef USE_INSTANCING\nvT=fract(instanceMatrix[3].xyz*7.3);q=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}');
  s.fragmentShader='varying vec3 vP,vW,vN0,vT;uniform vec3 uAcq,uFondo,uTop;uniform float uOp,uErba;'+(tipo==='sponda'?'uniform float topY;':'')+'\n'+ONDE+RUM+'\n'+s.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\nfloat h=0.,rr=1.,mm=0.,al=diffuseColor.a;{vec3 c,p=vP,w=vW,n=normalize(vN0);'+TIPI[tipo]+'\ndiffuseColor.rgb=c;diffuseColor.a=min(1.,al);}')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=rr;').replace('#include <metalnessmap_fragment>','float metalnessFactor=mm;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1),k=1.-smoothstep(.006,.034,length(fwidth(vP)));vec3 gg=sign(det)*(clamp(dFdx(h),-.02,.02)*r1+clamp(dFdy(h),-.02,.02)*r2)*k;normal=normalize(abs(det)*normal-gg);}')
   /* sotto la superficie: luce che cala con la profondità, colore dell'acqua e disegni di luce in movimento */
   .replace('#include <opaque_fragment>','{float sup=onda(vW.xz),dp=sup-vW.y,den=smoothstep(-.015,.03,dp)*step(abs(vW.x),4.12)*step(abs(vW.z),1.592);if(den>0.){float ca=caustica(vec2(vW.x+vW.y*.32,vW.z*1.1+vW.y*.45)*.42,uT*.55);float lu=clamp(.35+.65*normalize(vN0).y,.12,1.);outgoingLight*=mix(vec3(1.),uAcq*1.5+.12,.55)*exp(-dp*.13);outgoingLight+=diffuseColor.rgb*uAcq*ca*1.5*lu*exp(-dp*.28)*den;outgoingLight=mix(outgoingLight,uFondo,den*(1.-exp(-dp*.10*(1.+uOp))));}else if(dp>-.12&&abs(vW.x)<4.12&&abs(vW.z)<1.592)outgoingLight*=.7;}\n#include <opaque_fragment>');};
 return m;}

/* cubo con gli spigoli arrotondati */
function cubo(a,r,n){var g=new THREE.BoxGeometry(a,a,a,n,n,n),p=g.attributes.position,N=g.attributes.normal,v=new THREE.Vector3(),q=new THREE.Vector3(),k=a/2-r;
 for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.set(Math.max(-k,Math.min(k,v.x)),Math.max(-k,Math.min(k,v.y)),Math.max(-k,Math.min(k,v.z)));v.sub(q).normalize();N.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(q);p.setXYZ(i,v.x,v.y,v.z);}return g;}

/* sponda: blocco con la cima ondulata e lo spigolo verso l'acqua smussato (lato: -1 sinistra, 1 destra) */
function sponda(x0,x1,top,lato){
 var L=x1-x0,g=new THREE.BoxGeometry(L,4.6,3.2,Math.round(L*7),40,28),p=g.attributes.position,i;g.translate((x0+x1)/2,top-2.3,0);
 for(i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),riva=lato<0?x1-x:x-x0,su=top-y;
  if(su<.001)p.setY(i,y+.045*Math.sin(x*1.9+z)*Math.sin(z*2.3+x*.7)*Math.min(1,riva*1.4)-.12*Math.pow(Math.max(0,1-riva/.22),2));
  if(riva<.001){var k=.09*Math.sin(y*2.1+z*1.7)*Math.sin(z*2.6-y*.9+1)+.03*Math.sin(y*4.3-z*3.1);p.setX(i,x+lato*(Math.abs(k)+.02));}}
 g.computeVertexNormals();return g;}

/* acqua: superficie, faccia davanti e parete di fondo, tutte con le stesse onde */
function acqua(){
 var G=new THREE.Group(),VS=ONDE+'varying vec3 vW;varying float vK;\n',testa='precision highp float;varying vec3 vW;varying float vK;uniform vec3 uAcq,uFondo;uniform float uOp,uSchiuma,uSale;\n'+ONDE+RUM+'\nvec3 fuori(vec3 c){return linearToOutputTexel(vec4(c,1.)).rgb;}\n';
 function mt(v,f,o){return new THREE.ShaderMaterial(Object.assign({uniforms:U,vertexShader:VS+v,fragmentShader:testa+f,transparent:true,depthWrite:false,side:THREE.DoubleSide},o||{}));}
 var foglio='void main(){float a=onda(vec2(position.x,position.z));vec3 q=vec3(position.x,mix(position.z<0.?-4.6:-4.02,a,uv.y),position.z);vW=q;vK=a;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}';
 /* fasci di luce che scendono dalla superficie */
 var fasci='float fas(vec2 p){float a=p.x+p.y*.34;return pow(lN(vec3(a*1.5+uT*.07,uT*.13,0.))*.6+lN(vec3(a*4.1-uT*.05,uT*.17,4.))*.4,3.)*exp(p.y*.42);}';
 function piano(z){var g=new THREE.PlaneGeometry(z<0?8.7:8.06,4,200,1);g.translate(0,0,z);return g;}
 var fondo=new THREE.Mesh(piano(-1.585),mt(foglio,fasci+'void main(){float d=clamp((vK-vW.y)/4.,0.,1.);vec3 c=mix(uAcq*.62,uFondo*.55,pow(d,.75));c+=uAcq*fas(vW.xy)*1.5+uAcq*.10*lF(vW*vec3(1.2,.7,1.)+uT*.05);gl_FragColor=vec4(fuori(c),1.);}',{transparent:false,depthWrite:true}));
 var davanti=new THREE.Mesh(piano(1.598),mt(foglio,fasci+'void main(){float d=clamp((vK-vW.y)/4.,0.,1.),b=vK-vW.y;vec3 c=mix(uAcq*.95,uFondo*1.1,d);float a=mix(uOp*.42,uOp*.95,d)+fas(vW.xy+vec2(1.7,0.))*.32;c+=uAcq*fas(vW.xy+vec2(1.7,0.))*.9;float li=smoothstep(.035,.0,b);c=mix(c,vec3(.85,.97,1.),li*.75);a=mix(a,.8,li);gl_FragColor=vec4(fuori(c),a);}'));
 davanti.renderOrder=7;
 var g=new THREE.PlaneGeometry(8.06,3.2,220,64);g.rotateX(-Math.PI/2);
 var sup=new THREE.Mesh(g,mt('void main(){float a=onda(position.xz);vec3 q=vec3(position.x,a,position.z);vW=q;vK=a;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
  ['float inc(vec2 p){return lF(vec3(p*vec2(1.9,3.1)+vec2(uT*.3,uT*.2),uT*.22))*.075+lN(vec3(p*vec2(6.,9.)-vec2(uT*.5,-uT*.3),uT*.4))*.007;}',
  'void main(){vec2 p=vW.xz;float e=.035,k=(.6+min(1.1,uAmp*14.))*(1.-.6*smoothstep(.02,.10,length(fwidth(p))));float a0=onda(p)+inc(p)*k;vec3 n=normalize(vec3(-(onda(p+vec2(e,0.))+inc(p+vec2(e,0.))*k-a0)/e,1.,-(onda(p+vec2(0.,e))+inc(p+vec2(0.,e))*k-a0)/e));',
  'vec3 v=normalize(cameraPosition-vW);bool sotto=v.y<0.;if(sotto)n=-n;float c0=max(0.,dot(n,v)),fr=.03+.97*pow(1.-c0,5.);vec3 r=reflect(-v,n);r.y=abs(r.y);',
  'vec3 cielo=mix(vec3(.74,.86,.95),vec3(.22,.45,.78),pow(clamp(r.y,0.,1.),.55));cielo=mix(cielo,vec3(.13,.26,.20),smoothstep(.16,.05,r.y+.06*lN(vec3(r.x*9.,r.z*9.,1.)))*.55);',
  'float so=pow(max(0.,dot(r,normalize(vec3(-.45,.72,-.55)))),260.)*3.+pow(max(0.,dot(r,normalize(vec3(-.45,.72,-.55)))),24.)*.12;',
  'vec3 c=mix(uAcq*.72,cielo,clamp(fr*1.25,0.,1.))+so;float a=mix(uOp+.18,.97,clamp(fr*1.4,0.,1.));',
  'float sc=0.;if(uSchiuma>.01){float cr=smoothstep(.35,1.1,onda(p)/max(.001,uAmp));float f=lF(vec3(p*7.+uT*.2,uT*.3));vec4 w=lW(vec3(p*5.+.5*f,uT*.15),1.);sc=uSchiuma*cr*smoothstep(.22,.04,w.y)*smoothstep(.35,.6,f+.15);}',
  /* cerchio di schiuma dove cade l\'oggetto, schiuma sottile lungo le rive */
  'float d=length(p-uOnda.xy),q=abs(d-uOnda.z*1.5);sc+=uOnda.w*exp(-uOnda.z*1.9)*smoothstep(.22,.0,q)*lN(vec3(p*22.,uT));sc+=smoothstep(3.93,4.02,abs(p.x)+.05*lN(vec3(p*12.,uT*.6)))*.35;',
  'c=mix(c,vec3(.97,.99,1.),clamp(sc,0.,1.)*.9);a=max(a,clamp(sc,0.,1.)*.95);if(sotto){c=uAcq*.8+so*.3;a=.55;}gl_FragColor=vec4(fuori(c),a);}'].join('\n')));
 sup.renderOrder=6;
 [fondo,davanti,sup].forEach(function(m){m.frustumCulled=false;m.userData.senzaOmbra=true;G.add(m);});
 return G;}

/* conifera: rami inclinati, più chiari in punta. Una sola geometria con i colori nei vertici */
function conifera(H,seme){
 var r=caso(seme),P=[],C=[],I=[],b=0;
 function ago(y,a,l,sp,ca){var ca1=Math.cos(a),sa=Math.sin(a),i,n=5;   /* ramo piatto, largo in mezzo, che piega verso il basso */
  for(i=0;i<=n;i++){var t=i/n,x=l*t,w=sp*Math.sin(Math.PI*Math.min(1,.12+t*.95))*(1-.35*t),yy=y-ca*t*t*l+.10*l*t,k=.35+.65*t;
   [-1,0,1].forEach(function(s){var j=s*w*(1+.35*(r()-.5));P.push(x*ca1-j*sa,yy+(s?-.32*w:.06*w)+(r()-.5)*.02,x*sa+j*ca1);C.push(.045*k+.03*t,.15*k+.07*t*r(),.05*k);});}
  for(i=0;i<n;i++)for(var j=0;j<2;j++){var q=b+i*3+j;I.push(q,q+1,q+3,q+1,q+4,q+3);}b+=(n+1)*3;}
 var str=18;for(var s=0;s<str;s++){var u=s/(str-1),y=H*(.2+.76*u),l=H*.31*Math.pow(1-u,.8)+.045*H,nr=Math.round(17-8*u);for(var k=0;k<nr;k++)ago(y+(r()-.5)*.05*H,k/nr*6.283+s*2.4+r()*.35,l*(.82+.32*r()),l*.15+.010*H,.45+.25*r());}
 for(s=0;s<=6;s++)for(k=0;k<=8;k++){var a=k/8*6.283,rg=H*.028*(1-s/6*.85)*(s?1:1.5);P.push(rg*Math.cos(a),s/6*H*.97,rg*Math.sin(a));var z=.7+.5*r();C.push(.13*z,.075*z,.04*z);}
 for(s=0;s<6;s++)for(k=0;k<8;k++){var q=b+s*9+k;I.push(q,q+9,q+1,q+1,q+9,q+10);}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}

/* filo d'erba o di canna: lama che si stringe e si piega */
function lama(h,w,piega){var P=[],I=[],n=5,i;for(i=0;i<=n;i++){var t=i/n,l=w*(1-t*t)*.5+.0004;P.push(-l,h*t,piega*t*t,l,h*t,piega*t*t);if(i<n){var a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();var N=g.attributes.normal;for(i=0;i<N.count;i++)N.setXYZ(i,0,.8,.6);return g;}

/* sasso arrotondato e irregolare */
function sasso(seme,det){var g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position,s=seme;for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.16*Math.sin(x*2.3+s)*Math.sin(y*2.9+s*2)+.10*Math.sin(z*4.1+x*2+s*3);p.setXYZ(i,x*k,y*k*.68,z*k*.86);}
 var h=new Map(),N=new Float32Array(p.count*3);g.computeVertexNormals();var n=g.attributes.normal;for(i=0;i<p.count;i++){var c=[p.getX(i),p.getY(i),p.getZ(i)].map(function(q){return q.toFixed(3);}).join(),v=h.get(c)||[0,0,0];v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i);h.set(c,v);N[i*3]=i;}
 for(i=0;i<p.count;i++){c=[p.getX(i),p.getY(i),p.getZ(i)].map(function(q){return q.toFixed(3);}).join();v=h.get(c);var l=Math.hypot(v[0],v[1],v[2])||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l);}return g;}
function caso(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

/* sfondo dipinto su un cilindro lontano: lago (monti e boschi), morto (alture aride), mare (orizzonte) */
function sfondo(k){
 var W=2048,H=512,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d'),oriz=Math.round(H*.40),r=caso(k.length*7);
 function onde(i,s){var f=i/W*Math.PI*2;return Math.sin(f*3*s+s)*.5+Math.sin(f*7*s+2*s)*.28+Math.sin(f*17+s*5)*.13+Math.sin(f*41+s*3)*.06;}
 function cresta(y0,amp,s,col1,col2,bosco){var g=x.createLinearGradient(0,y0-amp*1.3,0,oriz+6);g.addColorStop(0,col1);g.addColorStop(1,col2);x.fillStyle=g;x.beginPath();x.moveTo(0,oriz+6);
  for(var i=0;i<=W;i+=2){var q=y0-amp*(.5+.5*onde(i,s));if(bosco)q-=(i%8<4?bosco:0)*(.5+r()*.8);x.lineTo(i,q);}x.lineTo(W,oriz+6);x.fill();}
 if(k==='lago'){cresta(oriz-46,86,2,'#a9c3da','#c3d6e2');cresta(oriz-22,58,3,'#7fa3b0','#a3bfbf');cresta(oriz-8,34,4,'#4f7f6a','#6d9a80',5);cresta(oriz+2,20,5,'#2f6146','#3e7354',9);}
 if(k==='morto'){cresta(oriz-34,60,2,'#d9c6b4','#e4d6c4');cresta(oriz-12,44,3,'#c9a885','#d8bd9b');}
 if(k==='mare'){cresta(oriz-1,10,2,'#a9c6dc','#b9d2e2');}
 var a={lago:['#8fbccb','#3f8488'],morto:['#a9c9e0','#4b7fb8'],mare:['#8fbfe0','#2f78b0']}[k],g=x.createLinearGradient(0,oriz,0,H);g.addColorStop(0,a[0]);g.addColorStop(.35,a[1]);g.addColorStop(1,a[1]);x.fillStyle=g;x.fillRect(0,oriz,W,H-oriz);
 x.globalAlpha=.16;for(var i=0;i<900;i++){var y=oriz+Math.pow(r(),1.8)*(H-oriz),l=(6+r()*40)*(1+(y-oriz)/60);x.fillStyle=r()<.55?'#ffffff':'#1d4d63';var x1=r()*W,hh=1+(y-oriz)/90;x.fillRect(x1,y,l,hh);x.fillRect(x1-W,y,l,hh);}x.globalAlpha=1;
 var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.repeat.x=2;t.anisotropy=4;
 var m=new THREE.Mesh(new THREE.CylinderGeometry(40,40,20,64,1,true),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.BackSide,depthWrite:false,toneMapped:false}));
 m.position.y=2.2+20*.40-10;m.renderOrder=-5;m.userData.senzaOmbra=true;
 /* sotto il quadro continua il colore dell'acqua, per quando si guarda la scena dall'alto */
 var giu=new THREE.Mesh(new THREE.CylinderGeometry(40,40,60,48,1,true),new THREE.MeshBasicMaterial({color:a[1],side:THREE.BackSide,depthWrite:false,toneMapped:false}));giu.position.y=-39.9;giu.renderOrder=-6;giu.userData.senzaOmbra=true;m.add(giu);return m;}

/* nave da crociera, lunga circa 3,9: scafo con la prua affilata, ponti con balconi e finestre, scialuppe, piscina, fumaiolo */
function nave(){
 var g=new THREE.Group(),T=function(c,r,m){return mat('tinta',{color:c,roughness:r==null?.45:r,metalness:m||0,clearcoat:.4});},i;
 var L=3.9,x0=-1.85,ns=60,na=20,P=[],C=[],I=[],blu=new THREE.Color(0x1c2a44),ros=new THREE.Color(0xc8402f),bia=new THREE.Color(0xf4f5f6);
 function lar(t){return .45*Math.pow(Math.min(1,.62+t*4),.6)*(t>.62?Math.sqrt(Math.max(0,1-Math.pow((t-.62)/.38,2.1))):1);}
 for(i=0;i<=ns;i++)for(var j=0;j<=na;j++){var t=i/ns,u=j/na*2-1,ab=Math.abs(u),y=-.6+.6*Math.pow(ab,2.2)*(1+.16*Math.pow(Math.max(0,t-.7)/.3,2)),k=Math.pow(Math.min(1,ab*1.9),.55),z=Math.sign(u)*lar(t)*k*(.72+.28*ab);
  P.push(x0+L*t+.16*Math.max(0,t-.8)/.2*ab-.05*(1-ab)*(t<.05?1:0),y,z);var co=y<-.42?ros:y>-.05?bia:blu;C.push(co.r,co.g,co.b);if(i<ns&&j<na){var a=i*(na+1)+j;I.push(a,a+1,a+na+1,a+1,a+na+2,a+na+1);}}
 var ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('color',new THREE.Float32BufferAttribute(C,3));ge.setIndex(I);ge.computeVertexNormals();
 g.add(new THREE.Mesh(ge,mat('tinta',{vertexColors:true,roughness:.35,clearcoat:.6,side:THREE.DoubleSide})));
 function pianta(a,b,w,pr){var s=new THREE.Shape();s.moveTo(a,-w);s.lineTo(b-pr,-w);s.quadraticCurveTo(b,-w*.8,b,0);s.quadraticCurveTo(b,w*.8,b-pr,w);s.lineTo(a,w);s.closePath();return s;}
 function ponte(a,b,w,pr,y,h,m){var q=new THREE.ExtrudeGeometry(pianta(a,b,w,pr),{depth:h,bevelEnabled:false,curveSegments:12});q.rotateX(-Math.PI/2);var o=new THREE.Mesh(q,m);o.position.y=y;g.add(o);return o;}
 var bi=T(0xf6f7f8,.4),ve=T(0x1d3346,.15),le=T(0xb98a5a,.7),ar=T(0xe07b2a,.4),ro=T(0xd94b3a,.35);
 ponte(-1.8,1.78,.415,.75,-.02,.03,le);
 for(i=0;i<6;i++){var y=.01+i*.082,a=-1.68+i*.05,b=1.32-i*.13,w=.375-i*.012;ponte(a+.012,b-.02,w-.022,.4,y,.058,ve);ponte(a,b,w,.42,y+.056,.026,bi);
  var n=Math.floor((b-a-.45)/.075),im=new THREE.InstancedMesh(new THREE.BoxGeometry(.012,.06,.024),bi,n*2),M=new THREE.Matrix4();for(j=0;j<n*2;j++)im.setMatrixAt(j,M.makeTranslation(a+.03+(j>>1)*.075,y+.03,(j%2?1:-1)*(w-.012)));g.add(im);}
 ponte(-1.3,.62,.27,.3,.50,.045,bi);ponte(.28,.60,.36,.18,.51,.07,ve);ponte(.24,.62,.38,.2,.575,.018,bi);
 var pi=new THREE.Mesh(new THREE.BoxGeometry(.42,.012,.2),T(0x35b7d8,.08));pi.position.set(-.35,.551,0);g.add(pi);
 var bo=new THREE.Mesh(new THREE.BoxGeometry(.48,.01,.26),le);bo.position.set(-.35,.546,0);g.add(bo);
 var fu=new THREE.Mesh(new THREE.CylinderGeometry(.085,.125,.24,28),ro);fu.scale.set(1.5,1,.85);fu.position.set(-1.02,.66,0);fu.rotation.z=.14;g.add(fu);
 var fa=new THREE.Mesh(new THREE.CylinderGeometry(.088,.09,.045,28),T(0x1c2a44,.4));fa.scale.set(1.5,1,.85);fa.position.set(-1.037,.785,0);fa.rotation.z=.14;g.add(fa);
 var al=new THREE.Mesh(new THREE.CylinderGeometry(.006,.012,.26,8),bi);al.position.set(.36,.72,0);g.add(al);[.75,.80].forEach(function(y,k){var q=new THREE.Mesh(new THREE.BoxGeometry(.012,.01,.16-k*.06),bi);q.position.set(.36,y,0);g.add(q);});
 for(i=0;i<16;i++){var s=new THREE.Mesh(new THREE.CapsuleGeometry(.024,.085,5,10),ar);s.rotation.z=Math.PI/2;s.position.set(-1.35+(i>>1)*.26,.195,(i%2?1:-1)*.395);g.add(s);var c2=new THREE.Mesh(new THREE.CapsuleGeometry(.021,.08,4,8),bi);c2.rotation.z=Math.PI/2;c2.position.copy(s.position);c2.position.y+=.012;g.add(c2);}
 g.scale.setScalar(.55);return g;}

window.LagoKit={U:U,mat:mat,cubo:cubo,sponda:sponda,acqua:acqua,conifera:conifera,lama:lama,sasso:sasso,sfondo:sfondo,nave:nave,caso:caso};
})();
