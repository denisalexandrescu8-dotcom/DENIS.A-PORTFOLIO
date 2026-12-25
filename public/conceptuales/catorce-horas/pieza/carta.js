(function(){
const M=Motor,C=CARTA,$=s=>document.querySelector(s),platos=M.orden(C),ollas=platos.filter(p=>p.olla).sort((a,b)=>b.min-a.min);
const A=M.aMin(C.apertura),Z=M.aMin(C.cierre);
const cifra=['ninguna','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis'];
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
const L=LOGO.normal,lg=$('#logo');lg.setAttribute('viewBox',`0 ${-L.h-3} ${L.w} ${L.h+5}`);lg.innerHTML=`<path d="${L.d}"/>`;
const reloj=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const q=new URLSearchParams(location.search).get('hora');
let sigue=!(q&&/^\d{1,2}:\d{2}$/.test(q)),ahora=sigue?reloj():M.aMin(q)%1440,H=560,W=390;
const tira=$('#tira');
/* una capa con todos los platos; la segunda, en remolacha, enseña lo que ya está en el fuego */
const estilo=p=>{const h=p.min/60,an=innerWidth>=900,px=an?25+5.6*h:(22.5+3.35*h)*Math.min(1,(innerWidth-92)/298);return`font-size:${px.toFixed(1)}px;font-style:${p.dulce?'italic':'normal'};font-variation-settings:${M.fvs(M.peso(h),Math.min(M.ancho(h),an?140:126),px*.75).replace(/"/g,"'")}`};
const ficha=p=>`<article class="plato" data-id="${p.id}"><p class="f">${p.frase}</p><p class="d"><span class="s"></span><span class="e">${M.euros(p.precio)}</span></p><h3 class="n" style="${estilo(p)}">${p.nombre}<i></i></h3></article>`;
function monta(){
  const an=innerWidth>=900;W=tira.clientWidth;H=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--H'));
  let r='';const g0=an?1:.9,g1=an?6.2:5.4;for(let m=1;m<=840;m++){const g=g0+(g1-g0)*m/840,l=m%60==0?(an?36:26):m%10==0?(an?22:17):(an?13:10);r+=`<rect y="${(m*H/60-(m==840?g:g/2)).toFixed(2)}" width="${l}" height="${g.toFixed(2)}"/>`}
  let hs='';for(let h=1;h<=14;h++)hs+=`<span class="h" style="top:${h*H-(h==14?3:0)}px;font-variation-settings:'wght' ${Math.max(300,M.peso(h))},'wdth' 90,'opsz' 14">${h} h</span>`;
  const capa=`<svg class="regla" width="40" height="${(M.H+M.COLA/M.MM_H)*H}" aria-hidden="true">${r}</svg><svg class="hilos" width="140" height="${2*H}" aria-hidden="true"></svg>${hs}${platos.map(ficha).join('')}`;
  tira.innerHTML=`<div class="capa puerro">${capa}</div><div class="capa fuego" aria-hidden="true">${capa}</div><div class="linea" aria-hidden="true"><b></b></div>`;
  for(const c of tira.querySelectorAll('.fuego [id]'))c.removeAttribute('id');
  tira.querySelectorAll('.puerro .plato').forEach(e=>e.id=e.dataset.id);
  pinta();
  /* la línea base del nombre cae en su marca exacta; si dos se pisan, la etiqueta baja y un hilo la une a su minuto */
  const el={};for(const p of platos)el[p.id]=[...tira.querySelectorAll(`[data-id="${p.id}"]`)];
  const med=p=>{const e=el[p.id][0],b=e.getBoundingClientRect(),i=e.querySelector('i').getBoundingClientRect();return i.bottom-b.top};
  const d=M.disponer(platos,{pos:p=>p.min/60*H,formas:['bloque'],aire:0,alto:p=>med(p)+(an?14:12),pie:()=>an?8:7});
  let hi='';const x0=an?13:10,x1=an?112:69;for(const o of d){for(const e of el[o.p.id])e.style.top=(o.base-med(o.p))+'px';if(o.hilo)hi+=`<path d="M${x0+2} ${o.y}H${x0+8}L${x1-10} ${o.base-5}H${x1}"/>`}
  tira.querySelectorAll('.hilos').forEach(s=>s.innerHTML=hi);
  window.__disposicion=d.map(o=>[o.p.id,o.y,o.base,!!o.hilo]);
}
function pinta(){
  const abierta=ahora>=A&&ahora<Z,cerrada=ahora>=Z;
  const corte=cerrada?(M.H+M.COLA/M.MM_H)*H:Math.max(0,(A-ahora)/60*H);
  tira.querySelector('.fuego').style.clipPath=`inset(${corte}px 0 0 0)`;
  const li=tira.querySelector('.linea');li.hidden=cerrada||abierta;li.style.top=corte+'px';li.classList.toggle('arriba',corte<40);li.querySelector('b').textContent=`${M.hhmm(ahora)}. Lo de aquí abajo ya está en el fuego`;
  for(const p of platos){const e=M.estado(C,p,ahora);tira.querySelectorAll(`[data-id="${p.id}"] .s`).forEach(s=>s.textContent=`${M.dura(p.min)}. ${!p.olla?'Al momento':e.k=='lista'?'Lista':e.k=='fuego'?(e.lleva?'Lleva '+M.dura(e.lleva):'Entra ahora'):'Entra a las '+M.hhmm(M.entra(C,p))}`)}
  const en=ollas.filter(p=>M.estado(C,p,ahora).k=='fuego'),sig=ollas.filter(p=>M.estado(C,p,ahora).k=='espera').sort((a,b)=>M.entra(C,a)-M.entra(C,b))[0];
  const son=`${Math.floor(ahora/60)==1?'Es la':'Son las'} ${M.hhmm(ahora)}.`;let t;
  if(cerrada)t=`${son} La cocina está cerrada. A medianoche entra ${ollas[0].nombre.toLowerCase()=='rabo de toro'?'el rabo de toro':ollas[0].nombre.toLowerCase()}.`;
  else if(abierta)t=`${son} Está todo listo. Servimos hasta las ${C.cierre}.`;
  else t=`${son} Hay ${cifra[en.length]} ${en.length==1?'olla':'ollas'} en el fuego${sig?`. La siguiente entra a las ${M.hhmm(M.entra(C,sig))}.`:'.'}`;
  if($('.resumen').textContent!=t)$('.resumen').textContent=t;
  $('#ollas').innerHTML=ollas.map(p=>{const e=M.estado(C,p,ahora),x=e.k=='fuego'?(e.lleva?'lleva '+M.dura(e.lleva):'entra ahora'):e.k=='lista'?'lista, '+M.dura(p.min):e.k=='cerrada'?'mañana, '+M.hhmm(M.entra(C,p)):'entra a las '+M.hhmm(M.entra(C,p));const h=p.min/60;
    return`<li><a href="#${p.id}" class="${e.k=='fuego'||e.k=='lista'?'':'fuera'}"><span class="n" style="font-style:${p.dulce?'italic':'normal'};font-variation-settings:'wght' ${Math.max(200,M.peso(h))},'wdth' ${Math.min(112,M.ancho(h))},'opsz' 18">${p.nombre}</span><span class="t">${x}</span></a></li>`}).join('');
  $('#reloj').textContent=M.hhmm(ahora);const i=$('#hora');if(document.activeElement!==i||sigue)i.value=ahora;i.setAttribute('aria-valuetext',M.hhmm(ahora));
  $('#ahora').disabled=sigue;$('#etq').textContent=sigue?'Es la hora de tu reloj. Muévela':'Mira la cocina a otra hora';
}
$('#hora').addEventListener('input',e=>{sigue=false;ahora=+e.target.value;pinta()});
$('#ahora').addEventListener('click',()=>{sigue=true;ahora=reloj();pinta();$('#hora').focus()});
setInterval(()=>{if(sigue&&reloj()!=ahora){ahora=reloj();const f=document.activeElement&&document.activeElement.closest('#ollas a')&&document.activeElement.getAttribute('href');pinta();if(f)$(`#ollas a[href="${f}"]`).focus()}},5000);
$('#bebidas').innerHTML=C.bebidas.map(b=>{const mm=b.horas*M.MM_H,lejos=b.horas>M.H;const n=b.horas==0?'0 mm':lejos?Math.round(mm/1000).toLocaleString('es-ES',{useGrouping:'always'})+' m':(mm<1?mm.toFixed(1).replace('.',','):Math.round(mm))+' mm';
  return`<li><p class="m ${lejos?'':'fino'}" style="font-variation-settings:'wght' ${M.peso(b.horas)},'wdth' ${lejos?120:M.ancho(b.horas)},'opsz' 40">${n}</p><p class="n"><span>${b.nombre}</span><span>${M.euros(b.precio)}</span></p><p>${b.frase}</p></li>`}).join('');
$('#casa').textContent=`Solo comidas, de ${C.apertura} a ${C.cierre}. ${C.contacto.direccion}. Reservas en ${C.contacto.correo}. IVA incluido.`;
Promise.all([document.fonts.load('20px RS'),document.fonts.load('italic 20px RS')]).then(()=>{monta();if(location.hash)document.querySelector(location.hash)?.scrollIntoView();window.listo=true});
let t,w0=innerWidth;addEventListener('resize',()=>{if(innerWidth!=w0){w0=innerWidth;clearTimeout(t);t=setTimeout(monta,120)}});
})();
