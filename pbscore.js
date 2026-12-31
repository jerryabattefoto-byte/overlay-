/* Scores en vivo de la app Berdyscore (score.palberdy.com). Solo lee rondas publicas; nunca escribe. */
(function(){
var DB=window.PBS_DB||'https://palberdy-score-default-rtdb.firebaseio.com/',
C={lacosta:['LaCosta Club de Campo','435344544445344534'],gcc:['Guayaquil Country Club','544344453453444345'],qtgc:['Quito Tenis y Golf Club','435443454454344354'],arrayanes:['Arrayanes Country Club','445345344435435434'],montecristi:['Montecristi Golf Resort & Villas','444454354354343445'],chillos:['Club Los Chillos','443453445443453445'],cerros:['Los Cerros Golf Club','443454435434454354'],thepitch:['The Pitch','000000000000000000'],cuenca:['Cuenca Tenis y Golf Club','454354443454354443']},
T={early:'Copa Early Birdie',jerry:'La Copa Jerry',libre:'Rondas libres'},N={},nada=function(){},
/* tiro alterno por equipos: Berdyscore guarda en tmo/q_<torneo> {a:1,n:{'idA,idB,idC':'Nombre del equipo'}} (jugadores ordenados). Q = nombres por torneo, QT = cuando se leyeron */
Q={},QT={};
function pide(p,f){var x=new XMLHttpRequest(),r;x.open('GET',DB+p);x.timeout=9000;x.onload=function(){if(x.status===200)try{r=JSON.parse(x.responseText)}catch(z){}};x.onloadend=function(){f(r)};x.send()}
/* junta varios pedidos y avisa cuando terminan todos */
function todos(l,f){var n=l.length;if(!n){f();return}l.forEach(function(q){pide(q[0],function(v){q[1](v);if(!--n)f()})})}
function num(v){return typeof v==='number'&&isFinite(v)}
/* hoyo que se esta jugando: el siguiente sin marcar despues del ultimo que se marco (l.h). O = orden de juego */
function donde(r,O,cerrado){var s=r.s||{},l=r.l&&num(r.l.h)?O.indexOf(r.l.h):-1,u=-1,i;function hay(h){return!!s[h]}
 if(l<0&&r.l&&num(r.l.h)&&hay(r.l.h)){O=[];for(i=0;i<18;i++)O.push(i);l=r.l.h}
 for(i=0;i<O.length;i++)if(hay(O[i]))u=i;if(u<0)return O[0];if(r.fin||cerrado)return O[u];if(l>=0&&hay(O[l]))u=l;
 for(i=1;i<O.length;i++)if(!hay(O[(u+i)%O.length]))return O[(u+i)%O.length];return O[O.length-1]}
function sitio(o,r,O,cerrado){var h=donde(r,O,cerrado);o.hv=h+1;o.hpar=+((C[r.campo]||['',''])[1][h])||+((r.par||{})[h])||'';o.ult=r.l&&+r.l.t||0;o.marca=r.marca||'';o.campo=r.campo||'';return o}
function norma(id,r){if(!r||!Array.isArray(r.pl)||!r.pl.length||!/^(medal|scramble)$/.test(r.mod)||!C[r.campo])return null;
 var k=C[r.campo],P=[],G=[],i,v,x=0,n=0,nom,t=r.nh===9?9:18;for(i=0;i<18;i++){P.push(+k[1][i]||+((r.par||{})[i])||0);v=(r.s||{})[i];v=num(v)&&v>0&&v<30&&P[i]?v:null;G.push(v);if(v!==null){n++;x+=v-P[i]}}
 nom=r.pl.map(function(p){return N[p]||'Jugador'});var eqn=r.mod==='scramble'&&Q[r.t]&&Q[r.t][r.pl.slice().sort().join()],ape=function(y){return y.trim().split(/\s+/).pop()};var ini=+r.ini||0,b=t===9&&ini>8?9:0,O=[];for(i=0;i<t;i++)O.push(b+(ini-b+i)%t);return sitio({id:id,k:r.pl.slice().sort().join('+'),t:r.t,f:r.f,c:+r.c||0,mod:r.mod,nombre:eqn?String(eqn):nom.length>1?nom.map(ape).join(' / '):nom[0],eq:!!eqn,sub:eqn?(nom.length>1?nom.map(ape).join(' · '):nom[0]):'',golpes:G,pares:P.map(function(p){return p||4}),score:x,hechos:n,fin:!!r.fin||n>=t,ini:(+r.ini||0)+1,hoyo:!n?'':r.fin||n>=t?'F':String(n),club:k[0]+(r.cn?', '+r.cn:'')},r,O)}
/* match play: por cada hoyo la app guarda 'a', 'b' (quien lo gano) o 'h' (empate). Mismas reglas que Berdyscore: el match se cierra cuando la ventaja supera los hoyos que faltan */
function normaM(id,r){if(!r||r.mod!=='match'||!Array.isArray(r.pl)||r.pl.length<2)return null;var t=r.nh===9?9:18,c=t===9||r.mas?9:18,ini=+r.ini||0,b=c===9&&ini>8?9:0,O=[],i,s=r.s||{},p=[0,0],n=0,q=false,d,v,e='';
 for(i=0;i<c;i++)O.push(b+(ini-b+i)%c);if(r.mas&&t===18)for(i=0;i<9;i++)O.push((b?0:9)+i);
 O.forEach(function(h){v=s[h];if(q||!/^[abh]$/.test(v||''))return;n++;if(v==='a')p[0]++;if(v==='b')p[1]++;if(Math.abs(p[0]-p[1])>t-n)q=true});
 d=Math.abs(p[0]-p[1]);q=q||n===t;if(q&&d)e='GANA '+(t-n>0?d+'&'+(t-n):d+' UP');
 return sitio({id:id,t:r.t,f:r.f,c:+r.c||0,a:N[r.pl[0]]||'Jugador',b:N[r.pl[1]]||'Jugador',pa:p[0],pb:p[1],n:n,fin:q||!!r.fin,cerrado:q,estado:e,club:C[r.campo]?C[r.campo][0]:''},r,O,q)}
/* completa nombres y campos que falten, y entrega las rondas ya calculadas */
function lee(q,f){pide('ron.json?orderBy="f"&'+q,function(v){if(v===undefined){f(null);return}v=v||{};var L=[],ya={};
 Object.keys(v).forEach(function(i){var r=v[i];if(!r)return;(Array.isArray(r.pl)?r.pl:[]).forEach(function(p){if(N[p]===undefined&&!ya[p]){ya[p]=1;L.push(['jug/'+encodeURIComponent(p)+'/n.json',function(n){if(typeof n==='string')N[p]=n}])}});
  if(r.campo&&!C[r.campo]&&!ya['c'+r.campo]){ya['c'+r.campo]=1;L.push(['cam/'+encodeURIComponent(r.campo)+'/par.json',function(p){if(p&&p.length>=18)(C[r.campo]=C[r.campo]||['',''])[1]=p}],['cam/'+encodeURIComponent(r.campo)+'/n.json',function(n){if(n)(C[r.campo]=C[r.campo]||['',''])[0]=n}])}
  if(r.t&&r.t!=='libre'&&r.mod==='scramble'&&!ya['q'+r.t]&&!(Date.now()-(QT[r.t]||0)<30000)){ya['q'+r.t]=1;QT[r.t]=Date.now();L.push(['tmo/q_'+encodeURIComponent(r.t)+'.json',function(x){if(x===undefined){QT[r.t]=Date.now()-20000;return}if(typeof x==='string')try{x=JSON.parse(x)}catch(z){x=null}Q[r.t]=x&&x.a&&x.n?x.n:null}])}
  if(r.t&&T[r.t]===undefined&&!ya['t'+r.t]){ya['t'+r.t]=1;L.push(['tor/'+encodeURIComponent(r.t)+'/n.json',function(n){if(typeof n==='string')T[r.t]=n}])}});
 todos(L,function(){var K=Object.keys(v);f(K.map(function(i){return norma(i,v[i])}).filter(Boolean),K.map(function(i){return normaM(i,v[i])}).filter(Boolean))})})}
/* sigue una fecha: aviso inmediato de cada cambio, y una lectura cada 20 s por si el aviso falla */
function escucha1(fecha,f){var vivo=true,es=null,t,tt,q='equalTo="'+fecha+'"',ocu=false,otra=false;
 function va(){if(!vivo)return;if(ocu){otra=true;return}ocu=true;lee(q,function(l,m){ocu=false;if(!vivo)return;if(l)f(l,m);if(otra){otra=false;va()}})}
 function pronto(){clearTimeout(t);t=setTimeout(va,250)}
 function abre(){if(!window.EventSource||!vivo)return;es=new EventSource(DB+'ron.json?orderBy="f"&'+q);es.addEventListener('put',pronto);es.addEventListener('patch',pronto);es.onerror=function(){if(es.readyState===2){es.close();if(vivo)setTimeout(abre,8000)}}}
 va();abre();tt=setInterval(va,20000);return function(){vivo=false;clearInterval(tt);clearTimeout(t);if(es)es.close()}}
/* una sola conexion por fecha, aunque la pidan varios overlays de la misma pantalla */
var SG={};
function sigue(fecha,f){var g=SG[fecha]||(SG[fecha]={l:[]}),x={f:f};g.l.push(x);if(!g.para)g.para=escucha1(fecha,function(l,m){g.u=[l,m];g.l.slice().forEach(function(y){try{y.f(l,m)}catch(z){}})});else if(g.u)setTimeout(function(){if(g.l.indexOf(x)>=0)f(g.u[0],g.u[1])},0);
 return function(){g.l=g.l.filter(function(y){return y!==x});if(!g.l.length&&SG[fecha]===g){delete SG[fecha];g.para()}}}
/* a: {t torneo, f fecha, mod, si:[elegidos], no:[ocultos]}. En rondas libres sale solo quien se elige; en torneos salen todos menos los ocultos */
function deEvento(l,a){var v={};l.filter(function(r){return r.t===a.t&&(!a.mod||r.mod===a.mod)}).sort(function(x,y){return y.c-x.c}).forEach(function(r){if(!v[r.k])v[r.k]=r});return Object.keys(v).map(function(k){return v[k]}).sort(function(x,y){return x.c-y.c})}
function visto(r,a){return a.todos||(a.t==='libre'?(a.si||[]).indexOf(r.k)>=0:(a.no||[]).indexOf(r.k)<0)}
/* para los overlays: cambia los datos escritos a mano por los de la app. Devuelve null mientras llega la primera lectura */
function raiz(){var w=window,r=null;try{while(w.parent!==w){w=w.parent;if(w.PBS&&w.PBS.unir)r=w.PBS}}catch(z){}return r}
window.addEventListener('pagehide',function(){para();act=''});
var act='',para=nada,dat=null,datM=[],q=location.search,pr=/[?&]app=([\w-]+)/.exec(q),pf=/[?&]f=(\d{4}-\d\d-\d\d)/.exec(q);
function mete(cl,e,otra){var a=e.modo==='app'?e.app:null,l,r,k;if(cl==='matchplay'){a=e.modo==='app'&&e.app&&e.app.id?e.app:null}else if(pr&&pf){a={t:pr[1],f:pf[1],todos:true};e.visible=true;e.modo='app'}
 if(!a||!a.f){if(act){para();act='';dat=null}return e}
 if(act!==a.f){para();act=a.f;dat=null;para=(raiz()||window.PBS).sigue(a.f,function(x,m){dat=x;datM=m||[];otra()})}
 if(cl==='matchplay'){r=dat&&datM.filter(function(x){return x.id===a.id})[0];if(r){e.puntosA=r.pa;e.puntosB=r.pb;e.estado=r.estado}return e}
 if(!e.visible)return e;if(!dat)return null;l=deEvento(dat,a).filter(function(x){return x.hechos});
 e.torneo=a.t==='libre'?'Palberdy Golf':T[a.t]||(raiz()||window.PBS).torneo(a.t,a.n||'Palberdy Golf');
 if(cl==='leaderboard'){l=l.filter(function(x){return visto(x,a)});e.jugadores=l.map(function(x){var o={nombre:x.nombre,score:x.score,hoyo:x.hoyo};if(x.eq)o.sub=x.sub;return o});e.equipos=!!l.length&&l.every(function(x){return x.eq});if(l.length&&l[0].club)e.club=l[0].club;if(e.equipos)e.mostrar=Math.min(9,Math.max(+e.mostrar||6,l.length));e.ronda=l.length&&l.every(function(x){return x.fin})?'Final':'En vivo';return e}
 r=l.filter(function(x){return x.k===a.k})[0]||(a.todos&&l[0]);if(!r)return null;for(k in{golpes:1,pares:1,score:1,hechos:1,ini:1,nombre:1,club:1,sub:1})e[k]=r[k];e.ronda=r.fin?'Final':'En vivo';return e}
/* hoyo en vivo: mira el evento elegido en el leaderboard y el match elegido. k = a quien se sigue; vacio = el ultimo que marco, entre los que estan al aire */
var HS={},HD={};
function hoyo(k,lb,mp,mi,otra){var A=lb.modo==='app'&&lb.app&&lb.app.f?lb.app:null,M=mp.app&&mp.app.id?mp.app:null,L=[],V,r;
 [A,M].forEach(function(a){if(a&&!HS[a.f])HS[a.f]=(raiz()||window.PBS).sigue(a.f,function(l,m){HD[a.f]=[l,m||[]];otra()})});
 Object.keys(HS).forEach(function(f){if(!(A&&A.f===f)&&!(M&&M.f===f)){HS[f]();delete HS[f];delete HD[f]}});
 function pon(x,c,n,al){if(x.hv)L.push({k:c,nombre:n,hoyo:x.hv,par:x.hpar,salida:x.marca?x.marca.charAt(0).toUpperCase()+x.marca.slice(1):'',campo:x.campo,ult:x.ult,c:x.c,fin:x.fin,aire:!!al})}
 if(M&&HD[M.f])HD[M.f][1].filter(function(x){return x.id===M.id}).forEach(function(x){pon(x,'m:'+x.id,x.a+' vs '+x.b,mp.visible||mi.visible)});
 if(A&&HD[A.f])deEvento(HD[A.f][0],A).filter(function(x){return visto(x,A)}).forEach(function(x){pon(x,'l:'+x.k,x.nombre,lb.visible)});
 r=k&&L.filter(function(x){return x.k===k})[0];
 if(!r){V=L.filter(function(x){return x.aire});if(!V.length)V=L;if(V.some(function(x){return!x.fin}))V=V.filter(function(x){return!x.fin});r=V.slice().sort(function(x,y){return y.ult-x.ult||y.c-x.c})[0]||null}
 return{l:L,r:r,elige:!A&&!M,falta:!!(A&&!HD[A.f]||M&&!HD[M.f])}}
/* pone en e el hoyo que toca. Las yardas solo se conocen en LaCosta (hoyo/campo.json, mas las que se escriben en El control) */
function ponHoyo(e,r,campo){var y=r.campo==='lacosta'?((e.propios||{})[r.salida+'_'+r.hoyo]||((campo||{})[r.salida]||{})[r.hoyo]||[])[1]:'';e.hoyo=r.hoyo;e.par=r.par||'';e.yardas=y||'';e.salida=r.salida;e.logoClub=r.campo==='lacosta'?'':'logos/palberdy.png';return e}
window.PBS={unir:1,hoyo:hoyo,sigueSolo:function(h,lb,mp){return h.modo==='app'||(!h.modo&&((lb.modo==='app'&&!!lb.app&&!!lb.app.f)||(mp.modo==='app'&&!!mp.app&&!!mp.app.id)))},ponHoyo:ponHoyo,lee:lee,sigue:sigue,deEvento:deEvento,visto:visto,mete:mete,torneo:function(t,n){return T[t]||n||'Torneo'}};
})();
