/* © 2026 Prof. T. Banco di laboratorio comune a Miscugli, Trasformazioni e Acidi (Three.js r187).
   Vetro, liquidi, metallo, banco, piastra, vapore e fiamme. Uso: var B=BancoKit(BANCO_Y); poi B.vetro(), B.banco(W,7) ...
   Il vetro (userData.vetro) non scrive la profondità, così si vede ciò che c'è dentro. */
(function(){
'use strict';
var RUM='float kh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float kn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1,0)),f.x),mix(kh(i+vec2(0,1)),kh(i+vec2(1,1)),f.x),f.y);}float kf(vec2 p){return kn(p)*.5+kn(p*2.1+3.)*.3+kn(p*4.3+7.)*.2;}\n';
/* superficie trasparente che si vede sul contorno e nei riflessi, come il vetro vero. b: quanto è piena sul bordo.
   Il clone va rifatto a mano, perché Three.js non copia le modifiche allo shader */
function velo(m,b){m.transparent=true;m.customProgramCacheKey=function(){return 'velo';};
 var u={kB:{value:b}};m.onBeforeCompile=function(s){s.uniforms.kB=u.kB;
  s.fragmentShader='uniform float kB;\n'+s.fragmentShader.replace('#include <opaque_fragment>','{float nv=abs(dot(normalize(normal),normalize(vViewPosition)));float a=diffuseColor.a;float lu=max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b));diffuseColor.a=clamp(a+kB*min(1.,a*8.)*pow(1.-nv,2.6)+lu*.75*min(1.,a*8.),0.,1.);}\n#include <opaque_fragment>');};
 m.clone=function(){return velo(new THREE.MeshPhysicalMaterial().copy(this),b);};return m;}
function BancoKit(Y){
var K={},V=function(x,y,z){return new THREE.Vector3(x,y,z);};
K.velo=velo;
K.vetro=function(){var m=velo(new THREE.MeshPhysicalMaterial({color:0xdcecf6,roughness:.04,metalness:0,opacity:.075,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:1.5}),.62);m.userData.vetro=true;return m;};
K.bordo=function(){var m=velo(new THREE.MeshPhysicalMaterial({color:0xeaf5ff,roughness:.06,opacity:.34,depthWrite:false,envMapIntensity:1.6}),.5);m.userData.vetro=true;return m;};
K.liq=function(c,op){return velo(new THREE.MeshPhysicalMaterial({color:c,roughness:.06,opacity:op,depthWrite:op>.8,envMapIntensity:1.1}),.28);};
K.solido=function(c,r){r=r===undefined?.75:r;return new THREE.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:r<.62?.35:0,clearcoatRoughness:.3});};
var met=null;K.met=function(){return met||(met=new THREE.MeshPhysicalMaterial({color:0xb4bdc9,roughness:.27,metalness:.95}));};
K.anello=function(r,y,m){var t=new THREE.Mesh(new THREE.TorusGeometry(r,.02,10,72),m||K.bordo());t.rotation.x=Math.PI/2;t.position.y=y;t.renderOrder=4;return t;};
/* lastra o scatola con spigoli arrotondati, larga w, alta h, profonda d, centrata nell'origine */
K.lastra=function(w,h,d,r){r=Math.min(r||.05,h*.45);var a=w/2-r,b=d/2-r,q=Math.max(r,.07),s=new THREE.Shape();
 s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);
 var g=new THREE.ExtrudeGeometry(s,{depth:h-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:4,curveSegments:8});g.translate(0,0,-(h-2*r)/2);g.rotateX(-Math.PI/2);return g;};
/* piano del banco: resina scura con granelli, un po' lucida */
var tG=null;function granito(){if(tG)return tG;var c=document.createElement('canvas');c.width=c.height=512;var x=c.getContext('2d'),i,s=7,r=function(){return (s=s*16807%2147483647)/2147483647;};
 x.fillStyle='#333f54';x.fillRect(0,0,512,512);
 for(i=0;i<5200;i++){var k=r();x.fillStyle=k<.45?'rgba(28,36,52,'+(.25+.4*r())+')':k<.8?'rgba(92,110,142,'+(.18+.35*r())+')':'rgba(190,204,226,'+(.12+.3*r())+')';var d=.6+r()*r()*3.2;x.beginPath();x.ellipse(r()*512,r()*512,d,d*(.5+.5*r()),r()*3,0,6.3);x.fill();}
 tG=new THREE.CanvasTexture(c);tG.wrapS=tG.wrapT=THREE.RepeatWrapping;tG.repeat.set(.5,.5);tG.anisotropy=8;tG.colorSpace=THREE.SRGBColorSpace;return tG;}
K.banco=function(W,LW){var b=new THREE.Mesh(K.lastra(LW,.3,4.2,.07),new THREE.MeshPhysicalMaterial({map:granito(),roughness:.5,clearcoat:.35,clearcoatRoughness:.42}));b.position.y=Y-.15;W.add(b);
 var z=new THREE.Mesh(K.lastra(LW-.25,.16,3.95,.03),K.solido('#262f40',.6));z.position.y=Y-.37;W.add(z);};
/* becher di raggio r e altezza h: vetro con il suo spessore, bordo svasato con il beccuccio, tacche della graduazione */
K.becher=function(r,h){var g=new THREE.Group(),sp=Math.min(.045,r*.06),pts=[[0,0],[r-.05,0],[r,.05],[r,h],[r*1.05,h+.03],[r*1.05-.012,h+.045],[r-sp,h],[r-sp,.07],[r-sp-.05,.035],[0,.035]].map(function(p){return new THREE.Vector2(p[0],p[1]);});
 var ge=new THREE.LatheGeometry(pts,72),p=ge.attributes.position;
 for(var i=0;i<p.count;i++){var y=p.getY(i);if(y<h-.12*h)continue;var a=Math.atan2(p.getZ(i),-p.getX(i)),k=Math.exp(-a*a/.03)*((y-h*.88)/(h*.12+.045));p.setX(i,p.getX(i)*(1+.11*k));p.setY(i,y+.012*k);}
 ge.computeVertexNormals();var me=new THREE.Mesh(ge,K.vetro());me.renderOrder=3;g.add(me);
 var mt=new THREE.MeshBasicMaterial({color:0xdfeaf5,transparent:true,opacity:.62,depthWrite:false}),n=6;
 for(i=1;i<=n;i++){var lu=i%2?.2:.34,t=new THREE.Mesh(new THREE.CylinderGeometry(r+.004,r+.004,.012,16,1,true,.42,lu/r*.8),mt);t.position.y=h*(.12+.11*i);t.renderOrder=4;t.userData.senzaOmbra=true;g.add(t);}
 g.userData.r=r;g.userData.h=h;return g;};
/* liquido dentro un becher, con il livello regolabile */
K.liquido=function(r,c,op){var me=new THREE.Mesh(new THREE.CylinderGeometry(r*.945,r*.945,1,64),K.liq(c,op));me.renderOrder=1;
 me.livello=function(y0,h){me.visible=h>.004;me.scale.y=Math.max(.004,h);me.position.y=y0+.036+Math.max(.004,h)/2;};return me;};
/* piastra elettrica: piano di vetroceramica con le resistenze che si arroventano (calore da 0 a 1) */
K.piastra=function(W,x,z,L,P,R){var g=new THREE.Group(),b=new THREE.Mesh(K.lastra(L,.27,P,.06),K.solido('#cfd6df',.42));b.position.y=.165;g.add(b);
 var pi=new THREE.Mesh(K.lastra(L*.93,.05,P*.92,.02),new THREE.MeshPhysicalMaterial({color:0x14181f,roughness:.12,clearcoat:1}));pi.position.y=.318;g.add(pi);
 var mr=new THREE.MeshStandardMaterial({color:0x262c36,roughness:.5,emissive:0x000000}),r;
 for(r=.12;r<=R;r+=.095){var t=new THREE.Mesh(new THREE.TorusGeometry(r,.018,8,64),mr);t.rotation.x=Math.PI/2;t.position.y=.342;t.scale.z=.35;g.add(t);}
 [-1,1].forEach(function(i){[-1,1].forEach(function(j){var p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.06,.05,16),K.solido('#1c2027',.8));p.position.set(i*(L/2-.15),.02,j*(P/2-.15));g.add(p);});});
 var m=new THREE.Mesh(new THREE.CylinderGeometry(.1,.11,.09,32),K.solido('#2a2f37',.4));m.rotation.x=Math.PI/2;m.position.set(L*.345,.165,P/2+.03);g.add(m);
 var ta=new THREE.Mesh(new THREE.BoxGeometry(.018,.09,.012),K.solido('#f2f4f7',.5));ta.position.set(L*.345,.185,P/2+.078);g.add(ta);
 var sp=new THREE.MeshStandardMaterial({color:0x3a1010,emissive:0x000000}),le=new THREE.Mesh(new THREE.SphereGeometry(.028,14,10),sp);le.position.set(L*.18,.165,P/2+.005);g.add(le);
 g.position.set(x,Y,z);W.add(g);g.alto=Y+.36;
 g.calore=function(c){mr.emissive.setRGB(1.15*c,.10*c*c,.012*c*c);sp.emissive.setRGB(c>.02?.9:0,0,0);};return g;};
/* vapore e fumo: batuffoli rivolti verso chi guarda, consumati dal rumore. mostra(t, partenza, altezza, intensità, larghezza, velocità) */
K.sbuffi=function(W,n,c,op){n=Math.round(n*1.7);var col=new THREE.Color(c),g=new THREE.PlaneGeometry(2,2),dat=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2);g.setAttribute('dati',dat);
 var m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:{value:new THREE.Color().copyLinearToSRGB(col)},uO:{value:op}},
  vertexShader:'attribute vec2 dati;varying vec2 vQ;varying vec2 vD;void main(){vQ=position.xy;vD=dati;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float s=length(instanceMatrix[0].xyz);c.xy+=position.xy*s;gl_Position=projectionMatrix*c;}',
  fragmentShader:RUM+'uniform vec3 uC;uniform float uO;varying vec2 vQ;varying vec2 vD;void main(){float n=kf(vQ*1.15+vec2(vD.x*17.3,vD.x*9.1-vD.y*1.6));float d=dot(vQ,vQ)+(n-.5)*1.5;if(d>1.)discard;float l=clamp(.86-.22*vQ.x+.28*vQ.y+(n-.5)*.7,.4,1.25);float a=uO*1.15*smoothstep(1.,.05,d)*smoothstep(0.,.12,vD.y)*pow(1.-vD.y,1.25);gl_FragColor=vec4(uC*l,a);}'});
 var im=new THREE.InstancedMesh(g,m,n),d=new THREE.Object3D();im.renderOrder=5;im.count=0;im.frustumCulled=false;im.userData.senzaOmbra=true;W.add(im);
 im.mostra=function(t,p0,h,int,larg,vel){var k=0;if(int>.02)for(var i=0;i<n;i++){var f=(t*(vel||.45)*.8+i*.618)%1;
   d.position.set(p0.x+Math.sin(i*2.3+t*.7+f*2.4)*larg*(.25+f*1.1),p0.y+f*h,p0.z+Math.cos(i*1.7)*larg*.5);d.scale.setScalar((.17+f*.52)*Math.sqrt(int));d.updateMatrix();im.setMatrixAt(k,d.matrix);dat.setXY(k,i*.37%1,1-(1-f)*Math.min(1,int*1.2));k++;}
  im.count=k;im.instanceMatrix.needsUpdate=true;dat.needsUpdate=true;};return im;};
/* fiamma: un foglio di fuoco sempre rivolto a chi guarda, disegnato dal rumore che sale. n lingue su una larghezza larg */
K.fiamma=function(n,larg){var g=new THREE.Group(),l=.34+larg*.62,h=.62+.07*n,U={uT:{value:0},uI:{value:0},uD:{value:new THREE.Vector2(l,h)},uS:{value:Math.random()*20},uN:{value:Math.min(1,larg*1.6)}};
 var ge=new THREE.PlaneGeometry(2,1,1,1);ge.translate(0,.5,0);
 var me=new THREE.Mesh(ge,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,
  vertexShader:'uniform vec2 uD;uniform float uI;varying vec2 vQ;void main(){vQ=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);vec3 su=normalize((modelViewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 de=normalize(cross(su,-normalize(c.xyz)));float s=sqrt(max(uI,0.));c.xyz+=de*position.x*uD.x*s+su*(position.y-.06)*uD.y*s*1.25;gl_Position=projectionMatrix*c;}',
  fragmentShader:RUM+'uniform float uT,uS,uN,uI;varying vec2 vQ;void main(){float y=vQ.y,x=vQ.x;x+=(kf(vec2(uS+3.,y*1.7-uT*1.5))-.5)*.75*y;float a=kf(vec2(x*2.6+uS,y*2.1-uT*2.6));float li=mix(1.,.62+.55*kn(vec2(x*3.4+uS,uT*1.1)),uN);'
   +'float w=mix(.62,.92,uN)*pow(max(0.,1.-y/li),mix(.62,.5,uN))*smoothstep(-.02,.16,y);float f=w-abs(x)+(a-.5)*(.35+.9*y);float b=smoothstep(0.,.42,f);if(b<.01||uI<.01)discard;'
   +'vec3 c=mix(vec3(.86,.16,.02),vec3(1.,.52,.07),smoothstep(0.,.35,f));c=mix(c,vec3(1.,.86,.42),smoothstep(.22,.62,f+(.25-y)*.35));c=mix(c,vec3(1.,.97,.82),smoothstep(.5,.85,f));c=mix(c,vec3(.25,.42,1.),smoothstep(.10,.0,y)*(1.-uN)*.7);gl_FragColor=vec4(c,b*.95);}'}));
 me.renderOrder=6;me.frustumCulled=false;me.userData.senzaOmbra=true;g.add(me);
 var luce=new THREE.PointLight(0xff9a3c,0,5,1.6);luce.position.y=.6;g.add(luce);
 g.mostra=function(t,int){U.uT.value=t;U.uI.value=int;me.visible=int>.02;luce.intensity=Math.min(2.4,.5*n)*int*(1+.12*Math.sin(t*13)+.07*Math.sin(t*21));};return g;};
/* corteccia per la legna: chiara, così il colore del materiale la tinge */
var tC=null;K.corteccia=function(){if(tC)return tC;var c=document.createElement('canvas');c.width=256;c.height=256;var x=c.getContext('2d'),i,k;x.fillStyle='#c9c2ba';x.fillRect(0,0,256,256);
 for(i=0;i<150;i++){var a=Math.random()*256,b=Math.random()*256,l=30+Math.random()*90;x.strokeStyle='rgba('+(Math.random()<.6?'50,42,36':'240,232,222')+','+(.25+Math.random()*.45)+')';x.lineWidth=1+Math.random()*4;x.beginPath();x.moveTo(a,b);for(k=1;k<6;k++)x.lineTo(a+Math.sin(k*1.7+i)*5,b+l*k/5);x.stroke();}
 tC=new THREE.CanvasTexture(c);tC.wrapS=tC.wrapT=THREE.RepeatWrapping;tC.colorSpace=THREE.SRGBColorSpace;return tC;};
return K;}
window.BancoKit=BancoKit;
})();
