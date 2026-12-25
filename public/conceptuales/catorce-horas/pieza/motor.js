/* Catorce horas: una sola regla para todo. 10 cm = 1 hora = 60 minutos.
   La tira, el dorso, la cuenta, el mantel, el posavasos, la tarjeta y la web salen de aquí y de carta.json. */
(function(G){
const PT=0.352778, MM_H=100, H=14, CAB=6, COLA=4;     // papel antes del cero y bajo la última marca, en mm
const M={PT,MM_H,H,CAB,COLA,LARGO:CAB+MM_H*H+COLA};
M.mm=min=>min/60*MM_H;
M.peso=h=>Math.round(100+800*Math.max(0,Math.min(H,h))/H);          // eje wght: 100 a 900
M.ancho=h=>Math.round((74+66*Math.max(0,Math.min(H,h))/H)*10)/10;     // eje wdth: 74 a 140
M.cuerpo=h=>11.2+3.2*Math.max(0,Math.min(H,h));                         // puntos: 11 a 56
M.trazo=h=>0.13+0.98*Math.max(0,Math.min(H,h))/H;                     // grosor de las rayas, en mm
M.fvs=(w,wd,op)=>`"wght" ${w},"wdth" ${wd},"opsz" ${Math.max(8,Math.min(144,op)).toFixed(1)}`;
M.dura=min=>{const h=Math.floor(min/60),m=min%60;return !h?`${m} min`:m?`${h} h ${m}`:`${h} h`};
M.duraLarga=min=>{const h=Math.floor(min/60),m=min%60,H=h?`${h} hora${h>1?'s':''}`:'',N=m?`${m} minuto${m>1?'s':''}`:'';return H&&N?`${H} y ${N}`:H||N||'0 minutos'};
M.hhmm=t=>{t=((Math.round(t)%1440)+1440)%1440;return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`};
M.aMin=s=>{const[a,b]=s.split(':').map(Number);return a*60+b};
M.euros=p=>(Number.isInteger(p)?String(p):p.toFixed(2).replace('.',','))+' €';
M.orden=c=>[...c.platos].sort((a,b)=>a.min-b.min);
M.entra=(c,p)=>M.aMin(c.apertura)-p.min;
/* Qué pasa con un plato a una hora del día (minutos desde las 00:00) */
M.estado=(c,p,ahora)=>{const A=M.aMin(c.apertura),C=M.aMin(c.cierre),e=A-p.min;
  if(ahora>=C)return{k:'cerrada',t:`Mañana a las ${M.hhmm(e)}`};
  if(!p.olla)return ahora>=A?{k:'pedir',t:'Se hace cuando lo pides'}:{k:'espera',t:'Se hace cuando lo pides, desde las '+c.apertura};
  if(ahora>=A)return{k:'lista',t:'Lista en la cocina'};
  if(ahora>=e)return{k:'fuego',lleva:ahora-e,falta:A-ahora,t:ahora===e?'Entra ahora':`Lleva ${M.duraLarga(ahora-e)}`};
  return{k:'espera',falta:e-ahora,t:`Entra a las ${M.hhmm(e)}`}};
/* Coloca etiquetas sin mover nunca la marca. alto(p,forma) da la altura de cada forma, de mejor a peor.
   Si una forma no cabe entre la etiqueta anterior y su marca, prueba la siguiente; la última se desplaza hacia abajo con un hilo. */
M.disponer=(platos,{pos,alto,formas,aire,pie=()=>0})=>{let fondo=0;return platos.map(p=>{const y=pos(p);
  for(const f of formas){const a=alto(p,f);if(y-a>=fondo+(f===formas[0]?aire:0)){fondo=y+pie(p,f);return{p,y,base:y,forma:f,alto:a}}}
  const f=formas[formas.length-1],a=alto(p,f),base=fondo+a;fondo=base+pie(p,f);return{p,y,base,forma:f,alto:a,hilo:true}})};
if(typeof module!=='undefined')module.exports=M;else G.Motor=M;
})(typeof window!=='undefined'?window:globalThis);
