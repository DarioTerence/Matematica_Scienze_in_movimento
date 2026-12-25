/* © 2026 Prof. T. Scheda 04 di La Terra in movimento: il blocco di crosta che si piega e scatta (Three.js r187).
   La pagina usa ancora la versione r128: qui la libreria nuova arriva come parametro T, senza toccare quella vecchia.

   Come funziona, in breve
   - carico L: di quanto è stato trascinato il lato lontano del blocco destro. Vicino alla faglia l'attrito tiene ferma
     la roccia, che quindi si piega (rimbalzo elastico). La formula è in moto(), uguale nello shader e in JavaScript.
   - quando L supera la resistenza della faglia (a caso, diversa ogni volta) la piega si scioglie di colpo:
     i due lati restano spostati e dall'ipocentro partono le onde P e, più lente, le onde S.
   - gli edifici sono molle: ognuno ha il suo ritmo e oscilla quando il terreno sotto di lui si muove. */
(function(){
'use strict';
var X=6,Z=3,D=4.2;                         /* mezza larghezza, mezza profondità, spessore del blocco */
var V_P=3.3,V_S=1.9;                       /* velocità delle onde nel modello (rapporto 1,73 come nelle rocce) */
var T_SCATTO=.32,T_FINE=6.2,LAM=1.7;       /* secondi dello scatto, durata della scossa, larghezza della zona che si piega */
var TIPI={                                 /* pendenza della faglia, dove affiora, direzione in cui si trascina, carico massimo */
 normale:{dip:60,xs:-.9,v:[1,0,0],max:.44,yp:1.15},
 inversa:{dip:40,xs:-2.1,v:[-1,0,0],max:.52,yp:1.0},
 trasc:{dip:90,xs:0,v:[0,0,1],max:.95,yp:0}};

/* ---------- rumore e forma del terreno ---------- */
function hs(x,y){var s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);}
function vn(x,y){var i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return (hs(i,j)*(1-f)+hs(i+1,j)*f)*(1-g)+(hs(i,j+1)*(1-f)+hs(i+1,j+1)*f)*g;}
function ss(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}
function rio(x){return -1.35+.16*Math.sin(x*1.3)+.07*Math.sin(x*3.1+1);}       /* il torrente */
function alt(x,z){                                                          /* altezza del terreno */
 var col=ss(-1.55,-3,z)*(.35+1.05*vn(x*.42+3,z*.5+7)+.25*vn(x*1.3,z*1.3))*.95;
 var on=.10*(vn(x*.8+9,z*.8)-.5)+.03*(vn(x*2.6,z*2.6)-.5);
 var piano=ss(.55,.25,Math.abs(z-1.62));                                     /* la strada è in piano */
 var paesi=Math.max(ss(1.9,1.2,Math.abs(x-3.9)),ss(1.5,.9,Math.abs(x+4.6)))*ss(-1.3,-.8,z);
 return col+on*(1-Math.max(piano,paesi))-.07*Math.exp(-Math.pow((z-rio(x))/.10,2));}
var ROM=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];

window.Terremoto3D=function(T,el,evento){
 var R;try{R=new T.WebGLRenderer({antialias:true,alpha:true});}catch(e){return null;}
 var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,tocco=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
 var PR=Math.min(2,window.devicePixelRatio||1),qual=1;R.setPixelRatio(PR);el.insertBefore(R.domElement,el.firstChild);
 R.domElement.style.touchAction='none';
 var scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.5,90),V=T.Vector3;
 /* il kit luce legge THREE dalla finestra: gli si presta la versione nuova solo per questa chiamata */
 var vecchio=window.THREE;window.THREE=T;
 var kit=window.KitLuce(R,scene,{ambiente:.34,hemi:.22,key:1.05,fill:.16,esposizione:1,mappa:tocco?1024:2048,raggioOmbra:3});window.THREE=vecchio;
 kit.key.color.set(0xfff1dc);kit.key.position.set(-7,9.5,7.5);var sc=kit.key.shadow.camera;sc.left=-9;sc.right=9;sc.top=7;sc.bottom=-7;sc.near=1;sc.far=30;sc.updateProjectionMatrix();
 R.shadowMap.autoUpdate=false;

 /* ---------- stato ---------- */
 var tipo='trasc',TP=TIPI.trasc,cot=0,tan=1,L=0,S=0,Lc=1,qf=0,tq=99,amp=0,fase='fermo',luce=0,scricch=0,somma=0,n=0,cambia=true;
 var U={uL:{value:new V()},uS:{value:new V()},uB:{value:0},uF:{value:new T.Vector2()},uI:{value:new V()},uQ:{value:new T.Vector4(99,0,V_P,V_S)},uE:{value:0},uTr:{value:0},uN:{value:0}};
 var GM=['uniform vec3 uL,uS,uI;uniform vec2 uF;uniform vec4 uQ;uniform float uB,uE,uTr,uN;',
  'vec3 moto(vec3 p,float la){float d=abs(p.x-(uF.x-p.y*uF.y)),k=exp(-d/'+LAM.toFixed(2)+');vec3 o=la<0.?uL*.5*k:uS+uL*(1.-.5*k);o.y+=uB*exp(-d*d*.9);',
  'if(uQ.y>0.){vec3 r=p-uI;float l=max(length(r),.2),a=uQ.y/(1.+.22*l),x=l-uQ.z*uQ.x,y=l-uQ.w*uQ.x;o+=r/l*a*.38*exp(-x*x*2.2)*sin(x*7.);',
  'float g=y<0.?exp(y/1.5):exp(-y*y*14.);o+=vec3(.35*sin(y*4.4+1.),.62*sin(y*4.4),.75*sin(y*3.7+2.))*a*g;}',
  'if(uTr>0.)o+=uTr*vec3(sin(uN*61.+p.x*3.),sin(uN*73.+p.z*4.),sin(uN*53.+p.x*5.))*k;return o;}\n'].join('\n');
 /* la stessa formula, per case, etichette e pietre */
 function moto(x,y,z,la,o){var d=Math.abs(x-(TP.xs-y*cot)),k=Math.exp(-d/LAM),l=U.uL.value,s=U.uS.value;
  if(la<0)o.set(l.x*.5*k,l.y*.5*k,l.z*.5*k);else o.set(s.x+l.x*(1-.5*k),s.y+l.y*(1-.5*k),s.z+l.z*(1-.5*k));
  o.y+=U.uB.value*Math.exp(-d*d*.9);
  if(U.uQ.value.y>0){var I=U.uI.value,rx=x-I.x,ry=y-I.y,rz=z-I.z,r=Math.max(.2,Math.hypot(rx,ry,rz)),a=U.uQ.value.y/(1+.22*r),p=r-V_P*tq,q=r-V_S*tq,b=a*.38*Math.exp(-p*p*2.2)*Math.sin(p*7)/r,g=a*(q<0?Math.exp(q/1.5):Math.exp(-q*q*14));
   o.x+=rx*b+g*.35*Math.sin(q*4.4+1);o.y+=ry*b+g*.62*Math.sin(q*4.4);o.z+=rz*b+g*.75*Math.sin(q*3.7+2);}
  return o;}

 /* ---------- materiali: colore, rilievo e ruvidità calcolati punto per punto ---------- */
 var RUM=['vec3 lH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}',
  'float lN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(lH(i).x,lH(i+vec3(1,0,0)).x,f.x),mix(lH(i+vec3(0,1,0)).x,lH(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(lH(i+vec3(0,0,1)).x,lH(i+vec3(1,0,1)).x,f.x),mix(lH(i+vec3(0,1,1)).x,lH(i+vec3(1,1,1)).x,f.x),f.y),f.z);}',
  'float lF(vec3 p){return .5*lN(p)+.25*lN(p*2.03+7.)+.125*lN(p*4.1+3.)+.0625*lN(p*8.3+5.);}',
  'vec4 lC(vec3 p,float j){vec3 b=floor(p-.5),f=p-b;float d=9.,e=9.;vec3 id=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){vec3 g=vec3(x,y,z),r=g+.5+(lH(b+g+60.)-.5)*j-f;float q=dot(r,r);if(q<d){e=d;d=q;id=b+g;}else if(q<e)e=q;}return vec4(sqrt(d),sqrt(e)-sqrt(d),lH(id+9.).xy);}',
  'float rio(float x){return -1.35+.16*sin(x*1.3)+.07*sin(x*3.1+1.);}'].join('\n');
 var SH={
  /* prati, campi, torrente e strada: disegnati sulle coordinate a riposo, quindi si piegano e si spezzano con la roccia */
  prato:['float g=lF(w*vec3(2.2,1.,2.2)),f=lN(w*vec3(38.,20.,38.)),m=lN(w*vec3(.9,1.,.9)+4.);',
   'c=mix(vec3(.075,.120,.034),vec3(.19,.215,.075),g*.9+.25*f);c=mix(c,vec3(.24,.22,.085),smoothstep(.55,.9,m)*.55);h=.035*f+.03*g;',
   'float bo=smoothstep(-1.6,-2.3,w.z);c=mix(c,vec3(.055,.095,.025)*(.7+.7*f),bo*.75);',
   'float cz=(w.z+1.02)/.62,ci=floor(cz),cx=floor((w.x+5.2)/2.6+.37*ci);float campo=step(-1.02,w.z)*step(w.z,.84)*step(-3.2,w.x)*step(w.x,2.05);float so=sin(w.z*62.);vec3 q=lH(vec3(cx,ci,3.));',
   'vec3 k=q.x<.34?mix(vec3(.17,.095,.045),vec3(.30,.18,.09),.5+.5*so):q.x<.68?mix(vec3(.36,.27,.075),vec3(.50,.39,.13),.5+.4*so+.2*f):mix(vec3(.05,.13,.02),vec3(.15,.27,.05),.5+.5*so);',
   'float bd=smoothstep(0.,.05,min(fract(cz),1.-fract(cz)));campo*=bd;c=mix(c,k*(.8+.4*g),campo);h=mix(h,.030*so+.02*f,campo);',
   'float rd=abs(w.z-1.62);float as=smoothstep(.205,.19,rd);c=mix(c,vec3(.23,.19,.13)*(.7+.6*f),smoothstep(.29,.23,rd));vec3 a=vec3(.060,.062,.067)*(.75+.5*lN(w*70.));a=mix(a,vec3(.72),smoothstep(.012,.006,abs(rd-.165))+smoothstep(.012,.007,rd)*step(.45,fract(w.x*2.1)));c=mix(c,a,as);h=mix(h,.004*f,as);rr=mix(.96,.85,as);',
   'float ri=abs(w.z-rio(w.x)),ac=smoothstep(.075,.055,ri);c=mix(c,vec3(.25,.215,.16)*(.6+.8*lN(w*26.)),smoothstep(.14,.10,ri));c=mix(c,vec3(.035,.10,.12)+.05*lN(w*vec3(6.,1.,22.)),ac);h=mix(h,.012*lN(w*vec3(9.,1.,26.)),ac);rr=mix(rr,.12,ac);',
   'float tr=abs(w.x-FX(w.y));c=mix(c,vec3(.10,.065,.035),smoothstep(.075,.0,tr)*(.25+.75*uE)*smoothstep(.02,.35,uE+uRot));'].join('\n'),
  /* strati di roccia: suolo, argilla, arenaria, calcare, scisto, granito */
  roccia:['float s=-w.y+.13*sin(w.x*.62+.8)+.07*sin(w.x*1.7+w.z)+.05*lN(w*vec3(1.6,1.,1.6)),cop=vT0-w.y;float g=lF(w*vec3(5.,14.,5.)),gr=lN(w*46.);vec4 q=lC(w*vec3(2.6,5.2,2.6),.85);vec3 a;',
   'if(s<.62){a=mix(vec3(.23,.135,.07),vec3(.33,.21,.12),g);vec4 z=lC(w*vec3(8.,10.,8.),.9);float sa=step(.72,z.z)*smoothstep(.03,.1,z.y);a=mix(a,vec3(.36,.33,.29),sa*.8);h=.05*sa*(1.-z.x);}',
   'else if(s<1.35){float l=.5+.5*sin(s*46.+3.*lN(w*2.));a=mix(vec3(.50,.32,.15),vec3(.66,.47,.26),l*.6+g*.5);h=.02*l+.02*g;}',
   'else if(s<2.15){float cr=smoothstep(0.,.06,q.y);a=mix(vec3(.47,.45,.40),vec3(.63,.60,.53),g)*mix(.42,1.,cr);h=.05*cr+.02*g;}',
   'else if(s<2.85){float l=lN(w*vec3(1.4,30.,1.4));a=mix(vec3(.12,.115,.125),vec3(.25,.24,.25),l);h=.045*l;}',
   'else{vec4 z=lC(w*vec3(13.),.95);a=z.z<.4?vec3(.42,.35,.32):z.z<.75?vec3(.30,.28,.28):vec3(.13,.125,.13);a*=.75+.4*gr;h=.01*z.y;}',
   'float js=min(min(abs(s-.62),abs(s-1.35)),min(abs(s-2.15),abs(s-2.85)));a*=mix(.55,1.,smoothstep(0.,.035,js));a*=.72+.45*gr*g+.2*g;',
   'float hu=smoothstep(.17,.05,cop+.05*lN(w*9.));a=mix(a,vec3(.055,.034,.018)*(.7+.7*gr),hu);a=mix(a,vec3(.10,.15,.035)*(.6+.8*gr),smoothstep(.035,.012,cop+.018*lN(w*31.)));',
   'float df=abs(w.x-FX(w.y));float br=smoothstep(.085,.03,df+.03*lN(w*8.));vec4 bz=lC(w*17.,1.);a=mix(a,mix(vec3(.10,.075,.055),vec3(.34,.28,.22),step(.55,bz.z))*smoothstep(0.,.08,bz.y),br*.85);h=mix(h,.03*bz.y,br);',
   'a*=mix(1.,.5,smoothstep(3.2,4.3,-w.y));c=a;rr=.93;',
   /* energia accumulata: la roccia vicino alla faglia si accende a macchie */
   'float mac=.35+.9*lN(w*vec3(1.7,2.1,1.7)+2.);float ca=uE*exp(-df*1.5)*mac*smoothstep(.02,.5,cop)*1.35;ca=min(ca,1.15);c*=1.-.55*min(1.,ca);em+=mix(vec3(.85,.42,.03),vec3(.95,.085,.0),smoothstep(.2,.85,ca))*ca*ca*.55;'].join('\n'),
  casa:['float k=vK;if(k<.5){float f=lF(w*7.);c*=.80+.35*f;h=.006*lN(w*60.);}else if(k<1.5){float r=fract(vL.x*15.),b=fract(vL.y*13.+step(.5,r)*.0);c*=.68+.5*sin(3.14159*r)*(.75+.25*b)+.25*lN(floor(vec3(vL.x*15.,vL.y*13.,vL.z)));h=.018*sin(3.14159*r)+.010*b;rr=.8;}else if(k<2.5){vec4 q=lC(w0*vec3(13.,17.,13.),.8);c*=mix(.45,1.,smoothstep(0.,.10,q.y))*(.72+.5*q.z);h=.02*smoothstep(0.,.14,q.y);}else if(k<3.5){rr=.12;c*=.9;}else{c*=.75+.4*lN(w0*vec3(60.,7.,60.));}'].join('\n'),
  foglie:['float f=lN(w0*17.),g=lN(w0*41.);c*=.42+.75*f+.35*g;h=.07*f+.04*g;rr=.95;c*=.62+.5*clamp(vL.y,0.,1.);'].join('\n'),
  tinta:'h=.004*lN(w0*40.);c*=.8+.35*lN(w0*23.);',
  sasso:'float g=lF(w0*9.);c*=.6+.7*g;h=.03*g;rr=.95;'};
 var mats=[];
 function VS(inst,s){ /* sposta i vertici: tutto il terreno segue moto(); piante e pali si muovono interi, dal piede */
  return 'attribute float lato;attribute float tp;attribute vec3 loc;attribute float cima;varying vec3 vW,vW0,vN0,vL;varying float vK,vT0;uniform float uRot;\n'+GM+s
   .replace('#include <begin_vertex>','vec3 transformed=position;vK=tp;vL=loc;vT0=cima;\n'
    +(inst?'{vec3 b=instanceMatrix[3].xyz;vec3 m=moto(b,lato);vec3 v=mat3(instanceMatrix)*position;v.xz+=(moto(b,lato).xz-moto(b-vec3(0.,.5,0.),lato).xz)*v.y*3.5;vW0=position;vW=b+v;transformed=v+b+m;}{float yp=(uF.x-transformed.x)/max(uF.y,.001);if(lato<0.&&uS.x<0.&&transformed.x>uF.x+uS.x-.02)transformed.y=min(transformed.y,yp-.012);}':'vW=position;vW0=position;transformed=position+moto(position,lato);{float yp=(uF.x-transformed.x)/max(uF.y,.001);if(lato<0.&&uS.x<0.&&transformed.x>uF.x+uS.x-.02)transformed.y=min(transformed.y,yp-.012);}'))
   .replace('#include <beginnormal_vertex>',inst?'#include <beginnormal_vertex>\nvN0=normal;':'vec3 objectNormal=normal;vN0=normal;if(uQ.y>0.&&normal.y>.4){vec3 a=moto(position+vec3(.12,0.,0.),lato)-moto(position-vec3(.12,0.,0.),lato),b=moto(position+vec3(0.,0.,.12),lato)-moto(position-vec3(0.,0.,.12),lato);objectNormal=normalize(normal-vec3(a.y,0.,b.y)*6.);}')
   .replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;')
   .replace('#include <worldpos_vertex>','#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||defined(USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0\nvec4 worldPosition=modelMatrix*vec4(transformed,1.);\n#endif')
   .replace('#include <defaultnormal_vertex>',inst?'vec3 transformedNormal=normalMatrix*normalize(mat3(instanceMatrix)*objectNormal);':'#include <defaultnormal_vertex>');}
 U.uRot={value:0};
 function mat(k,o,libero,inst){   /* libero: oggetto mosso da JavaScript (case, pietre), senza moto() nello shader */
  var m=new T.MeshStandardMaterial(Object.assign({roughness:1,metalness:0,vertexColors:k!=='prato'&&k!=='roccia'},o||{}));
  m.customProgramCacheKey=function(){return 'ter|'+k+libero+inst;};
  m.onBeforeCompile=function(s){Object.assign(s.uniforms,U);
   s.vertexShader=libero?'attribute float tp;attribute vec3 loc;varying vec3 vW,vW0,vN0,vL;varying float vK,vT0;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=tp;vL=loc;vW=position;vW0=position;vN0=normal;vT0=0.;'):VS(inst,s.vertexShader);
   s.fragmentShader='varying vec3 vW,vW0,vN0,vL;varying float vK,vT0;uniform vec3 uI;uniform vec2 uF;uniform vec4 uQ;uniform float uE,uRot;\nfloat FX(float y){return uF.x-y*uF.y;}\n'+RUM+'\n'+s.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\nfloat h=0.,rr=.92;vec3 em=vec3(0.);{vec3 c=diffuseColor.rgb,w=vW,w0=vW0;'+SH[k]+'\n'
     +(k==='prato'||k==='roccia'?'if(uQ.y>0.){float l=length(w-uI),x=l-uQ.z*uQ.x,y=l-uQ.w*uQ.x,a=1./(1.+.10*l*l)'+(k==='prato'?'*.30':'')+';em+=vec3(.25,.62,1.)*exp(-x*x*38.)*a*1.5;em+=vec3(1.,.42,.07)*exp(-y*y*26.)*a*1.7;em+=vec3(1.,.30,.05)*(y<0.?exp(y*1.6):0.)*(.5+.5*sin(y*13.))*a*.45;}':'')
     +'diffuseColor.rgb=c;}')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=rr;')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=em;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1),k=1.-smoothstep(.02,.09,length(fwidth(vW0)));vec3 gg=sign(det)*(clamp(dFdx(h),-.03,.03)*r1+clamp(dFdy(h),-.03,.03)*r2)*k;normal=normalize(abs(det)*normal-gg);}');};
  mats.push(m);return m;}
 function ombraMat(inst){var m=new T.MeshDepthMaterial();m.customProgramCacheKey=function(){return 'terO'+inst;};m.onBeforeCompile=function(s){Object.assign(s.uniforms,U);s.vertexShader=VS(inst,s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'));};return m;}
 var OM=ombraMat(false),OMi=ombraMat(true),M={prato:mat('prato',{side:T.DoubleSide}),roccia:mat('roccia',{side:T.DoubleSide}),casa:mat('casa',{side:T.DoubleSide},true),sasso:mat('sasso',{},true),foglie:mat('foglie',{},false,true),legno:mat('tinta',{},false,true)};

 /* ---------- costruttore di geometrie: pezzi colorati uniti in un solo oggetto ---------- */
 var col=new T.Color();
 function Pezzi(){this.p=[];this.n=[];this.c=[];this.k=[];this.l=[];}
 Pezzi.prototype.tri=function(a,b,c,cl,k,la,lb,lc){var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;col.set(cl);
  [[a,la],[b,lb],[c,lc]].forEach(function(q){this.p.push(q[0][0],q[0][1],q[0][2]);this.n.push(nx/l,ny/l,nz/l);this.c.push(col.r,col.g,col.b);this.k.push(k||0);var u=q[1]||q[0];this.l.push(u[0],u[1],u[2]||0);},this);return this;};
 Pezzi.prototype.quad=function(a,b,c,d,cl,k,uv){uv=uv||[];this.tri(a,b,c,cl,k,uv[0],uv[1],uv[2]);return this.tri(a,c,d,cl,k,uv[0],uv[2],uv[3]);};
 Pezzi.prototype.box=function(x,y,z,w,h,d,cl,k){var a=x-w/2,b=x+w/2,c=y,e=y+h,f=z-d/2,g=z+d/2;
  this.quad([a,c,g],[b,c,g],[b,e,g],[a,e,g],cl,k);this.quad([b,c,f],[a,c,f],[a,e,f],[b,e,f],cl,k);this.quad([b,c,g],[b,c,f],[b,e,f],[b,e,g],cl,k);this.quad([a,c,f],[a,c,g],[a,e,g],[a,e,f],cl,k);return this.quad([a,e,g],[b,e,g],[b,e,f],[a,e,f],cl,k);};
 Pezzi.prototype.geo=function(){var g=new T.BufferGeometry(),A=function(a,n){return new T.Float32BufferAttribute(a,n);};g.setAttribute('position',A(this.p,3));g.setAttribute('normal',A(this.n,3));g.setAttribute('color',A(this.c,3));g.setAttribute('tp',A(this.k,1));g.setAttribute('loc',A(this.l,3));return g;};
 /* tetto a due falde con la gronda, tegole nello shader */
 Pezzi.prototype.tetto=function(w,h,d,y,cl){var o=.05,a=w/2+o,b=d/2+o,y0=y-.03,q=h/(d/2)*o;
  this.quad([-a,y0,b],[a,y0,b],[a,y+h,0],[-a,y+h,0],cl,1,[[-a,0],[a,0],[a,1],[-a,1]]);this.quad([a,y0,-b],[-a,y0,-b],[-a,y+h,0],[a,y+h,0],cl,1,[[a,0],[-a,0],[-a,1],[a,1]]);
  return this.box(0,y+h-.012,0,w+2*o,.028,.045,0x8d4a30,0);};
 function finestra(P,x,y,z,s,scuri){var g=z>0?1:-1;P.box(x,y,z+.004*g,.085*s,.12*s,.008,0x1b2632,3);P.box(x,y-.014,z+.008*g,.11*s,.014,.022,0xd8d0c0,0);
  if(scuri){P.box(x-.066*s,y,z+.006*g,.042*s,.12*s,.012,scuri,4);P.box(x+.066*s,y,z+.006*g,.042*s,.12*s,.012,scuri,4);}}

 /* ---------- gli edifici ---------- */
 var edifici=[],resti=[];
 function crepa(x,y,z,s,seme){var P=new Pezzi(),px=x,py=y,w=.011*s,i;for(i=0;i<6;i++){var nx=px+(hs(seme,i)-.42)*.085*s,ny=py-.055*s,w2=w*(1-(i+1)/6.6);P.quad([px-w,py,z],[px+w,py,z],[nx+w2,ny,z],[nx-w2,ny,z],0x1c120c,5);px=nx;py=ny;w=w2;}var m=new T.Mesh(P.geo(),new T.MeshBasicMaterial({color:0x1a100a,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.visible=false;return m;}
 function edificio(o){  /* o: x, z, giro, tipo, resistenza; ritorna un gruppo mosso come una molla */
  var g=new T.Group(),P=new Pezzi(),e={x:o.x,z:o.z,g:g,la:o.x<0?-1:1,y:alt(o.x,o.z)-.01,rot:o.r||0,w:o.w||11,sm:o.sm||.09,q:[0,0],v:[0,0],pg:new V(),vg:new V(),crepe:[],pez:[],res:o.res||0,k:o.k||1,danno:0};
  if(o.t==='casa'){var w=o.lx||.62,h=o.h||.46,d=o.lz||.5,c=o.c,m=new Pezzi(),pie=o.pietra?2:0;
   P.box(0,0,0,w,h,d,c,pie);P.box(0,0,0,w+.02,.06,d+.02,0x8f867a,2);
   [-1,1].forEach(function(s){P.tri([s*w/2,h,s*d/2],[s*w/2,h,-s*d/2],[s*w/2,h+.2,0],c,pie);});
   P.tetto(w,.2,d,h,o.tt||0x9a5a42);P.box(0,0,d/2+.004,.1,.19,.012,0x4a3222,4);
   var sc=o.sc||0x3f5c49;finestra(P,-w*.3,h*.52,d/2,.9,sc);finestra(P,w*.3,h*.52,d/2,.9,sc);finestra(P,w*.3,h*.52,-d/2,.9,sc);if(h>.55){finestra(P,-w*.3,h*.16,d/2,.9,sc);finestra(P,w*.3,h*.16,d/2,.9,sc);}
   m.box(0,0,0,.085,.20,.085,0xb08a70,2);m.box(0,.2,0,.11,.02,.11,0x8d5a42,0);
   var cam_=new T.Mesh(m.geo(),M.casa);cam_.position.set(w*.27,h+.08,-d*.16);e.pez.push({m:cam_,s:6.2,t:0});
   var i;for(i=0;i<7;i++){m=new Pezzi().box(0,0,0,.055,.014,.075,i%2?0x9a5a42:0x874a35,1);var tg=new T.Mesh(m.geo(),M.casa);tg.position.set((hs(o.x,i)-.5)*w*.85,h+.02+.05*(i%3),d/2*(1-.33*(i%3))-.01);tg.rotation.x=.72;e.pez.push({m:tg,s:7.1+.12*i,t:.1*i});}
   /* un angolo di muro che può staccarsi: dietro restano i mattoni scuri */
   m=new Pezzi().box(0,0,0,.17,.17,.05,c,pie);var an=new T.Mesh(m.geo(),M.casa);an.position.set(-w/2+.082,h-.175,d/2-.012);P.box(-w/2+.085,h-.17,d/2-.002,.155,.16,.01,0x4d2a1c,2);e.pez.push({m:an,s:8.7,t:.35});
   e.crepe=[crepa(-w*.12,h*.98,d/2+.012,1.1,o.x+3),crepa(w*.44,h*.95,d/2+.012,.9,o.x+8),crepa(.02,h*.62,-d/2-.012,1,o.x)];}
  else if(o.t==='chiesa'){
   P.box(0,0,0,.95,.62,.56,0xe3cfa8,0);P.box(0,0,0,.98,.07,.59,0x8f867a,2);[-1,1].forEach(function(s){P.tri([s*.475,.62,s*.28],[s*.475,.62,-s*.28],[s*.475,.87,0],0xe3cfa8,0);});P.tetto(.95,.25,.56,.62,0x96543c);
   [-.28,0,.28].forEach(function(x){P.box(x,.26,.282,.075,.22,.01,0x1b2632,3);P.box(x,.24,.285,.1,.016,.02,0xd8d0c0,0);});
   var tx=-.66,tz=-.05,th=1.25;P.box(tx,0,tz,.32,th,.32,0xc9b189,2);P.box(tx,th,tz,.37,.03,.37,0xe8dcc0,0);P.box(tx,.62,tz,.345,.022,.345,0xe8dcc0,0);
   [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){P.box(tx+s[0]*.13,th+.03,tz+s[1]*.13,.06,.26,.06,0xdcc79f,0);});P.box(tx,th+.29,tz,.37,.03,.37,0xe8dcc0,0);
   var a=.2,y=th+.32;[[-a,a,a,a],[a,a,a,-a],[a,-a,-a,-a],[-a,-a,-a,a]].forEach(function(s){P.tri([tx+s[0],y,tz+s[1]],[tx+s[2],y,tz+s[3]],[tx,y+.42,tz],0x96543c,1);});P.box(tx,y+.40,tz,.016,.15,.016,0x3a3a3a,0);P.box(tx,y+.48,tz,.075,.016,.016,0x3a3a3a,0);
   var bg=new T.LatheGeometry([[0,.11],[.025,.105],[.045,.06],[.055,.02],[.075,0]].map(function(q){return new T.Vector2(q[0],q[1]);}),18),b=new T.Mesh(bg,new T.MeshStandardMaterial({color:0xa9762c,metalness:.9,roughness:.35,side:T.DoubleSide}));bg.translate(0,-.13,0);b.position.set(tx,th+.28,tz);g.add(b);e.campana={m:b,a:0,v:0};b.castShadow=true;
   e.crepe=[crepa(-.14,.6,.292,1.3,2),crepa(.2,.55,.292,1.1,5)];}
  else{ /* edificio antisismico: telaio con controventi in facciata */
   var n_=4,H=.34,W=.74,Dd=.56,ii,j;for(ii=0;ii<n_;ii++){P.box(0,ii*H,0,W-.05,H,Dd-.05,0xdfe5ea,0);P.box(0,ii*H+H-.035,0,W+.05,.04,Dd+.05,0xa9b4bd,0);
    for(j=0;j<4;j++){[1,-1].forEach(function(s){P.box(-W/2+.13+j*.16,ii*H+.09,s*(Dd/2-.022),.105,.17,.012,0x24384a,3);});}
    for(j=0;j<3;j++)[1,-1].forEach(function(s){P.box(s*(W/2-.022),ii*H+.09,-.16+j*.16,.012,.17,.10,0x24384a,3);});}
   [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(function(s){P.box(s[0]*(W/2-.01),0,s[1]*(Dd/2-.01),.045,n_*H,.045,0x2f74b5,0);});
   for(ii=0;ii<2;ii++)[1,-1].forEach(function(s){[1,-1].forEach(function(v){var z=s*(Dd/2+.016),y0=ii*2*H+.02,y1=y0+2*H-.04,x0=-v*(W/2-.02),x1=v*(W/2-.02),t=.017;P.quad([x0,y0-t,z],[x0,y0+t,z],[x1,y1+t,z],[x1,y1-t,z],0x2f74b5,0);});});
   P.box(.18,n_*H,.05,.16,.09,.14,0x9aa4ab,0);P.box(0,-.02,0,W+.12,.06,Dd+.12,0x70777c,0);}
  var mm=new T.Mesh(P.geo(),M.casa);g.add(mm);e.crepe.forEach(function(c){g.add(c);});e.pez.forEach(function(p){p.p0=p.m.position.clone();p.r0=p.m.rotation.clone();g.add(p.m);});
  kit.ombre(g);e.crepe.forEach(function(c){c.castShadow=false;c.receiveShadow=false;});g.matrixAutoUpdate=false;scene.add(g);edifici.push(e);return e;}
 /* il paese vicino all'epicentro */
 edificio({t:'chiesa',x:4.85,z:-.45,r:.12,w:7,sm:.05,k:1.1});
 edificio({t:'moderno',x:3.0,z:.62,r:0,w:6.2,sm:.10,k:1.15,res:5});
 edificio({t:'casa',x:3.0,z:-.5,r:.25,c:0xe8c98f,h:.62,lx:.66,sc:0x3d5b4a});
 edificio({t:'casa',x:3.95,z:.72,r:-.08,c:0xd99a78,h:.5,sc:0x5a4030});
 edificio({t:'casa',x:4.72,z:.72,r:.10,c:0xefe3c8,h:.60,lx:.56,sc:0x2f5570});
 edificio({t:'casa',x:5.42,z:.52,r:-.2,c:0xb3a48c,h:.44,pietra:1,lx:.6,sc:0x5a4030});
 edificio({t:'casa',x:3.75,z:-.62,r:-.3,c:0xc9b9a0,h:.46,pietra:1,sc:0x3d5b4a});
 edificio({t:'casa',x:4.0,z:2.42,r:3.3,c:0xe6d3a6,h:.5,lx:.7,sc:0x44613f});
 /* il paese lontano */
 edificio({t:'casa',x:-5.35,z:.55,r:.15,c:0xe8c98f,h:.58,sc:0x3d5b4a});
 edificio({t:'casa',x:-4.55,z:.70,r:-.1,c:0xefe3c8,h:.48,lx:.68,sc:0x2f5570});
 edificio({t:'casa',x:-4.85,z:-.35,r:.3,c:0xd99a78,h:.62,sc:0x5a4030});
 edificio({t:'casa',x:-3.85,z:-.45,r:-.25,c:0xc9b9a0,h:.46,pietra:1,sc:0x3d5b4a});
 edificio({t:'casa',x:-4.3,z:2.4,r:3.0,c:0xe6d3a6,h:.5,sc:0x44613f});

 /* ---------- alberi, siepe, recinzione: tante copie dello stesso oggetto ---------- */
 var piante=[];
 function istanze(geo,mt,li){var m=new T.InstancedMesh(geo,mt,li.length),q=new T.Quaternion(),M4=new T.Matrix4(),la=new Float32Array(li.length);
  li.forEach(function(o,i){q.setFromAxisAngle(new V(0,1,0),o.r||0);M4.compose(new V(o.x,alt(o.x,o.z)-.01,o.z),q,new V(o.s,o.sy||o.s,o.s));m.setMatrixAt(i,M4);if(o.c){col.set(o.c);m.setColorAt(i,col);}});
  geo.setAttribute('lato',new T.InstancedBufferAttribute(la,1));m.userData.li=li;m.castShadow=m.receiveShadow=true;m.customDepthMaterial=OMi;m.frustumCulled=false;scene.add(m);piante.push(m);return m;}
 function chioma(blob,cl,tronco){var P=new Pezzi(),v=new V();if(tronco)P.box(0,0,0,.05,.34,.05,0x54402c,4);var g0=P.p.length?P.geo():null,pos=[],nor=[],cc=[],kk=[],ll=[];
  if(g0){pos=Array.from(g0.attributes.position.array);nor=Array.from(g0.attributes.normal.array);cc=Array.from(g0.attributes.color.array);kk=Array.from(g0.attributes.tp.array);ll=pos.slice();}
  col.set(cl);blob.forEach(function(b){var s=new T.IcosahedronGeometry(1,tocco?2:3),p=s.attributes.position,i;for(i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();var k=1+.26*(vn(v.x*3+b[0]*9+9,v.y*3+v.z*2.3+7)-.5)+.16*(vn(v.x*8+5,v.z*8+v.y*6+3)-.5);
   pos.push(b[0]+v.x*b[3]*k,b[1]+v.y*b[4]*k,b[2]+v.z*b[3]*k);nor.push(v.x,v.y,v.z);cc.push(col.r,col.g,col.b);kk.push(0);ll.push(v.x,b[1]+v.y*.4,v.z);}});
  var g=new T.BufferGeometry(),A=function(a,n){return new T.Float32BufferAttribute(a,n);};g.setAttribute('position',A(pos,3));g.setAttribute('normal',A(nor,3));g.setAttribute('color',A(cc,3));g.setAttribute('tp',A(kk,1));g.setAttribute('loc',A(ll,3));return g;}
 (function(){var li=[],a=[],b=[],i,x,z,k=0;
  for(i=0;i<900&&li.length<130;i++){x=(hs(i,1)*2-1)*5.75;z=-1.75-hs(i,2)*1.2;if(li.some(function(q){return Math.hypot(q.x-x,q.z-z)<.30;}))continue;li.push({x:x,z:z});}
  [[-5.6,-.9],[-3.2,-.95],[2.35,-.95],[5.75,-.85],[5.6,1.15],[-5.75,1.1],[-3.3,1.05],[2.35,2.35],[5.3,2.5],[-2.6,2.45],[-5.6,2.35],[1.2,2.6],[-1.6,2.7],[3.1,2.7]].forEach(function(q){li.push({x:q[0],z:q[1]});});
  li.forEach(function(q){k++;q.r=hs(k,5)*6.3;q.s=.62+.5*hs(k,6);q.sy=q.s*(.9+.35*hs(k,7));(hs(k,8)<.62?a:b).push(q);q.c=[0xffffff,0xe6f0c8,0xd8e8b8,0xfff0b8][k%4];});
  istanze(chioma([[0,.50,0,.23,.24],[.12,.42,.06,.16,.15],[-.11,.44,-.05,.17,.16],[.02,.66,-.02,.15,.14]],0x4b6a2b,true),M.foglie,a);
  istanze(chioma([[0,.52,0,.17,.36],[.03,.38,.04,.17,.2]],0x3a5530,true),M.foglie,b);
  /* filare di cipressi attraverso la faglia: quando la roccia si piega, si incurva anche il filare */
  var f=[];for(x=-3.1;x<2.05;x+=.40)f.push({x:x,z:1.06,r:x*9,s:.52,sy:.74+.10*hs(x,3)});istanze(chioma([[0,.50,0,.115,.50],[0,.28,0,.125,.26]],0x2c4a26,false),M.foglie,f);
  /* recinzione di legno lungo la strada */
  var P=new Pezzi().box(0,0,0,.035,.24,.035,0xd9cdb4,4),pp=[],tr=[],dx=.27;for(x=-5.9;x<5.9;x+=dx)pp.push({x:x,z:2.02,s:1});istanze(P.geo(),M.legno,pp);
 })();
 /* le traverse della recinzione e le crepe seguono moto() punto per punto, quindi si piegano davvero */
 var fissi=null;

 /* ---------- i due blocchi, rifatti per ogni tipo di faglia ---------- */
 var blocchi=[],presa=null;
 function griglia(nu,nv,f,la,mt,fuori){var p=[],id=[],ci=[],i,j,q;for(i=0;i<=nu;i++)for(j=0;j<=nv;j++){q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);ci.push(q[3]===undefined?q[1]:q[3]);}
  for(i=0;i<nu;i++)for(j=0;j<nv;j++){var a=i*(nv+1)+j,b=a+nv+1;id.push(a,b,a+1,b,b+1,a+1);}
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();
  var N=g.attributes.normal,m=N.count>>1;if(N.getX(m)*fuori[0]+N.getY(m)*fuori[1]+N.getZ(m)*fuori[2]<0){for(i=0;i<id.length;i+=3){var t=id[i];id[i]=id[i+1];id[i+1]=t;}g.setIndex(id);g.computeVertexNormals();}
  var k=N.count,l=new Float32Array(k).fill(la);g.setAttribute('lato',new T.BufferAttribute(l,1));g.setAttribute('tp',new T.BufferAttribute(new Float32Array(k),1));g.setAttribute('loc',new T.BufferAttribute(new Float32Array(k*3),3));g.setAttribute('cima',new T.Float32BufferAttribute(ci,1));
  var ms=new T.Mesh(g,mt);ms.customDepthMaterial=OM;ms.castShadow=ms.receiveShadow=true;ms.frustumCulled=false;ms.userData.la=la;scene.add(ms);blocchi.push(ms);return ms;}
 function xf(y){return TP.xs-y*cot;}
 function xTop(z){var x=TP.xs,i;for(i=0;i<8;i++)x=xf(alt(x,z));return x;}
 function costruisci(){
  blocchi.forEach(function(m){scene.remove(m);m.geometry.dispose();});blocchi=[];var N=tocco?.75:1;
  [-1,1].forEach(function(la){var bx=la*X,ni=function(k){return Math.round(k*N);};
   griglia(ni(110),ni(90),function(u,v){var z=-Z+2*Z*v,xt=xTop(z),x=bx+(xt-bx)*u;return [x,alt(x,z),z];},la,M.prato,[0,1,0]);
   [Z,-Z].forEach(function(z){griglia(ni(80),ni(46),function(u,v){var xt=xTop(z),x0=bx+(xt-bx)*u,h=alt(x0,z),y=h+(-D-h)*v;return [bx+(xf(y)-bx)*u,y,z,h];},la,M.roccia,[0,0,z]);});
   griglia(ni(50),ni(34),function(u,v){var z=-Z+2*Z*u,h=alt(bx,z),y=h+(-D-h)*v;return [bx,y,z,h];},la,M.roccia,[la,0,0]);
   griglia(ni(50),ni(34),function(u,v){var z=-Z+2*Z*u,h=alt(xTop(z),z),y=h+(-D-h)*v;return [xf(y),y,z,h];},la,M.roccia,[-la,0,0]);
   /* traverse della recinzione */
   [.085,.175].forEach(function(dy){var xt=xTop(2.02);griglia(ni(70),3,function(u,v){var x=bx*.985+(xt-bx*.985)*u,a=v*Math.PI*2;return [x,alt(x,2.02)+dy+.011*Math.sin(a),2.02+.022+.007*Math.cos(a)];},la,trav,[0,0,1]);});});
  piante.forEach(function(m){var a=m.geometry.attributes.lato;m.userData.li.forEach(function(o,i){a.setX(i,o.x<xTop(o.z)?-1:1);});a.needsUpdate=true;});
  edifici.forEach(function(e){e.la=e.x<xTop(e.z)?-1:1;});}
 var trav=mat('tinta',{color:0xcbb994,vertexColors:false},false,false);

 /* ---------- polvere e pietre ---------- */
 var NP=220,po={p:new Float32Array(NP*3),v:[],t:new Float32Array(NP),s:new Float32Array(NP),i:0},pg=new T.BufferGeometry();
 for(var pi=0;pi<NP;pi++){po.v.push([0,0,0]);po.t[pi]=9;}
 pg.setAttribute('position',new T.BufferAttribute(po.p,3));pg.setAttribute('et',new T.BufferAttribute(po.t,1));pg.setAttribute('gr',new T.BufferAttribute(po.s,1));
 var pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:1}},vertexShader:'attribute float et,gr;varying float a;uniform float k;void main(){vec4 q=modelViewMatrix*vec4(position,1.);a=et<1.?(1.-et)*min(1.,et*9.):0.;gl_Position=projectionMatrix*q;gl_PointSize=a>0.?gr*(.5+1.4*et)*k/-q.z:0.;}',
  fragmentShader:'varying float a;void main(){vec2 p=gl_PointCoord-.5;float d=1.-smoothstep(.08,.5,length(p));gl_FragColor=vec4(.64,.56,.45,a*d*.34);if(gl_FragColor.a<.004)discard;}'});
 var pol=new T.Points(pg,pm);pol.frustumCulled=false;pol.renderOrder=3;scene.add(pol);
 function sbuffo(x,y,z,q,f){for(var i=0;i<q;i++){var j=po.i=(po.i+1)%NP;po.p[j*3]=x+(Math.random()-.5)*.12;po.p[j*3+1]=y+.03;po.p[j*3+2]=z+(Math.random()-.5)*.12;po.v[j]=[(Math.random()-.5)*f,(.25+Math.random()*.5)*f,(Math.random()-.5)*f];po.t[j]=0;po.s[j]=.32+.45*Math.random();}}
 var pietre=[];(function(){var g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,i,k;for(i=0;i<p.count;i++){k=.75+.5*hs(Math.round(p.getX(i)*50),Math.round(p.getY(i)*50+p.getZ(i)*90));p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.8,p.getZ(i)*k);}g.computeVertexNormals();
  var c=new Float32Array(p.count*3);col.set(0x9c8a72);for(i=0;i<p.count;i++){c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b;}g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('tp',new T.BufferAttribute(new Float32Array(p.count),1));g.setAttribute('loc',new T.BufferAttribute(new Float32Array(p.count*3),3));
  for(i=0;i<26;i++){var m=new T.Mesh(g,M.sasso);m.scale.setScalar(.022+.05*Math.pow(hs(i,4),2));m.visible=false;m.castShadow=m.receiveShadow=true;scene.add(m);pietre.push({m:m,v:new V(),w:new V(),vivo:false});}})();
 var tmp=new V(),tm2=new V(),MA=new T.Matrix4(),MB=new T.Matrix4();
 function bordo(z){return xTop(z)+Math.min(0,U.uS.value.x);}
 function suolo(x,z){var la=x<bordo(z)?-1:1;moto(x,alt(x,z),z,la,tm2);return alt(x-tm2.x,z-tm2.z)+tm2.y;}
 function cadi(o,dt){ /* caduta con un paio di rimbalzi */
  if(!o.vivo)return;o.v.y-=4.2*dt;var m=o.m;m.position.addScaledVector(o.v,dt);m.rotation.x+=o.w.x*dt;m.rotation.z+=o.w.z*dt;
  if(m.position.z>Z+.02||Math.abs(m.position.x)>X+.3){if(m.position.y<-D-3){o.vivo=false;m.visible=false;}return;}
  var y=suolo(m.position.x,m.position.z)+(o.r||.03);if(m.position.y<y){m.position.y=y;if(o.v.y<-.5&&!o.toc){o.toc=1;sbuffo(m.position.x,y,m.position.z,o.poco?1:4,.35);}o.v.y*=-.28;o.v.x*=.55;o.v.z*=.55;o.w.multiplyScalar(.5);if(Math.abs(o.v.y)<.12&&Math.hypot(o.v.x,o.v.z)<.06){o.vivo=false;o.posato=true;}}}

 /* ---------- edifici come molle ---------- */
 function muoviCase(dt){edifici.forEach(function(e){
  moto(e.x,e.y,e.z,e.la,tmp);var vx=(tmp.x-e.pg.x)/Math.max(dt,.004),vz=(tmp.z-e.pg.z)/Math.max(dt,.004);
  if(dt>0&&fase==='scossa'){var ax=(vx-e.vg.x)/dt,az=(vz-e.vg.z)/dt,k,i;for(k=0;k<2;k++){var a=k?az:ax;a=Math.max(-26,Math.min(26,a));e.v[k]+=(-e.w*e.w*e.q[k]-2*e.sm*e.w*e.v[k]-a*.55*e.k)*dt;e.q[k]=Math.max(-.16,Math.min(.16,e.q[k]+e.v[k]*dt));}}
  else{e.q[0]*=Math.exp(-dt*5);e.q[1]*=Math.exp(-dt*5);e.v[0]=e.v[1]=0;}
  e.vg.set(vx,0,vz);e.pg.copy(tmp);
  /* inclinazione elastica: in alto si sposta di più che alla base */
  MA.set(1,e.q[0],0,e.x+tmp.x, 0,1,0,e.y+tmp.y, 0,e.q[1],1,e.z+tmp.z, 0,0,0,1);MB.makeRotationY(e.rot);e.g.matrix.multiplyMatrices(MA,MB);e.g.matrixWorldNeedsUpdate=true;
  if(e.campana){var c=e.campana;c.v+=(-60*Math.sin(c.a)-1.1*c.v-e.v[0]*26)*dt;c.a=Math.max(-1.1,Math.min(1.1,c.a+c.v*dt));c.m.rotation.z=c.a;if(fase!=='scossa'&&fase!=='dopo')c.v*=.9;}
  /* danni: arrivano con le onde S, solo oltre una certa intensità */
  if(fase==='scossa'&&e.arr&&tq>e.arr){var I=e.I-e.res;
   if(I>=6.6)e.crepe.forEach(function(c,i){if(I>=6.6+.7*i)c.visible=true;});
   e.pez.forEach(function(p){if(!p.giu&&I>=p.s&&tq>e.arr+.35+p.t){p.giu=true;e.g.updateMatrixWorld(true);scene.attach(p.m);p.vivo=true;p.toc=0;p.r=.03;p.v=new V((Math.random()-.5)*.5,.25,.35+.4*Math.random());p.w=new V(Math.random()*7-3,0,Math.random()*7-3);p.poco=p.t<.6&&p.t>0;sbuffo(p.m.position.x,p.m.position.y,p.m.position.z,2,.3);resti.push(p);}});}
 });}
 function ripara(){resti.length=0;edifici.forEach(function(e){e.crepe.forEach(function(c){c.visible=false;});e.pez.forEach(function(p){if(p.giu){e.g.add(p.m);p.giu=p.vivo=false;}p.m.position.copy(p.p0);p.m.rotation.copy(p.r0);p.m.scale.setScalar(1);});e.q=[0,0];e.v=[0,0];});pietre.forEach(function(o){o.vivo=false;o.m.visible=false;});for(var i=0;i<NP;i++)po.t[i]=9;}

 /* ---------- etichette ---------- */
 var ET={};['faglia','ipocentro','epicentro','onde P','onde S','vicino','lontano'].forEach(function(t){var d=document.createElement('div');d.className='etich ter-'+t.replace(' ','');d.textContent=t;d.style.opacity=0;el.appendChild(d);ET[t]=d;});
 var bi=new T.Mesh(new T.SphereGeometry(.10,24,16),new T.MeshBasicMaterial({color:0xfff0a0,depthTest:false,transparent:true,opacity:0}));bi.renderOrder=6;scene.add(bi);
 function metti(k,x,y,z,vis){var d=ET[k];tm2.set(x,y,z).project(cam);var px=(tm2.x*.5+.5)*lw,py=(-tm2.y*.5+.5)*lh,w=d.offsetWidth/2+4;px=Math.max(w,Math.min(lw-w,px));d.style.opacity=vis?1:0;d.style.transform='translate(-50%,-50%) translate('+px.toFixed(1)+'px,'+Math.max(12,py).toFixed(1)+'px)';}

 /* ---------- camera e gesti: a destra della faglia si trascina il blocco, altrove si gira la vista ---------- */
 var C0={normale:{th:-.14,ph:1.10,d:22.5,x:.25,y:-1.45},inversa:{th:-.14,ph:1.10,d:22.5,x:.25,y:-1.45},trasc:{th:-.42,ph:1.0,d:23,x:.1,y:-1.5}},C=Object.assign({},C0.trasc),CT=null,asp=1.5,alta=false,lw=1,lh=1,cv=R.domElement,ptr=new Map(),pd=0,tira=null,ray=new T.Raycaster(),v2=new T.Vector2(),pianoT=new T.Plane();
 /* riquadro più alto che largo (console sul telefono in verticale): vista di tre quarti e più vicina, così la scena lo riempie */
 var C1={normale:{th:.5,ph:.95,d:19.5,x:.2,y:-1.45},inversa:{th:-.6,ph:.95,d:19.3,x:0,y:-1.45},trasc:{th:-.7,ph:.92,d:19,x:.1,y:-1.5}};
 function casa(){return Object.assign({},(alta?C1:C0)[tipo]);}
 function dist(){var a=Array.from(ptr.values());return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);}
 function sulBlocco(e){var r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,cam);
  /* prova contro due piani semplici: la superficie e la faccia davanti */
  var p=new V(),d=ray.ray,ok=false;pianoT.set(new V(0,1,0),-.15);if(d.intersectPlane(pianoT,p)&&Math.abs(p.x)<X+.4&&Math.abs(p.z)<Z+.2)ok=p.x>TP.xs+.1;
  else{pianoT.set(new V(0,0,1),-Z);if(d.intersectPlane(pianoT,p)&&Math.abs(p.x)<X+.4&&p.y>-D-.3&&p.y<.4)ok=p.x>xf(p.y)+.1;}return ok;}
 function verso(){var a=new V(3.4,0,1).project(cam),b=new V(3.4+TP.v[0],0,1+TP.v[2]).project(cam),x=(b.x-a.x)*lw/2,y=-(b.y-a.y)*lh/2,l=Math.hypot(x,y)||1;return [x/l,y/l];}
 cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);CT=null;tira=ptr.size===1&&(fase==='fermo'||fase==='carica')&&sulBlocco(e)?verso():null;if(tira)cv.style.cursor='grabbing';});
 cv.addEventListener('pointermove',function(e){
  if(!ptr.has(e.pointerId)){if(e.pointerType==='mouse')cv.style.cursor=(fase==='fermo'||fase==='carica')&&sulBlocco(e)?'grab':'';return;}
  var o=ptr.get(e.pointerId),q=[e.clientX,e.clientY],dx=q[0]-o[0],dy=q[1]-o[1];ptr.set(e.pointerId,q);cambia=true;
  if(ptr.size===1){if(tira){var a=dx*tira[0]+dy*tira[1];if(a>0)spingi(a/(.30*Math.min(lw,700))*TP.max);}else{C.th=Math.max(-1.15,Math.min(1.15,C.th-dx*.007));C.ph=Math.max(.45,Math.min(1.5,C.ph-dy*.007));}}
  if(ptr.size===2){tira=null;var dd=dist();if(pd)C.d=Math.max(6,Math.min(44,C.d*pd/dd));pd=dd;}});
 var su=function(e){ptr.delete(e.pointerId);pd=0;tira=null;cv.style.cursor='';};cv.addEventListener('pointerup',su);cv.addEventListener('pointercancel',su);
 cv.addEventListener('wheel',function(e){e.preventDefault();CT=null;zoom(Math.exp(e.deltaY*.0011));},{passive:false});
 function zoom(k){C.d=Math.max(6,Math.min(44,C.d*k));cambia=true;}
 function resize(){lw=el.clientWidth;lh=el.clientHeight;if(!lw||!lh)return;R.setSize(lw,lh,false);asp=lw/lh;if(alta!==(asp<1.15)){alta=!alta;CT=null;if(tipo)Object.assign(C,casa());}cam.aspect=asp;cam.updateProjectionMatrix();cambia=true;}
 if(window.ResizeObserver)new ResizeObserver(resize).observe(el);else window.addEventListener('resize',resize);resize();

 /* ---------- la fisica della faglia ---------- */
 function resistenza(){qf=Math.pow(Math.random(),1.25);Lc=TP.max*(.36+.64*qf);}
 function cambiaFase(f){fase=f;if(evento)evento(f,dati);}
 var dati={M:0,Iv:0,Il:0,finita:false};
 function spingi(a){   /* più è carica, più è dura da spostare */
  if(fase!=='fermo'&&fase!=='carica')return;if(fase==='fermo')cambiaFase('carica');
  L+=a*(1-.55*L/TP.max);scricch+=a;cambia=true;if(scricch>.045*(1.4+Math.random())){scricch=0;U.uTr.value=.012+.02*L/TP.max;var z=Z*(Math.random()*2-1),x=xTop(z);if(!reduce)sbuffo(x,alt(x,z),z,1,.18);micro=.16;}
  if(L>=Lc)scatta();}
 var micro=0,s0=new V(),s1=new V(),l0=new V(),b0=0;
 function intens(m,d){return Math.max(1,Math.min(12,1.5*m-3.5*Math.log(Math.hypot(d,10))/Math.LN10+3));}
 function scatta(){tq=0;qs=qf;DL=Math.hypot(-4.6-U.uI.value.x,U.uI.value.y,.4-U.uI.value.z);l0.copy(U.uL.value);b0=U.uB.value;s0.copy(U.uS.value);s1.copy(s0).add(new V(TP.v[0]*L,-TP.v[0]*L*tan,TP.v[2]*L));
  dati.M=Math.round((5+2.4*qf)*10)/10;dati.Iv=Math.round(intens(dati.M,12));dati.Il=Math.round(intens(dati.M,90));
  amp=reduce?.02:.045+.14*qf;U.uQ.value.y=amp;S+=L;L=0;n++;somma+=Math.hypot(s1.x-s0.x,s1.y-s0.y,s1.z-s0.z);dati.finita=n>=4||somma>(tipo==='inversa'?1.4:1.9);
  var I=U.uI.value;edifici.forEach(function(e){e.I=e.x<-2.5?intens(dati.M,90):intens(dati.M,12)+.5*(hs(e.x,2)-.5);e.arr=Math.hypot(e.x-I.x,e.y-I.y,e.z-I.z)/V_S;});
  var ox=Math.min(0,s1.x),oy=ox?s1.y*.5:0;
  for(var i=0;i<34;i++){var z=-Z+2*Z*(i+.5)/34,x=xTop(z);if(!reduce)sbuffo(x+ox,alt(x,z)+oy,z,1+Math.round(3*qf),.5+.5*qf);}
  pietre.forEach(function(o,i){if(i>8+20*qf)return;var z=(hs(i,9)*2-1)*Z*.98,x=xTop(z)+.05*(hs(i,3)-.5);o.m.position.set(x+ox,alt(x,z)+2*oy+.08,z);o.v.set((Math.random()-.5)*1.1,.7+Math.random()*1.1*(.4+qf),(Math.random()-.5)*.5);o.w.set(Math.random()*9-4,0,Math.random()*9-4);o.vivo=true;o.toc=0;o.poco=true;o.r=o.m.scale.x*.6;o.m.visible=true;});
  try{if(navigator.vibrate&&!reduce)navigator.vibrate(qf>.5?[60,30,140,40,260]:[50,40,120]);}catch(e){}
  cambiaFase('scossa');}
 function azzera(){L=S=0;n=0;somma=0;tq=99;amp=0;U.uQ.value.set(99,0,V_P,V_S);U.uL.value.set(0,0,0);U.uS.value.set(0,0,0);U.uB.value=0;U.uTr.value=0;U.uRot.value=0;luce=0;dati.finita=false;ripara();resistenza();sis.length=0;cambia=true;cambiaFase('fermo');}
 function apri(t){tipo=t;TP=TIPI[t];tan=Math.tan(TP.dip*Math.PI/180);cot=TP.dip===90?0:1/tan;U.uF.value.set(TP.xs,cot);var y=-2.55;U.uI.value.set(xf(y),y,Z);costruisci();azzera();CT=null;Object.assign(C,casa());frecciaTipo();}

 /* freccia che invita a trascinare: sta sul terreno del blocco destro e segue il blocco */
 var fr=new T.Group(),mf=new T.MeshStandardMaterial({color:0xffffff,emissive:0xb38cff,emissiveIntensity:.55,roughness:.35});
 (function(){var s=new T.Shape();s.moveTo(-.55,-.13);s.lineTo(.15,-.13);s.lineTo(.15,-.32);s.lineTo(.72,0);s.lineTo(.15,.32);s.lineTo(.15,.13);s.lineTo(-.55,.13);s.closePath();var g=new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3});g.rotateX(-Math.PI/2);var m=new T.Mesh(g,mf);m.castShadow=true;fr.add(m);})();scene.add(fr);
 function frecciaTipo(){fr.rotation.y=TP.v[2]?-Math.PI/2:TP.v[0]>0?0:Math.PI;}

 /* ---------- sismografo del paese lontano ---------- */
 var sis=[],sT=0,DL=6,qs=0;
 function registra(dt){sT+=dt;while(sT>.02){sT-=.02;var q=0,a=tq-DL/V_P,b=tq-DL/V_S,k=.25+.75*qs;if(fase==='scossa'){if(a>0)q+=k*.030*Math.exp(-a/1.1)*Math.min(1,a*14)*(Math.sin(a*47)+.6*Math.sin(a*71+1)+.5*Math.sin(a*29));if(b>0)q+=k*.10*Math.exp(-b/1.0)*Math.min(1,b*9)*(Math.sin(b*24)+.55*Math.sin(b*39+2)+.4*Math.sin(b*15));}sis.push({y:q+(Math.random()-.5)*.003+(micro>0?(Math.random()-.5)*.02:0),m:segno});segno=0;if(sis.length>520)sis.shift();}}
 var segno=0,ap=0,as=0;

 /* ---------- ciclo ---------- */
 var last=performance.now(),fermo=0,med=0,cnt=0,tieni=false,orol=0;
 function passo(dt){
  orol+=dt;if(tieni)spingi(dt*TP.max*.42);
  if(micro>0)micro-=dt;U.uTr.value*=Math.exp(-dt*9);if(U.uTr.value<.0004)U.uTr.value=0;U.uN.value=orol;
  if(fase==='fermo'||fase==='carica'){U.uL.value.set(TP.v[0]*L,0,TP.v[2]*L);U.uB.value=TP.v[0]?-TP.v[0]*L*.42:0;}
  if(fase==='scossa'||fase==='dopo'){tq+=dt;U.uQ.value.x=tq;var k=ss(0,T_SCATTO,tq);U.uL.value.copy(l0).multiplyScalar(1-k);U.uB.value=b0*(1-k);U.uS.value.lerpVectors(s0,s1,k);U.uRot.value=1;
   if(fase==='scossa'&&tq>T_FINE){U.uQ.value.y=0;tq=99;cambiaFase('dopo');dopo=0;}}
  if(fase==='dopo'){dopo+=dt;if(dopo>.1&&!dati.finita){resistenza();fase='fermo';}}
  var lu=fase==='scossa'?Math.max(0,1-tq/.5)*l1:Math.min(1,1.08*Math.pow(L/TP.max,.62));if(fase!=='scossa')l1=lu;luce+=(lu-luce)*(1-Math.exp(-dt/.09));U.uE.value=luce;
  muoviCase(dt);resti.forEach(function(o){cadi(o,dt);});pietre.forEach(function(o){cadi(o,dt);});
  for(var i=0;i<NP;i++)if(po.t[i]<1){po.t[i]+=dt*.62;var v=po.v[i];po.p[i*3]+=v[0]*dt;po.p[i*3+1]+=v[1]*dt;po.p[i*3+2]+=v[2]*dt;v[0]*=1-1.6*dt;v[1]*=1-1.9*dt;v[2]*=1-1.6*dt;}
  pg.attributes.position.needsUpdate=pg.attributes.et.needsUpdate=pg.attributes.gr.needsUpdate=true;registra(dt);}
 var dopo=0,l1=0;
 function disegna(now){
  var dc=C.d*Math.max(alta?1.5:1,1.32/asp);cam.position.set(C.x+dc*Math.sin(C.ph)*Math.sin(C.th),C.y+dc*Math.cos(C.ph),dc*Math.sin(C.ph)*Math.cos(C.th));cam.lookAt(C.x,C.y,0);cam.updateMatrixWorld();
  pm.uniforms.k.value=lh*PR*qual*1.85;
  var att=fase==='fermo'||fase==='carica',a=reduce?0:.10*Math.sin(now/330);moto(3.4,0,.9,1,tmp);fr.visible=att&&!tira&&!tieni;if(TP.v[2])fr.position.set((asp<1.35?3:4.55)+tmp.x,.38,Z+.85+tmp.z+a);else fr.position.set((asp<1.35?3:4.2)+tmp.x+TP.v[0]*a,.42+tmp.y,Z+.75);
  var I=U.uI.value,acc=(fase==='scossa'||n>0)&&fase!=='carica';bi.position.set(I.x,I.y,Z+.02);bi.material.opacity+=((acc?1:0)-bi.material.opacity)*.2;bi.scale.setScalar(fase==='scossa'?1+.7*Math.exp(-tq*1.6)+.12*Math.sin(now/90):1);
  R.shadowMap.needsUpdate=sveglia>0;R.render(scene,cam);
  metti('faglia',xf(-.75)-.62,-.95,Z,true);metti('ipocentro',I.x+.95,I.y-.05,Z,acc);metti('epicentro',I.x+.1,.55+(TP.v[0]?U.uS.value.y:0),Z,acc&&(fase!=='scossa'||tq*V_P>2.4));
  var rP=V_P*tq,rS=V_S*tq,on=fase==='scossa',cs=Math.cos(2.65),sn=Math.sin(2.65);metti('onde P',I.x+rP*cs,I.y+rP*sn*.55,Z,on&&rP>.7&&I.x+rP*cs>-X);metti('onde S',I.x+rS*cs,I.y-rS*sn*.2,Z,on&&rS>.7&&I.x+rS*cs>-X);
  var mo=n>0&&fase!=='carica'&&(fase!=='scossa'||tq>4.2);metti('vicino',4.1+U.uS.value.x,2.15+U.uS.value.y,0,mo);metti('lontano',-4.6,1.75,0,mo);
  if(sisma)trac();}
 var sisma=null,sx=null;
 function trac(){var w=sisma.clientWidth,h=sisma.clientHeight;if(!w)return;var d=Math.min(2,window.devicePixelRatio||1);if(sisma.width!==Math.round(w*d)){sisma.width=Math.round(w*d);sisma.height=Math.round(h*d);}
  sx.setTransform(d,0,0,d,0,0);sx.fillStyle='#f3ecd9';sx.fillRect(0,0,w,h);sx.strokeStyle='rgba(180,120,90,.28)';sx.lineWidth=1;var i,off=(sis.off||0);for(i=w-((orol*50*w/520)%(w/13));i>0;i-=w/13){sx.beginPath();sx.moveTo(i,0);sx.lineTo(i,h);sx.stroke();}sx.beginPath();sx.moveTo(0,h/2);sx.lineTo(w,h/2);sx.stroke();
  var k=w/520,x0=w-10-sis.length*k;sx.beginPath();sx.strokeStyle='#1d2b4a';sx.lineWidth=1.3;sis.forEach(function(q,j){var x=x0+j*k,y=h/2-Math.max(-h*.46,Math.min(h*.46,q.y*h*5.2));if(j)sx.lineTo(x,y);else sx.moveTo(x,y);});sx.stroke();
  sx.font='700 13px Calibri,Carlito,sans-serif';sis.forEach(function(q,j){if(!q.m)return;var x=x0+j*k;if(x<0)return;sx.strokeStyle=sx.fillStyle=q.m==='P'?'#1f6fb5':'#c2550c';sx.setLineDash([3,3]);sx.beginPath();sx.moveTo(x,0);sx.lineTo(x,h);sx.stroke();sx.setLineDash([]);sx.fillText(q.m,x+4,13);});
  if(sis.length){var u=sis[sis.length-1].y;sx.fillStyle='#c0392b';sx.beginPath();sx.arc(w-10,h/2-Math.max(-h*.46,Math.min(h*.46,u*h*5.2)),3,0,7);sx.fill();}}
 function loop(now){requestAnimationFrame(loop);var dt0=Math.max(0,(now-last)/1000),dt=Math.min(.04,dt0);last=now;if(el.offsetParent===null||!blocchi.length)return;
  /* se il dispositivo fatica, la risoluzione cala a piccoli passi */
  if(dt0<.5){med+=dt0;if(++cnt>=40){var m=med/cnt;med=cnt=0;if(m>.045&&qual>.55){qual-=.15;R.setPixelRatio(PR*qual);resize();}}}
  if(CT){var f=1-Math.exp(-dt/.3),r=0;['th','ph','d','x','y'].forEach(function(k){C[k]+=(CT[k]-C[k])*f;r+=Math.abs(CT[k]-C[k]);});if(r<.01)CT=null;}
  if(fase==='scossa'){if(tq<.1)ap=as=0;if(!ap&&tq>DL/V_P){ap=1;segno='P';}if(ap&&!as&&tq>DL/V_S){as=1;segno='S';}}
  /* a riposo si ridisegna solo un fotogramma su tre e senza rifare le ombre: scalda meno il dispositivo */
  if(cambia||CT||tieni||ptr.size||fase==='scossa'||micro>0)sveglia=1.5;else sveglia-=dt0;cambia=false;
  passo(dt);if(sveglia>0||++giro%3===0)disegna(now);}
 var sveglia=1,giro=0;
 function avvia(pronto){sveglia=1;last=performance.now();passo(.001);disegna(last);if(pronto)pronto();last=performance.now();requestAnimationFrame(loop);}
 return {apri:apri,ricomincia:azzera,tieni:function(b){tieni=!!b;},spingi:spingi,reset:function(){CT=casa();},zoom:zoom,avvia:avvia,
  sismografo:function(c){sisma=c;sx=c.getContext('2d');},etichetta:function(k,t){ET[k].innerHTML=t;},get fase(){return fase;},
  /* solo per le prove */
  _p:{passo:passo,disegna:disegna,C:C,U:U,R:R,qf:function(q){qf=q;Lc=TP.max*(.36+.64*q);},scatta:function(){L=Lc;passo(0);scatta();},stato:function(){return {L:L,Lc:Lc,fase:fase,tq:tq,n:n,dati:dati};}}};
};
})();
