/* © 2026 Prof. T. Pettirosso in volo: corpo scolpito, piumette, ali con remiganti primarie e secondarie e copritrici */
function costruisciUccello(base){return KitModelli.leggi(base+'uccello.bin').then(function(h){
 var s0=9;function r(){s0=(s0*16807)%2147483647;return s0/2147483647}
 var V=function(x,y,z){return new THREE.Vector3(x,y,z)},root=new THREE.Group(),parti={corpo:[],becco:[],ali:[],coda:[],zampe:[]},col=new THREE.Color();
 function segna(m,id){m.userData.part=id;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;parti[id].push(m);return m}
 /* penna lunga 1 lungo +z, larga 1: rachide spostata verso il bordo d'attacco, vessillo curvo */
 function penna(nu,nv,asim,arrot,curva){var P=[],T=[],I=[],i,j;for(i=0;i<=nu;i++){var u=i/nu,w=.5*Math.pow(Math.max(0,Math.min(1,u*7+.12)),.8)*Math.pow(Math.max(0,1-Math.pow(u,arrot)),.55);for(j=0;j<=nv;j++){var v=j/nv*2-1,ww=v<0?w*(1-asim):w*(1+asim);
    P.push(v*ww,-curva*u*u-.16*v*v*w+.03*(1-Math.abs(v))*(1-u),u);T.push(j/nv,u);if(i<nu&&j<nv){var a=i*(nv+1)+j;I.push(a,a+nv+1,a+1,a+1,a+nv+1,a+nv+2)}}}
   var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();return g}
 /* disegno della penna: rachide chiara, barbe oblique */
 var c=document.createElement('canvas');c.width=128;c.height=512;var x=c.getContext('2d');x.fillStyle='#d9d9d9';x.fillRect(0,0,128,512);for(var i=0;i<150;i++)[-1,1].forEach(function(s){var y=i*3.8;x.strokeStyle=r()<.5?'rgba(70,70,70,.40)':'rgba(255,255,255,.42)';x.lineWidth=1.5;x.beginPath();x.moveTo(64,y-34);x.lineTo(64+s*64,y+10);x.stroke()});
 x.fillStyle='rgba(255,248,232,.95)';x.beginPath();x.moveTo(60,0);x.lineTo(68,0);x.lineTo(65,500);x.lineTo(63,500);x.fill();
 var tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.flipY=false;tx.anisotropy=8;
 var mp=new THREE.MeshStandardMaterial({map:tx,side:THREE.DoubleSide,roughness:.62}),gR=penna(18,8,.34,7,.05),gC=penna(8,6,.1,3.2,.10),gP=penna(5,4,0,2.6,.22),M4=new THREE.Matrix4(),q=new THREE.Quaternion();
 /* lista di penne -> un solo oggetto; a origine, d direzione, su normale, L lunghezza, l larghezza, k colore, sp specchio */
 function penne(geo,li,id){var m=new THREE.InstancedMesh(geo,mp,li.length);li.forEach(function(f,i){var z=f.d.clone().normalize(),y=f.su.clone().addScaledVector(z,-f.su.dot(z)).normalize(),X=y.clone().cross(z);
   M4.makeBasis(X.multiplyScalar(f.l),y.multiplyScalar(f.L),z.multiplyScalar(f.L));M4.setPosition(f.a);m.setMatrixAt(i,M4);col.setRGB(f.k[0],f.k[1],f.k[2],THREE.SRGBColorSpace);m.setColorAt(i,col)});return segna(m,id)}
 function tinta(a,v){var k=1-v/2+r()*v;return [Math.min(1,a[0]*k),Math.min(1,a[1]*k),Math.min(1,a[2]*k)]}
 var BR=[.47,.39,.28],BS=[.40,.33,.245],OL=[.53,.45,.32],CH=[.88,.80,.68];
 /* corpo */
 var pc=h.parti[0],b=new THREE.Mesh(KitModelli.geometria(h,pc),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}));root.add(segna(b,'corpo'));
 var pp=h.parti[2],gg=KitModelli.geometria(h,pp),li=[],P=gg.attributes.position,D=pp.dati,VV=gg.attributes.verso;
 for(i=0;i<pp.nv;i++){var n=V(gg.attributes.normal.getX(i),gg.attributes.normal.getY(i),gg.attributes.normal.getZ(i)),d=V(VV.getX(i),VV.getY(i),VV.getZ(i)),L=D.misc[i*4]/255*.25*1.25;d.add(V(r()-.5,r()-.5,r()-.5).multiplyScalar(.22)).addScaledVector(n,.34);
   li.push({a:V(P.getX(i),P.getY(i),P.getZ(i)).addScaledVector(n,-.004),d:d,su:n,L:L,l:L*.78,k:[Math.min(1,D.col[i*3]/255*1.1),Math.min(1,D.col[i*3+1]/255*1.1),Math.min(1,D.col[i*3+2]/255*1.1)]})}
 var pf=penne(gP,li,'corpo');pf.raycast=function(){};root.add(pf);
 root.add(segna(new THREE.Mesh(KitModelli.geometria(h,h.parti[1]),new THREE.MeshPhysicalMaterial({color:0x2b211b,roughness:.38,clearcoat:.4,clearcoatRoughness:.3})),'becco'));
 var me=new THREE.MeshPhysicalMaterial({color:0x120a06,roughness:.08,clearcoat:1});[-1,1].forEach(function(s){var e=new THREE.Mesh(new THREE.SphereGeometry(.052,24,18),me);e.position.set(s*.236,.415,1.045);root.add(e)});
 /* ali: braccio (secondarie) e mano (primarie), snodate alla spalla e al polso */
 var ali=[],ma=new THREE.MeshStandardMaterial({color:0x74603f,roughness:.9}),SU=V(0,1,0);
 [-1,1].forEach(function(s){var A=new THREE.Group(),Mn=new THREE.Group();A.position.set(s*.30,.17,.36);root.add(A);
   var go=V(s*.42,.03,-.16),po=V(s*1.02,.04,.17);Mn.position.copy(po);A.add(Mn);
   function lerp(a,b,t){return a.clone().lerp(b,t)}
   var sec=[],pri=[],cg=[],cm=[],cpr=[],sot=[],sotm=[],i,t;
   for(i=0;i<11;i++){t=i/10;var o=t<.3?lerp(V(s*.05,.0,-.02),go,t/.3):lerp(go,po,(t-.3)/.7);sec.push({a:o.add(V(0,-.012+.0035*i,-.02)),d:V(s*(-.10+.34*t),-.05,-1),su:V(s*-.10,1,0),L:.80+.10*t,l:.225,k:tinta(BS,.10)})}
   for(i=0;i<10;i++){t=i/9;var an=.42+1.02*Math.pow(t,1.05),dl=[.95,1.02,1.10,1.18,1.25,1.30,1.32,1.30,1.21,1.05][i];pri.push({a:V(s*.40*t,.003*i-.006,.03-.05*t),d:V(s*Math.sin(an),-.02,-Math.cos(an)),su:V(s*-.10,1,.05),L:dl,l:.20-.045*t,k:tinta(BS,.08)})}
   for(i=0;i<15;i++){t=i/14;var o2=t<.3?lerp(V(0,.02,.05),go,t/.3):lerp(go,po,(t-.3)/.7);cg.push({a:o2.clone().add(V(0,.035+.002*i,.015)),d:V(s*(-.05+.32*t),-.07,-1),su:V(s*-.12,1,0),L:.43,l:.17,k:tinta(BR,.12)})}
   for(var ro=0;ro<4;ro++)for(i=0;i<18-ro;i++){t=(i+.5*(ro%2))/17;var o3=t<.3?lerp(V(0,.02,.06),go.clone().add(V(0,0,.05)),t/.3):lerp(go.clone().add(V(0,0,.05)),po,(t-.3)/.7);cm.push({a:o3.add(V(0,.055+.012*ro-.02*(ro===3?1:0),.035+.062*ro)),d:V(s*(.0+.30*t),-.16+.0*ro,-1),su:V(0,1,.25*ro/3),L:.235-.022*ro,l:.125,k:tinta(OL,.14)})}
   for(i=0;i<10;i++){t=i/9;var a2=.45+1.0*t;cpr.push({a:V(s*.38*t,.028,.05-.05*t),d:V(s*Math.sin(a2),-.05,-Math.cos(a2)),su:V(0,1,.1),L:.42-.08*t,l:.12,k:tinta(BR,.12)});cpr.push({a:V(s*.36*t,.045,.085-.05*t),d:V(s*Math.sin(a2),-.10,-Math.cos(a2)),su:V(0,1,.2),L:.22,l:.10,k:tinta(OL,.12)})}
   /* sotto l'ala: copritrici chiare */
   for(ro=0;ro<3;ro++)for(i=0;i<16;i++){t=i/15;var o4=t<.3?lerp(V(0,.0,.06),go,t/.3):lerp(go,po,(t-.3)/.7);sot.push({a:o4.clone().add(V(0,-.055-.010*ro,.0+.065*ro)),d:V(s*(.0+.3*t),-.045,-1),su:V(0,-1,0),L:.34-.06*ro,l:.14,k:tinta(CH,.10)})}
   for(i=0;i<9;i++){t=i/8;var a3=.45+1.0*t;sotm.push({a:V(s*.36*t,-.035,.05-.05*t),d:V(s*Math.sin(a3),-.05,-Math.cos(a3)),su:V(0,-1,0),L:.34-.06*t,l:.12,k:tinta(CH,.10)})}
   /* bordo d'attacco: due file che avvolgono il braccio */
   var orlo=[];for(i=0;i<22;i++){t=i/21;var o5=t<.3?lerp(V(s*-.04,0,.05),go.clone().add(V(0,0,.07)),t/.3):lerp(go.clone().add(V(0,0,.07)),po.clone().add(V(0,0,.03)),(t-.3)/.7);[1,-1].forEach(function(q){orlo.push({a:o5.clone().add(V(0,q*.004,.045)),d:V(s*.12,q*.62,-1),su:V(0,q*1,.62),L:.17,l:.105,k:tinta(q>0?OL:CH,.12)})})}
   var orm=[];for(i=0;i<11;i++){t=i/10;[1,-1].forEach(function(q){orm.push({a:V(s*.38*t,q*.004,.065-.055*t),d:V(s*.55,q*.5,-.9),su:V(0,q,.6),L:.15-.04*t,l:.09-.03*t,k:tinta(q>0?OL:CH,.12)})})}
   A.add(penne(gP,orlo,'ali'));Mn.add(penne(gP,orm,'ali'));
   A.add(penne(gR,sec,'ali'),penne(gC,cg,'ali'),penne(gC,cm,'ali'),penne(gC,sot,'ali'));Mn.add(penne(gR,pri,'ali'),penne(gC,cpr,'ali'),penne(gC,sotm,'ali'));
   function osso(a,b,ra,rb,g){var m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,a.clone().lerp(b,.5),b]),10,ra,10,false),ma);m.scale.y=1;g.add(segna(m,'ali'));var e=new THREE.Mesh(new THREE.SphereGeometry(rb,12,10),ma);e.position.copy(b);g.add(segna(e,'ali'))}
   osso(V(-s*.12,-.01,-.02),go.clone().add(V(0,0,.05)),.055,.05,A);osso(go.clone().add(V(0,0,.05)),po,.045,.045,A);osso(V(0,0,0),V(s*.38,.0,-.02),.034,.022,Mn);
   ali.push({A:A,M:Mn,s:s})});
 /* coda: dodici timoniere a ventaglio */
 var T=new THREE.Group(),lt=[],lc=[];T.position.set(0,.10,-.92);for(i=0;i<12;i++){var k=i-5.5,a=k*.062;lt.push({a:V(k*.012,-.004*Math.abs(k),0),d:V(Math.sin(a),-.03,-Math.cos(a)),su:V(-k*.02,1,0),L:.98-.012*Math.abs(k),l:.155,k:tinta(BR,.08)})}
 for(var ro=0;ro<3;ro++)for(i=0;i<9;i++){a=(i-4)*.10;lc.push({a:V((i-4)*.026,.028+.02*ro,.05+.09*ro),d:V(Math.sin(a),-.05,-Math.cos(a)),su:V(-(i-4)*.06,1,0),L:.36,l:.14,k:tinta(OL,.12)});lc.push({a:V((i-4)*.016,-.055-.02*ro,.05+.09*ro),d:V(Math.sin(a)*.6,-.02,-Math.cos(a)),su:V((i-4)*.06,-1,0),L:.40,l:.14,k:tinta(CH,.10)})}
 T.add(penne(gR,lt,'coda'),penne(gC,lc,'coda'));root.add(T);
 /* zampe ripiegate: tarso sottile, tre dita in avanti e una indietro, artigli */
 var mz=new THREE.MeshStandardMaterial({color:0x7a5140,roughness:.55}),mk=new THREE.MeshStandardMaterial({color:0x2a1c15,roughness:.4});
 function tubo(pts,ra,rb,m){var cu=new THREE.CatmullRomCurve3(pts),n=16,g=new THREE.TubeGeometry(cu,n,1,8,false),p=g.attributes.position;for(var i=0;i<=n;i++){var q=cu.getPointAt(i/n),R=(ra+(rb-ra)*i/n)*(1+.07*Math.sin(i*2.6));for(var j=0;j<=8;j++){var e=i*9+j;p.setXYZ(e,q.x+(p.getX(e)-q.x)*R,q.y+(p.getY(e)-q.y)*R,q.z+(p.getZ(e)-q.z)*R)}}g.computeVertexNormals();return new THREE.Mesh(g,m)}
 [-1,1].forEach(function(s){var a=V(s*.17,-.42,-.16),t=V(s*.18,-.56,-.50),f=V(s*.18,-.70,-.24);root.add(segna(tubo([V(s*.17,-.32,.0),a.clone().lerp(t,.5),t],.034,.022,mz),'zampe'));root.add(segna(tubo([t,t.clone().lerp(f,.5),f],.021,.018,mz),'zampe'));
   [[-.42,1],[0,1.15],[.42,1],[3.14,.75]].forEach(function(q){var d=V(Math.sin(q[0]),0,Math.cos(q[0])),L=.17*q[1],p1=f.clone().addScaledVector(d,L*.55).add(V(0,-.015,0)),p2=f.clone().addScaledVector(d,L).add(V(0,-.075,0)),p3=p2.clone().addScaledVector(d,.012).add(V(0,-.055,0));p3.addScaledVector(d,-.03);root.add(segna(tubo([f,p1,p2],.016,.010,mz),'zampe'));root.add(segna(tubo([p2,p2.clone().lerp(p3,.5).addScaledVector(d,.012),p3],.010,.002,mk),'zampe'))})});
 /* battito: scende in fretta con l'ala aperta, risale piu' piano con il polso piegato */
 return {root:root,parti:parti,cam:{th:.75,ph:1.05,dist:6.6,ty:0},update:function(t){var f=(t*.62)%1,g=f<.42?.5*f/.42:.5+.5*(f-.42)/.58,a=Math.cos(g*6.2832),su=Math.max(0,Math.sin((g-.5)*2*Math.PI));if(g<.5)su=0;
   ali.forEach(function(w){w.A.rotation.set(-.10*Math.sin(g*6.2832),w.s*(.10+.10*su),w.s*(.16+.52*a));w.M.rotation.set(0,w.s*.55*su,w.s*(.02+.10*a-.34*su+(g<.5?.16*Math.sin(g*6.2832):0)))});
   T.rotation.x=.06*Math.sin(g*6.2832+.8);root.rotation.x=-.10;root.position.y=-.05*a}}
})}
