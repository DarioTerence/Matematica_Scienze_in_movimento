/* © 2026 Prof. T. Vertebrati: lucertola, rana, girino, squalo, cranio (forme scolpite nei file .bin) */
(function(){
var K=KitModelli,V=K.V,C=K.crea;
C.lucertola=function(base){return K.leggi(base+'lucertola.bin').then(function(h){
 var M=new K.Modello({moto:'float w=smoothstep(-.6,-3.4,p.z);p.x+=.16*w*sin(p.z*1.4+uT*1.5);p.y+=.006*sin(uT*2.2)*smoothstep(.9,.0,abs(p.z))*smoothstep(.25,.45,p.y);return p;',cam:{th:.75,ph:1.05,dist:5.6,ty:.15},suolo:0,
  a:{squame:[.05,.72,.1],zampe:[.72,.25,.72],lingua:[.08,.42,1.98],coda:[-.1,.35,-2.1]}});
 var pelle=M.mat({vertexColors:true,roughness:.5,grana:'scaglie',scala:26,forza:1.1,clearcoat:.15,clearcoatRoughness:.5}),pz=M.mat({vertexColors:true,roughness:.6,grana:'scaglie',scala:38,forza:.9});
 K.scolpito(M,h,function(n){return n==='zampe'?pz:pelle});
 var cx=.17*Math.sin(1.285*1.15+.4),t=K.irideTex(['#d9a03a','#a8641c','#5b2f0c'],'#0b0805',60,60);[-1,1].forEach(function(s){K.occhio(M,'squame',V(cx*.42+s*.136,.487,1.285),V(s*1,.18,.35),.040,t,.95)});
 /* lingua bifida che entra ed esce */
 var L=new THREE.Group(),F=new K.Forma(),r=0xc02848;L.position.set(cx*.05,.408,1.62);F.tubo([V(0,0,-.1),V(0,.004,.10),V(0,-.006,.24)],[.016,.012],r,10,8);[-1,1].forEach(function(s){F.tubo([V(0,-.006,.24),V(s*.02,-.004,.31),V(s*.055,.012,.40)],[.0095,.003],r,8,6)});
 M.metti('lingua',F.geo(),K.mat({vertexColors:true,roughness:.3,clearcoat:.6}),{in:L,libero:true});M.root.add(L);
 M.agg.push(function(t){var q=(t*.55)%1,k=q<.45?1:Math.max(0,Math.min(1,1-Math.sin((q-.45)/.55*Math.PI)*1.25));L.scale.z=.12+.88*k;L.rotation.x=.12*Math.sin(t*14)*k});return M})};
C.rana=function(base){return K.leggi(base+'rana.bin').then(function(h){
 var M=new K.Modello({moto:'vec3 d=p-vec3(0.,.52,.72);float w=exp(-dot(d*vec3(1.2,1.6,1.4),d*vec3(1.2,1.6,1.4))*9.);p+=vec3(0.,-.035,.022)*w*(.5+.5*sin(uT*7.));vec3 e=p-vec3(0.,.55,-.15);float w2=exp(-dot(e*vec3(1.,1.6,1.),e*vec3(1.,1.6,1.))*4.);p.x*=1.+.018*w2*sin(uT*2.1);return p;',cam:{th:.75,ph:1.15,dist:4.6,ty:.45},suolo:-.02,
  a:{pelle:[.1,1.0,-.35],occhi:[.32,1.18,.72],timpano:[.52,.86,.4],post:[1.0,.42,-.3],ant:[.72,.2,.75]}});
 var m=M.mat({vertexColors:true,roughness:.34,clearcoat:.75,clearcoatRoughness:.22,grana:'granuli',scala:22,forza:.5,tinta:.6});K.scolpito(M,h,{'*':m,timpano:M.mat({vertexColors:true,roughness:.45,clearcoat:.4})});
 var t=K.irideTex(['#f0cf62','#c98a24','#6b4310'],'#120b06',74,38),HO=h.meta.testa;[-1,1].forEach(function(s){var q=V(s*.298,.198,.108).applyAxisAngle(V(1,0,0),-.10).add(V(HO[0],HO[1],HO[2]));K.occhio(M,'occhi',q,V(s*1,.22,.42),.094,t,.86)});
 /* foglia di ninfea: disco con un'incisura e nervature a raggi */
 var tx=K.tela(512,512,function(x){x.fillStyle='#4b8a3a';x.fillRect(0,0,512,512);var r=K.caso(5);for(var i=0;i<5000;i++){x.fillStyle=r()<.5?'rgba(25,70,25,.16)':'rgba(150,200,90,.14)';x.fillRect(r()*512,r()*512,4,4)}x.strokeStyle='rgba(176,212,120,.85)';for(i=0;i<22;i++){var a=i/22*6.283+.14;x.lineWidth=4;x.beginPath();x.moveTo(256,256);x.lineTo(256+150*Math.cos(a),256+150*Math.sin(a));x.stroke();[-1,1].forEach(function(s){x.lineWidth=2;x.beginPath();x.moveTo(256+150*Math.cos(a),256+150*Math.sin(a));x.lineTo(256+250*Math.cos(a+s*.10),256+250*Math.sin(a+s*.10));x.stroke()})}});
 var n=96,P=[],U=[],I=[],ri=14;for(var i=0;i<=ri;i++)for(var j=0;j<=n;j++){var a=.16+(6.283-.32)*j/n+Math.PI*.75,u=i/ri,R=1.62*u*(1+.02*Math.sin(a*9)),y=-.035+.05*Math.pow(u,9)+.012*Math.sin(a*7)*u*u;P.push(R*Math.cos(a),y,R*Math.sin(a));U.push(.5+.5*u*Math.cos(a),.5+.5*u*Math.sin(a));if(i<ri&&j<n){var k=i*(n+1)+j;I.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();var fo=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({map:tx,bumpMap:tx,bumpScale:1.5,side:THREE.DoubleSide,roughness:.4,clearcoat:.4,clearcoatRoughness:.3}));fo.receiveShadow=fo.castShadow=true;M.root.add(fo);
 return M})};
C.girino=function(base){return K.leggi(base+'girino.bin').then(function(h){
 var moto='float w=smoothstep(-.1,-2.4,p.z);p.x+=.42*w*sin(p.z*1.7+uT*4.2)+.03*sin(uT*4.2)*smoothstep(-.4,.9,p.z);return p;';
 var M=new K.Modello({moto:moto,cam:{th:.95,ph:1.15,dist:5.4,ty:0},a:{coda:[0,.42,-1.6],branchie:[.66,.12,.32],zampette:[.45,-.45,-.8],corpo:[0,.52,.3]}});
 var m=M.mat({vertexColors:true,roughness:.35,clearcoat:.7,clearcoatRoughness:.25,grana:'macchie',scala:9,forza:.2,tinta:.5});K.scolpito(M,h,{'*':m,coda:M.mat({vertexColors:true,roughness:.4,clearcoat:.5,transparent:true,opacity:.86,side:THREE.DoubleSide,grana:'macchie',scala:7,forza:.2,tinta:.4})});
 var t=K.irideTex(['#d8b050','#a87620','#4a2c0a'],'#0a0705',70,70);[-1,1].forEach(function(s){K.occhio(M,'corpo',V(s*.315,.19,.55),V(s*1,.35,.35),.052,t,.95)});
 /* branchie esterne piumose: tre ciuffi per lato, ognuno con rametti */
 var F=new K.Forma(),r=K.caso(7);[-1,1].forEach(function(s){for(var i=0;i<3;i++){var b=V(s*.43,.04-.07*i,.34-.05*i),d=V(s*.75,.22-.28*i,-.55).normalize(),L=.40-.03*i,cu=new THREE.CatmullRomCurve3([b,b.clone().addScaledVector(d,L*.5).add(V(0,.05,0)),b.clone().addScaledVector(d,L)]);F.tubo(cu,[.020,.006],0xb5303a,12,7);
   for(var k=1;k<13;k++){var u=k/13,p=cu.getPoint(u);[-1,1].forEach(function(q){var e=V(d.x*.3+(r()-.5)*.3,q*.9,d.z*.3+(r()-.5)*.6).normalize(),l=(.13*Math.sin(Math.PI*(.15+.75*u)))*(.8+.4*r());F.tubo([p,p.clone().addScaledVector(e,l*.5),p.clone().addScaledVector(e,l).addScaledVector(d,l*.35)],[.0085,.004],0xd8434c,5,5,{tappo:false})})}}});
 M.metti('branchie',F.geo(),M.mat({vertexColors:true,roughness:.35,clearcoat:.5}));return M})};
/* movimento del nuoto, comune a corpo e scheletro dello squalo */
var NUOTO='float w=smoothstep(1.4,-3.,p.z);p.x+=.40*w*w*sin(p.z*1.15+uT*1.9)+.02*sin(uT*1.9+1.6)*smoothstep(.4,2.,p.z);return p;';
C.squalo=function(base){return K.leggi(base+'squalo.bin').then(function(h){
 var M=new K.Modello({moto:NUOTO,cam:{th:.95,ph:1.32,dist:7.0,ty:.05},a:{pinne:[.0,1.0,-.1],coda:[0,.85,-2.75],fessure:[.45,.18,.62],denti:[.22,-.32,1.62]}});
 var m=M.mat({vertexColors:true,roughness:.42,clearcoat:.3,clearcoatRoughness:.35,grana:'granuli',scala:55,forza:.25,tinta:.35});K.scolpito(M,h,m);M.parti.corpo.forEach(function(q){q.userData.part='corpo'});
 var me=M.mat({color:0x08090b,roughness:.1,clearcoat:1});[-1,1].forEach(function(s){var g=new THREE.SphereGeometry(.033,20,16);g.translate(s*.246,.085,1.545);M.metti('corpo',g,me)});
 M.metti('denti',denti(),M.mat({vertexColors:true,roughness:.25,clearcoat:.4,side:THREE.DoubleSide}));return M})};
/* denti a lama, triangolari, in due file lungo l'arco della bocca */
function denti(dy){var F=new K.Forma(),A=[[0,-.125,1.715],[.10,-.145,1.655],[.19,-.175,1.50],[.243,-.192,1.33]].map(function(q){return V(q[0],q[1]+(dy||0),q[2])});[-1,1].forEach(function(s){var cu=new THREE.CatmullRomCurve3(A.map(function(q){return V(q.x*s,q.y,q.z)}));for(var f=0;f<2;f++)for(var i=0;i<12;i++){var u=(i+.35+.4*f)/12,p=cu.getPointAt(u),t=cu.getTangentAt(u),n=V(0,1,0).cross(t).normalize();[1,-1].forEach(function(v){var l=(v>0?.058:.05)*(1-.45*u)*(f?.75:1),w=.021*(1-.3*u),b=p.clone().addScaledVector(n,-s*.012*f*-1).add(V(0,v*.012,0)),q=[b.clone().addScaledVector(t,w),b.clone().addScaledVector(t,-w),b.clone().add(V(0,-v*l,0)).addScaledVector(n,0)],k=F.p.length/3;q.forEach(function(z){F.p.push(z.x,z.y,z.z);F.n.push(n.x*s,0,n.z*s);F.c.push(.93,.92,.87)});F.i.push(k,k+1,k+2)})}});return F.geo()}
C.squaloScheletro=function(base){return K.leggi(base+'squalo.bin').then(function(h){
 var M=new K.Modello({moto:NUOTO,cam:{th:.95,ph:1.32,dist:7.0,ty:.05},a:{colonna:[0,.32,-1.3],cranio:[.1,.42,1.75],archi:[.45,-.25,.75],pinne:[.95,-.55,.1]}});
 var gh=M.mat({color:0x9fb3c6,transparent:true,opacity:.13,depthWrite:false,roughness:.4,side:THREE.FrontSide});h.parti.forEach(function(p){if(p.nt){var m=M.metti('sagoma',K.geometria(h,p),gh,{ordine:5});m.userData.fisso=true}});
 var car=M.mat({vertexColors:true,roughness:.38,clearcoat:.5,clearcoatRoughness:.3,sheen:.4}),c1=K.rgb(0xb9cfdd),c2=K.rgb(0x8fb0c6),F;
 /* vertebre a clessidra con archi neurali, dalla nuca al lobo superiore della coda */
 var col=new THREE.CatmullRomCurve3([V(0,.10,1.12),V(0,.08,.3),V(0,.05,-.8),V(0,.03,-1.8),V(0,.12,-2.2),V(0,.48,-2.6),V(0,1.02,-2.98)]);F=new K.Forma();var N=78;for(var i=0;i<N;i++){var u=i/(N-1),p=col.getPointAt(u),t=col.getTangentAt(u),R=.060*(1-.72*u)+.004,L=col.getLength()/N*.43;F.tubo([p.clone().addScaledVector(t,-L),p,p.clone().addScaledVector(t,L)],function(R){return function(q){return R*(.72+.38*Math.pow(Math.abs(q*2-1),2))}}(R),i%2?c1:c2,6,12);var up=V(0,1,0).addScaledVector(t,-t.y).normalize();F.tubo([p.clone().addScaledVector(up,R*.7),p.clone().addScaledVector(up,R*2.1).addScaledVector(t,L*.8)],[R*.34,R*.12],c1,4,6);if(u>.55)F.tubo([p.clone().addScaledVector(up,-R*.7),p.clone().addScaledVector(up,-R*2-.20*Math.exp(-Math.pow((u-.80)/.09,2))).addScaledVector(t,L*1.5+.10*Math.exp(-Math.pow((u-.80)/.09,2)))],[R*.34,R*.14],c1,4,6)}
 M.metti('colonna',F.geo(),car);
 /* cranio cartilagineo con rostro, orbite, mascelle libere */
 F=new K.Forma();F.sup(40,28,function(u,v){var z=2.02-1.02*u,a=v*6.2832,w=(.045+.20*Math.pow(Math.sin(Math.PI*Math.min(1,.06+u*.82)),.8))*(1-.42*Math.exp(-Math.pow((z-1.52)/.10,2))*Math.pow(Math.abs(Math.cos(a)),3)),k=.62*w+.02;return V(Math.cos(a)*w,.12+Math.sin(a)*k-.02*u,z)},function(u){return K.mesc(c1,c2,u)},true);[-1,1].forEach(function(s){F.tubo([V(s*.10,.10,1.85),V(s*.05,.10,2.0),V(0,.10,2.08)],[.022,.012],c1,8,7);F.tubo([V(s*.20,.17,1.62),V(s*.25,.16,1.52),V(s*.20,.17,1.40)],[.018,.018],c2,8,7);
  F.tubo([V(0,-.105,1.70),V(s*.10,-.122,1.64),V(s*.19,-.145,1.49),V(s*.25,-.15,1.30),V(s*.26,-.12,1.10)],function(u){return .030+.026*Math.sin(Math.PI*u)},c1,20,9);F.tubo([V(0,-.185,1.67),V(s*.10,-.20,1.61),V(s*.185,-.23,1.47),V(s*.245,-.24,1.28),V(s*.26,-.14,1.08)],function(u){return .028+.030*Math.sin(Math.PI*u)},c2,20,9);F.tubo([V(s*.26,-.12,1.09),V(s*.22,.02,1.06),V(s*.15,.10,1.10)],[.028,.022],c1,10,8)});
 M.metti('cranio',F.geo(),car);M.metti('cranio',denti(-.012),M.mat({vertexColors:true,roughness:.25,side:THREE.DoubleSide}));
 F=new K.Forma();for(i=0;i<5;i++)[-1,1].forEach(function(s){var z=.92-.115*i,k=1-.03*i,cu=new THREE.CatmullRomCurve3([V(s*.05,.07,z-.02),V(s*.24*k,.12,z-.06),V(s*.335*k,-.05,z),V(s*.22*k,-.24,z+.08),V(s*.02,-.27,z+.13)]);F.tubo(cu,function(u){return .017+.008*Math.sin(Math.PI*u)},i%2?c1:c2,26,8);for(var j=3;j<15;j++){var u=j/18,p=cu.getPointAt(u),o=V(p.x,(p.y+.06)*.8,-.06).normalize();F.tubo([p,p.clone().addScaledVector(o,.075)],[.0065,.003],0xc9dbe6,3,5,{tappo:false})}});M.metti('archi',F.geo(),car);
 /* pinne: cinture, basali e raggi */
 F=new K.Forma();function raggi(a,b,ta,tb,n,r){for(var i=0;i<n;i++){var u=i/(n-1),p=a.clone().lerp(b,u),q=ta.clone().lerp(tb,u),m=p.clone().lerp(q,.5);F.tubo([p,p.clone().lerp(q,.48)],[r,r*.8],i%2?c1:c2,4,7);F.tubo([p.clone().lerp(q,.52),q],[r*.75,r*.3],i%2?c2:c1,4,7)}}
 raggi(V(0,.36,.20),V(0,.32,-.15),V(0,.80,-.02),V(0,.62,-.16),9,.016);F.tubo([V(0,.34,.26),V(0,.30,-.18)],[.03,.022],c2,6,8);raggi(V(0,.10,-1.44),V(0,.08,-1.62),V(0,.22,-1.58),V(0,.16,-1.66),5,.009);raggi(V(0,-.08,-1.48),V(0,-.07,-1.64),V(0,-.18,-1.6),V(0,-.12,-1.68),5,.009);
 [-1,1].forEach(function(s){F.tubo([V(0,-.34,.42),V(s*.20,-.33,.40),V(s*.36,-.20,.36),V(s*.37,.02,.30)],[.040,.022],c1,18,9);F.tubo([V(s*.34,-.27,.44),V(s*.44,-.30,.20),V(s*.40,-.29,.06)],[.035,.028],c2,10,9);raggi(V(s*.47,-.30,.40),V(s*.42,-.31,.06),V(s*1.16,-.62,-.12),V(s*.62,-.40,-.04),12,.017);F.tubo([V(0,-.24,-.92),V(s*.14,-.24,-.92)],[.024,.018],c1,5,8);raggi(V(s*.13,-.25,-.88),V(s*.12,-.24,-1.06),V(s*.30,-.36,-1.06),V(s*.20,-.30,-1.12),6,.010)});
 F.tubo([V(0,-.02,-2.3),V(0,-.30,-2.55),V(0,-.55,-2.78)],[.02,.007],c2,8,7);M.metti('pinne',F.geo(),car);return M})};
C.cranio=function(base){return K.leggi(base+'cranio.bin').then(function(h){
 var M=new K.Modello({cam:{th:.95,ph:1.25,dist:4.6,ty:.32},a:{incisivi:[0,.02,1.72],canini:[.22,-.02,1.45],premolari:[.30,.04,1.02],molari:[.42,.12,.42],mandibola:[.42,-.32,.35],cranio:[.1,1.08,-.55]}});
 var os=K.mat({vertexColors:true,roughness:.62,grana:'rughe',scala:16,forza:.35,tinta:.5,clearcoat:.12}),de=K.mat({vertexColors:true,roughness:.22,clearcoat:.7,clearcoatRoughness:.15}),G=new THREE.Group(),G2=new THREE.Group();G.position.set(0,.26,-.42);G2.position.set(0,-.26,.42);G.add(G2);M.root.add(G);
 h.parti.forEach(function(p){var b=p.nome==='mandibola'||/-b$/.test(p.nome),id=p.nome.replace('-b','');M.metti(id,K.geometria(h,p),id==='cranio'||id==='mandibola'?os:de,{in:b?G2:M.root})});
 M.agg.push(function(t){G.rotation.x=.24+.12*Math.sin(t*.9)});return M})};
})();
