/* © 2026 Prof. T. La volpe: corpo scolpito (volpe.bin), pelliccia a strati, occhi, vibrisse, mammelle */
function occhioTex(iride,bordo,pup){var c=document.createElement('canvas');c.width=c.height=256;var x=c.getContext('2d'),g=x.createRadialGradient(128,128,20,128,128,118);
  g.addColorStop(0,iride[0]);g.addColorStop(.6,iride[1]);g.addColorStop(.93,iride[2]);g.addColorStop(1,'#120b06');x.fillStyle=bordo;x.fillRect(0,0,256,256);x.fillStyle=g;x.beginPath();x.arc(128,128,120,0,7);x.fill();
  x.globalAlpha=.25;for(var i=0;i<90;i++){var a=i/90*6.283;x.strokeStyle=i%2?'#fff2c0':'#4a2505';x.lineWidth=1.5;x.beginPath();x.moveTo(128+34*Math.cos(a),128+34*Math.sin(a));x.lineTo(128+112*Math.cos(a+.03),128+112*Math.sin(a+.03));x.stroke()}
  x.globalAlpha=1;x.fillStyle='#050404';x.beginPath();x.ellipse(128,128,pup[0],pup[1],0,0,7);x.fill();
  var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
/* bulbo: sfera con l'iride disegnata sulla calotta che guarda verso +z */
function bulbo(r,tex,k){var g=new THREE.SphereGeometry(r,32,24),p=g.attributes.position,u=g.attributes.uv,f=k||.62;for(var i=0;i<p.count;i++){var z=p.getZ(i);if(z<0)u.setXY(i,0,0);else u.setXY(i,.5+p.getX(i)/r/f*.5,.5+p.getY(i)/r/f*.5)}
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;return new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({map:tex,roughness:.12,clearcoat:1,clearcoatRoughness:.04}))}
function costruisciVolpe(base,leggero){return KitModelli.leggi(base+'volpe.bin').then(function(h){
  var root=new THREE.Group(),U=KitModelli.moto(h),parti={pelo:[],orecchie:[],mammelle:[],vibrisse:[]},dep=KitModelli.profondita(U);
  function segna(m,id){m.userData.part=id;parti[id].push(m);return m}
  h.parti.forEach(function(p){if(p.nome==='naso')return;var g=KitModelli.geometria(h,p),b=new THREE.Mesh(g,KitModelli.pelle(U));b.castShadow=b.receiveShadow=true;b.customDepthMaterial=dep;b.frustumCulled=false;root.add(segna(b,p.nome));
    var f=KitModelli.pelo(g,U,{strati:leggero?13:22});f.receiveShadow=true;f.raycast=function(){};root.add(segna(f,p.nome))});
  /* pezzi rigidi della testa: seguono la testa quando si gira */
  var perno=new THREE.Group(),te=new THREE.Group();perno.position.fromArray(h.meta.pivot);root.add(perno);var fisso=new THREE.Group();fisso.position.copy(perno.position).negate();perno.add(fisso);
  te.position.fromArray(h.meta.testa);te.rotation.x=h.meta.inclina;fisso.add(te);
  var nz=h.parti.filter(function(p){return p.nome==='naso'})[0],nm=new THREE.Mesh(KitModelli.geometria(h,nz),new THREE.MeshPhysicalMaterial({color:0x16120f,roughness:.42,clearcoat:.5,clearcoatRoughness:.35}));nm.castShadow=true;fisso.add(nm);
  var tx=occhioTex(['#e0a63a','#b86e18','#5a2e08'],'#0c0806',[24,56]);
  [-1,1].forEach(function(s){var e=bulbo(.045,tx,.92);e.position.set(s*.120,.043,.176);e.rotation.order='YXZ';e.rotation.y=s*.55;e.rotation.x=-.02;te.add(e)});
  /* vibrisse */
  var vm=new THREE.MeshStandardMaterial({color:0x241a14,roughness:.6});
  [-1,1].forEach(function(s){for(var i=0;i<9;i++){var r=i%3,c=Math.floor(i/3),a=new THREE.Vector3(s*(.050+.008*c),-.058-.013*r,.455-.032*c),L=.26-.03*r+.03*c,
    b=a.clone().add(new THREE.Vector3(s*L*.62,.03-.035*r,-.02-.05*c)),d=a.clone().add(new THREE.Vector3(s*L,-.02-.06*r,-.10-.06*c));
    var w=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,b,d]),10,.0017,4,false);te.add(segna(new THREE.Mesh(w,vm),'vibrisse'))}});
  /* mammelle: quattro paia lungo il ventre */
  var mm=new THREE.MeshStandardMaterial({color:0xd98a86,roughness:.6});
  [[.42,.075],[.10,.085],[-.22,.09],[-.52,.095]].forEach(function(q,i){[-1,1].forEach(function(s){var y=[.845,.895,.93,.955][i];
    var g=new THREE.Mesh(new THREE.SphereGeometry(.042,18,12),mm);g.scale.set(1,.55,1);g.position.set(s*q[1],y+.012,q[0]);root.add(segna(g,'mammelle'));
    var c=new THREE.Mesh(new THREE.SphereGeometry(.0145,12,10),mm);c.scale.y=1.6;c.position.set(s*q[1],y-.018,q[0]);root.add(segna(c,'mammelle'))})});
  return {root:root,parti:parti,cam:{th:.85,ph:1.28,dist:5.9,ty:1.05},
    update:function(t){U.uT.value=t;U.uCoda.value=.16*Math.sin(t*.9);var a=.22*Math.sin(t*.37)+.10*Math.sin(t*.83),b=.05*Math.sin(t*.51);U.uTesta.value.set(a,b);
      perno.rotation.order='XYZ';perno.rotation.set(b,a,0)}}
 })}
