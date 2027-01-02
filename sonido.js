/* Sonidos de la transmision. Los toca la pagina que va a la YoloBox (../todo/); El control solo los usa para probar.
   Ajustes: mensaje firmado 'sonido' de El control: {on, vol: 0 bajo 1 medio 2 alto, g:{over,cort,vuelo,punto}} */
(function(){
var DIR=(document.currentScript&&document.currentScript.src||'').replace(/sonido\.js.*$/,'')+'sonido/',V='?v=1',
 /* cada sonido: a que grupo pertenece y su nivel */
 T={entra:['over',.8],sale:['over',.7],cortina:['cort',1],palo:['vuelo',1],putt:['vuelo',1],pique:['vuelo',1],arena:['vuelo',1],agua:['vuelo',1],hoyo:['vuelo',1],punto:['punto',.9]},
 VOL=[.3,.6,1],X=window.AudioContext||window.webkitAudioContext,cx=null,sal=null,B={},E={},uso={},listo=false,A={on:true,vol:1,g:{}};
function ajusta(d){d=d||{};A.on=d.on!==false;A.vol=d.vol>=0&&d.vol<3?+d.vol:1;A.g=d.g||{}}
function ctx(){if(!cx&&X)try{cx=new X();sal=cx.createDynamicsCompressor();sal.threshold.value=-8;sal.ratio.value=6;sal.connect(cx.destination)}catch(z){cx=null}return cx}
function despierta(){var c=ctx();if(c&&c.state!=='running')try{var r=c.resume();if(r&&r.catch)r.catch(function(){})}catch(z){}}
function carga(){if(listo)return;listo=true;ctx();despierta();Object.keys(T).forEach(function(n){(function pide(i){fetch(DIR+n+'.mp3'+V).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(a){E[n]=E[n]||new Audio(DIR+n+'.mp3'+V);if(cx)cx.decodeAudioData(a,function(b){B[n]=b},function(){})}).catch(function(){if(i<5)setTimeout(function(){pide(i+1)},4000)})})(0)});
 ['pointerdown','touchend','click'].forEach(function(e){addEventListener(e,despierta,true)})}
/* k: fuerza de 0 a 1 (los piques van bajando); ya: para probar, sin mirar los interruptores */
function toca(n,k,ya){var t=T[n];if(!t||(!ya&&(!A.on||A.g[t[0]]===false)))return;carga();var v=t[1]*VOL[A.vol]*(k===undefined?1:k),h=Date.now();
 /* si dos graficos cambian a la vez, suena uno solo */
 if(n!=='pique'){if(h-(uso[n]||0)<350)return;uso[n]=h}
 window.PBSON.log.push(n);if(window.PBSON.log.length>60)window.PBSON.log.shift();
 function web(){var s=cx.createBufferSource(),g=cx.createGain();s.buffer=B[n];g.gain.value=v;s.connect(g);g.connect(sal);s.start()}
 /* segundo camino, para equipos que no dejan sonar el primero */
 function plano(){var a=E[n];a=a&&a.paused?a:new Audio(DIR+n+'.mp3'+V);try{a.currentTime=0}catch(z){}a.volume=Math.min(1,v);var r=a.play();if(r&&r.catch)r.catch(function(){})}
 if(cx&&cx.state==='running'&&B[n]){web();return}
 despierta();setTimeout(function(){if(cx&&cx.state==='running'&&B[n])web();else plano()},60)}
/* vuelo: el motor avisa en que segundo va; I trae los tiempos del tiro */
function vuelo(I,putt){var F=I.total,a=I.vuela[0],b=I.vuela[1],L=[[-.3,'cortina',.8],[a,putt?'putt':'palo',1],[F-.33,'cortina',.8]];
 if(!putt){if(I.agua)L.push([b,'agua',1]);else if(I.arena)L.push([b,'arena',1]);else{L.push([b,'pique',1]);var r=I.quieta-b;if(r>1.2)L.push([b+r*.3,'pique',.5],[b+r*.47,'pique',.25],[b+r*.57,'pique',.12])}}
 if(I.adentro)L.push([I.adentro+.08,'hoyo',1]);
 return function(t){L=L.filter(function(x){if(t<x[0])return true;if(t-x[0]<.4)toca(x[1],x[2]);return false})}}
window.PBSON={ajusta:ajusta,carga:carga,toca:toca,vuelo:vuelo,despierta:despierta,log:[],estado:function(){return cx?cx.state:'sin audio'}};
})();
