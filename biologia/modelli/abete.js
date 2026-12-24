/* © 2026 Prof. T. Abete rosso: tronco con corteccia, rami con aghi veri, pigne pendenti a squame, semi alati */
function costruisciAbete(base,leggero){
 var s0=21;function r(){s0=(s0*16807)%2147483647;return s0/2147483647}
 var V=function(x,y,z){return new THREE.Vector3(x,y,z)},uT={value:0};
 /* raccoglitore: accumula triangoli con normali e colori in un'unica geometria */
 function Racc(){this.p=[];this.n=[];this.c=[];this.i=[]}
 Racc.prototype.v=function(p,n,c){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.c.push(c[0],c[1],c[2]);return this.p.length/3-1};
 Racc.prototype.geo=function(){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g};
 function tubo(R,pts,ra,rb,lati,c){var prev=null;for(var k=0;k<pts.length;k++){var t=(pts[Math.min(k+1,pts.length-1)].clone().sub(pts[Math.max(k-1,0)])).normalize(),u=V(0,1,0).cross(t);if(u.length()<.01)u=V(1,0,0);u.normalize();var w=t.clone().cross(u),rr=ra+(rb-ra)*k/(pts.length-1),ring=[];
   for(var j=0;j<lati;j++){var a=j/lati*6.283,n=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w,Math.sin(a));ring.push(R.v(pts[k].clone().addScaledVector(n,rr),n,c))}
   if(prev)for(j=0;j<lati;j++){var j2=(j+1)%lati;R.i.push(prev[j],ring[j2],ring[j],prev[j],prev[j2],ring[j2])}prev=ring}}
 /* un ago: lamina sottile a punta */
 function ago(R,p,dir,len,lar,c1,c2){var side=dir.clone().cross(V(0,1,0));if(side.length()<.05)side=V(1,0,0);side.normalize().multiplyScalar(lar);var n=V(0,1,0).multiplyScalar(.75).addScaledVector(dir,.45).normalize();
   var a=R.v(p.clone().sub(side),n,c1),b=R.v(p.clone().add(side),n,c1),m=p.clone().addScaledVector(dir,len*.6),d=R.v(m.clone().add(side),n,c2),e=R.v(m.clone().sub(side),n,c2),f=R.v(p.clone().addScaledVector(dir,len),n,c2);R.i.push(a,b,d,a,d,e,e,d,f)}
 function rametto(R,p0,dir,len,rag,tip,dens){ /* asse sottile vestito di aghi */
   var pts=[],n=5;for(var k=0;k<=n;k++){var q=k/n;pts.push(p0.clone().addScaledVector(dir,len*q).add(V(0,-.10*len*q*q,0)))}
   tubo(R,pts,rag,rag*.4,4,[.16,.085,.04]);var N=Math.round(len*dens*(leggero?.55:1)),t=dir.clone(),u=t.clone().cross(V(0,1,0)).normalize(),w=u.clone().cross(t);
   for(var i=0;i<N;i++){var f=(i+r()*.6)/N,x=Math.min(.999,f)*n,a=Math.floor(x),p=pts[a].clone().lerp(pts[a+1],x-a),an=(-.35+1.7*r())*Math.PI, /* pochi aghi sotto */
     o=u.clone().multiplyScalar(Math.cos(an)).addScaledVector(w,Math.sin(an)),d=o.multiplyScalar(.85).addScaledVector(t,.75).normalize(),g=.72+.5*r(),y=f>.78?(f-.78)/.22*tip:0;
     ago(R,p,d,.066+.028*r(),leggero?.0095:.0068,[.010*g,.036*g,.020*g],[(.026+.085*y)*g,(.088+.135*y)*g,(.040+.012*y)*g])}}
 function ramo(L){ /* ramo lungo L verso +x, con rametti ai lati */
   var R=new Racc(),pts=[],n=9,k;for(k=0;k<=n;k++){var q=k/n;pts.push(V(L*q,L*(-.30*q+.24*q*q*q),0))}tubo(R,pts,.012+.014*L,.004,5,[.13,.075,.045]);
   var passo=.094,M=Math.floor(L*.86/passo);for(k=0;k<M;k++){var f=.14+.86*k/M,x=f*n,a=Math.min(n-1,Math.floor(x)),p=pts[a].clone().lerp(pts[a+1],x-a),s=k%2?1:-1,len=(.12+.36*L*Math.sin(Math.PI*Math.pow(1-f,.75)*.9))*(.8+.35*r());
     rametto(R,p,V(.72,-.12-.12*r(),s*.8).normalize(),len,.0042,1,58);if(len>.26){var pp=p.clone().addScaledVector(V(.72,-.15,s*.8).normalize(),len*.4);rametto(R,pp,V(1,-.16,s*.12).normalize(),len*.5,.003,1,54);rametto(R,pp,V(.15,-.2,s).normalize(),len*.45,.003,1,54)}}
   rametto(R,pts[n-2],pts[n].clone().sub(pts[n-2]).normalize(),L*.24+.08,.004,1,100);return R.geo()}
 var root=new THREE.Group(),crown=new THREE.Group(),parti={chioma:[],tronco:[],coni:[],semi:[]};root.add(crown);
 function segna(m,id){m.userData.part=id;parti[id].push(m);return m}
 var H=5.3;
 /* tronco: corteccia a placche, piu' largo alla base */
 var tg=new THREE.CylinderGeometry(.02,.235,H,26,90),p=tg.attributes.position,col=[],i;for(i=0;i<p.count;i++){var y=p.getY(i)+H/2,a=Math.atan2(p.getZ(i),p.getX(i)),b=Math.sin(a*9+2.1*Math.sin(y*5))*Math.sin(y*17+3*Math.sin(a*4)),e=.010*b+.09*Math.exp(-y*5)*(1+.5*Math.sin(a*5)),q=Math.hypot(p.getX(i),p.getZ(i))||1e-6,k=(q+e*Math.min(1,q*8))/q;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);var g=.75+.35*b;col.push(.19*g,.105*g,.065*g)}
 tg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));tg.computeVertexNormals();var tr=new THREE.Mesh(tg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));tr.position.y=H/2;crown.add(segna(tr,'tronco'));
 /* rami: cinque lunghezze, disposti a palchi */
 var Ls=[1.62,1.22,.86,.52,.27],gs=Ls.map(ramo),li=Ls.map(function(){return []}),o=new THREE.Object3D(),punte=[],yy=1.0,liv=0;
 while(yy<H-.05){var f=(yy-.85)/(H-.85),Lv=1.72*Math.pow(1-f,.86)+.10,num=f>.92?6:f>.42?9:7;for(i=0;i<num;i++){var an=i/num*6.283+liv*1.13+(r()-.5)*.35,L=Lv*(.84+.26*r()),z=0;while(z<4&&Ls[z]>L*1.12)z++;
    var inc=-.10+.75*Math.pow(f,2.2)+(r()-.5)*.12,sc=L/Ls[z],y0=yy+(r()-.5)*.09;o.position.set(0,y0,0);o.rotation.set(0,-an,inc,'YXZ');o.scale.set(sc,sc,sc);o.updateMatrix();li[z].push({m:o.matrix.clone(),k:.78+.4*r()});
    if(f>.34&&f<.88&&L>.4)punte.push(V(L*.90,L*(-.30*.9+.24*.73),0).applyEuler(o.rotation).add(V(0,y0,0)))}
   yy+=.235-.12*f;liv++}
 function vento(m){m.onBeforeCompile=function(s){s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;\n#ifdef USE_INSTANCING\ntransformed.y+=sin(uT*1.4+instanceMatrix[3].y*4.+instanceMatrix[0].x*3.)*.022*position.x*position.x;\n#endif')};return m}
 var am=vento(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide})),cc=new THREE.Color();
 gs.forEach(function(g,z){var m=new THREE.InstancedMesh(g,am,li[z].length);li[z].forEach(function(q,j){m.setMatrixAt(j,q.m);m.setColorAt(j,cc.setRGB(q.k,q.k,q.k*.95))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;crown.add(segna(m,'chioma'))});
 /* pigna: squame a spirale (angolo aureo), pende dalla punta dei rami */
 var P=new Racc(),NS=78;for(i=0;i<NS;i++){var t=(i+.5)/NS,A=i*2.39996,rr=.062*Math.pow(Math.sin(Math.PI*Math.min(1,.10+.88*t)),.65),out=V(Math.cos(A),0,Math.sin(A)),tan=V(-Math.sin(A),0,Math.cos(A)),c0=out.clone().multiplyScalar(rr*.45).add(V(0,-t*.40,0)),ap=.55+.35*Math.sin(Math.PI*t),
    d=V(0,-1,0).multiplyScalar(.055).addScaledVector(out,.034*ap+.012),nn=out.clone().multiplyScalar(.9).add(V(0,.4,0)).normalize(),g=.8+.35*r(),ca=[.09*g,.036*g,.014*g],cb=[.33*g,.145*g,.05*g],
    q0=P.v(c0,nn,ca),L1=[];for(var j=0;j<=6;j++){var w=(j/6-.5)*2,ed=Math.sqrt(1-Math.pow(Math.abs(w),2.6)*.75);L1.push(P.v(c0.clone().addScaledVector(d,ed).addScaledVector(tan,w*.030*(.6+.6*Math.sin(Math.PI*Math.min(1,.2+t*.8)))),nn.clone().addScaledVector(tan,w*.6).normalize(),cb))}
    for(j=0;j<6;j++)P.i.push(q0,L1[j],L1[j+1])}
 var core=new THREE.SphereGeometry(1,12,10);core.scale(.034,.185,.034);core.translate(0,-.19,0);
 var pg=P.geo(),pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,side:THREE.DoubleSide}),NC=Math.min(22,punte.length),con=new THREE.InstancedMesh(pg,pm,NC),cor=new THREE.InstancedMesh(core,new THREE.MeshStandardMaterial({color:0x4a2814,roughness:.8}),NC),anc=[1,3,0];
 for(i=0;i<NC;i++){var h=punte[Math.floor((i+.5)*punte.length/NC)];o.position.copy(h);o.rotation.set((r()-.5)*.25,r()*6,(r()-.5)*.25);var sz=.9+.3*r();o.scale.set(sz,sz,sz);o.updateMatrix();con.setMatrixAt(i,o.matrix);cor.setMatrixAt(i,o.matrix)}
 [con,cor].forEach(function(m){m.castShadow=true;m.frustumCulled=false;crown.add(segna(m,'coni'))});
 /* semi alati (ingranditi): scendono ruotando */
 var ws=new THREE.Shape();ws.moveTo(0,-.012);ws.bezierCurveTo(.05,-.045,.16,-.052,.185,-.012);ws.bezierCurveTo(.19,.022,.10,.030,0,.014);var wg=new THREE.ShapeGeometry(ws,10);wg.rotateX(-Math.PI/2);var wp=wg.attributes.position;for(i=0;i<wp.count;i++)wp.setY(i,.10*wp.getX(i)*wp.getX(i)*8*.12);wg.computeVertexNormals();
 var wm=new THREE.MeshPhysicalMaterial({color:0xd9a767,roughness:.45,side:THREE.DoubleSide,transparent:true,opacity:.88}),sm=new THREE.MeshStandardMaterial({color:0x3b2110,roughness:.5}),semi=[];
 for(i=0;i<16;i++){var G=new THREE.Group(),sd=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),sm);sd.scale.set(.034,.012,.018);G.add(segna(sd,'semi'));G.add(segna(new THREE.Mesh(wg,wm),'semi'));sd.castShadow=true;root.add(G);var a3=r()*6.283,r3=1.5+r()*.9;semi.push({g:G,x:Math.cos(a3)*r3,z:Math.sin(a3)*r3,ph:r(),sp:.07+r()*.05})}
 return Promise.resolve({root:root,parti:parti,cam:{th:.5,ph:1.36,dist:9.4,ty:2.65},update:function(t){uT.value=t;crown.rotation.z=.006*Math.sin(t*.9);
   semi.forEach(function(s){var f=(t*s.sp+s.ph)%1;s.g.position.set(s.x+Math.sin(f*7+s.ph*6)*.3,3.5-f*3.48,s.z+Math.cos(f*6+s.ph*3)*.2);s.g.rotation.set(.35*Math.sin(f*12),t*6+s.ph*6,.35)})}})}
