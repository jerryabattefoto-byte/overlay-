/* Cambios al instante. La pagina de control firma cada mensaje con una clave privada;
   aqui solo esta la clave publica, que sirve para comprobar la firma. */
(function(){
var BASE='https://ntfy.sh',TEMA='pb-c5233b4a557af162a7b3d74c',PUB={kty:'EC',crv:'P-256',x:'HQPww9MaW1uABWJOCR-NskaL3WTu57TdjSyq5PEXDvI',y:'YEL5knPJBFvPWkOz1YfRetUO_FfIoIZwK2pqj0GKkjg',ext:true},ALG={name:'ECDSA',namedCurve:'P-256'},FIR={name:'ECDSA',hash:'SHA-256'};
var sub=window.crypto&&crypto.subtle,ult={},clave=null;
function b2u(b){var s='',a=new Uint8Array(b);for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function u2b(u){var s=atob(u.replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function publica(){return clave||(clave=sub.importKey('jwk',PUB,ALG,true,['verify']))}
function txt(s){return new TextEncoder().encode(s)}
/* una sola conexion para todos los overlays de la pagina */
var oyen={},est=[],es=null,vida=0,arr=false;
function recibe(cuerpo){var o;try{o=JSON.parse(cuerpo)}catch(e){return}if(!o||typeof o.m!=='string'||typeof o.s!=='string'||!sub)return;
 publica().then(function(p){return sub.verify(FIR,p,u2b(o.s),txt(o.m))}).then(function(ok){if(!ok)return;var x=JSON.parse(o.m),k=x.k;
  if(!oyen.hasOwnProperty(k)||!(x.t>0)||(ult[k]&&x.t<=ult[k].t))return;ult[k]=x;oyen[k].forEach(function(f){f(x)})}).catch(function(){})}
function avisa(ok){est.forEach(function(f){f(ok)})}
function abre(){if(es)es.close();vida=Date.now();es=new EventSource(BASE+'/'+Object.keys(oyen).map(function(k){return TEMA+'-'+k}).join(',')+'/sse?since=latest');
 var v=function(){vida=Date.now();avisa(true)};es.onopen=v;es.addEventListener('open',v);es.addEventListener('keepalive',v);
 es.onmessage=function(ev){v();try{recibe(JSON.parse(ev.data).message||'')}catch(z){}};
 es.onerror=function(){avisa(false);if(es)es.close();es=null;vida=Date.now()-88000}}
window.VIVO={PUB:PUB,b2u:b2u,ult:ult,
 url:function(k){return BASE+'/'+TEMA+'-'+k},
 /* gana lo mas nuevo: el mensaje en vivo o el archivo estado.json (campo t, en milisegundos) */
 mezcla:function(k,e){var l=ult[k],r={},i;for(i in e)r[i]=e[i];if(l&&l.t>(+e.t||0))for(i in l.d)if(i!=='diseno'&&i!=='t')r[i]=l.d[i];return r},
 escucha:function(k,fn,estado){(oyen[k]=oyen[k]||[]).push(fn);if(estado)est.push(estado);if(arr||!window.EventSource)return;arr=true;
  setTimeout(function(){abre();setInterval(function(){if(Date.now()-vida>95000)abre()},2000)},0)},
 firma:function(k,d,llave){var t=Math.max(Date.now(),ult[k]?ult[k].t+1:0),m=JSON.stringify({k:k,t:t,d:d});
  return sub.sign(FIR,llave,txt(m)).then(function(s){return{cuerpo:JSON.stringify({m:m,s:b2u(s)}),x:{k:k,t:t,d:d}}})}};
})();
