/* Dibujo del mapa del hoyo. Lo usan el overlay (tiro/) y la pagina de control. */
(function(){
var N='http://www.w3.org/2000/svg',COL={A:['#FF9A00','#fff'],B:['#fff','#141517'],C:['#1F6BFF','#fff'],D:['#F0359B','#fff']};
function el(p,t,a){var e=document.createElementNS(N,t),k;for(k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function num(v){return typeof v==='number'&&isFinite(v)}
function punto(p){return p&&num(p[0])&&num(p[1])?p:null}
/* c: 1 la bola gira a la derecha, -1 a la izquierda, 0 recta */
function curva(a,b,c){var x=b[0]-a[0],y=b[1]-a[1],k=.17*(c||0);return'M'+a[0]+' '+a[1]+'Q'+((a[0]+b[0])/2+y*k)+' '+((a[1]+b[1])/2-x*k)+' '+b[0]+' '+b[1]}
function tee(m,s){return m.tees[s]||m.tees.Blancas}
/* cada jugador sigue desde donde quedo su bola */
function desde(m,s,tiros,j,hasta){var o=tee(m,s);(tiros||[]).slice(0,hasta).forEach(function(t){if(t.j===j)o=[t.x,t.y]});return o}
function linea(g,d,j,tp){var c=COL[j]||COL.A,o={fill:'none','stroke-linecap':'round',d:d};
 var s=el(g,'path',o),b=el(g,'path',o),l=el(g,'path',o);s.setAttribute('stroke','#000');s.setAttribute('stroke-opacity','.32');s.setAttribute('stroke-width',22);s.setAttribute('transform',tp==='putt'?'translate(1 2)':tp?'translate(3 5)':'translate(5 9)');
 b.setAttribute('stroke',c[1]);b.setAttribute('stroke-width',21);l.setAttribute('stroke',c[0]);l.setAttribute('stroke-width',13);return[s,b,l]}
/* en: la bola entro al hoyo; en vez de la bola queda el hoyo marcado con el color del jugador */
function bola(g,p,j,en){var c=COL[j]||COL.A,o=el(g,'g',{transform:'translate('+p[0]+' '+p[1]+')'});if(en){el(o,'circle',{r:24,fill:'#141517','fill-opacity':.85,stroke:c[0],'stroke-width':8});el(o,'path',{d:'M-10 1l7 8 13-16',fill:'none',stroke:'#fff','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'});return o}el(o,'circle',{cx:4,cy:8,r:24,fill:'#000',opacity:.35});el(o,'circle',{r:25,fill:c[0],stroke:'#141517','stroke-width':j==='B'?5:0});el(o,'circle',{r:18,fill:'#fff',stroke:'#c4c8cc','stroke-width':2});return o}
/* ancho: dibuja tambien los hoyos vecinos */
function fuera(m,T){return!!m.basev&&(T||[]).some(function(t){return t.x<m.vb[0]+12||t.x>m.vb[0]+m.vb[2]-12||t.y<m.vb[1]+12||t.y>m.vb[1]+m.vb[3]-12||(m.vz||[]).some(function(r){return t.x>r[0]&&t.x<r[1]&&t.y>r[2]&&t.y<r[3]})})}
function base(svg,m,e,ancho){ancho=ancho&&m.basev;svg.style.overflow=ancho?'hidden':'';svg.setAttribute('viewBox',(ancho?m.vbv:m.vb).join(' '));svg.innerHTML=ancho?m.basev:m.base;var t=tee(m,e.salida),f=punto(e.bandera)||m.bandera;
 el(svg,'circle',{cx:t[0],cy:t[1],r:14,fill:'#fff',stroke:'#141517','stroke-width':6});var g=el(svg,'g',{});
 var b=el(svg,'g',{transform:'translate('+f[0]+' '+f[1]+')'});el(b,'circle',{r:8,fill:'#141517'});el(b,'path',{d:'M0 0v-96',stroke:'#fff','stroke-width':7});el(b,'path',{d:'M3-96l60 21-60 23z',fill:'#D3151C'});
 return{tiros:g,bandera:b,arriba:el(svg,'g',{})}}
window.MAPA={color:function(j){return j==='A'||!COL[j]?'#FFB733':COL[j][0]},el:el,curva:curva,desde:desde,linea:linea,bola:bola,base:base,fuera:fuera,punto:punto}
})();
