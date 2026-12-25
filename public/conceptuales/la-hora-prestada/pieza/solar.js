/* solar.js: posición del Sol con las ecuaciones de la NOAA (Solar Calculator, basadas en Meeus).
   Un solo motor para la página, las gráficas, la portada, el vídeo y la comprobación.
   altura(): altura GEOMÉTRICA del centro del Sol, en grados. La refracción entra una sola vez,
   en el umbral de orto y ocaso: -0,833° (34' de refracción media + 16' de semidiámetro). */
(function(g){
const R=Math.PI/180,ORTO=-.833,CIVIL=-6,DIA=864e5,AÑO=2027,N=365,T0=Date.UTC(AÑO,0,1);
const CIUDADES=[
['Santa Cruz de Tenerife',28.4636,-16.2518,0],['Las Palmas de Gran Canaria',28.1235,-15.4363,0],
['Vigo',42.2406,-8.7207,1],['A Coruña',43.3623,-8.4115,1],['Badajoz',38.8794,-6.9707,1],['Sevilla',37.3891,-5.9845,1],
['Oviedo',43.3614,-5.8494,1],['Valladolid',41.6523,-4.7245,1],['Málaga',36.7213,-4.4214,1],['Madrid',40.4168,-3.7038,1],
['Bilbao',43.2630,-2.9350,1],['Murcia',37.9922,-1.1307,1],['Zaragoza',41.6488,-.8891,1],['Valencia',39.4699,-.3763,1],
['Barcelona',41.3874,2.1686,1],['Palma',39.5696,2.6502,1]].map(([nombre,lat,lon,huso])=>({nombre,lat,lon,huso,canarias:!huso}));
/* declinación (grados) y ecuación del tiempo (minutos) en un instante UTC en ms */
function sol(ms){
 const T=(ms/DIA+2440587.5-2451545)/36525;
 const L=(280.46646+T*(36000.76983+T*.0003032))%360,M=357.52911+T*(35999.05029-.0001537*T),e=.016708634-T*(.000042037+.0000001267*T);
 const C=Math.sin(M*R)*(1.914602-T*(.004817+.000014*T))+Math.sin(2*M*R)*(.019993-.000101*T)+Math.sin(3*M*R)*.000289;
 const om=125.04-1934.136*T,lam=L+C-.00569-.00478*Math.sin(om*R);
 const ob=23+(26+(21.448-T*(46.815+T*(.00059-T*.001813)))/60)/60+.00256*Math.cos(om*R);
 const dec=Math.asin(Math.sin(ob*R)*Math.sin(lam*R))/R,y=Math.tan(ob*R/2)**2;
 const et=4/R*(y*Math.sin(2*L*R)-2*e*Math.sin(M*R)+4*e*y*Math.sin(M*R)*Math.cos(2*L*R)-.5*y*y*Math.sin(4*L*R)-1.25*e*e*Math.sin(2*M*R));
 return{dec,et};
}
function altura(ms,lat,lon){
 const s=sol(ms),min=((ms%DIA)+DIA)%DIA/6e4,H=(min+s.et+4*lon)/4-180;
 return Math.asin(Math.max(-1,Math.min(1,Math.sin(lat*R)*Math.sin(s.dec*R)+Math.cos(lat*R)*Math.cos(s.dec*R)*Math.cos(H*R))))/R;
}
/* mediodía solar, en ms UTC, del día civil d (0 = 1 de enero) */
function transito(d,lon){let t=T0+d*DIA+DIA/2-lon*4*6e4;for(let i=0;i<4;i++)t=T0+d*DIA+DIA/2-(lon*4+sol(t).et)*6e4;return t}
/* cruce de una altura buscando sobre la misma altura(): signo -1 mañana, +1 tarde. null si no cruza */
function cruce(d,c,h,signo){
 const n=transito(d,c.lon);let a=n,b=n+signo*DIA/2;
 if(altura(b,c.lat,c.lon)>h)return null;
 for(let i=0;i<34;i++){const m=(a+b)/2;altura(m,c.lat,c.lon)>h?a=m:b=m}return(a+b)/2;
}
/* regla europea: último domingo de marzo y de octubre, a la 1:00 UTC */
const ultimoDomingo=m=>{const f=new Date(Date.UTC(AÑO,m+1,0));return Math.round((Date.UTC(AÑO,m,f.getUTCDate()-f.getUTCDay())-T0)/DIA)};
const D1=ultimoDomingo(2),D2=ultimoDomingo(9);
const HORARIOS=['actual','invierno','verano'];
/* desfase con UTC, en horas, del día d. En los dos días de cambio, el que rige a mediodía */
function desfase(d,c,hor){return c.huso+(hor==='verano'?1:hor==='invierno'?0:(d>=D1&&d<D2?1:0))}
/* hora de reloj (0 a 24, puede salirse) de un instante en la columna del día d */
const reloj=(ms,d,c,hor)=>(ms-T0-d*DIA)/36e5+desfase(d,c,hor);
const instante=(d,h,c,hor)=>T0+d*DIA+(h-desfase(d,c,hor))*36e5;
const _m=new Map();
/* tabla del año en horas UTC respecto a las 0:00 UTC de cada día */
function tabla(c){
 if(_m.has(c.nombre))return _m.get(c.nombre);
 const t=[];for(let d=0;d<N;d++){const u=x=>x===null?null:(x-T0-d*DIA)/36e5,s=sol(transito(d,c.lon));
  t.push({orto:u(cruce(d,c,ORTO,-1)),ocaso:u(cruce(d,c,ORTO,1)),alba:u(cruce(d,c,CIVIL,-1)),anoche:u(cruce(d,c,CIVIL,1)),noon:u(transito(d,c.lon)),dec:s.dec,et:s.et})}
 _m.set(c.nombre,t);return t;
}
function extremos(c){const t=tabla(c);let W=0,S=150;
 for(let d=0;d<80;d++)if(t[d].orto>t[W].orto)W=d;
 for(let d=130;d<230;d++)if(t[d].ocaso>t[S].ocaso)S=d;return{W,S}}
/* días en que el Sol está sobre el horizonte a la hora h de reloj */
function diasConSol(c,h,hor){const t=tabla(c);let n=0;for(let d=0;d<N;d++){const u=h-desfase(d,c,hor);if(u>=t[d].orto&&u<=t[d].ocaso)n++}return n}
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],SEM=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
function fecha(d){const f=new Date(T0+d*DIA);return{dia:f.getUTCDate(),mes:f.getUTCMonth(),txt:f.getUTCDate()+' de '+MES[f.getUTCMonth()],sem:SEM[f.getUTCDay()]}}
/* h:mm, redondeado al minuto; da la vuelta a medianoche */
function hm(h){let m=Math.round(h*60);m=((m%1440)+1440)%1440;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')}
g.Solar={R,ORTO,CIVIL,DIA,AÑO,N,T0,CIUDADES,HORARIOS,D1,D2,MES,sol,altura,transito,cruce,desfase,reloj,instante,tabla,extremos,diasConSol,fecha,hm};
if(typeof module!=='undefined')module.exports=g.Solar;
})(typeof window!=='undefined'?window:globalThis);
