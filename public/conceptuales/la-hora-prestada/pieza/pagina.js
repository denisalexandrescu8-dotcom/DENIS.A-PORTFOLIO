/* pagina.js: una sola vista del tapiz y una cámara que baja con el scroll */
(()=>{
const S=Solar,$=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],Q=new URLSearchParams(location.search);
const quieto=matchMedia('(prefers-reduced-motion:reduce)'),NOM={actual:'Como ahora',invierno:'Siempre invierno',verano:'Siempre verano'},CON={actual:'el horario actual',invierno:'la hora de invierno todo el año',verano:'la hora de verano todo el año'},CORTO={'Santa Cruz de Tenerife':'Santa Cruz','Las Palmas de Gran Canaria':'Las Palmas'};
const lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mez=(a,b,t)=>a+(b-a)*t,suave=t=>t*t*t*(t*(6*t-15)+10),sale=t=>1-(1-t)**4;
const st={c:S.CIUDADES.find(c=>c.nombre===(Q.get('c')||'Vigo'))||S.CIUDADES[2],h:S.HORARIOS.includes(Q.get('h'))?Q.get('h'):'actual',m:480};
const T=new Tapiz($('#lienzo'));let vh,vw,alto,ph,E,H={},tira={},anim=null;
const px=h=>h*ph;

/* ---------- horas de reloj de los sucesos ---------- */
function sucesos(){
 const c=st.c,t=S.tabla(c),{W,S:V}=S.extremos(c),f=(d,k,h=st.h)=>t[d][k]+S.desfase(d,c,h);
 E={W,V,orto:f(W,'orto'),orto0:f(W,'orto','invierno'),orto1:f(W,'orto','verano'),alba:f(W,'alba'),noon:f(W,'noon'),noon1:f(W,'noon','verano'),doce:12,
  ocaso:f(V,'ocaso'),ocaso0:f(V,'ocaso','invierno'),ocaso1:f(V,'ocaso','verano'),anoche:f(V,'anoche')};
 E.ortoOtro=st.h==='verano'?E.orto0:E.orto1;E.ocasoOtro=st.h==='invierno'?E.ocaso1:E.ocaso0;E.fin=f(V,'anoche','verano')+1.05;
 E.f=f;E.t=t;E.medio=(E.orto+f(W,'ocaso'))/2;
 /* amanecer más tardío de todo el año con este horario */
 let L=0;for(let d=0;d<S.N;d++)if(f(d,'orto')>f(L,'orto'))L=d;E.L=L;
}
const dur=h=>{const m=Math.round(h*60);return Math.floor(m/60)+' horas y '+m%60+' minutos'},n=x=>x.toLocaleString('es');

/* ---------- textos ---------- */
function textos(){
 const c=st.c,{W,V,t,f}=E,en='En '+c.nombre,dW=t[W].ocaso-t[W].orto,dV=t[V].ocaso-t[V].orto,X={};
 X.fW=S.fecha(W).txt;X.fS=S.fecha(V).txt;
 X.noche=`Ese ${S.fecha(W).sem} tiene el amanecer más tardío del invierno en ${c.nombre}. Entre la puesta de sol del día anterior y la salida pasan ${dur(24-(t[W-1].ocaso-t[W].orto))}.`;
 X.alba=`<b class="chica">${S.hm(E.alba)}</b> Clarea. Con el cielo despejado ya se distinguen las cosas sin farolas.`;
 X.hOrto=S.hm(E.orto);X.tOrto=`Sale el sol en ${c.nombre} con ${CON[st.h]}.`;
 X.tOrtoOtro=st.h==='verano'?`<b class="chica">${S.hm(E.orto0)}</b> Aquí ya habría salido con el horario actual, que en enero es la hora de invierno.`:`<b class="chica">${S.hm(E.orto1)}</b> Con la hora de verano saldría aquí.`;
 const pasa=Math.round(f(E.L,'orto')*60)-Math.round(E.orto*60);
 X.octubre=pasa>=1?`Con el horario actual hay mañanas más oscuras que esta. El ${S.fecha(E.L).txt}, la víspera del cambio de hora, el sol sale en ${c.nombre} a las ${S.hm(f(E.L,'orto'))}.`:`Con ${CON[st.h]}, ninguna mañana amanece más tarde en ${c.nombre}.`;
 /* de las 12:00 al mediodía solar */
 const total=Math.round(E.noon*60)-720,huso=c.huso*60,ver=S.desfase(W,c,st.h)*60-huso,lon=Math.round(-c.lon*4),eot=total-huso-ver-lon;
 X.doce=`Son las 12:00 y al sol le faltan ${total} minutos para llegar arriba.`;
 const sg=v=>(v<0?'−':'+')+Math.abs(v),li=[];
 if(huso)li.push([huso,'porque la hora oficial va una por delante de la de Greenwich']);
 if(ver)li.push([ver,'por tener la hora de verano en enero']);
 li.push([lon,`porque ${c.nombre} está al ${lon<0?'este':'oeste'} de Greenwich`]);li.push([eot,'por la órbita y la inclinación de la Tierra, que cambian con la fecha']);
 X.sumas=li.map(([v,s])=>`<li><b>${sg(v)}</b><span>${s}</span></li>`).join('');
 X.hNoon=S.hm(E.noon);X.tNoon=`Mediodía solar en ${c.nombre}: el sol está en lo más alto, a ${Math.round(S.altura(S.transito(W,c.lon),c.lat,c.lon))} grados.`;
 X.h1940='Una hora prestada en 1940';
 X.t1940=(c.canarias?'En la península y Baleares, el sábado':'El sábado')+' 16 de marzo de 1940, a las 23:00, el reloj se adelantó una hora. La orden, publicada en el BOE, terminaba así:';
 X.t1940b='Aquella hora no se ha devuelto.';
 const fijo=st.h!=='actual';
 X.hAnual=fijo?'Un año sin escalones':'En marzo se va una hora. En octubre vuelve.';
 X.tAnual=st.h==='actual'?'Son 365 días seguidos. Los dos cortes son los cambios de hora: entre uno y otro, el amanecer y el anochecer caen una hora más tarde en el reloj.':st.h==='invierno'?`De marzo a octubre todo ocurre una hora antes que ahora. La línea de puntos marca por dónde va el horario actual.`:`De octubre a marzo todo ocurre una hora después que ahora. La línea de puntos marca por dónde va el horario actual.`;
 X.tarde=`Es la puesta de sol más tardía del año en ${c.nombre}. Desde que sale hasta que se pone pasan ${dur(dV)}.`;
 X.hOcaso=S.hm(E.ocaso);X.tOcaso=`Se pone el sol en ${c.nombre} con ${CON[st.h]}.`;
 X.tOcasoOtro=st.h==='invierno'?`<b class="chica">${S.hm(E.ocaso1)}</b> Con el horario actual, que en junio es la hora de verano, se pondría aquí.`:`<b class="chica">${S.hm(E.ocaso0)}</b> Con la hora de invierno ya se habría puesto.`;
 X.anoche=`<b class="chica">${S.hm(E.anoche)}</b> Ya hacen falta farolas.`;
 X.fin=`Ese día hay ${dur(dV)} de sol en ${c.nombre} con cualquiera de los tres. Lo que cambia es qué horas del reloj las reciben: las de la mañana o las de la tarde.`;
 const ci=ciud();X.hCiud=`${S.fecha(E.W).txt}, dieciséis amaneceres`;
 X.tCiud=`El sol sale primero en ${ci.a.nombre} y ${ci.min} minutos después en ${ci.b.nombre}, con el mismo reloj. Las dos ciudades canarias llevan su propia hora. Toca una tira para llevarte el reportaje allí.`;
 X.tablaT=`Tabla de ${c.nombre}: salida y puesta de sol el día 15 de cada mes`;
 $$('[data-t]').forEach(e=>{const k=e.dataset.t;if(X[k]!==undefined&&e.innerHTML!==X[k])e.innerHTML=X[k]});
 const col=(k,h)=>S.hm(h);
 $('#tresA').innerHTML=S.HORARIOS.map(h=>`<button type="button" data-h="${h}" aria-pressed="${h===st.h}"><strong>${S.hm(f(W,'orto',h))}</strong><span>${NOM[h]}</span></button>`).join('');
 $('#tresB').innerHTML=S.HORARIOS.map(h=>`<div><strong>${S.hm(f(V,'ocaso',h))}</strong></div>`).join('');
 $('#f1').innerHTML=st.h==='actual'?'<b>28 de marzo</b>A las 2:00 pasan a ser las 3:00':'<b>28 de marzo</b>No se toca el reloj';
 $('#f2').innerHTML=st.h==='actual'?'<b>31 de octubre</b>A las 3:00 vuelven a ser las 2:00':'<b>31 de octubre</b>No se toca el reloj';
 if(c.canarias&&st.h==='actual'){$('#f1').innerHTML='<b>28 de marzo</b>A la 1:00 pasan a ser las 2:00';$('#f2').innerHTML='<b>31 de octubre</b>A las 2:00 vuelve a ser la 1:00'}
 $('#tabla').innerHTML='<table><thead><tr><th>Mes</th>'+S.HORARIOS.map(h=>`<th>${NOM[h]}</th>`).join('')+'</tr></thead><tbody>'+S.MES.map((m,i)=>{const d=Math.round((Date.UTC(2027,i,15)-S.T0)/S.DIA);return`<tr><th>${m}</th>`+S.HORARIOS.map(h=>`<td>${S.hm(f(d,'orto',h))} a ${S.hm(f(d,'ocaso',h))}</td>`).join('')+'</tr>'}).join('')+'</tbody></table>';
 $('#lienzo').setAttribute('aria-label',`Color del cielo en ${c.nombre} cada día y cada hora de 2027 con ${CON[st.h]}. El ${X.fW} el sol sale a las ${X.hOrto}; el ${X.fS} se pone a las ${X.hOcaso}.`);
 cuenta();
}
function cuenta(){
 $('#preg').innerHTML=`Días de 2027 con sol a las <b class="d">${S.hm(st.m/60)}</b> en ${st.c.nombre}`;
 $('#tresC').innerHTML=S.HORARIOS.map(h=>`<div class="${h===st.h?'on':''}"><strong>${S.diasConSol(st.c,st.m/60,h)}</strong><span>${NOM[h]}</span></div>`).join('');
 const m=$('#mando'),hh=alto/24;m.style.top=st.m/60*hh+'px';$('i',m).textContent=S.hm(st.m/60);m.setAttribute('aria-valuenow',st.m);m.setAttribute('aria-valuetext',S.hm(st.m/60)+'. '+S.HORARIOS.map(h=>NOM[h]+', '+S.diasConSol(st.c,st.m/60,h)+' días con sol').join('. '));
 /* la línea cambia de tinta donde hay sol, así se cuenta a ojo */
 let a='',b='',luz=null,x0=0;const cierra=d=>{if(luz!==null){if(luz)a+=`M${x0} 2H${d}`;else b+=`M${x0} 2H${d}`}x0=d};
 for(let d=0;d<=S.N;d++){const l=d<S.N?(st.m/60>=E.f(d,'orto')&&st.m/60<=E.f(d,'ocaso')):!luz;if(l!==luz){cierra(d);luz=l}}
 $('svg',m).innerHTML=`<path d="${b}" stroke="#FFF4E2" stroke-width="3" vector-effect="non-scaling-stroke" stroke-dasharray="3 6"/><path d="${a}" stroke="#0B1026" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
 const bl=$('#cuenta'),bh=bl.offsetHeight/hh,h=st.m/60;let y=E.medio;const g=26/hh+.25;
 if(h>y-bh/2-g&&h<y+bh/2+g)y=h<E.medio?h+g+bh/2:h-g-bh/2;bl.style.top=y*hh+'px';tono($('#cuenta'),1);
}
/* ---------- dieciséis tiras ---------- */
let CI;function ciud(){const d=E.W,o=S.CIUDADES.filter(c=>c.huso).map(c=>({c,u:S.tabla(c)[d].orto})).sort((a,b)=>a.u-b.u);
 return{a:o[0].c,b:o.at(-1).c,min:Math.round(o.at(-1).u*60)-Math.round(o[0].u*60)}}
const CH0=5.6,CHN=8;
function tiras(){
 const box=$('#ciudades');if(!CI){CI=[...S.CIUDADES].sort((a,b)=>a.lon-b.lon);CI.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.style.setProperty('--r',i*28+'ms');b.innerHTML=`<span>${CORTO[c.nombre]||c.nombre}</span><em></em>`;b.onclick=()=>pon({c});box.insertBefore(b,$('.pie',box));c.b=b})}
 const HV=CHN*1.68,h0=CH0-CHN*.34;
 for(const c of CI){const w=E.W,t=S.tabla(c)[w],des=S.desfase(w,c,st.h),p=[];
  /* degradado en horas de invierno de su huso; el horario lo desliza */
  for(let i=0;i<=80;i++){const h=h0+HV*i/80;p.push(Cielo.css(S.altura(S.T0+w*S.DIA+(h-c.huso)*36e5,c.lat,c.lon))+' '+(i/80*100).toFixed(2)+'%')}
  c.b.style.setProperty('--g','linear-gradient('+p.join(',')+')');c.b.style.setProperty('--dy',(des-c.huso)/HV*100+'%');
  const o=t.orto+des;$('em',c.b).textContent=S.hm(o);$('em',c.b).style.top=`calc(${(o-CH0)/CHN*100}% + 7px)`;
  c.b.setAttribute('aria-pressed',c===st.c);c.b.setAttribute('aria-label',`${c.nombre}, amanece a las ${S.hm(o)}`)}
}
/* ---------- colocación ---------- */
function mide(){
 const sonda=document.documentElement;vh=innerHeight;vw=sonda.clientWidth;sonda.style.setProperty('--vh',vh+'px');alto=vh-parseFloat(getComputedStyle(sonda).getPropertyValue('--barra'));
 ph=Math.max(286,Math.min(400,vh*.345));sonda.style.setProperty('--ph',ph+'px');
 const dpr=Math.min(2,devicePixelRatio||1);T.tam(Math.round(vw*dpr),Math.round(alto*dpr));
}
function coloca(){
 const c=st.c;
 tira.manana={h0:E.orto0-3.15,h1:E.noon1+1.05+2.75,d:E.W};tira.tarde={h0:E.ocaso0-2.25,h1:E.fin+1.55,d:E.V};
 {const g=$('[data-e=ortoOtro]'),v=st.h==='verano';g.classList.toggle('arriba',v);g.dataset.m=v?-.06:.05;$('#manana .unahora').style.setProperty('--lb','80%');$('#tarde .unahora').style.setProperty('--lb',st.h==='invierno'?'82%':'50%')}
 for(const k in tira){const s=$('#'+k),z=tira[k];s.style.height=px(z.h1-z.h0)+'px';z.s=s;
  $$('.eje',s).forEach(e=>e.remove());for(let h=Math.ceil(z.h0+.1);h<z.h1-.1;h++){const e=document.createElement('span');e.className='eje tono';e.textContent=(h%24)+':00';e.style.top=px(h-z.h0)+'px';e.setAttribute('aria-hidden','true');s.append(e)}
  $$('[data-e]',s).forEach(e=>{const y=px(E[e.dataset.e]+(+e.dataset.m||0)-z.h0);if(e.classList.contains('arriba')){e.style.top='';e.style.bottom=px(z.h1-z.h0)-y+'px'}else{e.style.bottom='';e.style.top=y+'px'};if(e.dataset.alto)e.style.height=px(+e.dataset.alto)+'px'});
  $$('[data-l]',s).forEach(e=>e.style.top=px(E[e.dataset.l]-z.h0)-1+'px')}
 $$('.hueco').forEach(e=>e.style.height=vh*1.15+'px');$('#anual').style.height=vh*2+'px';$('#comparador').style.height=vh*2.2+'px';
 $$('.año [data-c]').forEach(e=>e.style.top=(e.dataset.c==='medio'?E.medio:+e.dataset.c)*alto/24+'px');
 const w=vw/365;$('#f1').style.cssText='top:9%;left:'+(S.D1*w+(vw<720?8:14))+'px';$('#f2').style.cssText='top:9%;text-align:right;right:'+(vw-S.D2*w+(vw<720?8:14))+'px';
 if(vw<720){$('#f1').style.width=(S.D2-S.D1)*w/2-12+'px';$('#f2').style.width=$('#f1').style.width}
 $$('.año .fija').forEach(f=>{$$('.eh,.em',f).forEach(e=>e.remove());for(const h of[6,12,20]){const e=document.createElement('span');e.className='eh tono d';e.textContent=h+':00';e.style.top=h*alto/24+'px';e.setAttribute('aria-hidden','true');f.append(e)}
  S.MES.forEach((m,i)=>{const e=document.createElement('span');e.className='em tono d';e.textContent=vw<1000?m.slice(0,3):m;const d=(Date.UTC(2027,i,1)-S.T0)/S.DIA;e.style.left=(d*w+(vw<720?3:6))+'px';e.setAttribute('aria-hidden','true');f.append(e)})});
 rastro();
}
function rastro(){
 const c=st.c,t=E.t,s=$('#rastro');if(st.h==='actual'){s.innerHTML='';return}
 const ln=(k,a,b)=>{let p='';for(let d=a;d<=b;d++){const y=t[d][k]+S.desfase(Math.min(d,b),c,'actual');p+=(p?'L':'M')+d+' '+y.toFixed(3)+'h1'}return p};
 const tr=st.h==='verano'?[[0,S.D1-1],[S.D2,364]]:[[S.D1,S.D2-1]];
 const cre='#FFF4E2',tin='#0B1026',cO=st.h==='verano'?cre:tin,cP=st.h==='verano'?tin:cre;
 s.innerHTML=tr.map(([a,b])=>`<path d="${ln('orto',a,b)}" stroke="${cO}"/><path d="${ln('ocaso',a,b)}" stroke="${cP}"/>`).join('');
}
/* ---------- tinta de cada texto según el cielo que tiene detrás ---------- */
const LC=.905,LT=.0056,con=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
function fondo(e){ /* luminancias del cielo bajo el rectángulo del texto, en su vista de referencia */
 const r=document.createRange();r.selectNodeContents(e);let R=[...r.getClientRects()].filter(q=>q.width>1&&q.height>1);if(e.matches('.linea,.hora')||!R.length)R=[e.getBoundingClientRect()];
 const s=e.closest('.tira'),o=[],c=st.c;
 for(const q of R){for(const fy of[.18,.5,.86]){
  if(s){const z=tira[s.id],h=z.h0+(q.top+q.height*fy-s.getBoundingClientRect().top)/ph;o.push(Cielo.lum(S.altura(S.instante(z.d,h,c,st.h),c.lat,c.lon)))}
  else{const f=e.closest('.fija').getBoundingClientRect();for(let k=0;k<=8;k++){const d=lim(Math.floor((q.left+q.width*k/8-f.left)/vw*365),0,364),h=(q.top+q.height*fy-f.top)/alto*24;o.push(Cielo.lum(S.altura(S.instante(d,h,c,st.h),c.lat,c.lon)))}}}}
 return o;
}
function tono(e){const f=fondo(e),a=Math.min(...f.map(l=>con(l,LC))),b=Math.min(...f.map(l=>con(l,LT)));e.style.setProperty('--t',a>=b?'#FFF4E2':'#0B1026');e.style.setProperty('--foco',a>=b?'#FFF4E2':'#0B1026');return Math.max(a,b)}
function hojas(){ /* contraste real de cada texto con la tinta de su bloque */
 const r=[];$$('.tono').filter(e=>e.offsetParent).forEach(b=>{if(b.style.visibility==='hidden')return;const L=b.style.getPropertyValue('--t')==='#FFF4E2'?LC:LT,h=$$('p,h2,strong,span,li,blockquote',b).filter(e=>e.offsetParent&&e.textContent.trim()&&!e.querySelector('p,h2,strong,li')&&(e.matches('p,li')||!e.closest('p,li')));
  (h.length?h:[b]).forEach(e=>{const g=parseFloat(getComputedStyle(e).fontSize)>=24;r.push([e.dataset.t||e.id||(e.className+' '+e.textContent.slice(0,16)),Math.min(...fondo(e).map(l=>con(l,L))),g])})});return r}
function tonos(){ /* los bloques con salto de color por dentro se tiñen por partes */
 const r=[];$$('.tono').filter(e=>e.offsetParent!==null).forEach(e=>r.push([e,tono(e)]));$$('.linea,.unahora').forEach(e=>tono(e));r.forEach(([e,v])=>{if(e.matches('.eje,.eh'))e.style.visibility=v<4.5?'hidden':''});return r}
function tonoTrans(){ /* mide con todo ya en su sitio final */const x=document.createElement('style');x.textContent='*{transition:none!important}';document.head.append(x);document.body.offsetHeight;const r=tonos();document.body.offsetHeight;x.remove();return r}
/* ---------- cámara ---------- */
const TODO=[0,365,0,24];
function vista(k,y){const z=tira[k],h=z.h0+(y-z.s.offsetTop)/ph;return[z.d,z.d+1,h,h+alto/ph]}
/* primero se ensancha la tira y luego se baja a la hora; al alejarse, al revés */
function acerca(A,B,u,sale){const r=[];for(const i of[0,2]){const t=sale?(i?suave(lim(u/.62)):suave(lim((u-.3)/.7))):(i?suave(lim((u-.38)/.62)):suave(lim(u/.7)));const a=A[i+1]-A[i],b=B[i+1]-B[i],w=a*(b/a)**t,k=(w-b)/(a-b||1);r[i]=B[i]+(A[i]-B[i])*k;r[i+1]=r[i]+w}return r}
function camara(y){
 const m=$('#manana'),a=$('#anual'),t=$('#tarde'),q=$('#comparador'),p=alto*.12;
 const F=[[vh*.12,m.offsetTop-vh*.62,'manana',1],[m.offsetTop+m.offsetHeight-vh*.5,a.offsetTop,'manana',0],[a.offsetTop+a.offsetHeight-vh,t.offsetTop-vh*.62,'tarde',1],[t.offsetTop+t.offsetHeight-vh*.5,q.offsetTop,'tarde',0]];
 for(const[y0,y1,k,entra]of F){if(y<y0){return entra?[...TODO]:vista(k,y)}if(y<y1){const u=(y-y0)/(y1-y0),v=vista(k,y);return entra?acerca(TODO,v,u):acerca(v,TODO,u,1)}}
 return[...TODO];
}
/* ---------- pintar ---------- */
let sucio=true;const lug={lat:0,lon:0,nombre:''};
function pinta(){
 T.cam=camara(scrollY);const w=T.cam[1]-T.cam[0];T.costura=.08*lim((60-w)/40)*lim((w-3)/6);T.pinta();$('#rastro').style.opacity=w>360?1:0;
}
let ulty=-1;function bucle(ts){
 if(anim){const e=ts-anim.t0,z=T.cam[1]-T.cam[0]<30;let vivo=false;
  const u=lim(e/anim.dc);lug.lat=mez(anim.a.lat,st.c.lat,suave(u));lug.lon=mez(anim.a.lon,st.c.lon,suave(u));if(u<1)vivo=true;
  for(let d=0;d<365;d++){const r=z?0:anim.r[d],v=lim((e-r)/850);T.des[d]=mez(anim.de[d],anim.ha[d],suave(v));if(v<1)vivo=true}
  T.lugar=lug;if(!vivo){anim=null}sucio=true}
 if(sucio||scrollY!==ulty){ulty=scrollY;sucio=false;if(scrollY<$('#ciudades').offsetTop)pinta()}
 requestAnimationFrame(bucle);
}
/* ---------- cambios ---------- */
const regla=document.createElement('span');regla.className='oculto';regla.style.cssText='width:auto;white-space:nowrap;visibility:hidden';document.body.append(regla);
function selectores(){$$('select.ciudad').forEach(s=>{const k=getComputedStyle(s);s.value=st.c.nombre;regla.style.font=k.font;regla.style.letterSpacing=k.letterSpacing;regla.textContent=st.c.nombre;s.style.width=regla.offsetWidth+parseFloat(k.paddingRight)+4+'px'})}
function pon(n,mudo){
 const antes={...st};Object.assign(st,n);
 /* si estás en mitad de la tira, no te muevo del suceso que estabas mirando */
 const y=scrollY,k=Object.keys(tira).find(k=>tira[k].s&&y+alto/2>tira[k].s.offsetTop&&y+alto/2<tira[k].s.offsetTop+tira[k].s.offsetHeight),rel=k?(y-tira[k].s.offsetTop):0;
 const fijoCiu=!k&&antes.c!==st.c?(['ciudades','comparador','anual','metodo'].map(i=>$('#'+i)).filter(e=>y+alto/2>e.offsetTop).sort((a,b)=>b.offsetTop-a.offsetTop)[0]):null,relF=fijoCiu?y-fijoCiu.offsetTop:0;
 sucesos();selectores();textos();coloca();tiras();tonoTrans();cuenta();
 if(k)scrollTo(0,tira[k].s.offsetTop+rel);else if(fijoCiu)scrollTo(0,fijoCiu.offsetTop+relF);
 $$('#barra input').forEach(i=>i.checked=i.value===st.h);
 const ha=Array.from({length:365},(_,d)=>S.desfase(d,st.c,st.h));
 if(mudo||quieto.matches){for(let d=0;d<365;d++)T.des[d]=ha[d];Object.assign(lug,{lat:st.c.lat,lon:st.c.lon});T.lugar=lug;anim=null}
 else{const dist=d=>Math.min(Math.abs(d-S.D1),Math.abs(d-S.D2));anim={t0:performance.now(),dc:antes.c===st.c?1:1100,a:{...lug},de:Array.from(T.des),ha,r:ha.map((_,d)=>dist(d)*5.2)}}
 if(!mudo)$('#voz').textContent=`${st.c.nombre}, ${NOM[st.h].toLowerCase()}. El ${S.fecha(E.W).txt} amanece a las ${S.hm(E.orto)}. El ${S.fecha(E.V).txt} el sol se pone a las ${S.hm(E.ocaso)}.`;
 sucio=true;
}
const orden=[...S.CIUDADES].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
$$('select.ciudad').forEach(s=>{s.innerHTML=orden.map(c=>`<option>${c.nombre}</option>`).join('');s.onchange=()=>pon({c:S.CIUDADES.find(c=>c.nombre===s.value)})});
$$('#barra input').forEach(i=>i.onchange=()=>pon({h:i.value}));
document.addEventListener('click',e=>{const b=e.target.closest('#tresA button');if(b){const h=b.dataset.h;pon({h});$(`#tresA [data-h=${h}]`).focus({preventScroll:true})}});
const man=$('#mando');let coge=false;const aHora=y=>{st.m=lim(Math.round(y/alto*24*12)*5,300,1410);cuenta()};
man.addEventListener('pointerdown',e=>{coge=true;man.setPointerCapture(e.pointerId)});
man.addEventListener('pointermove',e=>{if(coge)aHora(e.clientY-man.parentNode.getBoundingClientRect().top)});
for(const k of['pointerup','pointercancel'])man.addEventListener(k,()=>coge=false);
man.addEventListener('keydown',e=>{const p={ArrowUp:-5,ArrowLeft:-5,ArrowDown:5,ArrowRight:5,PageUp:-60,PageDown:60}[e.key];if(p)st.m=lim(st.m+p,300,1410);else if(e.key==='Home')st.m=300;else if(e.key==='End')st.m=1410;else return;e.preventDefault();cuenta()});
let anchoAnt=innerWidth;addEventListener('resize',()=>{if(innerWidth===anchoAnt&&matchMedia('(pointer:coarse)').matches)return;anchoAnt=innerWidth;mide();pon({},true)});
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{mide();T.ciudad(st.c);pon({},true);requestAnimationFrame(bucle);window.listo=true});
/* para las pruebas y las capturas */
window.__p={pon:(c,h)=>pon({c:S.CIUDADES.find(x=>x.nombre===c)||st.c,h:h||st.h},true),contrastes:()=>{tonoTrans();return hojas()},mira:id=>{const e=$('#'+id);scrollTo(0,e.offsetTop)},E:()=>E,hora:(k,h)=>scrollTo(0,tira[k].s.offsetTop+(h-tira[k].h0)*ph),pinta};
})();
