// Todas las piezas fijas salen de aquí. Devuelven SVG completo con la fuente incrustada.
(function(){
const N='#0C0A10',C={violeta:'#7A5CFF',mandarina:'#FF7A1A',turquesa:'#12C2B0',rosa:'#FF6FB0',amarillo:'#FFC91F',rojo:'#FF3B3B'};window.COLORES=C;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
window.texto=(l,x,y,t,color,{lh=1.02,w=800,wd=100,anc='start',tr=-.025}={})=>`<text x="${x}" y="${y}" fill="${color}" font-size="${t}" text-anchor="${anc}" style="font-family:Bricolage;font-variation-settings:'wght' ${w},'wdth' ${wd},'opsz' 96;letter-spacing:${tr}em">${(Array.isArray(l)?l:String(l).split('\n')).map((s,i)=>`<tspan x="${x}" dy="${i?t*lh:0}">${esc(s)}</tspan>`).join('')}</text>`;
const CARA='M-98 8C-104-20-98-50-87-74C-95-110-97-146-90-178C-88-188-79-190-71-183C-52-165-34-140-24-113C-8-118 8-118 24-113C34-140 52-165 71-183C79-190 88-188 90-178C97-146 95-110 87-74C98-50 104-20 98 8C92 54 52 84 0 84C-52 84-92 54-98 8Z';
// símbolo: las pupilas son dos agujas a las doce
window.simbolo=(x,y,s,k,f)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="${CARA}" fill="${k}"/><circle cx="-43" cy="-10" r="32" fill="${f}"/><circle cx="43" cy="-10" r="32" fill="${f}"/><path d="M-43-42Q-30-10-43 22Q-56-10-43-42ZM43-42Q56-10 43 22Q30-10 43-42Z" fill="${k}"/></g>`;
window.logo=(x,y,s,k,f)=>`<g transform="translate(${x} ${y}) scale(${s})">${simbolo(50,94,.5,k,f)}${texto('Refugio\nMedianoche',116,60,58,k,{lh:.94})}</g>`;
window.lienzo=(w,h,f,cont)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><style>@font-face{font-family:Bricolage;src:url(data:font/ttf;base64,${window.FUENTE_B64});font-weight:200 800;font-stretch:75% 100%}</style></defs><rect width="${w}" height="${h}" fill="${f}"/>${cont}</svg>`;
window.POSE={
 regaliz:{frase:'Ocupa el sofá entero.\nTe deja el borde.',n:[44,1112,248,'f'],f:[470,404,58,'f'],l:[640,70,.86]},
 albondiga:{frase:'Quieta desde el desayuno.\nSolo se mueve para la comida.',n:[540,1080,226,'f','middle'],f:[540,1180,56,'f','middle'],l:[392,34,.8]},
 asun:{frase:'Primero\nte mira.\nLuego\nentra.',n:[44,1290,246,'k'],f:[56,270,88,'k'],l:[52,40,.8]},
 chicle:{frase:'Se estira mucho\npara no ir a ningún sitio.',n:[50,242,262,'k'],f:[60,348,56,'k'],l:[60,1215,.8]},
 matilde:{frase:'Está ofendida.\nSe le pasa a la hora de cenar.',n:[545,1116,150,'f','middle'],f:[545,1200,42,'f','middle'],l:[740,40,.72]},
 bulto:{frase:'Le compraron una cama.\nPrefirió la caja.',n:[226,1130,214,'k'],f:[232,1196,46,'k'],l:[740,40,.72]}};
window.cartel=(id,p={})=>{const g=GATOS[id],P=POSE[id],f=p.fondo||g.color,k=N,q=c=>c==='f'?f:k,nom=p.nombre||g.nombre,fr=p.frase||P.frase;
 const base=P.n[2]*Math.min(1,(g.nombre.length+.6)/(nom.length+.6));
 return lienzo(1080,1350,f,gato(id,{fondo:f,ojos:p.ojos})+logo(...P.l,k,f)+texto(nom,P.n[0],P.n[1],base,q(P.n[3]),{anc:P.n[4]||'start',tr:-.024})+texto(fr,P.f[0],P.f[1],p.tam||P.f[2],q(P.f[3]),{anc:P.f[4]||'start',w:700}))};
// carrusel: un solo gato de 7560 px de largo que cruza las siete láminas
window.lamina=i=>{const S=1.15,f=[C.violeta,C.violeta,C.turquesa,C.mandarina,C.rosa,C.amarillo,C.violeta][i-1],O=GATOS.regaliz,x0=230;
 const L=(7560-x0-300)/S, by=1270-290*S;
 let e='';const o=(id,mas)=>({...GATOS[id].ojos,...mas});
 if(i===3)e=ojo(390,by,130,122,6,o('asun',{mx:.15}),f,N)+ojo(690,by,130,122,-6,o('asun',{mx:.15}),f,N);
 if(i===4)e=ojo(380,by-20,140,118,3,o('albondiga'),f,N,.03)+ojo(700,by-20,140,118,-3,o('albondiga'),f,N,-.03);
 if(i===5)e=ojo(380,by-20,120,110,-5,o('chicle'),f,N)+ojo(700,by-20,120,110,5,o('chicle'),f,N);
 const T=[['Un gato negro\nsale fatal\nen las fotos.',56,122,112],['En el móvil\nqueda una\nmancha.\nComo esta.',56,190,164],['Pero mírale\nlos ojos.\nAsun no\nparpadea.',56,190,164],['Albóndiga\nlos abre\nlo justo.',56,200,180],['Chicle, ni eso.\nEstá a gusto.',56,210,146],['Este gato\nsigue pasando.\nHay para rato.',56,200,142],['Ya está.\nEra Regaliz.',56,190,138]][i-1];
 let t=texto(...[T[0],T[1],T[2],T[3]],N,{lh:.96,tr:-.035});
 if(i===7)t+=texto('Ven a conocerlos.',58,440,62,N,{w:700})+logo(52,490,1,N,f);
 return lienzo(1080,1350,f,`<g transform="translate(${x0-(i-1)*1080} 1270) scale(${S})">${O.cuerpo(L,{...O.ojos,mx:.7},f,N)}</g>${e}${t}`)};
// anuncios: mismo gato, distinto recorrido en cada formato
window.anuncio=fmt=>{const f=C.violeta,O=GATOS.regaliz,g=(x,y,s,L)=>`<g transform="translate(${x} ${y}) scale(${s})">${O.cuerpo(L,O.ojos,f,N)}</g>`;
 const cta=(x,y,t)=>texto('Pregunta por Regaliz',x,y,t,f,{w:700});
 if(fmt==='1x1')return lienzo(1080,1080,f,g(200,1035,1,2000)+texto('Es negro, es largo\ny busca sofá.',52,118,106,N,{lh:.96,tr:-.035})+logo(640,390,.95,N,f)+cta(480,775,54));
 if(fmt==='4x5')return lienzo(1080,1350,f,g(200,716,1,1700)+g(-880,1322,1,1700)+texto('Es negro,\nes largo',455,398,106,f,{lh:.95,tr:-.035})+texto('y busca sofá.',44,1062,112,f,{tr:-.035})+cta(48,1140,46)+logo(640,66,.86,N,f));
 if(fmt==='9x16')return lienzo(1080,1920,f,g(210,866,1.08,2690)+g(-1080+210,1320,1.08,2690)+g(-2160+210,1774,1.08,2690)+logo(560,250,.95,N,f)+texto('Es negro,\nes largo',470,540,112,f,{lh:.98,tr:-.03})+texto('y busca sofá.',50,1018,136,f,{tr:-.03})+cta(54,1108,54));
 return lienzo(1920,1080,f,g(250,1010,1.5,820*1.0+230)+texto('Es negro, es largo\ny busca sofá.',560,160,124,N,{lh:.95,tr:-.035})+cta(660,625,62)+logo(1330,520,1,f,N))};
})();
