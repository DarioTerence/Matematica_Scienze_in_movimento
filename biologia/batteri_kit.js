/* © 2026 Prof. T. Forme di batteri e virus per la pagina Batteri e virus (Three.js r187, usa cellula_kit.js).
   Ogni funzione restituisce una geometria; colori e trasparenze restano nella pagina. */
(function(){
'use strict';
var PI=Math.PI,CK=CellulaKit,mem={};
function V(x,y,z){return new THREE.Vector3(x,y,z);}
function una(k,f){return mem[k]||(mem[k]=f());}
function geo(P,I){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;}

/* colonnina a lobi lungo y: prof è un elenco di [quota, raggio, profondità dei lobi]; n lobi (tre per l'emoagglutinina, quattro per la neuraminidasi) */
function lobi(prof,n,seg){
 var P=[],I=[],i,j;
 prof.forEach(function(q){for(j=0;j<=seg;j++){var a=j/seg*2*PI,r=q[1]*(1-q[2]+q[2]*Math.abs(Math.cos(a*n/2))*1.3);P.push(r*Math.cos(a),q[0],r*Math.sin(a));}});
 for(i=0;i<prof.length-1;i++)for(j=0;j<seg;j++){var a=i*(seg+1)+j,b=a+seg+1;I.push(a,b,a+1,b,b+1,a+1);}
 return geo(P,I);}
function spicolaHA(fine){return una('ha'+fine,function(){return lobi([[0,.026,0],[.09,.03,.1],[.12,.045,.25],[.155,.068,.35],[.2,.072,.38],[.232,.052,.35],[.245,.004,0]],3,fine?18:9);});}
function spicolaNA(fine){return una('na'+fine,function(){return lobi([[0,.013,0],[.14,.013,0],[.15,.055,.3],[.172,.08,.4],[.2,.074,.4],[.213,.004,0]],4,fine?24:12);});}

/* testa del batteriofago: icosaedro allungato (k in altezza) coperto di capsomeri, le perline di proteine.
   m capsomeri per lato, s suddivisioni per capsomero */
function testa(r,k,m,s){return una(['t',r,k,m,s].join(),function(){
 var ic=new THREE.IcosahedronGeometry(r,0),p=ic.attributes.position,li=[],f,i,j,n=m*s;
 for(f=0;f<p.count;f+=3){
  var A=V(p.getX(f),p.getY(f)*k,p.getZ(f)),B=V(p.getX(f+1),p.getY(f+1)*k,p.getZ(f+1)),C=V(p.getX(f+2),p.getY(f+2)*k,p.getZ(f+2));
  var N=B.clone().sub(A).cross(C.clone().sub(A)).normalize(),P=[],I=[],ix=function(a,b){return a*(n+1)-a*(a-1)/2+b;};
  for(i=0;i<=n;i++)for(j=0;j<=n-i;j++){
   var u=i/s,v=j/s,w=m-u-v,a=Math.round(u),b=Math.round(v),c=Math.round(w),du=Math.abs(a-u),dv=Math.abs(b-v),dw=Math.abs(c-w);
   if(du>dv&&du>dw)a=m-b-c;else if(dv>dw)b=m-a-c;else c=m-a-b;
   /* distanza dal capsomero più vicino, in unità del passo della rete */
   var x=u-a,y=v-b,d=Math.sqrt(x*x+y*y+x*y),h=Math.sqrt(Math.max(0,1-Math.pow(d/.52,2)))*r*.075,q=A.clone().multiplyScalar(w/m).addScaledVector(B,u/m).addScaledVector(C,v/m).addScaledVector(N,h);
   P.push(q.x,q.y,q.z);}
  for(i=0;i<n;i++)for(j=0;j<n-i;j++){I.push(ix(i,j),ix(i+1,j),ix(i,j+1));if(j<n-i-1)I.push(ix(i+1,j),ix(i+1,j+1),ix(i,j+1));}
  li.push(geo(P,I));}
 return CK.unisci(li);});}

/* guaina della coda: anelli di sei proteine, ruotati l'uno sull'altro a formare un'elica. Dall'origine verso il basso */
function guaina(r,L,na,seg){return una(['g',r,L,na,seg].join(),function(){
 var li=[],i,j,h=L/na,b=new THREE.SphereGeometry(1,seg,Math.max(4,seg-2));
 for(i=0;i<na;i++)for(j=0;j<6;j++){var a=j*PI/3+i*.3,g=b.clone();g.scale(r*.62,h*.66,r*.42);g.rotateZ(.4);g.rotateY(a);g.translate(Math.sin(a)*r*.68,-h*(i+.5),Math.cos(a)*r*.68);li.push(g);}
 return CK.unisci(li);});}

/* piastra di base: due esagoni, sei proteine agli angoli, sei punte */
function piastra(r){return una('p'+r,function(){
 var li=[],i,g=new THREE.CylinderGeometry(r*.72,r*.98,r*.2,6);g.translate(0,r*.05,0);li.push(g.toNonIndexed());li[0].computeVertexNormals();
 g=new THREE.CylinderGeometry(r*.5,r*.7,r*.18,6);g.translate(0,r*.22,0);g=g.toNonIndexed();g.computeVertexNormals();li.push(g);
 for(i=0;i<6;i++){var a=i*PI/3+PI/6,x=Math.cos(a),z=Math.sin(a);g=new THREE.SphereGeometry(r*.19,12,9);g.translate(x*r*.82,0,z*r*.82);li.push(g);
  g=new THREE.ConeGeometry(r*.09,r*.36,8);g.rotateX(PI);g.translate(x*r*.74,-r*.24,z*r*.74);li.push(g);}
 return CK.unisci(li);});}

/* sei fibre lunghe con il ginocchio e il piedino. a attacco, g ginocchio, p piede, come [distanza dall'asse, quota] */
function fibre(a,g,p,r,seg){return una(['f',a,g,p,r].join(),function(){
 var li=[],i;
 function tr(A,B,ra,rb){var c=new THREE.CylinderGeometry(rb,ra,A.distanceTo(B),seg,8,true),q=c.attributes.position,k,L=A.distanceTo(B);
  for(k=0;k<q.count;k++){var w=1+.16*Math.sin(q.getY(k)/L*28);q.setX(k,q.getX(k)*w);q.setZ(k,q.getZ(k)*w);}
  c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize()));c.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);li.push(c);}
 for(i=0;i<6;i++){var c=Math.cos(i*PI/3),s=Math.sin(i*PI/3),A=V(a[0]*c,a[1],a[0]*s),G=V(g[0]*c,g[1],g[0]*s),F=V(p[0]*c,p[1],p[0]*s);
  tr(A,G,r,r*.95);tr(G,F,r*.95,r*.7);
  [[G,1.55],[F,1.35],[A,1.5]].forEach(function(q){var b=new THREE.SphereGeometry(r*q[1],seg+2,seg);b.translate(q[0].x,q[0].y,q[0].z);li.push(b);});}
 return CK.unisci(li);});}

/* DNA superavvolto: segue la curva cu e le gira intorno come un filo del telefono */
function avvolto(cu,giri,amp,r,n,seg,chiusa){
 var P=[],i,N=giri*7,U=V(.31,.72,.62),t=V(0,0,0),a=V(0,0,0),b=V(0,0,0);
 for(i=0;i<(chiusa?N:N+1);i++){var u=i/N;cu.getTangent(u,t);a.crossVectors(t,U).normalize();b.crossVectors(t,a);var f=u*giri*2*PI;P.push(cu.getPoint(u).addScaledVector(a,amp*Math.cos(f)).addScaledVector(b,amp*Math.sin(f)));}
 return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,!!chiusa),n,r,seg||6,!!chiusa);}

/* filamento che si assottiglia (flagello, pili): curva, raggio alla base e in punta */
function filo(cu,ra,rb,n,seg){
 var g=new THREE.TubeGeometry(cu,n,1,seg,false),p=g.attributes.position,q=V(0,0,0),c=V(0,0,0),i,j;
 for(i=0;i<=n;i++){cu.getPointAt(i/n,c);var r=(ra+(rb-ra)*i/n)*(i===n?.05:1);for(j=0;j<=seg;j++){var k=i*(seg+1)+j;q.fromBufferAttribute(p,k).sub(c).multiplyScalar(r).add(c);p.setXYZ(k,q.x,q.y,q.z);}}
 return g;}

/* divide una superficie in frammenti dai bordi irregolari. Ogni frammento conserva le coordinate della trama (uv)
   e la posizione di partenza (rif), così all'inizio dello scoppio la superficie è identica a quella intera */
function frammenti(g,n,rr){
 var p=g.attributes.position,no=g.attributes.normal,uv=g.attributes.uv,ix=g.index,S=[],T=[],i,k,j;
 for(i=0;i<n;i++){k=ix.getX(Math.floor(rr()*ix.count));S.push([p.getX(k),p.getY(k),p.getZ(k)]);T.push([]);}
 for(i=0;i<ix.count;i+=3){var x=0,y=0,z=0;for(j=0;j<3;j++){k=ix.getX(i+j);x+=p.getX(k)/3;y+=p.getY(k)/3;z+=p.getZ(k)/3;}
  var wx=x+.11*Math.sin(y*9+z*5)+.05*Math.sin(z*23+y*17),wy=y+.11*Math.sin(z*8+x*6)+.05*Math.sin(x*21+z*19),wz=z+.11*Math.sin(x*7+y*8)+.05*Math.sin(y*25+x*13),m=1e9,b=0;
  for(j=0;j<n;j++){var s=S[j],d=(s[0]-wx)*(s[0]-wx)+(s[1]-wy)*(s[1]-wy)+(s[2]-wz)*(s[2]-wz);if(d<m){m=d;b=j;}}
  T[b].push(ix.getX(i),ix.getX(i+1),ix.getX(i+2));}
 return T.filter(function(t){return t.length>5;}).map(function(t){
  var P=[],N=[],U=[],I=[],M={},c=V(0,0,0);
  t.forEach(function(k){if(M[k]==null){M[k]=P.length/3;P.push(p.getX(k),p.getY(k),p.getZ(k));N.push(no.getX(k),no.getY(k),no.getZ(k));U.push(uv.getX(k),uv.getY(k));}I.push(M[k]);});
  for(var i=0;i<P.length;i+=3){c.x+=P[i];c.y+=P[i+1];c.z+=P[i+2];}c.multiplyScalar(3/P.length);
  var o=new THREE.BufferGeometry(),R=new Float32Array(P);for(i=0;i<P.length;i+=3){P[i]-=c.x;P[i+1]-=c.y;P[i+2]-=c.z;}
  o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));o.setAttribute('rif',new THREE.BufferAttribute(R,3));o.setIndex(I);
  return {g:o,c:c};});}

/* mitocondrio visto da fuori: fagiolo con leggere strozzature */
function mito(r,l){return una(['m',r,l].join(),function(){
 var g=new THREE.CapsuleGeometry(r,l,10,20,14),p=g.attributes.position,i;
 for(i=0;i<p.count;i++){var y=p.getY(i),k=1+.05*Math.sin(y*PI*2/r*.9);p.setXYZ(i,p.getX(i)*k+.35*y*y/(l+r),y,p.getZ(i)*k);}
 g.computeVertexNormals();return g;});}

/* prisma con gli spigoli morbidi e le facce un poco gonfie, come una cellula vegetale turgida */
function prismaMorbido(pts,h,gonfia){
 var c=new THREE.CatmullRomCurve3([].concat.apply([],pts.map(function(q,i){var n=pts[(i+1)%pts.length],o=[];[.07,.29,.5,.71,.93].forEach(function(t){var x=q[0]+(n[0]-q[0])*t,y=q[1]+(n[1]-q[1])*t,k=1+gonfia*Math.sin(t*PI);o.push(V(x*k,0,-y*k));});return o;})),true,'catmullrom',.5);
 var na=132,B=c.getSpacedPoints(na),P=[],I=[],i,j,R=[],b=1.5;
 /* righe: dal centro del fondo al centro del coperchio */
 for(i=0;i<=4;i++)R.push([.02+.905*i/4,0]);
 for(i=1;i<=7;i++){var a=i/7*PI/2;R.push([1-.075*(1-Math.sin(a)),b*(1-Math.cos(a))]);}
 for(i=1;i<12;i++){var t=i/12;R.push([1+.035*Math.sin(PI*t),b+(h-2*b)*t]);}
 for(i=0;i<=7;i++){a=i/7*PI/2;R.push([1-.075*(1-Math.cos(a)),h-b+b*Math.sin(a)]);}
 for(i=1;i<=8;i++){t=i/8;R.push([.925*(1-t)+.004*t,h+.55*Math.sin(t*PI/2)]);}
 R.forEach(function(q){for(j=0;j<=na;j++)P.push(B[j].x*q[0],q[1],B[j].z*q[0]);});
 for(i=0;i<R.length-1;i++)for(j=0;j<na;j++){a=i*(na+1)+j;var d=a+na+1;I.push(a,a+1,d,d,a+1,d+1);}
 var g=geo(P,I),n=g.attributes.normal;for(i=0;i<R.length;i++){var k=i*(na+1),l=k+na,v=V(n.getX(k)+n.getX(l),n.getY(k)+n.getY(l),n.getZ(k)+n.getZ(l)).normalize();n.setXYZ(k,v.x,v.y,v.z);n.setXYZ(l,v.x,v.y,v.z);}
 return g;}

window.BatteriKit={spicolaHA:spicolaHA,spicolaNA:spicolaNA,testa:testa,guaina:guaina,piastra:piastra,fibre:fibre,avvolto:avvolto,filo:filo,frammenti:frammenti,mito:mito,prismaMorbido:prismaMorbido};
})();
