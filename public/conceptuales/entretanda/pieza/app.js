/* Entretanda. Una sola fuente de estado (S) y una vista (U). pinta() dibuja siempre a partir de las dos. */
(function(){
const q=new URLSearchParams(location.search);if(q.has('app'))document.body.classList.add('solo-app');
const G={pilar:{n:'Pilar',c:'#FF6F59',t:'#3B1730'},andres:{n:'Andrés',c:'#3B1730',t:'#FFFFFF'},lucia:{n:'Lucía',c:'#FFFFFF',t:'#3B1730'}};
const hm=m=>`${Math.floor(m/60)%24}:${String(m%60).padStart(2,'0')}`,esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),copia=o=>JSON.parse(JSON.stringify(o)),lim=(x,a,b)=>Math.max(a,Math.min(b,x)),mz=(a,b,k)=>a+(b-a)*k;
const S0={ahora:960,tramos:[{p:'lucia',de:0,a:480},{p:'pilar',de:480,a:1200},{p:'andres',de:1200,a:1440}],pase:null,
 meds:[{id:'tension',h:540,n:'La pastilla de la tensión',s:'Con el desayuno',por:'pilar',a:545},{id:'gotas',h:840,n:'Las gotas de los ojos',s:'Una en cada ojo',por:'pilar',a:850},{id:'noche',h:1140,n:'La pastilla azul',s:'Con la cena',por:null},{id:'gotas2',h:1320,n:'Las gotas de los ojos',s:'Antes de acostarse',por:null}],
 tareas:[{id:'comer',n:'Comida',s:'Hay lentejas hechas',h:840,ok:true},{id:'paseo',n:'Paseo corto',s:'Hasta el parque y volver',h:1020,ok:false},{id:'cena',n:'Cena',s:'Sopa y tortilla',h:1140,ok:false}],
 hist:[{h:480,t:'Pilar cogió el turno de Lucía',p:'pilar',nota:'Ha dormido del tirón. Quiere desayunar en la cocina.'},{h:545,t:'La pastilla de la tensión, con Pilar',p:'pilar'},{h:850,t:'Las gotas de los ojos, con Pilar',p:'pilar'}],aviso:null};
let S=copia(S0),U;const U0={rol:'pilar',base:'hoy',hoja:null,seg:null,arr:null,destino:null,nota:'',kHoja:1,kPase:1};U={...U0};
const FR=['Ha comido bien.','Está cansada.','Le duele la rodilla.','Ha estado de buen humor.'];
const $=x=>document.getElementById(x),mv=$('movil'),quieto=matchMedia('(prefers-reduced-motion:reduce)');
const I={anillo:'<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v5M19.400 16.200l-4.300-2.500"/>',pastilla:'<path d="M5.200 18.800a4.700 4.700 0 0 1 0-6.600l7-7a4.700 4.700 0 0 1 6.600 6.600l-7 7a4.700 4.700 0 0 1-6.600 0zM8.700 8.700l6.600 6.600"/>',historial:'<circle cx="5" cy="6" r="1.800"/><circle cx="5" cy="18" r="1.800"/><path d="M5 8v8M11 6h9M11 18h9M11 12h6"/>',ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',cerrar:'<path d="M6 6l12 12M18 6L6 18"/>',sigue:'<path d="M9.500 5l7 7-7 7"/>',pasar:'<path d="M4 12a8 8 0 0 1 8-8M20 12a8 8 0 0 1-8 8"/><path d="M12 1.800L14.600 4 12 6.500M12 22.200L9.400 20l2.600-2.500"/>'};
for(const k in I)I[k]=I[k].replace(/(\.\d)00/g,'$1');const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const titular=()=>S.tramos.find(t=>S.ahora>=t.de&&S.ahora<t.a),otros=()=>Object.keys(G).filter(p=>p!==U.rol);

/* --- anillo: 12 h arriba, 24 h abajo. Lo que ya pasó es fino, lo que queda es grueso --- */
const CX=195,CY=186,R=128,GR=58,FI=30,ang=m=>(m/60-12)*15;
const pt=(cx,cy,r,a)=>[cx+r*Math.sin(a*Math.PI/180),cy-r*Math.cos(a*Math.PI/180)].map(v=>+v.toFixed(2));
function arco(cx,cy,r,a,b){const n=Math.max(2,Math.ceil((b-a)/90)+1),p=[];for(let i=0;i<n;i++)p.push(pt(cx,cy,r,mz(a,b,i/(n-1))));return`M${p[0]}`+p.slice(1).map(z=>`A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${z}`).join('')}
const POS={0:[104,498],1:[286,498]};/* centro de cada persona, en coordenadas del anillo */
function anillo(){const g=[],pase=S.pase&&S.pase.estado==='pendiente'?S.pase:null;let id=0;
 const pieza=(t,de,a,viva)=>{const w=viva?GR:FI,s=(4/R)*57.3/2,mio=viva&&t.p===U.rol&&t===titular()&&!pase,ab=arco(CX,CY,R,ang(de)+s,ang(a)-s),k='tx'+id++;
  let c=G[t.p].c,extra='';if(mio&&U.arr){g.push(`<path d="${ab}" fill="none" stroke="#9FD8B8" stroke-width="${w}"/>`);return}
  if(pase&&viva&&de===pase.de)extra=`<path d="${ab}" fill="none" stroke="url(#ray)" stroke-width="${w}"/>`;
  if(U.kPase<1&&viva&&t.p==='andres'){g.push(`<path d="${arco(CX,CY,R,ang(de)+s,ang(a)-s)}" fill="none" stroke="${G.pilar.c}" stroke-width="${w}"/>`);{const e=mz(ang(1200),ang(de)+s,U.kPase);extra=`<path d="${arco(CX,CY,R,e,ang(a)-s)}" fill="none" stroke="${c}" stroke-width="${w}"/>`}c='none'}
  const mid=(ang(de)+ang(a))/2,inv=mid>95&&mid<265||mid<-95,largo=(a-de)/60*15/57.3*R,tx=G[t.p].n,fs=viva?20:17,rr=inv?R+fs*.35:R-fs*.35;
  const pa=inv?(()=>{const[x1,y1]=pt(CX,CY,rr,ang(a)),[x2,y2]=pt(CX,CY,rr,ang(de));return`M${x1} ${y1}A${rr} ${rr} 0 ${a-de>720?1:0} 0 ${x2} ${y2}`})():arco(CX,CY,rr,ang(de),ang(a));
  const col=U.kPase<1&&viva&&t.p==='andres'?'#fff':G[t.p].t;
  g.push(`<g class="tr${mio?' mio':''}" role="button" tabindex="0" data-ac="turno" data-seg="${S.tramos.indexOf(t)}" aria-label="${tx}, de ${hm(t.de)} a ${hm(t.a)}"><path d="${ab}" fill="none" stroke="${c}" stroke-width="${w}"/>${extra}<path id="${k}" d="${pa}" fill="none"/>${largo>70&&!(pase&&viva&&de===pase.de)?`<text font-size="${fs}" fill="${col}" text-anchor="middle"><textPath href="#${k}" startOffset="50%">${tx}</textPath></text>`:''}</g>`)};
 for(const t of S.tramos){if(t.a<=S.ahora)pieza(t,t.de,t.a,false);else if(t.de>=S.ahora)pieza(t,t.de,t.a,true);else{pieza(t,t.de,S.ahora,false);pieza(t,S.ahora,t.a,true)}}
 const an=ang(S.ahora),[x1,y1]=pt(CX,CY,R-GR/2-8,an),[x2,y2]=pt(CX,CY,R+GR/2+8,an);
 const horas=[[720,'12'],[1080,'18'],[0,'0'],[360,'6']].map(([m,t])=>{const[x,y]=pt(CX,CY,R+GR/2+16,ang(m));return`<text x="${x}" y="${y+6}" font-size="16" text-anchor="middle" fill="#3B1730">${t}</text>`}).join('');
 let suelta='',per='';
 if(U.base==='pasar'){otros().forEach((p,i)=>{const[x,y]=POS[i],on=U.arr&&cerca()===i;per+=`<circle cx="${x}" cy="${y}" r="${on?50:46}" fill="${G[p].c}"/><text x="${x}" y="${y+6}" font-size="19" text-anchor="middle" fill="${G[p].t}">${G[p].n}</text>`})}
 if(U.arr){const t=titular(),a=ang(S.ahora),b=ang(t.a),m=(a+b)/2,[gx,gy]=pt(0,0,R,m);let k=0,ob=0;[0,1].forEach(i=>{const[x,y]=POS[i],kk=1-lim((Math.hypot(U.arr.x-x,U.arr.y-y)-14)/175,0,1);if(kk>k){k=kk;ob=i}});k=k*k*(3-2*k);
  /* el arco se cierra alrededor de la persona a medida que se acerca */
  const r=mz(R,64,k),cx=mz(U.arr.x-gx,POS[ob][0],k),cy=mz(U.arr.y-gy,POS[ob][1],k),h=mz((b-a)/2-1,179.9,k);
  suelta=`<path d="${arco(cx,cy,r,m-h,m+h)}" fill="none" stroke="${G[t.p].c}" stroke-width="${mz(GR,18,k)}"/>`}
 return`<svg class="anillo" viewBox="0 0 390 372" aria-label="Reparto del día"><defs><pattern id="ray" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="16" fill="#3B1730"/></pattern></defs>${horas}${g.join('')}<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#3B1730" stroke-width="5" stroke-linecap="round"/>${per}${suelta}</svg>`}
const cerca=()=>{if(!U.arr)return-1;return[0,1].findIndex(i=>Math.hypot(U.arr.x-POS[i][0],U.arr.y-POS[i][1])<92)};

/* --- pantallas --- */
const tabs=()=>`<nav class="tabs" aria-label="Secciones">${[['hoy','anillo','Hoy'],['medicacion','pastilla','Medicinas'],['historial','historial','Historial']].map(([b,i,t])=>`<button data-ac="ir" data-a="${b}"${(U.base==='pasar'?'hoy':U.base)===b?' aria-current="page"':''}>${ic(i)}${t}</button>`).join('')}</nav>`;
function hoy(){const t=titular(),mio=t.p===U.rol,p=S.pase,pend=p&&p.estado==='pendiente',pm=S.meds.find(m=>!m.por);
 const c=`<div class="centro${mio?'':' otro'}"><b>${mio?'Estás tú':'Está '+G[t.p].n}</b>hasta las ${hm(t.a===1440?0:t.a)}</div>`;let ab='';
 if(pend&&p.de_p===U.rol)ab=`<p class="linea"><span><b>${G[p.a_p].n} aún no ha aceptado.</b><br>Hasta entonces sigues tú.</span></p><button class="bt li" data-ac="cancela">Cancelar el pase</button>`;
 else if(pend&&p.a_p===U.rol)ab=`<p class="linea"><span><b>${G[p.de_p].n} te pasa el turno.</b><br>De ${hm(p.de)} a ${hm(p.a)}.</span></p><button class="bt co" data-ac="abrepase">Ver qué te cuenta</button>`;
 else{ab=S.aviso&&S.aviso.para===U.rol?`<p class="linea"><span><b>${S.aviso.t}</b></span></p>`:pm?`<button class="linea" data-ac="ir" data-a="medicacion"><b>${hm(pm.h)}</b><span>${pm.n}</span>${ic('sigue')}</button>`:'<p class="linea"><span>Todo lo de hoy está dado.</span></p>';
  ab+=mio?`<button class="bt" data-ac="pasar">${ic('pasar')}Pasar el turno</button>`:`<button class="bt" data-ac="turno" data-seg="${S.tramos.indexOf(t)}">Ver el turno de ${G[t.p].n}</button>`}
 return`<div class="base"><div class="cabeza"><div><h2>Mamá</h2><p class="sub">Miércoles</p></div></div>${anillo()}${c}<div class="abajo">${ab}</div>${tabs()}</div>`}
function pasar(){const t=titular(),on=cerca();return`<div class="base"><div class="cabeza"><div><h2>${on>=0?`Suelta y se queda ${G[otros()[on]].n}`:'Arrastra tu tramo a quien se queda'}</h2></div><button class="redondo" data-ac="ir" data-a="hoy" aria-label="Cerrar">${ic('cerrar')}</button></div>${anillo()}<div class="centro"><b>${dura(t.a-S.ahora)}</b>de ${hm(S.ahora)} a ${hm(t.a)}</div><div class="gente">${otros().map((p,i)=>`<button style="left:${POS[i][0]-75}px" data-ac="elige" data-p="${p}"><span class="txt">Pasar a ${G[p].n}</span></button>`).join('')}</div></div>`}
const dura=m=>{const h=Math.floor(m/60),r=m%60;return r?`${h} h ${r} min`:`${h} horas`};
function medicacion(){const mio=titular().p===U.rol;return`<div class="base pag"><div class="cabeza"><div><h2>Medicinas de hoy</h2><p class="sub">${mio?'Marca cada una al darla.':`Las marca ${G[titular().p].n}, que está con ella.`}</p></div></div><div class="lista">${S.meds.map(m=>`<button class="med" role="checkbox" aria-checked="${!!m.por}" data-ac="med" data-id="${m.id}"><span class="h">${hm(m.h)}</span><span><b>${m.n}</b><small>${m.por?`${G[m.por].n}, a las ${hm(m.a)}`:m.s}</small></span><span class="ch">${ic('ok')}</span></button>`).join('')}<p class="nota-pie">Aquí solo apuntáis lo que ya os han mandado. Las dudas, a su médico.</p></div>${tabs()}</div>`}
function historial(){return`<div class="base pag"><div class="cabeza"><div><h2>Qué ha pasado hoy</h2><p class="sub">Lo último, arriba</p></div></div><div class="lista">${[...S.hist].reverse().map(h=>`<div class="hi"><i style="background:${G[h.p].c}"></i><div><span class="h">${hm(h.h)}</span> ${esc(h.t)}${h.nota?`<q>${esc(h.nota)}</q>`:''}</div></div>`).join('')}</div>${tabs()}</div>`}
const faltan=(de,a)=>[...S.meds.filter(m=>!m.por&&m.h>=de&&m.h<a),...S.tareas.filter(t=>!t.ok&&t.h>=de&&t.h<a)].sort((x,y)=>x.h-y.h);
function hoja(){const k=U.kHoja;let h='',todo=false;
 if(U.hoja==='turno'){const t=S.tramos[U.seg],ta=S.tareas.filter(x=>x.h>=t.de&&x.h<t.a),me=S.meds.filter(x=>x.h>=t.de&&x.h<t.a),mio=t.p===U.rol&&t===titular()&&!(S.pase&&S.pase.estado==='pendiente');
  h=`<div class="fila"><div><h2>${t.p===U.rol?'Tu turno':'Turno de '+G[t.p].n}</h2><p class="sub">De ${hm(t.de)} a ${hm(t.a%1440)}</p></div><button class="redondo" data-ac="cierra" aria-label="Cerrar">${ic('cerrar')}</button></div><div>${[...ta.map(x=>[x,'tarea',x.ok]),...me.map(x=>[x,'med',!!x.por])].sort((a,b)=>a[0].h-b[0].h).map(([x,ac,ok])=>`<button class="med" style="min-height:72px" role="checkbox" aria-checked="${ok}" data-ac="${ac}" data-id="${x.id}"><span class="h">${hm(x.h)}</span><span><b>${x.n}</b><small>${x.por?`${G[x.por].n}, a las ${hm(x.a)}`:x.s}</small></span><span class="ch">${ic('ok')}</span></button>`).join('')||'<p class="linea">No hay nada apuntado en estas horas.</p>'}</div>${mio?`<button class="bt" data-ac="pasar">${ic('pasar')}Pasar el turno</button>`:''}`}
 if(U.hoja==='nota'){const f=faltan(S.ahora,titular().a);h=`<div class="fila"><h2>¿Qué tiene que saber ${G[U.destino].n}?</h2><button class="redondo" data-ac="cierra" aria-label="Cerrar">${ic('cerrar')}</button></div><label class="oculto" for="nota">Nota para ${G[U.destino].n}</label><textarea id="nota" maxlength="140" placeholder="Escribe lo justo">${esc(U.nota)}</textarea><div class="frases" role="group" aria-label="Frases rápidas">${FR.map(x=>`<button data-ac="frase" data-t="${x}" aria-pressed="${U.nota.includes(x)}">${x.slice(0,-1)}</button>`).join('')}</div><p>${f.length?`También verá lo que falta: ${lista(f)}.`:'No queda nada pendiente en este tramo.'}</p><button class="bt" data-ac="envia">Enviar a ${G[U.destino].n}</button>`}
 if(U.hoja==='aceptar'){todo=true;const p=S.pase,f=faltan(p.de,p.a);h=`<div><h2>${G[p.de_p].n} te pasa el turno</h2><p class="hs">De ${hm(p.de)} a ${hm(p.a)}</p></div><div>${p.nota?`<q>${esc(p.nota)}</q>`:'<q>No ha dejado nota.</q>'}<p class="fal">${f.length?`Falta: ${lista(f)}.`:'No queda nada pendiente.'}</p></div><div><button class="bt co" data-ac="acepta">Me quedo yo</button><button class="bt li" data-ac="rechaza">Ahora no puedo</button></div>`}
 return`${todo?'':`<div class="velo" data-ac="cierra" style="opacity:${.7*k}"></div>`}<div class="hoja${todo?' todo oscura':''}" role="dialog" aria-modal="true" style="transform:translateY(${((1-k)*102).toFixed(2)}%)">${h}</div>`}
const lista=f=>f.map(x=>`${x.n[0].toLowerCase()+x.n.slice(1)} (${hm(x.h)})`).join(', ').replace(/, ([^,]*)$/,' y $1');
function pinta(){const osc=U.hoja==='aceptar'&&U.kHoja>.96;mv.innerHTML=`<div class="reloj" style="color:${osc?'#fff':'#3B1730'}">${hm(S.ahora)}</div>`+({hoy,pasar,medicacion,historial})[U.base]()+(U.hoja?hoja():'');document.querySelectorAll('[data-rol]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rol===U.rol))}

/* --- movimiento --- */
let raf=0;function anima(ms,fn,fin,curva=k=>1-(1-k)**4){cancelAnimationFrame(raf);if(quieto.matches){fn(1);fin&&fin();return}const t0=performance.now();const f=t=>{const k=lim((t-t0)/ms,0,1);fn(curva(k));if(k<1)raf=requestAnimationFrame(f);else fin&&fin()};fn(0);raf=requestAnimationFrame(f)}
const enfoca=s=>{const e=mv.querySelector(s);e&&e.focus({preventScroll:true})};
const hojaEl=k=>{U.kHoja=k;const h=mv.querySelector('.hoja'),v=mv.querySelector('.velo');if(h)h.style.transform=`translateY(${((1-k)*102).toFixed(2)}%)`;if(v)v.style.opacity=.7*k};
function abre(h){U.hoja=h;U.kHoja=0;pinta();anima(420,hojaEl,()=>{pinta();enfoca(h==='nota'?'textarea':'.hoja button')})}
function cierra(d){anima(240,k=>hojaEl(1-k),()=>{U.hoja=null;U.kHoja=1;d?d():pinta()},k=>k*k)}
const di=t=>$('voz').textContent=t;
function suma(h){S.hist.push(h);S.hist.sort((a,b)=>a.h-b.h)}
/* el botón hace lo mismo que el gesto: lleva el tramo hasta la persona */
function vuela(p){const i=otros().indexOf(p),t=titular(),[x0,y0]=pt(CX,CY,R,(ang(S.ahora)+ang(t.a))/2),a=U.arr||{x:x0,y:y0},ax=a.x,ay=a.y;anima(U.arr&&cerca()===i?200:620,k=>{U.arr={x:mz(ax,POS[i][0],k),y:mz(ay,POS[i][1],k)};pinta()},()=>{U.destino=p;abre('nota')},k=>k<.5?4*k**3:1-(-2*k+2)**3/2)}
function vuelve(){const t=titular(),[x0,y0]=pt(CX,CY,R,(ang(S.ahora)+ang(t.a))/2),{x,y}=U.arr;anima(360,k=>{U.arr={x:mz(x,x0,k),y:mz(y,y0,k)};pinta()},()=>{U.arr=null;pinta()})}
const A={ir:d=>{U.base=d.a;U.arr=null;pinta();enfoca('.tabs [aria-current=page]')},
 turno:d=>{U.seg=+d.seg;abre('turno')},
 pasar:()=>{const f=()=>{U.base='pasar';U.hoja=null;U.arr=null;pinta();enfoca('.gente button')};U.hoja?cierra(f):f()},
 elige:d=>vuela(d.p),
 cierra:()=>{const n=U.hoja==='nota';if(n){U.nota=(mv.querySelector('textarea')||{}).value||''}cierra(()=>{if(n&&U.arr)vuelve();else pinta();enfoca('.bt,.gente button')})},
 frase:d=>{let v=mv.querySelector('textarea').value;U.nota=v.includes(d.t)?v.replace(d.t,'').replace(/\s+/g,' ').trim():(v.trim()+' '+d.t).trim();pinta();enfoca(`[data-t="${d.t}"]`)},
 envia:()=>{U.nota=mv.querySelector('textarea').value.trim();S.pase={de_p:U.rol,a_p:U.destino,de:S.ahora,a:titular().a,nota:U.nota,estado:'pendiente'};S.aviso=null;cierra(()=>{U.arr=null;U.base='hoy';U.nota='';pinta();di(`Turno enviado a ${G[S.pase.a_p].n}. Falta que lo acepte.`)})},
 cancela:()=>{S.pase=null;pinta();di('Pase cancelado.');enfoca('.bt')},abrepase:()=>abre('aceptar'),
 acepta:()=>{const p=S.pase,t=titular();S.ahora+=0;const i=S.tramos.indexOf(t);const nue=[{p:t.p,de:t.de,a:p.de},{p:p.a_p,de:p.de,a:p.a}],sig=S.tramos[i+1];if(sig&&sig.p===p.a_p){nue[1].a=sig.a;S.tramos.splice(i,2,...nue)}else S.tramos.splice(i,1,...nue);p.estado='aceptado';
  suma({h:S.ahora,t:`${G[p.a_p].n} cogió el turno de ${G[p.de_p].n}`,p:p.a_p,nota:p.nota});S.aviso={para:p.de_p,t:`${G[p.a_p].n} ha aceptado. Ya puedes irte.`};U.base='hoy';U.kPase=p.a_p==='andres'?0:1;const h=mv.querySelector('.hoja');cierra(()=>{pinta();if(U.kPase<1)anima(700,k=>{U.kPase=k;pinta()},()=>{U.kPase=1;pinta();enfoca('.bt')},k=>k<.5?4*k**3:1-(-2*k+2)**3/2);di('El turno es tuyo.')})},
 rechaza:()=>{const p=S.pase;S.pase=null;S.aviso={para:p.de_p,t:`${G[p.a_p].n} no puede ahora. Sigues tú.`};cierra(()=>{pinta();di('Se lo hemos dicho.')})},
 med:d=>{const m=S.meds.find(x=>x.id===d.id);if(titular().p!==U.rol)return di('Solo la marca quien está de turno.');if(m.por){S.hist=S.hist.filter(h=>h.id!==m.id&&!(h.h===m.a&&h.t.startsWith(m.n)));m.por=null;delete m.a}else{m.por=U.rol;m.a=S.ahora;suma({h:S.ahora,id:m.id,t:`${m.n}, con ${G[U.rol].n}`,p:U.rol})}pinta();enfoca(`[data-id="${d.id}"]`)},
 tarea:d=>{const m=S.tareas.find(x=>x.id===d.id);if(titular().p!==U.rol)return di('Solo la marca quien está de turno.');m.ok=!m.ok;if(m.ok)suma({h:S.ahora,id:m.id,t:`${m.n}, con ${G[U.rol].n}`,p:U.rol});else S.hist=S.hist.filter(h=>h.id!==m.id);pinta();enfoca(`[data-id="${d.id}"]`)},
 reinicia:()=>{cancelAnimationFrame(raf);S=copia(S0);U={...U0};pinta()}};
let salto=false;
document.addEventListener('click',e=>{const r=e.target.closest('[data-rol]');if(r){cancelAnimationFrame(raf);U={...U0,rol:r.dataset.rol};pinta();return}const b=e.target.closest('[data-ac]');if(b&&!salto)A[b.dataset.ac](b.dataset);salto=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(U.hoja&&U.hoja!=='aceptar')A.cierra();else if(U.base==='pasar')A.ir({a:'hoy'})}
 if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('g[data-ac]')){e.preventDefault();A.turno(e.target.dataset)}
 if(e.key==='Tab'&&U.hoja){const f=[...mv.querySelectorAll('.hoja button,.hoja textarea')];if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
/* arrastre: vale desde Hoy y desde Pasar */
let dr=null;const loc=e=>{const r=mv.getBoundingClientRect();return{x:e.clientX-r.left-(r.width-390)/2,y:e.clientY-r.top-128}};
mv.addEventListener('pointerdown',e=>{if(U.hoja||!e.target.closest('.mio'))return;dr={id:e.pointerId,...loc(e),mov:false};mv.setPointerCapture(e.pointerId);e.preventDefault()});
mv.addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.id)return;const p=loc(e);if(!dr.mov&&Math.hypot(p.x-dr.x,p.y-dr.y)<8)return;if(!dr.mov){dr.mov=true;const t=titular(),[x0,y0]=pt(CX,CY,R,(ang(S.ahora)+ang(t.a))/2);dr.ox=x0-dr.x;dr.oy=y0-dr.y;U.base='pasar'}const f=1-lim(Math.hypot(p.x-dr.x,p.y-dr.y)/120,0,1);U.arr={x:p.x+dr.ox*f,y:p.y+dr.oy*f};pinta()});
const suelta=e=>{if(!dr)return;const d=dr;dr=null;if(!d.mov){if(e.type==='pointerup'){A.turno({seg:S.tramos.indexOf(titular())});salto=true;setTimeout(()=>salto=false,50)}return}salto=true;setTimeout(()=>salto=false,50);const i=cerca();i>=0&&e.type==='pointerup'?vuela(otros()[i]):vuelve()};
mv.addEventListener('pointerup',suelta);mv.addEventListener('pointercancel',suelta);
window.App={get S(){return S},set S(v){S=v},get U(){return U},set U(v){U=v},S0,U0,pinta,copia,A,G,anillo,ic,I,POS,pt,titular};
U.rol=q.get('rol')||'pilar';pinta();
})();
