(()=>{
const $=s=>document.querySelector(s),P=D.piezas,quieto=matchMedia('(prefers-reduced-motion:reduce)');
const ico=(p,t,a='#F7F4EA',b='#E0A526',c='')=>`<svg class="${c}" viewBox="0 0 ${t} ${t}" aria-hidden="true"><path fill="${a}" d="${p['c'+t]}"/><path fill="${b}" d="${p['g'+t]}"/></svg>`;
$('.logo').innerHTML=LOGO;$('.dib svg').outerHTML=ico(P.find(p=>p.id=='lapiz'),24,'#062A1E','#062A1E');
const pared=$('.pared'),dice=$('.dice'),q=$('#q'),ab=$('.abierto'),velo=$('.velo'),lib=$('.libreta'),nav=$('nav');
P.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='c k'+((i*7+(i/12|0)*2)%4);b.tabIndex=i?-1:0;b.setAttribute('role','gridcell');b.setAttribute('aria-label',`Cajón ${p.n}, ${p.nombre}`);
  b.innerHTML=ico(p,48)+`<span>${p.n}</span>`;b.onclick=()=>abre(i);b.onmouseenter=b.onfocus=()=>asoma(i);b.onmouseleave=b.onblur=()=>asoma(-1);pared.append(b);p.el=b});
D.verbos.forEach((v,k)=>{const b=document.createElement('button');b.type='button';b.textContent=v.v;b.setAttribute('aria-pressed','false');b.onclick=()=>verbo(k);nav.append(b)});
const enc=Buscar.Indice(D);let formas=null,lista=[],verboActivo=-1,cual=-1,espera=0;
const movil=()=>innerWidth<=820;
const SALUDO='96 cajones, ordenados por lo que hacen.';let guarda=null;
function asoma(i){if(guarda!==null){dice.innerHTML=guarda;guarda=null}if(i<0||document.body.classList.contains('busca')||!lib.hidden||dice.contains(document.activeElement))return;guarda=dice.innerHTML;dice.innerHTML=`<b>Cajón ${P[i].n}.</b> ${P[i].nombre}`}
function pinta(r,frase){guarda=null;lista=r;document.body.classList.toggle('busca',!!r.length);P.forEach(p=>p.el.classList.remove('si','uno','dos'));r.forEach((i,k)=>P[i].el.classList.add('si',k?(k<4?'dos':'si'):'uno'));dice.innerHTML=frase||''}
const enlace=i=>`<button type="button" data-i="${i}">${ico(P[i],24)}${P[i].nombre}</button>`;
dice.onclick=e=>{const b=e.target.closest('button');if(b)abre(+b.dataset.i)};
function verbo(k){const mismo=verboActivo===k;limpia();if(mismo)return;verboActivo=k;[...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
  const r=P.map((p,i)=>i).filter(i=>P[i].v===k);document.body.classList.add('busca');lista=r;P.forEach(p=>p.el.classList.remove('uno','dos'));r.forEach(i=>P[i].el.classList.add('si'));dice.innerHTML=`<b>${D.verbos[k].v}.</b> ${D.verbos[k].t}`;if(movil())lleva(r[0],90)}
function limpia(){verboActivo=-1;[...nav.children].forEach(b=>b.setAttribute('aria-pressed','false'));P.forEach(p=>p.el.classList.remove('si','uno','dos'));document.body.classList.remove('busca');lista=[];guarda=null;dice.innerHTML=SALUDO}
function lleva(i,hueco=170,ya){const y=P[i].el.getBoundingClientRect();if(y.top<hueco||y.bottom>innerHeight-20)scrollTo({top:scrollY+y.top-hueco,behavior:ya||quieto.matches?'instant':'smooth'})}
function busca(abrir){clearTimeout(espera);const t=q.value.trim();$('.borra').hidden=!t;if(!t){limpia();return}
  [...nav.children].forEach(b=>b.setAttribute('aria-pressed','false'));verboActivo=-1;
  let r=enc(t);const tope=r.length?r[0].s:0;r=r.filter((x,k)=>k<5&&x.s>tope*.42);
  if(!r.length||tope<4){pinta([],'No sé qué es. Di para qué sirve o dibújalo.');return}
  const I=r.map(x=>x.i);pinta(I,`<b>Cajón ${P[I[0]].n}.</b> ${enlace(I[0])}${I.length>1?'<span>También puede ser</span>'+I.slice(1).map(enlace).join(''):''}`);
  if(movil()&&!abrir)return;if(abrir)abre(I[0]);else espera=setTimeout(()=>{if(q.value.trim()===t&&ab.hidden&&lib.hidden)abre(I[0],true)},1100)}
q.oninput=()=>busca(false);$('form').onsubmit=e=>{e.preventDefault();busca(true);if(movil())q.blur()};
$('.borra').onclick=()=>{q.value='';busca();q.focus()};$('.logo').onclick=e=>{e.preventDefault();q.value='';busca();scrollTo(0,0)};
// ---------- el cajón que se abre
const N=v=>v.toFixed(2);
const lista_o=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' o '+a[a.length-1];
function monton(p,k){let s=k*97+13,az=()=>(s=(s*16807+11)%2147483647)/2147483647;az();let o='';for(let n=0;n<9;n++){const f=n<4?0:1,x=f?(n-4)*24.5-8+az()*7:n*30-4+az()*8;o+=`<i style="left:${N(x)}%;bottom:${f?-46-az()*14:-2-az()*12}px;transform:rotate(${Math.round((az()-.5)*200)}deg);filter:brightness(${f?1:.72})">${ico(p,48,'#5A3413','#9C5A0E')}</i>`}return o}let vuelve=null;
function abre(i,solo){const era=cual;if(era>=0)P[era].el.classList.remove('ido');cual=i;const p=P[i];if(movil())lleva(i,70,true);
  const l=p.nombre.length>13;vuelve=solo?q:p.el;
  ab.innerHTML=`<div class="dentro">${monton(p,i)}<div><h2 id="nom" class="${l?'l':''}">${p.nombre}</h2><p class="pq">${p.para}</p><p>También se llama ${lista_o(p.otros)}.</p><p>La gente pide «${p.pide.join('» o «')}».</p></div></div><div class="fr">${ico(p,48,'#F7F4EA','#E0A526','ic')}<div class="et ${l?'l':''}">${p.nombre}<i>${p.n}</i></div></div><button type="button" class="x" aria-label="Cerrar el cajón"><svg viewBox="0 0 24 24"><path d="M4 4L20 20M20 4L4 20"/></svg></button>`+(lista.length>1&&lista.includes(i)?`<button type="button" class="pasa a" aria-label="Anterior"><svg viewBox="0 0 24 36"><path d="M19 4L6 18L19 32"/></svg></button><button type="button" class="pasa b" aria-label="Siguiente"><svg viewBox="0 0 24 36"><path d="M5 4L18 18L5 32"/></svg></button>`:'');
  ab.querySelector('.x').onclick=cierra;ab.querySelectorAll('.pasa').forEach((b,k)=>b.onclick=()=>pasa(k?1:-1));
  ab.hidden=velo.hidden=false;p.el.classList.add('ido');
  const r=p.el.getBoundingClientRect(),w=ab.offsetWidth,h=ab.offsetHeight,fr=ab.querySelector('.fr'),de=ab.querySelector('.dentro'),fh=fr.offsetHeight,m=movil()?8:64;
  const e=Math.min(1,(innerHeight-16)/h,(innerWidth-16)/w);let x=r.left+r.width/2-w*e/2,y=r.top+r.height/2-h*e*.55;x=Math.max(Math.min(m,(innerWidth-w*e)/2),Math.min(innerWidth-w*e-Math.min(m,(innerWidth-w*e)/2),x));y=Math.max(8,Math.min(innerHeight-h*e-8,y));
  ab.style.transform=`translate(${N(x)}px,${N(y)}px) scale(${N(e)})`;
  if(!solo||true)ab.querySelector('.x').focus({preventScroll:true});if(solo)q.focus({preventScroll:true});
  if(quieto.matches)return;
  // el frente sale del hueco, crece porque se acerca, y detrás aparece lo de dentro
  const sx=r.width/(w*e),sy=r.height/(fh*e),dx=(r.left-x)/e,dy=(r.top-(y+(h-fh)*e))/e;
  fr.style.transformOrigin='0 0';const op={duration:560,easing:'cubic-bezier(.22,.9,.24,1)',fill:'backwards'};
  fr.animate([{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`},{transform:'none'}],op);
  de.style.transformOrigin='50% 100%';const hh=h-fh;de.animate([{transform:`translate(${dx+w*sx/2-w/2}px,${dy}px) scale(${sx*.94},.02)`,filter:'brightness(.3)'},{transform:'none',filter:'none'}],op);
  de.lastChild.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:620});velo.animate([{opacity:0},{opacity:1}],260)}
function cierra(){if(ab.hidden)return;const p=P[cual];cual=-1;const fin=()=>{ab.hidden=velo.hidden=true;p.el.classList.remove('ido');(vuelve||q).focus({preventScroll:true})};
  if(quieto.matches)return fin();const r=p.el.getBoundingClientRect(),a=ab.getBoundingClientRect(),fr=ab.querySelector('.fr'),f=fr.getBoundingClientRect(),e=a.width/ab.offsetWidth;
  const o={duration:300,easing:'cubic-bezier(.5,0,.75,.3)',fill:'forwards'};ab.querySelector('.dentro').animate([{transform:'none'},{transform:'scale(.9,.02)',filter:'brightness(.3)'}],{...o,duration:220});ab.querySelectorAll('.x,.pasa').forEach(b=>b.remove());
  velo.animate([{opacity:1},{opacity:0}],o);fr.animate([{transform:'none'},{transform:`translate(${(r.left-f.left)/e}px,${(r.top-f.top)/e}px) scale(${r.width/f.width},${r.height/f.height})`}],o).onfinish=()=>{if(cual<0)fin()}}
function pasa(d){const k=lista.indexOf(cual);if(k<0)return;const v=vuelve;abre(lista[(k+d+lista.length)%lista.length]);vuelve=v}
velo.onclick=cierra;
pared.onkeydown=e=>{const i=P.findIndex(p=>p.el===document.activeElement);if(i<0)return;const c=movil()?4:12,j={ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+c,ArrowUp:i-c,Home:0,End:95}[e.key];if(j===undefined||j<0||j>95)return;e.preventDefault();P[i].el.tabIndex=-1;P[j].el.tabIndex=0;P[j].el.focus()};
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!ab.hidden)cierra();else if(!lib.hidden)libreta(false);else if(q.value){q.value='';busca()}}
  else if(!ab.hidden&&(e.key==='ArrowRight'||e.key==='ArrowLeft')&&document.activeElement!==q)pasa(e.key==='ArrowRight'?1:-1);
  else if(e.key==='Tab'&&!ab.hidden){const b=[...ab.querySelectorAll('button')],k=b.indexOf(document.activeElement);e.preventDefault();b[(k+(e.shiftKey?-1:1)+b.length)%b.length].focus()}
  else if(e.key==='/'&&document.activeElement!==q&&ab.hidden){e.preventDefault();q.focus()}});
// ---------- dibujar
const cv=lib.querySelector('canvas'),cx=cv.getContext('2d');let trazos=[],vivo=null;
function huellas(){const c=document.createElement('canvas');c.width=c.height=72;const g=c.getContext('2d',{willReadFrequently:true});return P.map(p=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,72,72);g.scale(1.5,1.5);const s=new Path2D(p.c48+p.g48);g.fill(s);return Buscar.eje(g.getImageData(0,0,72,72).data,72)})}
const bocetos=()=>Object.entries(GARABATOS).map(([k,T])=>[P.findIndex(p=>p.id===k),Buscar.remuestrea(T,2)]);
function libreta(si){lib.hidden=!si;$('.dib').setAttribute('aria-expanded',si);if(si){q.value='';busca();trazos=[];dibuja();formas=formas||Buscar.Formas(huellas(),bocetos());dice.textContent='Con dos o tres rayas ya empieza a buscar.'}else{limpia();$('.dib').focus()}}
$('.dib').onclick=()=>libreta(lib.hidden);lib.querySelector('.cierra').onclick=()=>libreta(false);lib.querySelector('.limpia').onclick=()=>{trazos=[];dibuja();limpia()};
function dibuja(){const w=cv.width,h=cv.height=Math.round(w*cv.offsetHeight/cv.offsetWidth)||600;cx.clearRect(0,0,w,h);cx.strokeStyle='#0E4D36';cx.lineWidth=15;cx.lineCap=cx.lineJoin='round';trazos.forEach(t=>{cx.beginPath();t.forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y));if(t.length<2)cx.lineTo(t[0][0]+.1,t[0][1]);cx.stroke()})}
const pos=e=>{const r=cv.getBoundingClientRect(),k=cv.width/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);vivo=[pos(e)];trazos.push(vivo);dibuja()};
cv.onpointermove=e=>{if(!vivo)return;(e.getCoalescedEvents?.()||[e]).forEach(v=>vivo.push(pos(v)));dibuja()};
cv.onpointerup=cv.onpointercancel=()=>{if(!vivo)return;vivo=null;const r=formas(Buscar.remuestrea(trazos,12)).slice(0,5).map(x=>x.i);if(!r.length)return;pinta(r,'<span>Se parece a</span>'+r.map(enlace).join(''))};
dice.innerHTML=SALUDO;
window.__sinfin={abre,cierra,formas:()=>formas=formas||Buscar.Formas(huellas(),bocetos()),P};
const h=decodeURIComponent(location.hash.slice(1));if(h){q.value=h;busca(false)}
if(matchMedia('(hover:hover)').matches&&!h)q.focus();
})();
