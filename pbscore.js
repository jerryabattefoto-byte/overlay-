/* Scores en vivo de la app Pal-Berdy Score (score.palberdy.com). Solo lee rondas publicas; nunca escribe. */
(function(){
var DB=window.PBS_DB||'https://palberdy-score-default-rtdb.firebaseio.com/',
C={lacosta:['LaCosta Club de Campo','435344544445344534'],gcc:['Guayaquil Country Club','544344453453444345'],qtgc:['Quito Tenis y Golf Club','435443454454344354'],arrayanes:['Arrayanes Country Club','445345344435435434'],montecristi:['Montecristi Golf Resort & Villas','444454354354343445'],chillos:['Club Los Chillos','443453445443453445'],cerros:['Los Cerros Golf Club','443454435434454354'],thepitch:['The Pitch','000000000000000000'],cuenca:['Cuenca Tenis y Golf Club','454354443454354443']},
T={early:'Copa Early Birdie',jerry:'La Copa Jerry',libre:'Rondas libres'},N={},nada=function(){};
function pide(p,f){var x=new XMLHttpRequest(),r;x.open('GET',DB+p);x.timeout=9000;x.onload=function(){if(x.status===200)try{r=JSON.parse(x.responseText)}catch(z){}};x.onloadend=function(){f(r)};x.send()}
/* junta varios pedidos y avisa cuando terminan todos */
function todos(l,f){var n=l.length;if(!n){f();return}l.forEach(function(q){pide(q[0],function(v){q[1](v);if(!--n)f()})})}
function num(v){return typeof v==='number'&&isFinite(v)}
function norma(id,r){if(!r||!Array.isArray(r.pl)||!r.pl.length||!/^(medal|scramble)$/.test(r.mod)||!C[r.campo])return null;
 var k=C[r.campo],P=[],G=[],i,v,x=0,n=0,nom,t=r.nh===9?9:18;for(i=0;i<18;i++){P.push(+k[1][i]||+((r.par||{})[i])||0);v=(r.s||{})[i];v=num(v)&&v>0&&v<30&&P[i]?v:null;G.push(v);if(v!==null){n++;x+=v-P[i]}}
 nom=r.pl.map(function(p){return N[p]||'Jugador'});return{id:id,k:r.pl.slice().sort().join('+'),t:r.t,f:r.f,c:+r.c||0,mod:r.mod,nombre:nom.length>1?nom.map(function(y){return y.trim().split(/\s+/).pop()}).join(' / '):nom[0],golpes:G,pares:P.map(function(p){return p||4}),score:x,hechos:n,fin:!!r.fin||n>=t,ini:(+r.ini||0)+1,hoyo:!n?'':r.fin||n>=t?'F':String(n),club:k[0]+(r.cn?', '+r.cn:'')}}
/* completa nombres y campos que falten, y entrega las rondas ya calculadas */
function lee(q,f){pide('ron.json?orderBy="f"&'+q,function(v){if(v===undefined){f(null);return}v=v||{};var L=[],ya={};
 Object.keys(v).forEach(function(i){var r=v[i];if(!r)return;(Array.isArray(r.pl)?r.pl:[]).forEach(function(p){if(N[p]===undefined&&!ya[p]){ya[p]=1;L.push(['jug/'+encodeURIComponent(p)+'/n.json',function(n){if(typeof n==='string')N[p]=n}])}});
  if(r.campo&&!C[r.campo]&&!ya['c'+r.campo]){ya['c'+r.campo]=1;L.push(['cam/'+encodeURIComponent(r.campo)+'/par.json',function(p){if(p&&p.length>=18)(C[r.campo]=C[r.campo]||['',''])[1]=p}],['cam/'+encodeURIComponent(r.campo)+'/n.json',function(n){if(n)(C[r.campo]=C[r.campo]||['',''])[0]=n}])}
  if(r.t&&T[r.t]===undefined&&!ya['t'+r.t]){ya['t'+r.t]=1;L.push(['tor/'+encodeURIComponent(r.t)+'/n.json',function(n){if(typeof n==='string')T[r.t]=n}])}});
 todos(L,function(){f(Object.keys(v).map(function(i){return norma(i,v[i])}).filter(Boolean))})})}
/* sigue una fecha: aviso inmediato de cada cambio, y una lectura cada 20 s por si el aviso falla */
function sigue(fecha,f){var vivo=true,es=null,t,tt,q='equalTo="'+fecha+'"',ocu=false,otra=false;
 function va(){if(!vivo)return;if(ocu){otra=true;return}ocu=true;lee(q,function(l){ocu=false;if(!vivo)return;if(l)f(l);if(otra){otra=false;va()}})}
 function pronto(){clearTimeout(t);t=setTimeout(va,250)}
 function abre(){if(!window.EventSource||!vivo)return;es=new EventSource(DB+'ron.json?orderBy="f"&'+q);es.addEventListener('put',pronto);es.addEventListener('patch',pronto);es.onerror=function(){if(es.readyState===2){es.close();if(vivo)setTimeout(abre,8000)}}}
 va();abre();tt=setInterval(va,20000);return function(){vivo=false;clearInterval(tt);clearTimeout(t);if(es)es.close()}}
/* a: {t torneo, f fecha, mod, si:[elegidos], no:[ocultos]}. En rondas libres sale solo quien se elige; en torneos salen todos menos los ocultos */
function deEvento(l,a){var v={};l.filter(function(r){return r.t===a.t&&(!a.mod||r.mod===a.mod)}).sort(function(x,y){return y.c-x.c}).forEach(function(r){if(!v[r.k])v[r.k]=r});return Object.keys(v).map(function(k){return v[k]}).sort(function(x,y){return x.c-y.c})}
function visto(r,a){return a.todos||(a.t==='libre'?(a.si||[]).indexOf(r.k)>=0:(a.no||[]).indexOf(r.k)<0)}
/* para los overlays: cambia los datos escritos a mano por los de la app. Devuelve null mientras llega la primera lectura */
var act='',para=nada,dat=null,q=location.search,pr=/[?&]app=([\w-]+)/.exec(q),pf=/[?&]f=(\d{4}-\d\d-\d\d)/.exec(q);
function mete(cl,e,otra){var a=e.modo==='app'?e.app:null,l,r,k;if(pr&&pf){a={t:pr[1],f:pf[1],todos:true};e.visible=true}
 if(!a||!a.f){if(act){para();act='';dat=null}return e}
 if(act!==a.f){para();act=a.f;dat=null;para=sigue(a.f,function(x){dat=x;otra()})}
 if(!e.visible)return e;if(!dat)return null;l=deEvento(dat,a).filter(function(x){return x.hechos});
 e.torneo=a.t==='libre'?'Pal-Berdy Golf':T[a.t]||a.n||'Pal-Berdy Golf';
 if(cl==='leaderboard'){l=l.filter(function(x){return visto(x,a)});e.jugadores=l.map(function(x){return{nombre:x.nombre,score:x.score,hoyo:x.hoyo}});e.ronda=l.length&&l.every(function(x){return x.fin})?'Final':'En vivo';return e}
 r=l.filter(function(x){return x.k===a.k})[0]||(a.todos&&l[0]);if(!r)return null;for(k in{golpes:1,pares:1,score:1,hechos:1,ini:1,nombre:1,club:1})e[k]=r[k];e.ronda=r.fin?'Final':'En vivo';return e}
window.PBS={lee:lee,sigue:sigue,deEvento:deEvento,visto:visto,mete:mete,torneo:function(t,n){return T[t]||n||'Torneo'}};
})();
