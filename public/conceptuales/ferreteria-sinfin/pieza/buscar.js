// Buscador de palabras y de formas. Sin red: todo sale de piezas.js. Sirve igual en la página y en las pruebas de Node.
(function(G){
const VACIAS=new Set(('a al algo algun alguna algunos ahi aqui asi aquello aquel aquella bien busco buscar buscando cacharro cachivache chisme como con cosa cosas cosita cual cuando de del desde donde e el ella ellas ellos en ese esa eso esos esas es esta este esto estan estar esta estoy fue ha hace hacen hacer hago hay he ir la las le les lo los llama llaman mas me mi mis mucho muy necesito nada nene no nos o para parece pero pieza pone poner por porque pues puede pueden que querria quiero quisiera se sea ser si sin sirve sirven sobre solo son su sus tal tan te tener tengo tiene tienen tipo todo toda tu tus un una uno unos unas usa uso va van vaya ver voy y ya yo cuyo ay hola tienes teneis ponme dame necesitaria mete meter lleva llevan trae sale haya saber sabe').split(' '));
// palabras que la gente usa y que en la lista están con otra forma
const IGUAL={l:'ele',s:'ese',vertical:'vertical',rail:'carril',riel:'carril',water:'cisterna',vater:'cisterna',retrete:'cisterna',inodoro:'cisterna',wc:'cisterna',peque:'nino',crio:'nino',bebe:'nino',estante:'estanteria',balda:'estanteria',repisa:'estanteria',lampara:'luz',chispazo:'corriente',calentador:'caldera',tuberia:'tubo',caneria:'tubo',ruido:'chirria',chirrido:'chirria',taladradora:'taladro',agujerear:'taladro',taladrar:'taladro',boquete:'agujero',hueco:'agujero',orificio:'agujero',hoyo:'agujero',hierro:'metal',acero:'metal',tabla:'madera',tablon:'madera',lena:'lena',pegamento:'pegar',pega:'pegar',adherir:'pegar',encolar:'pegar',sellar:'rendija',serrar:'cortar',partir:'cortar',tajar:'cortar',cortador:'cortar',pintura:'pintar',medida:'medir',longitud:'medir',altura:'medir',azulejo:'azulejo',baldosa:'azulejo',congelador:'nevera',frigorifico:'nevera',frigo:'nevera',imantado:'iman',enchufar:'enchufe',electrico:'electricidad',luces:'luz',desague:'desague',atascado:'atasco',atascar:'atasco',atasca:'atasco',gotea:'gotea',goteando:'gotea',gotear:'gotea',pierde:'fuga',escape:'fuga',canape:'canape',somier:'cama',torcido:'recto',derecho:'recto',enderezar:'recto',girando:'girar',vueltas:'girar',gira:'girar',rodando:'rodar',oxidado:'metal',redonda:'redondo',circular:'redondo',circulo:'redondo',doblado:'doblar',doblada:'doblar',dobla:'doblar',pliega:'plegar',casa:'casa',mando:'manilla',toldo:'toldo'};
const limpio=s=>s.toLowerCase().replace(/ñ/g,'\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u0001/g,'ñ').replace(/[^a-z0-9ñ ]+/g,' ');
function raiz(w){
  w=IGUAL[w]||w;if(w.length<4)return w;
  w=w.replace(/(ecitos?|ecitas?|ecillas?|citos?|citas?|itos?|itas?)$/,(m)=>w.length-m.length>=4?'o':m);
  w=w.replace(/(mente)$/,'');
  if(w.length>4)w=w.replace(/ces$/,'z').replace(/([bcdfghjklmnñpqrtvxyz])es$/,'$1').replace(/s$/,'');
  if(w.length>5)w=w.replace(/(arlos?|erlos?|irlos?|arlas?|erlas?|irlas?|arse|erse|irse)$/,'').replace(/(ando|iendo|ados?|adas?|idos?|idas?)$/,'').replace(/(aban?|ian?)$/,'');
  if(w.length>4)w=w.replace(/(ar|er|ir)$/,'').replace(/(an|en)$/,'');
  if(w.length>3)w=w.replace(/[aeo]$/,'');
  return w}
// lo que va detrás de «para», «de» o «donde» es el sitio, casi nunca la pieza
const PREP=new Set('para del de en donde por con a al sobre debajo contra'.split(' '));
function contexto(s){const o=new Map();let tras=false,n=0;limpio(s).split(/\s+/).forEach(w=>{if(PREP.has(w)){tras=true;n=0;return}if(!w||VACIAS.has(w))return;const r=raiz(w);if(r.length>1&&!o.has(r))o.set(r,tras);if(++n>=2)tras=false});return o}
const partes=s=>limpio(s).split(/\s+/).filter(w=>w&&!VACIAS.has(w)).map(raiz).filter(w=>w.length>1);
function dist1(a,b){ // como mucho una letra cambiada, puesta, quitada o cruzada
  if(a===b)return true;const n=a.length,m=b.length;if(Math.abs(n-m)>1)return false;let i=0;while(i<n&&i<m&&a[i]===b[i])i++;let j=n-1,k=m-1;while(j>=i&&k>=i&&a[j]===b[k]){j--;k--}
  if(j<=i&&k<=i)return true;return n===m&&j===i+1&&k===i+1&&a[i]===b[j]&&a[j]===b[i]}
function Indice(D){
  const doc=D.piezas.map(p=>{const m=new Map(),pon=(t,w)=>partes(t).forEach(x=>{if((m.get(x)||0)<w)m.set(x,w)});
    pon(D.verbos[p.v].v,2.2);pon(p.para,3);pon(p.ayuda,4);p.pide.forEach(t=>pon(t,5));p.otros.forEach(t=>pon(t,6.5));pon(p.nombre,8);return m});
  const df=new Map();doc.forEach(m=>m.forEach((_,k)=>df.set(k,(df.get(k)||0)+1)));
  const frases=D.piezas.map(p=>[...p.pide,...p.otros,p.nombre].map(t=>' '+partes(t).join(' ')+' '));
  const voc=[...df.keys()];
  return function(q){
    const P=[...new Set(partes(q))];if(!P.length)return[];
    const cx=contexto(q);const pts=new Float64Array(doc.length),cub=new Float64Array(doc.length);let total=0;
    P.forEach(t=>{
      let formas=[[t,1]];
      if(!df.has(t)){formas=[];voc.forEach(v=>{if(v.length>3&&t.length>3&&(v.startsWith(t)||t.startsWith(v)))formas.push([v,.75*Math.min(v.length,t.length)/Math.max(v.length,t.length)]);else if(t.length>=4&&dist1(t,v))formas.push([v,t.length>4?.7:.5])})}
      else voc.forEach(v=>{if(v!==t&&v.length>4&&t.length>4&&(v.startsWith(t)||t.startsWith(v)))formas.push([v,.5])});
      const idf0=Math.log(1+96/(df.get(t)||3));total+=idf0;
      doc.forEach((m,i)=>{let b=0;formas.forEach(([v,k])=>{let w=m.get(v);if(w&&cx.get(t))w=Math.min(w,4.5);if(w)b=Math.max(b,w*k*Math.log(1+96/df.get(v)))});if(b){pts[i]+=b;cub[i]+=idf0}})});
    const f=' '+partes(q).join(' ')+' ';
    return D.piezas.map((p,i)=>{let s=pts[i]*(.35+.65*Math.min(1,cub[i]/total));
      frases[i].forEach(t=>{if(t.length>4&&(f.includes(t)||t.includes(f)))s*=1.35});
      const a=partes(q);for(let k=0;k<a.length-1;k++)if(frases[i].some(t=>t.includes(' '+a[k]+' '+a[k+1]+' ')))s*=1.12;
      return{i,s,c:cub[i]/total}}).filter(r=>r.s>0).sort((a,b)=>b.s-a.s)}
}
// ---------- formas: compara un dibujo a mano con los 96 iconos
const L=40,M=4;
function transforma(T){const n=L*L,d=new Float32Array(n).fill(1e3);T.forEach(([x,y])=>{const a=Math.round(x),b=Math.round(y);if(a>=0&&b>=0&&a<L&&b<L)d[b*L+a]=0});
  const r=Math.SQRT2;for(let y=0;y<L;y++)for(let x=0;x<L;x++){const i=y*L+x;let v=d[i];if(x)v=Math.min(v,d[i-1]+1);if(y){v=Math.min(v,d[i-L]+1);if(x)v=Math.min(v,d[i-L-1]+r);if(x<L-1)v=Math.min(v,d[i-L+1]+r)}d[i]=v}
  for(let y=L-1;y>=0;y--)for(let x=L-1;x>=0;x--){const i=y*L+x;let v=d[i];if(x<L-1)v=Math.min(v,d[i+1]+1);if(y<L-1){v=Math.min(v,d[i+L]+1);if(x)v=Math.min(v,d[i+L-1]+r);if(x<L-1)v=Math.min(v,d[i+L+1]+r)}d[i]=v}return d}
function encaja(P){let a=1e9,b=1e9,c=-1e9,d=-1e9;P.forEach(([x,y])=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)});
  const w=Math.max(c-a,1e-3),h=Math.max(d-b,1e-3),m=Math.max(w,h),k=L-2*M;   // la proporción se conserva a medias: nadie dibuja con las medidas exactas
  const W=k*Math.pow(w/m,.6),H=k*Math.pow(h/m,.6);return{P:P.map(([x,y])=>[(x-a)/w*W+(L-W)/2,(y-b)/h*H+(L-H)/2]),r:Math.log(w/h)}}
function rota(P,g,esp){const c=Math.cos(g),s=Math.sin(g);return P.map(([x,y])=>{if(esp)x=-x;return[x*c-y*s,x*s+y*c]})}
const reja=P=>{const q=6,g=new Float32Array(q*q);P.forEach(([x,y])=>{g[Math.min(q-1,Math.floor(y/L*q))*q+Math.min(q-1,Math.floor(x/L*q))]++});let n=0;g.forEach(v=>n+=v*v);n=Math.sqrt(n)||1;return g.map(v=>v/n)};
function Formas(puntos,otros=[]){ // puntos: por icono, lista de [x,y] sobre la línea; otros: [índice, puntos] de garabatos
  const hoja=P=>{const e=encaja(P);return{...e,d:transforma(e.P),g:reja(e.P)}},base=[...puntos.map((P,i)=>({...hoja(P),i,mas:.35})),...otros.map(([i,P])=>({...hoja(P),i,mas:0}))];
  return function(P){
    if(P.length<6)return[];const giros=[[0,0,0],[0,1,.05],[Math.PI/4,0,.12],[-Math.PI/4,0,.12],[Math.PI/4,1,.16],[Math.PI/2,0,.3],[-Math.PI/2,0,.3],[Math.PI,0,.35]];
    const V=giros.map(([g,e,pena])=>{const q=encaja(rota(P,g,e));return{...q,d:transforma(q.P),g:reja(q.P),pena}});
    const fin=new Map();base.forEach(b=>{let mejor=1e9;V.forEach(v=>{let a=0,c=0;v.P.forEach(([x,y])=>a+=Math.min(9,b.d[Math.round(y)*L+Math.round(x)]));b.P.forEach(([x,y])=>c+=Math.min(9,v.d[Math.round(y)*L+Math.round(x)]));
      let g=0;for(let k=0;k<36;k++)g+=v.g[k]*b.g[k];
      const s=a/v.P.length*1.0+c/b.P.length*.8+(1-g)*2.6+Math.abs(v.r-b.r)*.9+v.pena*2+b.mas;if(s<mejor)mejor=s});if(!(fin.get(b.i)<mejor))fin.set(b.i,mejor)});return[...fin].map(([i,s])=>({i,s})).sort((a,b)=>a.s-b.s)}
}
function eje(px,n){const a=new Uint8Array(n*n);for(let i=0;i<n*n;i++)a[i]=px[i*4+3]>110?1:0;let cambio=true;
  while(cambio){cambio=false;for(let f=0;f<2;f++){const q=[];for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x;if(!a[i])continue;const v=[a[i-n],a[i-n+1],a[i+1],a[i+n+1],a[i+n],a[i+n-1],a[i-1],a[i-n-1]];let b=0,c=0;for(let k=0;k<8;k++){b+=v[k];if(!v[k]&&v[(k+1)%8])c++}
    if(b<2||b>6||c!==1)continue;if(f?(v[0]&&v[2]&&v[6])||(v[0]&&v[4]&&v[6]):(v[0]&&v[2]&&v[4])||(v[2]&&v[4]&&v[6]))continue;q.push(i)}if(q.length){cambio=true;q.forEach(i=>a[i]=0)}}}
  const o=[];for(let i=0;i<n*n;i++)if(a[i])o.push([i%n,i/n|0]);return o}
const remuestrea=(tr,paso)=>{const o=[];tr.forEach(t=>{if(t.length===1)o.push(t[0]);for(let i=1;i<t.length;i++){const[a,b]=[t[i-1],t[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/paso));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}});return o};
const X={eje,Indice,Formas,remuestrea,partes};if(typeof module!=='undefined')module.exports=X;else G.Buscar=X})(this);
