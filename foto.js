/* Fotos de jugadores enviadas desde El control: color en JPEG (c) y silueta en gris (m). Aqui se vuelven a unir. */
(function(){
var FON=119;
function carga(u,f){var i=new Image();i.onload=function(){f(i)};i.onerror=function(){f(null)};i.src=u}
function lienzo(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function bien(u){return typeof u==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u)}
function arma(d,f){if(!d||!bien(d.c)){f(null);return}carga(d.c,function(a){if(!a){f(null);return}var c=lienzo(a.width,a.height),x=c.getContext('2d');x.drawImage(a,0,0);
 if(!bien(d.m)){f(c);return}
 carga(d.m,function(b){if(!b){f(c);return}var n=lienzo(c.width,c.height),y=n.getContext('2d');y.drawImage(b,0,0,c.width,c.height);var p=x.getImageData(0,0,c.width,c.height),q=y.getImageData(0,0,c.width,c.height).data,o=p.data,i,k,t;
  for(i=0;i<o.length;i+=4){t=q[i]/255;if(t<.04){o[i+3]=0;continue}if(t<.97)for(k=0;k<3;k++)o[i+k]=(o[i+k]-FON*(1-t))/t;else t=1;o[i+3]=t*255}
  x.putImageData(p,0,0);y.clearRect(0,0,n.width,n.height);y.shadowColor='rgba(10,11,12,.5)';y.shadowBlur=34;y.shadowOffsetY=8;y.drawImage(c,0,0);f(n)})})}
window.FOTO={arma:arma,FON:FON,lienzo:lienzo,carga:carga};
})();
