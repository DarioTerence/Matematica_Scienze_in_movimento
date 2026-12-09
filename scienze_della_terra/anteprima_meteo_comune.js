/* © 2026 Prof. T. ANTEPRIMA (solo ramo meteo-stazione, non per main).
   Dati della settimana tipo, grafici sincronizzati, barra del tempo.
   La pagina definisce window.SCENA = {init(stage), draw(s)} dove s e lo stato dell'ora corrente. */
(function(){
var $=function(id){return document.getElementById(id);};
var ORE=168, T_GIORNO=8;                         /* secondi di animazione per ogni giorno */
var GIORNI=['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'];
var BREVI=['Lun','Mar','Mer','Gio','Ven','Sab','Dom'];
/* minime e massime indicative (°C) */
var TMIN=[-2,-3,0,3,4,2,-1], TMAX=[8,9,7,6,6,9,8], TMAX_PRIMA=7, TMIN_DOPO=-1;
function interp(A,h){            /* A = [[ora,valore],...], interpolazione morbida */
 if(h<=A[0][0])return A[0][1];
 for(var i=1;i<A.length;i++){if(h<=A[i][0]){var a=A[i-1],b=A[i],u=(h-a[0])/(b[0]-a[0]);u=(1-Math.cos(Math.PI*u))/2;return a[1]+(b[1]-a[1])*u;}}
 return A[A.length-1][1];}
var PRESS=[[0,1030],[24,1030],[48,1029],[60,1027],[72,1024],[84,1018],[92,1014],[100,1007],[108,1002],[112,1001],[118,1003],[132,1010],[144,1015],[156,1019],[168,1022]];
var NUBI=[[0,.05],[30,.05],[50,.1],[58,.35],[70,.6],[80,.85],[90,1],[114,1],[122,.8],[128,.6],[134,.4],[144,.3],[156,.1],[168,0]];
var RUGIADA=[[0,-3],[24,-4],[48,-4],[60,-2],[72,0],[84,2],[96,4],[108,4.5],[120,4],[132,1],[144,0],[156,-2],[168,-2]];   /* punto di rugiada, per l'umidita */
var PIOGGIA=new Array(ORE).fill(0);              /* mm in ciascuna ora */
[[91,.3],[92,.6],[93,.8],[94,1],[95,1.3],[96,1.4],[97,1.5],[98,1.6],[99,1.5],[100,1.3],[101,1.2],[102,1],[103,.9],[104,.8],[105,.7],[106,.6],[107,.5],[108,.4],[109,.3],[110,.2],[111,.1]].forEach(function(p){PIOGGIA[p[0]]=p[1];});
var CUM=[0];for(var i=0;i<ORE;i++)CUM.push(CUM[i]+PIOGGIA[i]);
function temp(h){
 var d=Math.min(6,Math.floor(h/24)),x=h-24*d,u;
 if(x<8){var prima=d>0?TMAX[d-1]:TMAX_PRIMA;u=Math.pow((x+10)/18,.7);return TMIN[d]+(prima-TMIN[d])*(1+Math.cos(Math.PI*u))/2;}
 if(x<14){u=(x-8)/6;return TMIN[d]+(TMAX[d]-TMIN[d])*(1-Math.cos(Math.PI*u))/2;}
 var dopo=d<6?TMIN[d+1]:TMIN_DOPO;u=Math.pow((x-14)/18,.7);return dopo+(TMAX[d]-dopo)*(1+Math.cos(Math.PI*u))/2;}
function inversione(h){          /* da 0 (giorno) a 1 (notte serena e calma, aria fredda in basso) */
 var x=((h%24)+24)%24,s=(x+7)%24;
 return s<6?s/6:(s<15?1:Math.max(0,1-(s-15)/3));}
function stato(h){
 h=Math.max(0,Math.min(ORE,h));
 var d=Math.min(6,Math.floor(h/24)),x=h-24*d,c=interp(NUBI,h),T=temp(h),i=Math.min(ORE-1,Math.floor(h));
 var piove=PIOGGIA[i]>0?PIOGGIA[i]:0;
 var U=Math.max(30,Math.min(100,100-5*(T-interp(RUGIADA,h))));if(piove)U=Math.max(U,96);
 var sole=Math.sin(Math.PI*(x-8)/8.7);           /* alba circa alle 8, tramonto circa alle 16:40 */
 var nebbia=(d===0&&x>5&&x<11)?Math.sin(Math.PI*(x-5)/6):0;
 var brina=(1-c)*Math.max(0,Math.min(1,(-T+0.5)/2))*(x<11?1:0);
 return {h:h,d:d,ora:x,T:T,Tc:T+(1-c)*5*inversione(h)-1,P:interp(PRESS,h),U:U,R:piove,cum:CUM[i]+piove*(h-i),
  nubi:c,sole:sole,nebbia:nebbia,brina:brina};}
var SERIE={T:[],Tc:[],P:[],U:[]};
for(var k=0;k<=ORE*4;k++){var s=stato(k/4);SERIE.T.push(s.T);SERIE.Tc.push(s.Tc);SERIE.P.push(s.P);SERIE.U.push(s.U);}

/* ---- grafici in SVG ---- */
var W=1000,ML=46,MR=10,G={};
var CONF=[
 {id:'gT',tit:'Temperatura (°C)',min:-6,max:12,passo:3,col:'#ff9a6b',zero:true},
 {id:'gP',tit:'Pressione (hPa)',min:995,max:1035,passo:10,col:'#b38cff'},
 {id:'gR',tit:'Pioggia (mm in un’ora)',min:0,max:2,passo:.5,col:'#5aa9ff',barre:true},
 {id:'gU',tit:'Umidità relativa (%)',min:20,max:100,passo:20,col:'#6fd0c8'}];
var Hg=150,MT=24,MB=22;
function X(h){return ML+(W-ML-MR)*h/ORE;}
function asse(c){
 var y=function(v){return MT+(Hg-MT-MB)*(1-(v-c.min)/(c.max-c.min));},s='';
 for(var v=c.min;v<=c.max+1e-9;v+=c.passo){s+='<line x1="'+ML+'" x2="'+(W-MR)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="'+(c.zero&&Math.abs(v)<1e-9?'#5b6f93':'#1d2840')+'" stroke-width="'+(c.zero&&Math.abs(v)<1e-9?1.5:1)+'"/>'
  +'<text x="'+(ML-8)+'" y="'+(y(v)+4)+'" text-anchor="end" font-size="13" fill="#8fa0b8">'+String(+v.toFixed(1)).replace('.',',')+'</text>';}
 for(var h=0;h<=ORE;h+=6){var g=h%24===0;s+='<line x1="'+X(h)+'" x2="'+X(h)+'" y1="'+MT+'" y2="'+(Hg-MB)+'" stroke="'+(g?'#2b3a58':'#151e31')+'"/>';}
 for(var d=0;d<7;d++)s+='<text x="'+X(24*d+12)+'" y="'+(Hg-5)+'" text-anchor="middle" font-size="13" fill="#8fa0b8">'+BREVI[d]+'</text>';
 s+='<text x="'+ML+'" y="16" font-size="14" fill="'+c.col+'" font-weight="700">'+c.tit+'</text>';
 return {s:s,y:y};}
function crea(){
 W=Math.round(Math.max(330,Math.min(1060,$('gT').parentNode.clientWidth-20)));
 CONF.forEach(function(c){
  var a=asse(c),el=$(c.id);c.y=a.y;
  el.setAttribute('viewBox','0 0 '+W+' '+Hg);
  el.innerHTML=a.s+'<g class="dati"></g><line class="cur" y1="'+MT+'" y2="'+(Hg-MB)+'" stroke="#e6ecf5" stroke-width="1.5"/><g class="val"></g>';
  if(c.id==='gT')el.insertAdjacentHTML('beforeend','<text x="'+(W-MR)+'" y="16" text-anchor="end" font-size="13" fill="#8fa0b8"><tspan fill="#ff9a6b">━ cortile</tspan>  <tspan fill="#ffd2a8">╌ collina</tspan></text>');
  if(!el.dataset.ok){el.dataset.ok=1;el.addEventListener('pointerdown',tocca);el.addEventListener('pointermove',function(e){if(e.buttons)tocca.call(this,e);});}
 });}
function tocca(e){var r=this.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;A.play=false;A.h=Math.max(0,Math.min(ORE,(x-ML)/(W-ML-MR)*ORE));aggiorna();}
function linea(c,arr,h,tratt,col){
 var n=Math.round(h*4),p=[];for(var k=0;k<=n;k++)p.push(X(k/4).toFixed(1)+','+c.y(arr[k]).toFixed(1));
 return p.length>1?'<polyline points="'+p.join(' ')+'" fill="none" stroke="'+(col||c.col)+'" stroke-width="2.4" stroke-linejoin="round"'+(tratt?' stroke-dasharray="7 5"':'')+'/>':'';}
function disegna(s){
 var h=s.h;
 CONF.forEach(function(c){
  var el=$(c.id),g=el.querySelector('.dati'),html='',v,testo;
  if(c.barre){var w=(W-ML-MR)/ORE;for(var i=0;i<Math.floor(h);i++)if(PIOGGIA[i])html+='<rect x="'+(X(i)+.5)+'" y="'+c.y(PIOGGIA[i])+'" width="'+(w-1)+'" height="'+(c.y(0)-c.y(PIOGGIA[i]))+'" fill="'+c.col+'"/>';v=s.R;testo=(v?v.toFixed(1).replace('.',','):'0')+' mm, totale '+s.cum.toFixed(1).replace('.',',')+' mm';}
  else if(c.id==='gT'){html=linea(c,SERIE.Tc,h,true,'#ffd2a8')+linea(c,SERIE.T,h);testo=s.T.toFixed(1).replace('.',',')+' °C, collina '+s.Tc.toFixed(1).replace('.',',')+' °C';v=s.T;}
  else if(c.id==='gP'){html=linea(c,SERIE.P,h);v=s.P;testo=Math.round(v)+' hPa';}
  else{html=linea(c,SERIE.U,h);v=s.U;testo=Math.round(v)+' %';}
  g.innerHTML=html;
  var cx=X(h);el.querySelector('.cur').setAttribute('x1',cx);el.querySelector('.cur').setAttribute('x2',cx);
  var dx=cx>W*.62?-8:8;
  el.querySelector('.val').innerHTML='<text x="'+(cx+dx)+'" y="'+(MT+14)+'" text-anchor="'+(dx<0?'end':'start')+'" font-size="14" fill="#e6ecf5" stroke="#0a0f1a" stroke-width="4" paint-order="stroke">'+testo+'</text>';
 });}

/* ---- barra del tempo ---- */
var PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>',PAUSA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',RIVEDI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a7 7 0 1 1-6.6 4.6l1.9.7A5 5 0 1 0 12 7v3L7.5 6 12 2z"/></svg>';
var A={h:0,play:false,terzo:'gR'};
function etichetta(s){var o=Math.floor(s.ora),m=Math.floor((s.ora-o)*60/15)*15;return GIORNI[s.d]+', ore '+o+(m?':'+m:'');}
function aggiorna(){
 var s=stato(A.h);
 $('tempo').value=Math.round(A.h/ORE*1000);$('tappa').textContent=etichetta(s);
 $('play').innerHTML=A.play?PAUSA:(A.h>=ORE?RIVEDI:PLAY);
 disegna(s);if(window.SCENA)SCENA.draw(s);}
window.addEventListener('DOMContentLoaded',function(){
 crea();
 $('gU').style.display='none';
 $('play').onclick=function(){if(A.play){A.play=false;}else{if(A.h>=ORE)A.h=0;A.play=true;}aggiorna();};
 $('tempo').oninput=function(){A.play=false;A.h=this.value/1000*ORE;aggiorna();};
 $('chipsTerzo').onclick=function(e){var b=e.target.closest('[data-g]');if(!b)return;A.terzo=b.dataset.g;
  this.querySelectorAll('.chip').forEach(function(x){x.classList.toggle('attivo',x===b);});
  $('gR').style.display=A.terzo==='gR'?'':'none';$('gU').style.display=A.terzo==='gU'?'':'none';};
 if(window.SCENA)SCENA.init($('stage'));
 window.addEventListener('resize',function(){crea();aggiorna();});
 var t0=performance.now();
 (function ciclo(t){
  var dt=Math.max(0,Math.min(.1,(t-t0)/1000));t0=t;
  if(A.play){A.h=Math.min(ORE,A.h+dt*24/T_GIORNO);if(A.h>=ORE)A.play=false;aggiorna();}
  else if(window.SCENA&&SCENA.vivo)SCENA.draw(stato(A.h),dt);
  if(window.SCENA&&SCENA.tick)SCENA.tick(dt);
  requestAnimationFrame(ciclo);})(t0);
 A.h=10;aggiorna();
});
window.METEO={stato:stato,ORE:ORE};
})();
