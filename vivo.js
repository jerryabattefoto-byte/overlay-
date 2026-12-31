/* Cambios al instante. La pagina de control firma cada mensaje con una clave privada;
   aqui solo esta la clave publica, que sirve para comprobar la firma. */
(function(){
var SERV=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io/mqtt'],TEMA='pb-c5233b4a557af162a7b3d74c',PUB={kty:'EC',crv:'P-256',x:'HQPww9MaW1uABWJOCR-NskaL3WTu57TdjSyq5PEXDvI',y:'YEL5knPJBFvPWkOz1YfRetUO_FfIoIZwK2pqj0GKkjg',ext:true},ALG={name:'ECDSA',namedCurve:'P-256'},FIR={name:'ECDSA',hash:'SHA-256'};
var sub=window.crypto&&crypto.subtle,ult={},clave=null;
function b2u(b){var s='',a=new Uint8Array(b);for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function u2b(u){var s=atob(u.replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function publica(){return clave||(clave=sub.importKey('jwk',PUB,ALG,true,['verify']))}
function txt(s){return new TextEncoder().encode(s)}
/* Cliente MQTT minimo. Se conecta a tres servidores publicos a la vez: basta con que uno funcione.
   El ultimo mensaje de cada overlay queda retenido en el servidor para quien entre despues. */
var oyen={},est=[],cons=[],arr=false,mios={},esp={},num=1;
function recibe(cuerpo){var o;try{o=JSON.parse(cuerpo)}catch(e){return}if(!o||typeof o.m!=='string'||typeof o.s!=='string'||!sub)return;
 publica().then(function(p){return sub.verify(FIR,p,u2b(o.s),txt(o.m))}).then(function(ok){if(!ok)return;var x=JSON.parse(o.m),k=x.k;
  var L=oyen.hasOwnProperty(k)?oyen[k]:(typeof k==='string'&&k.indexOf('fj/')===0&&oyen['fj/+']);if(!L||!(x.t>0)||(ult[k]&&x.t<=ult[k].t))return;ult[k]=x;L.forEach(function(f){f(x)})}).catch(function(){})}
function avisa(){var ok=cons.some(function(c){return c.ok});est.forEach(function(f){f(ok)})}
function cad(s){var b=txt(s);return[b.length>>8,b.length&255].concat(Array.prototype.slice.call(b))}
function paq(t,cuerpo){var n=cuerpo.length,l=[],d;do{d=n%128;n=Math.floor(n/128);l.push(n?d|128:d)}while(n);return new Uint8Array([t].concat(l,cuerpo))}
function pub(c,k,cuerpo){var id=num=num%65000+1,p=cad(TEMA+'/'+k).concat([id>>8,id&255],Array.prototype.slice.call(txt(cuerpo)));esp[id]=k;if(cuerpo.length>20000){if(c.chico)return id;c.gran=Date.now()}try{c.ws.send(paq(0x33,p))}catch(e){}return id}
function conecta(u,i){var c=cons[i]=cons[i]||{ok:false,falla:0},ws,buf=new Uint8Array(0),vivo=Date.now(),fin=false,ping;
 function cae(){if(fin)return;fin=true;clearInterval(ping);if(c.ok){c.ok=false}/* si un servidor corta justo despues de una foto, no se le mandan mas */if(c.gran&&Date.now()-c.gran<6000)c.chico=true;avisa();try{ws.close()}catch(e){}c.falla++;setTimeout(function(){conecta(u,i)},Math.min(15000,1500*c.falla))}
 try{ws=new WebSocket(u,'mqtt')}catch(e){cae();return}
 c.ws=ws;ws.binaryType='arraybuffer';
 ws.onopen=function(){ws.send(paq(0x10,cad('MQTT').concat([4,2,0,45],cad('pb'+Math.random().toString(36).slice(2,14)))))};
 ws.onclose=ws.onerror=cae;
 ping=setInterval(function(){if(Date.now()-vivo>50000){cae();return}if(c.ok)try{ws.send(new Uint8Array([0xC0,0]))}catch(e){}},20000);
 ws.onmessage=function(ev){vivo=Date.now();var n=new Uint8Array(ev.data),j=new Uint8Array(buf.length+n.length);j.set(buf);j.set(n,buf.length);buf=j;
  while(buf.length>1){var l=0,m=1,q=1,d;do{if(q>=buf.length)return;d=buf[q++];l+=(d&127)*m;m*=128}while(d&128);if(buf.length<q+l)return;paquete(buf[0],buf.subarray(q,q+l));buf=buf.slice(q+l)}};
 function paquete(h,b){var t=h>>4,k;
  if(t===2){if(b[1]!==0){cae();return}c.ok=true;c.falla=0;var s=[0,1];Object.keys(oyen).forEach(function(x){s=s.concat(cad(TEMA+'/'+x),[1])});ws.send(paq(0x82,s));for(k in mios)if(k.indexOf('fj/')!==0)pub(c,k,mios[k]);avisa()}
  else if(t===3){var n=b[0]*256+b[1],p=2+n,qos=(h>>1)&3;if(qos){ws.send(new Uint8Array([0x40,2,b[p],b[p+1]]));p+=2}recibe(new TextDecoder().decode(b.subarray(p)))}
  else if(t===4){var id=b[0]*256+b[1],f=esp[id];delete esp[id];c.gran=0;if(typeof f==='function')f()}}}
window.VIVO={PUB:PUB,b2u:b2u,ult:ult,
 /* gana lo mas nuevo: el mensaje en vivo o el archivo estado.json (campo t, en milisegundos) */
 mezcla:function(k,e){var l=ult[k],r={},i;for(i in e)r[i]=e[i];if(l&&l.t>(+e.t||0))for(i in l.d)if(i!=='diseno'&&i!=='t')r[i]=l.d[i];return r},
 escucha:function(k,fn,estado){(oyen[k]=oyen[k]||[]).push(fn);if(estado)est.push(estado);if(arr||!window.WebSocket)return;arr=true;
  setTimeout(function(){SERV.forEach(conecta)},0)},
 /* envia a todos los servidores y termina cuando el primero confirma */
 manda:function(k,cuerpo){mios[k]=cuerpo;return new Promise(function(si,no){var v=cons.filter(function(c){return c.ok}),t=setTimeout(function(){no(new Error('sin respuesta'))},cuerpo.length>20000?25000:6000);
  if(!v.length){clearTimeout(t);no(new Error('sin conexión'));return}v.forEach(function(c){esp[pub(c,k,cuerpo)]=function(){clearTimeout(t);si()}})})},
 firma:function(k,d,llave){var t=Math.max(Date.now(),ult[k]?ult[k].t+1:0),m=JSON.stringify({k:k,t:t,d:d});
  return sub.sign(FIR,llave,txt(m)).then(function(s){return{cuerpo:JSON.stringify({m:m,s:b2u(s)}),x:{k:k,t:t,d:d}}})}};
/* dentro del overlay completo se usa la conexion de la pagina que lo contiene */
try{if(window.parent!==window&&window.parent.PBTODO)window.VIVO=window.parent.PBTODO.une(window)}catch(e){}
})();
