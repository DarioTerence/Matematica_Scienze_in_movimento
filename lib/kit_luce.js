/* © 2026 Prof. T. Kit luce comune per le scene 3D con Three.js r187 (lib/three/three_r187.min.js).
   Uso: var kit=KitLuce(R,scene,{...}); poi kit.ombre(gruppo) dopo aver costruito la scena. */
(function(){
 window.KitLuce=function(R,scene,o){
  o=o||{};
  /* resa dei colori: tone mapping neutro (non sbiadisce i rosa della pelle) */
  R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=o.esposizione||1;
  /* luce d'ambiente morbida da uno studio virtuale, senza file da scaricare */
  /* si calcola una volta sola per ogni renderer: le pagine con più scene la condividono */
  /* mappa dei riflessi da 128 punti per lato invece di 256: metà del calcolo all'apertura, differenza invisibile
     sui nostri materiali (provata il 24 dic 2026). Con un'altra versione di Three.js _setSize può non esistere: resta 256 */
  if(!R.userAmbiente){var pm=new THREE.PMREMGenerator(R);if(pm._setSize)pm._setSize=function(){this._cubeSize=128;};
   R.userAmbiente=pm.fromScene(new THREE.RoomEnvironment(),0.04).texture;pm.dispose();}
  scene.environment=R.userAmbiente;
  scene.environmentIntensity=o.ambiente==null?.55:o.ambiente;
  /* luci principali (in r187 le intensita sono in unita fisiche, circa pi greco volte quelle di r128) */
  var hemi=new THREE.HemisphereLight(0xffffff,0xd9c9c0,(o.hemi==null?.45:o.hemi)*Math.PI);scene.add(hemi);
  var k=new THREE.DirectionalLight(0xffffff,(o.key==null?.9:o.key)*Math.PI);k.position.set(-4,7,6);scene.add(k);
  var f=new THREE.DirectionalLight(0xfff0e8,(o.fill==null?.3:o.fill)*Math.PI);f.position.set(6,2,-3);scene.add(f);
  /* ombra morbida dalla luce principale */
  if(o.ombre!==false){
   R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
   k.castShadow=true;k.shadow.mapSize.set(o.mappa||2048,o.mappa||2048);k.shadow.radius=o.raggioOmbra||5;k.shadow.bias=-0.0006;k.shadow.normalBias=0.02;
   var c=k.shadow.camera;c.left=-4;c.right=4;c.top=4;c.bottom=-4;c.near=1;c.far=22;
  }
  return {
   key:k,
   ombre:function(g){g.traverse(function(m){if(m.isMesh&&!m.userData.senzaOmbra){m.castShadow=true;m.receiveShadow=true;}});}
  };
 };
})();
