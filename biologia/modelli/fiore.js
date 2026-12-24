/* © 2026 Prof. T. Fiore di pesco: petali come superfici curve con nervature, stami, pistillo, sepali, foglie seghettate */
function costruisciFiore(){
 var s0=77;function r(){s0=(s0*16807)%2147483647;return s0/2147483647}
 var V=function(x,y,z){return new THREE.Vector3(x,y,z)},root=new THREE.Group(),parti={petali:[],sepali:[],stami:[],pistillo:[],foglie:[],fusto:[]};
 function segna(m,id){m.userData.part=id;m.castShadow=m.receiveShadow=true;parti[id].push(m);return m}
 /* lamina: superficie u (lunghezza) per v (larghezza); f restituisce il punto, col il colore */
 function lamina(nu,nv,f){var P=[],T=[],I=[],i,j;for(i=0;i<=nu;i++)for(j=0;j<=nv;j++){var q=f(i/nu,j/nv*2-1);P.push(q.x,q.y,q.z);T.push(j/nv,i/nu);if(i<nu&&j<nv){var a=i*(nv+1)+j;I.push(a,a+nv+1,a+1,a+1,a+nv+1,a+nv+2)}}
   var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();return g}
 function tela(w,h,dis){var c=document.createElement('canvas');c.width=w;c.height=h;dis(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
 /* petalo: rosa piu' carico alla base, nervature a ventaglio */
 var tp=tela(512,512,function(x,w,h){var g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,'#c22a63');g.addColorStop(.16,'#e0628f');g.addColorStop(.5,'#f29bb8');g.addColorStop(1,'#f9c6d6');x.fillStyle=g;x.fillRect(0,0,w,h);
   for(var i=-13;i<=13;i++){var k=i/13;x.strokeStyle='rgba(190,40,95,'+(.30-.14*Math.abs(k))+')';x.lineWidth=2.2-Math.abs(k);x.beginPath();x.moveTo(w/2+k*w*.30,h);x.bezierCurveTo(w/2+k*w*.36,h*.6,w/2+k*w*.46,h*.4,w/2+k*w*.50,h*.06);x.stroke();
     for(var j=0;j<3;j++){var y=h*(.62-.17*j),xx=w/2+k*w*(.38+.03*j);x.lineWidth=.9;x.beginPath();x.moveTo(xx,y);x.quadraticCurveTo(xx+(i%2?10:-10),y-34,xx+(i%2?17:-17),y-72);x.stroke()}}
   for(i=0;i<5000;i++){x.fillStyle='rgba(255,255,255,'+r()*.07+')';x.fillRect(r()*w,r()*h,2,2)}});
 var mp=new THREE.MeshPhysicalMaterial({map:tp,side:THREE.DoubleSide,roughness:.62,sheen:.5,sheenRoughness:.5,sheenColor:new THREE.Color(0xffd7e4),emissive:0xff6f9c,emissiveMap:tp,emissiveIntensity:.10});
 var FY=2.35,fiore=new THREE.Group();fiore.position.set(.10,FY,0);fiore.scale.setScalar(.80);fiore.rotation.set(.30,0,-.10);root.add(fiore);
 for(var k=0;k<5;k++)(function(k){var L=1.22+.06*r(),W=.60+.03*r(),f1=r()*6,apr=.60+.10*r(),g=lamina(44,30,function(u,v){
     var w=W*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(.03+.966*u,.80+.45*u))),.56)*(1-.30*(1-u)*(1-u))+.02, intaglio=.06*Math.exp(-v*v*26)*Math.pow(u,14),x=v*w,ro=.15+L*(u-intaglio-.16*u*u*u*v*v),
       y=ro*Math.tan(apr)*(1-.38*u)-.125+.24*v*v*w*(1-.35*u)+.040*Math.pow(u,2.2)*Math.sin(v*7+f1)+.022*Math.pow(u,3)*Math.sin(v*17+f1*2)-.11*Math.pow(u,5);return V(x,y,ro)});
   var m=new THREE.Mesh(g,mp),pz=new THREE.Group();pz.rotation.y=k*Math.PI*.4+.3;m.rotation.z=.07;m.position.y=(k%2)*.012;pz.add(segna(m,'petali'));fiore.add(pz)})(k);
 /* calice: coppa e cinque sepali */
 var ms=new THREE.MeshPhysicalMaterial({color:0x7d3f33,roughness:.75,side:THREE.DoubleSide,sheen:.8,sheenColor:new THREE.Color(0xd9b8a0),sheenRoughness:.6});
 var pr=[[.045,-.46],[.10,-.44],[.17,-.36],[.205,-.24],[.20,-.10],[.215,0],[.195,0],[.18,-.10],[.17,-.25],[.05,-.34]].map(function(q){return new THREE.Vector2(q[0],q[1])});
 fiore.add(segna(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(40),40),ms),'sepali'));
 for(k=0;k<5;k++){var gs=lamina(18,10,function(u,v){var w=.17*Math.pow(Math.max(0,1-Math.pow(u,2.2)),.7)*(1+.25*Math.sin(u*3))+.002,ro=.19+.50*u;return V(v*w,-.035+.10*u-.24*u*u+.10*v*v*w*4,ro)}),sp=new THREE.Mesh(gs,ms),sg=new THREE.Group();sg.rotation.y=k*Math.PI*.4+.3+Math.PI/5;sg.add(segna(sp,'sepali'));fiore.add(sg)}
 /* stami: filamenti sottili dal bordo della coppa, antere a due logge */
 var mf=new THREE.MeshStandardMaterial({color:0xf6d3dd,roughness:.5}),ma=new THREE.MeshStandardMaterial({color:0xd98a1e,roughness:.85}),NS=26,ag=new THREE.SphereGeometry(1,14,10),ant=new THREE.InstancedMesh(ag,ma,NS*2),o=new THREE.Object3D(),X=V(0,0,1);
 for(k=0;k<NS;k++){var a=k/NS*6.283+r()*.12,L=.50+.30*r(),inc=.35+.40*r(),d=V(Math.cos(a),0,Math.sin(a)),b=d.clone().multiplyScalar(.185).add(V(0,-.03,0)),t=d.clone().multiplyScalar(.185+L*Math.sin(inc)).add(V(0,L*Math.cos(inc)+.05,0)),md=b.clone().lerp(t,.5).addScaledVector(d,.07*(r()+.3));
   fiore.add(segna(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([b,md,t]),14,.0095,7,false),mf),'stami'));
   var tn=V(-d.z,0,d.x);for(var z=0;z<2;z++){o.position.copy(t).addScaledVector(tn,(z?1:-1)*.017);o.quaternion.setFromUnitVectors(X,d.clone().multiplyScalar(.7).add(V(0,.5,0)).normalize());o.scale.set(.021,.021,.046);o.updateMatrix();ant.setMatrixAt(k*2+z,o.matrix)}}
 fiore.add(segna(ant,'stami'));
 /* pistillo: ovario peloso, stilo, stigma */
 var mg=new THREE.MeshPhysicalMaterial({color:0x9dbf5e,roughness:.6,sheen:1,sheenColor:new THREE.Color(0xffffff),sheenRoughness:.4}),pp=[[0,-.33],[.07,-.31],[.105,-.22],[.10,-.12],[.055,-.02],[.026,.10],[.020,.35],[.019,.62],[.024,.72],[.050,.765],[.056,.79],[.040,.812],[0,.815]].map(function(q){return new THREE.Vector2(q[0],q[1])});
 fiore.add(segna(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pp).getPoints(70),24),mg),'pistillo'));
 /* rametto con corteccia, lenticelle e due boccioli */
 var tb=tela(256,1024,function(x,w,h){x.fillStyle='#6d4634';x.fillRect(0,0,w,h);for(var i=0;i<900;i++){x.fillStyle='rgba('+(r()<.5?'40,22,16':'160,110,80')+','+r()*.22+')';x.fillRect(r()*w,r()*h,10+r()*50,1+r()*3)}for(i=0;i<130;i++){x.fillStyle='rgba(214,180,140,.75)';x.beginPath();x.ellipse(r()*w,r()*h,5+r()*6,2,0,0,7);x.fill()}});
 var mr=new THREE.MeshStandardMaterial({map:tb,bumpMap:tb,bumpScale:1.5,roughness:.8});
 function tubo(pts,ra,rb,m,nod){var c=new THREE.CatmullRomCurve3(pts),n=70,g=new THREE.TubeGeometry(c,n,1,16,false),p=g.attributes.position;for(var i=0;i<=n;i++){var u=i/n,q=c.getPointAt(u),R=ra+(rb-ra)*u;(nod||[]).forEach(function(y){R+=.028*Math.exp(-Math.pow((q.y-y)/.05,2))});for(var j=0;j<=16;j++){var e=i*17+j;p.setXYZ(e,q.x+(p.getX(e)-q.x)*R,q.y+(p.getY(e)-q.y)*R,q.z+(p.getZ(e)-q.z)*R)}}g.computeVertexNormals();return new THREE.Mesh(g,m)}
 var nodi=[.42,.78,1.12,1.45,1.72],cur=[V(-.16,0,0),V(-.10,.55,.03),V(.03,1.1,-.02),V(.0,1.6,.03),V(.08,1.99,-.10)];root.add(segna(tubo(cur,.082,.050,mr,nodi),'fusto'));
 var cs=new THREE.CatmullRomCurve3(cur);
 /* foglie lanceolate e seghettate, con nervature in rilievo */
 var tf=tela(512,1024,function(x,w,h){x.fillStyle='#4f8d33';x.fillRect(0,0,w,h);for(var i=0;i<9000;i++){x.fillStyle=r()<.5?'rgba(30,70,20,.12)':'rgba(150,200,90,.12)';x.fillRect(r()*w,r()*h,3,3)}
   x.strokeStyle='#a9cf7c';for(i=0;i<17;i++)[-1,1].forEach(function(s){var y=h*(1-(i+.6)/17.5);x.lineWidth=4;x.beginPath();x.moveTo(w/2,y);x.quadraticCurveTo(w/2+s*w*.28,y-h*.03,w/2+s*w*.47,y-h*.085);x.stroke();x.lineWidth=1.2;for(var j=1;j<6;j++){var xx=w/2+s*w*.08*j;x.beginPath();x.moveTo(xx,y-h*.012*j);x.lineTo(xx+s*14,y-h*.012*j-h*.035);x.stroke()}});x.lineWidth=13;x.beginPath();x.moveTo(w/2,h);x.lineTo(w/2,0);x.stroke()});
 var ml=new THREE.MeshPhysicalMaterial({map:tf,bumpMap:tf,bumpScale:2,side:THREE.DoubleSide,roughness:.42,clearcoat:.25,clearcoatRoughness:.5});
 [[.42,.9,1.35],[.78,3.0,1.4],[1.12,5.0,1.3],[1.45,1.75,1.1],[1.72,3.9,.85]].forEach(function(q,i){var LL=q[2],f1=r()*6,g=lamina(90,14,function(u,v){var w=.165*LL*Math.pow(Math.sin(Math.PI*Math.pow(u,.80)),.85)+.001,den=1+(Math.abs(v)>.9?.07*((u*34)%1):0);
     return V(v*w*den,1.0*u*LL-.80*u*u*LL+.30*Math.abs(v)*w+.02*Math.sin(u*11+f1)*v*v,.14+u*LL*.95)}),m=new THREE.Mesh(g,ml),G=new THREE.Group(),u=0;while(u<1&&cs.getPointAt(u).y<q[0])u+=.005;G.position.copy(cs.getPointAt(Math.min(1,u)));G.rotation.y=q[1];
   G.add(segna(m,'foglie'));G.add(segna(tubo([V(0,-.03,.04),V(0,-.01,.09),V(0,.006,.16)],.016,.012,new THREE.MeshStandardMaterial({color:0x8fae5a}),[]),'foglie'));root.add(G)});
 [[.78,1.0,.9],[1.45,4.3,.75]].forEach(function(q){var G=new THREE.Group(),u=0;while(u<1&&cs.getPointAt(u).y<q[0])u+=.005;G.position.copy(cs.getPointAt(Math.min(1,u)));G.rotation.y=q[1];var B=new THREE.Group();B.position.z=.07;B.rotation.x=.75;B.scale.setScalar(q[2]);G.add(B);
   var bg=new THREE.SphereGeometry(.13,28,20),p=bg.attributes.position;for(var i=0;i<p.count;i++){var y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.05*Math.sin(a*5+y*22);p.setXYZ(i,p.getX(i)*k,y*1.35+.24,p.getZ(i)*k)}bg.computeVertexNormals();B.add(segna(new THREE.Mesh(bg,new THREE.MeshPhysicalMaterial({color:0xd8537f,roughness:.6,sheen:.5})),'petali'));
   var cp=new THREE.LatheGeometry(new THREE.SplineCurve([[.03,0],[.09,.03],[.128,.12],[.142,.22]].map(function(q){return new THREE.Vector2(q[0],q[1])})).getPoints(16),24);var c2=cp.attributes.position;for(i=0;i<c2.count;i++){var yy=c2.getY(i),an=Math.atan2(c2.getZ(i),c2.getX(i));if(yy>.1)c2.setY(i,yy+(yy-.1)*1.1*Math.cos(an*5))}cp.computeVertexNormals();B.add(segna(new THREE.Mesh(cp,ms),'sepali'));root.add(G)});
 return Promise.resolve({root:root,parti:parti,cam:{th:.5,ph:1.05,dist:5.6,ty:1.6},update:function(t){root.rotation.z=.012*Math.sin(t*1.1);fiore.rotation.x=.30+.015*Math.sin(t*1.7)}})}
