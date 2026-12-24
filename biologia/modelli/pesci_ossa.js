/* © 2026 Prof. T. Pesce osseo (fuori e dentro), scheletro d'uccello, uovo di rettile */
(function(){
var K=KitModelli,V=K.V,C=K.crea;
var NUOTO='float w=smoothstep(1.3,-2.6,p.z);p.x+=.42*w*w*sin(p.z*1.35+uT*2.6)+.018*sin(uT*2.6+1.6)*smoothstep(.2,1.6,p.z);return p;';
/* pinna: membrana fra raggi. base e punta sono curve; raggi rilevati, bordo un po' frastagliato */
function pinna(F,base,punta,n,col,col2,gonf){var A=new THREE.CatmullRomCurve3(base),B=new THREE.CatmullRomCurve3(punta);F.sup(n*6,12,function(u,v){var a=A.getPoint(u),b=B.getPoint(u),r=Math.pow(Math.abs(Math.sin(u*n*Math.PI)),.6),q=a.lerp(b,v*(1-.075*(r)*v));if(gonf)q.x+=gonf*Math.sin(v*3.1416)*.06;return q},function(u,v){var r=Math.pow(Math.abs(Math.sin(u*n*Math.PI)),.5);return K.mesc(col2,col,.25+.75*r*(.6+.4*v))})}
function raggi(F,base,punta,n,r,c){var A=new THREE.CatmullRomCurve3(base),B=new THREE.CatmullRomCurve3(punta);for(var i=0;i<=n;i++){var a=A.getPoint(i/n),b=B.getPoint(i/n).lerp(a,.03);F.tubo([a,a.clone().lerp(b,.5),b],[r,r*.35],c,8,5)}}
var PI_=[
 {b:[V(0,.60,.42),V(0,.58,.10),V(0,.48,-.25)],p:[V(0,.92,.22),V(0,1.12,-.02),V(0,.86,-.42)],n:10},
 {b:[V(0,.43,-.42),V(0,.28,-.75),V(0,.16,-1.10)],p:[V(0,.80,-.62),V(0,.66,-1.00),V(0,.36,-1.36)],n:10},
 {b:[V(0,-.35,-.45),V(0,-.24,-.70),V(0,-.15,-.95)],p:[V(0,-.74,-.72),V(0,-.62,-.98),V(0,-.32,-1.18)],n:8},
 {b:[V(0,.20,-1.68),V(0,.02,-1.76),V(0,-.16,-1.68)],p:[V(0,.72,-2.42),V(0,.04,-2.18),V(0,-.66,-2.42)],n:18}];
[-1,1].forEach(function(s){PI_.push({b:[V(s*.265,-.10,.60),V(s*.28,-.18,.58),V(s*.27,-.26,.56)],p:[V(s*.44,-.02,.08),V(s*.52,-.26,.04),V(s*.42,-.46,.18)],n:9,g:s,k:'pett'});PI_.push({b:[V(s*.10,-.54,.34),V(s*.13,-.535,.26),V(s*.14,-.52,.18)],p:[V(s*.22,-.86,.06),V(s*.28,-.80,-.10),V(s*.24,-.64,-.08)],n:6,g:s*.4})});
C.pesce=function(base){return K.leggi(base+'pesce.bin').then(function(h){
 var M=new K.Modello({moto:NUOTO,cam:{th:1.05,ph:1.35,dist:6.2,ty:0},a:{squame:[.25,.34,-.30],opercolo:[.28,.12,.85],pinne:[0,1.0,.0],linea:[.2,-.02,-1.35]}});
 K.scolpito(M,h,{squame:M.mat({vertexColors:true,roughness:.32,metalness:.18,clearcoat:.7,clearcoatRoughness:.2,grana:'tegole',scala:12,forza:1.1,tinta:.75}),opercolo:M.mat({vertexColors:true,roughness:.28,metalness:.22,clearcoat:.8,clearcoatRoughness:.15,grana:'rughe',scala:9,forza:.15,tinta:.4})});
 var F=new K.Forma();PI_.forEach(function(q){pinna(F,q.b,q.p,q.n,0xd9783a,0x7a3a1c,q.g)});M.metti('pinne',F.geo(),M.mat({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.9,roughness:.4,clearcoat:.4}));
 var t=K.irideTex(['#f2d98a','#d2a83e','#8a6418'],'#e8d9a0',62,62);[-1,1].forEach(function(s){K.occhio(M,'opercolo',V(s*.172,.10,1.17),V(s*1,.02,.18),.082,t,.95).userData.part='squame'});
 /* linea laterale: fila di pori scuri lungo il fianco, appena sopra la pelle */
 var L=[],zz=[-1.75,-1.4,-.95,-.4,.2,.7],rx=[.03,.06,.11,.20,.27,.27];function R(z){for(var i=0;i<5;i++)if(z<=zz[i+1]){var u=(z-zz[i])/(zz[i+1]-zz[i]);u=u*u*(3-2*u);return rx[i]+(rx[i+1]-rx[i])*u}return .27}
 for(var i=0;i<46;i++)[-1,1].forEach(function(s){var z=.60-2.25*i/45,y=.13+.09*Math.sin((z+1.6)*1.35);L.push({m:K.M4(V(s*(R(z)*.965+.006),y*Math.min(1,(z+1.9)),z),null,V(.010,.011,.021))})});M.metti('linea',K.istanze(new THREE.SphereGeometry(1,10,8),M.mat({color:0x15180c,roughness:.5}),L));
 return M})};
C.pesceInterno=function(base){return K.leggi(base+'pesce.bin').then(function(h){
 var M=new K.Modello({moto:NUOTO,cam:{th:1.05,ph:1.35,dist:6.2,ty:0},a:{scheletro:[0,.42,-.75],vescica:[0,.12,-.02],branchie:[.2,-.18,.86]}});
 var gh=M.mat({color:0xb7c4a2,transparent:true,opacity:.13,depthWrite:false,roughness:.3});h.parti.forEach(function(p){if(p.nt)M.metti('sagoma',K.geometria(h,p),gh,{ordine:6}).userData.fisso=true});
 var F0=new K.Forma();PI_.forEach(function(q){pinna(F0,q.b,q.p,q.n,0xb7c4a2,0x93a27c,q.g)});M.metti('sagoma',F0.geo(),M.mat({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.16,depthWrite:false}),{ordine:5}).userData.fisso=true;
 var c1=K.rgb(0xe6d8b4),c2=K.rgb(0xcdb888),F=new K.Forma(),os=M.mat({vertexColors:true,roughness:.5,clearcoat:.2}),N=34,i,cu=new THREE.CatmullRomCurve3([V(0,.16,.72),V(0,.17,.1),V(0,.10,-.8),V(0,.03,-1.62)]);
 /* vertebre biconcave, spine neurali ed emali, costole */
 for(i=0;i<N;i++){var u=i/(N-1),p=cu.getPointAt(u),z=p.z,R=.046*(1-.45*u),L=cu.getLength()/N*.42;F.tubo([p.clone().add(V(0,0,L)),p,p.clone().add(V(0,0,-L))],function(R){return function(q){return R*(.66+.42*Math.pow(Math.abs(q*2-1),2))}}(R),i%2?c1:c2,6,12);
  var alt=.62*Math.exp(-Math.pow((z-.15)/.95,2))*.72;F.tubo([p.clone().add(V(0,R*.6,0)),p.clone().add(V(0,alt*.55,-.10)),p.clone().add(V(0,alt,-.17))],[R*.38,.006],c1,7,6);
  if(z<-.28)F.tubo([p.clone().add(V(0,-R*.6,0)),p.clone().add(V(0,-alt*.6-.03,-.09)),p.clone().add(V(0,-alt*1.02-.06,-.16))],[R*.38,.006],c1,7,6);
  else if(z<.66)[-1,1].forEach(function(s){var w=.235*Math.sqrt(Math.max(.1,1-Math.pow((z-.4)/1.4,2)));F.tubo([p.clone().add(V(s*R*.7,-.01,0)),V(s*w*.98,.0,z-.06),V(s*w*.92,-.26,z-.10),V(s*w*.45,-.46,z-.10)],[.014,.005],c1,14,6)})}
 PI_.forEach(function(q){raggi(F,q.b,q.p,q.n,.012,c2)});
 /* sostegni dei raggi dorsali e anali, ossa ipurali della coda, cinture */
 [[PI_[0],-.20,9],[PI_[1],-.16,9],[PI_[2],.16,7]].forEach(function(q){var A=new THREE.CatmullRomCurve3(q[0].b);for(var i=0;i<=q[2];i++){var a=A.getPoint(i/q[2]);F.tubo([a,a.clone().add(V(0,q[1],.05))],[.012,.005],c1,4,5)}});for(i=0;i<7;i++){var k=i/6-.5;F.tubo([V(0,.03+k*.05,-1.60),V(0,.02+k*.34,-1.74)],[.014,.022],c1,4,7)}
 [-1,1].forEach(function(s){F.tubo([V(s*.12,.22,.66),V(s*.24,.02,.64),V(s*.25,-.20,.60),V(s*.10,-.44,.62)],[.026,.022],c1,14,8);F.tubo([V(s*.04,-.50,.46),V(s*.10,-.52,.26)],[.022,.018],c1,5,7)});
 /* cranio: volta, orbite, mascelle con denti, ossa opercolari a filo */
 F.sup(30,26,function(u,v){var z=.70+.86*u,a=v*6.2832,w=.15*Math.pow(Math.sin(Math.PI*(.24+.70*u)),.8)*(1-.55*Math.exp(-Math.pow((z-1.17)/.11,2)))+.008,hh=.13*Math.pow(1-u,.35)+.02;return V(Math.cos(a)*w,.22-.25*u*u+Math.sin(a)*hh,z)},function(u,v){return K.mesc(c1,c2,.5+.5*Math.sin(u*9+v*12))},true);
 [-1,1].forEach(function(s){var a=[];for(var j=0;j<=20;j++){var t=j/20*6.2832;a.push(V(s*(.185+.012*Math.cos(t)),.10+.105*Math.sin(t),1.17+.105*Math.cos(t)))}F.tubo(a,[.014,.014],c2,30,7);
  F.tubo([V(s*.02,-.045,1.60),V(s*.08,-.065,1.48),V(s*.15,-.12,1.30)],[.022,.018],c1,10,8);F.tubo([V(s*.015,-.125,1.58),V(s*.08,-.16,1.46),V(s*.165,-.20,1.24),V(s*.17,-.10,1.12)],[.024,.022],c1,14,8);F.tubo([V(s*.17,-.12,1.14),V(s*.18,-.08,1.02),V(s*.15,.14,.92)],[.020,.018],c2,10,7);
  for(j=0;j<9;j++){var u=j/9,q=V(s*(.025+.115*u),-.075-.06*u*u,1.57-.24*u);F.tubo([q,q.clone().add(V(0,-.032,.004))],[.007,.001],0xfbf6e6,3,5);q=V(s*(.025+.11*u),-.115-.045*u,1.55-.24*u);F.tubo([q,q.clone().add(V(0,.030,.004))],[.007,.001],0xfbf6e6,3,5)}
  a=[];for(j=0;j<=16;j++){t=-1.5+3.0*j/16;a.push(V(s*(.235-.04*Math.abs(t)/1.5),-.06+.33*Math.sin(t),.93-.27*Math.cos(t)))}F.tubo(a,[.012,.012],c2,24,6)});
 M.metti('scheletro',F.geo(),os);
 var e=K.irideTex(['#f2d98a','#d2a83e','#8a6418'],'#e8d9a0',62,62);[-1,1].forEach(function(s){var q=K.occhio(M,'sagoma',V(s*.150,.10,1.17),V(s*1,.02,.18),.075,e,.95);q.userData.fisso=true});
 /* vescica natatoria a due camere, lucida e translucida */
 var g=new THREE.SphereGeometry(1,40,28),P=g.attributes.position;for(i=0;i<P.count;i++){var zz=P.getZ(i),kk=1-.42*Math.exp(-Math.pow((zz-.25)/.16,2));P.setXYZ(i,P.getX(i)*.115*kk,P.getY(i)*.125*kk-.03+.0*zz,zz*.52-.02)}g.computeVertexNormals();M.metti('vescica',g,M.mat({color:0xcfe3ee,roughness:.12,clearcoat:1,transparent:true,opacity:.72,sheen:.6,metalness:.08}),{ordine:2});
 /* branchie: quattro archi per lato, con filamenti rossi */
 F=new K.Forma();for(i=0;i<4;i++)[-1,1].forEach(function(s){var z=1.02-.085*i,c=new THREE.CatmullRomCurve3([V(s*.05,.12,z-.02),V(s*.145,.06,z-.05),V(s*.165,-.10,z-.02),V(s*.05,-.26,z+.07)]);F.tubo(c,[.013,.013],0xe9cdb0,18,7);for(var j=1;j<30;j++){var u=j/30,p=c.getPointAt(u),o=V(s*.35,(p.y+.06)*1.6,-.9).normalize(),l=.10*Math.sin(Math.PI*(.12+.80*u));[0,1].forEach(function(q){var d=o.clone().add(V(s*(q?.28:-.15),0,0)).normalize();F.tubo([p,p.clone().addScaledVector(d,l)],[.0062,.003],q?0xc4242c:0xdb3a3c,3,5,{tappo:false})})}});M.metti('branchie',F.geo(),M.mat({vertexColors:true,roughness:.35,clearcoat:.5}));return M})};
C.uccelloScheletro=function(base){return K.leggi(base+'ossa_uccello.bin').then(function(h){
 var M=new K.Modello({cam:{th:.75,ph:1.12,dist:5.2,ty:-.18},a:{ossa:[.85,.42,.45],carena:[.05,-.52,.55],osso:[.55,-1.05,.25]}}),m=K.mat({vertexColors:true,roughness:.55,clearcoat:.15,grana:'rughe',scala:24,forza:.2,tinta:.35}),G={},ali=[];
 h.parti.forEach(function(p){G[p.nome]=K.geometria(h,p)});M.metti('ossa',G.ossa,m);M.metti('carena',G.carena,m);
 function specchia(g){g=g.clone();['position','normal'].forEach(function(k){var a=g.attributes[k],b=new Float32Array(a.count*3);for(var i=0;i<a.count;i++){b[i*3]=-a.getX(i);b[i*3+1]=a.getY(i);b[i*3+2]=a.getZ(i)}g.setAttribute(k,new THREE.BufferAttribute(b,3))});var I=g.index.array.slice();for(var i=0;i<I.length;i+=3){var t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(new THREE.BufferAttribute(I,1));return g}
 [-1,1].forEach(function(s){var A=new THREE.Group(),H=new THREE.Group();A.position.set(s*.28,.17,.36);H.position.set(s*1.02,.04,.17);M.root.add(A);A.add(H);M.metti('ossa',s>0?G.braccio:specchia(G.braccio),m,{in:A});M.metti('ossa',s>0?G.mano:specchia(G.mano),m,{in:H});H.rotation.y=s*.9;ali.push([A,H,s])});
 /* osso cavo ingrandito, tagliato a meta': pareti sottili e trabecole */
 var O=new THREE.Group(),F=new K.Forma(),c1=K.rgb(0xe3d6b4),c2=K.rgb(0xb89a66),L=1.25;O.position.set(0,-1.32,.15);O.rotation.set(.0,.35,.10);M.root.add(O);
 function R(u){return .20+.06*Math.pow(Math.abs(u*2-1),3)}[1,.86].forEach(function(k,q){F.sup(40,40,function(u,v){var a=Math.PI*.78+v*Math.PI*1.32,r=R(u)*k;return V((u-.5)*L,Math.cos(a)*r,Math.sin(a)*r)},q?c2:c1)});
 [0,1].forEach(function(e){F.sup(40,2,function(u,v){var a=Math.PI*.78+e*Math.PI*1.32,r=R(u)*(.86+.14*v);return V((u-.5)*L,Math.cos(a)*r,Math.sin(a)*r)},0xf3ead2)});[0,1].forEach(function(e){F.sup(2,40,function(u,v){var a=Math.PI*.78+v*Math.PI*1.32,r=R(e)*(.86+.14*u);return V((e-.5)*L,Math.cos(a)*r,Math.sin(a)*r)},0xf3ead2)});
 var r=K.caso(11);for(var i=0;i<34;i++){var x=(-.47+.94*r())*L,x2=Math.max(-.48*L,Math.min(.48*L,x+(r()-.5)*.35)),a=Math.PI*(.9+1.0*r()),b=a+Math.PI*(.45+.5*r());if(b>Math.PI*2.05)b=a-Math.PI*(.45+.3*r());var ra=R(x/L+.5)*.88,rb=R(x2/L+.5)*.88,p=V(x,Math.cos(a)*ra,Math.sin(a)*ra),q=V(x2,Math.cos(b)*rb,Math.sin(b)*rb);F.tubo([p,p.clone().lerp(q,.5),q],function(u){return .008+.012*Math.pow(Math.abs(u*2-1),3)},c1,10,7,{tappo:false})}
 M.metti('osso',F.geo(),K.mat({vertexColors:true,roughness:.6,side:THREE.DoubleSide}),{in:O});
 M.agg.push(function(t){var a=Math.cos(t*2.0);ali.forEach(function(w){w[0].rotation.z=w[2]*(.18+.34*a);w[1].rotation.z=w[2]*.12*Math.cos(t*2-.7);w[1].rotation.y=w[2]*(.35+.25*Math.max(0,-Math.sin(t*2)))})});return M})};
C.uovo=function(base){return K.leggi(base+'embrione.bin').then(function(h){
 var M=new K.Modello({cam:{th:.45,ph:1.28,dist:5.0,ty:0},a:{guscio:[-.95,.75,.4],amnios:[.62,.95,.35],embrione:[-.25,.12,.62],vitello:[.25,-.72,.62]}});
 /* guscio tagliato: manca lo spicchio rivolto verso chi guarda, il bordo mostra lo spessore */
 function uo(a,z){var R=1.0*(1+.06*Math.cos(z)),y=1.28*Math.cos(z);return [R*Math.sin(z)*(1-.10*Math.cos(z)),y]}var A0=1.32,A1=6.2832-.52,g=[1,.955],F=new K.Forma(),mac=K.rgb(0xe8dcc6),mac2=K.rgb(0xcbb795);
 function sup(k,col,rev){F.sup(64,80,function(u,v){var z=u*Math.PI,a=(rev?1-v:v)*(A1-A0)+A0,q=uo(a,z);return V(q[0]*k*Math.sin(a),q[1]*k,q[0]*k*Math.cos(a))},col)}sup(1,function(u,v,p){var n=Math.sin(p.x*23+p.y*17)*Math.sin(p.y*29-p.z*19)*Math.sin(p.z*31+p.x*7);return K.mesc(mac,mac2,n>.28?.9:.12+.2*n)},false);sup(.955,0xf6efe2,true);
 [A0,A1].forEach(function(a,i){F.sup(64,2,function(u,v){var z=u*Math.PI,q=uo(a,z),k=.955+.045*(i?v:1-v);return V(q[0]*k*Math.sin(a),q[1]*k,q[0]*k*Math.cos(a))},0xfffaf0)});M.metti('guscio',F.geo(),K.mat({vertexColors:true,roughness:.75,side:THREE.DoubleSide,grana:'granuli',scala:34,forza:.35,tinta:.3}));
 /* tuorlo con una rete di vasi */
 var tx=K.tela(1024,512,function(x,w,hh){x.fillStyle='#e8a126';x.fillRect(0,0,w,hh);var r=K.caso(3);for(var i=0;i<900;i++){x.fillStyle='rgba(255,'+(170+r()*60|0)+',60,.10)';x.beginPath();x.arc(r()*w,r()*hh,8+r()*26,0,7);x.fill()}function ramo(X,Y,a,l,s){if(s<.7)return;x.strokeStyle='rgba(176,30,24,'+Math.min(.85,.35+s*.12)+')';x.lineWidth=s;x.beginPath();x.moveTo(X,Y);for(var i=0;i<l;i++){a+=(r()-.5)*.5;X+=Math.cos(a)*9;Y+=Math.sin(a)*7;x.lineTo(X,Y)}x.stroke();ramo(X,Y,a+.55,l*.8,s*.68);ramo(X,Y,a-.5,l*.8,s*.68)}for(i=0;i<9;i++)ramo(i*114+30,60,1.57,14,5.5)});
 var tu=new THREE.SphereGeometry(1,48,32);tu.scale(.64,.44,.62);tu.translate(.02,-.62,-.02);M.metti('vitello',tu,K.mat({map:tx,roughness:.3,clearcoat:.8,clearcoatRoughness:.15}));
 var E=new THREE.Group();E.position.set(.04,.30,.06);E.rotation.y=1.95;M.root.add(E);K.scolpito({metti:function(id,g,m){return M.metti(id,g,m,{in:E})}},h,K.mat({vertexColors:true,roughness:.35,clearcoat:.7,sheen:.5,grana:'rughe',scala:20,forza:.15,tinta:.4}));
 var oc=K.mat({color:0x15121a,roughness:.1,clearcoat:1});[-1,1].forEach(function(s){var e=new THREE.SphereGeometry(.055,20,16);e.scale(.55,1,1);e.translate(s*.125,.275,.215);M.metti('embrione',e,oc,{in:E})});
 F=new K.Forma();F.tubo([V(.02,.02,.10),V(.10,-.10,.16),V(.02,-.20,.10),V(.04,-.30,.05)],[.030,.045],0xd97a68,18,9);M.metti('embrione',F.geo(),K.mat({vertexColors:true,roughness:.35,clearcoat:.6}));
 var am=new THREE.SphereGeometry(1,48,36);am.scale(.64,.60,.64);am.translate(.03,.36,.03);M.metti('amnios',am,K.mat({color:0xa9d6ea,transparent:true,opacity:.24,roughness:.05,clearcoat:1,depthWrite:false,side:THREE.FrontSide}),{ordine:3});
 M.agg.push(function(t){E.rotation.z=.05*Math.sin(t*1.1);E.position.y=.30+.012*Math.sin(t*1.6)});return M})};
})();
