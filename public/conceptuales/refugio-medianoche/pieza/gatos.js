// Los seis gatos de Refugio Medianoche. Cada uno se dibuja en un lienzo de 1080x1350 y se sale por donde quiere.
// gato(id,{fondo,tinta,ojos:{abre,mx,my,pupila}}) devuelve SVG. abre 0..1, mx/my de -1 a 1, pupila 0.15 (raya) a 0.75 (redonda).
(function(){
let uid=0;
const CARA='M-98 8C-104-20-98-50-87-74C-95-110-97-146-90-178C-88-188-79-190-71-183C-52-165-34-140-24-113C-8-118 8-118 24-113C34-140 52-165 71-183C79-190 88-188 90-178C97-146 95-110 87-74C98-50 104-20 98 8C92 54 52 84 0 84C-52 84-92 54-98 8Z';
// ojo: almendra; párpado superior recto con ángulo (carácter) y pupila vertical
function ojo(x,y,w,h,giro,o,fondo,tinta,ang=0){
  const a=Math.max(0,Math.min(1,o.abre)),id='o'+(++uid);
  if(a<.07)return `<g transform="translate(${x} ${y}) rotate(${giro})"><path d="M${-w} ${-h*.05}Q0 ${h*.62} ${w} ${-h*.05}" fill="none" stroke="${fondo}" stroke-width="${w*.13}" stroke-linecap="round"/></g>`;
  let up=[],dn=[];const n=44;
  for(let i=0;i<=n;i++){const u=-Math.cos(Math.PI*i/n),b=Math.pow(1-u*u,.62)*h,lid=-h+2*h*(1-a)*.88+ang*u*h;
    const bot=b*.92,top=Math.min(bot,Math.max(-b,lid));up.push([u*w,top]);dn.push([u*w,bot])}
  const d='M'+up.concat(dn.reverse()).map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';
  const pw=w*o.pupila,ph=h*(.8+.12*o.pupila);
  return `<g transform="translate(${x} ${y}) rotate(${giro})"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fondo}"/><g clip-path="url(#${id})"><ellipse cx="${o.mx*(w-pw*.75)*.72}" cy="${o.my*h*.32}" rx="${pw}" ry="${ph}" fill="${tinta}"/></g></g>`}
const linea=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const cara=(x,y,s,r,k,extra='')=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="${CARA}" fill="${k}"/>${extra}</g>`;
const dosOjos=(o,f,k,{sx=47,y=-16,w=33,h=29,giro=7,ang=0}={})=>ojo(-sx,y,w,h,giro,o,f,k,ang)+ojo(sx,y,w,h,-giro,o,f,k,-ang);
const nariz=f=>`<path d="M-8 24Q0 20 8 24Q6 32 0 34Q-6 32-8 24Z" fill="${f}"/>`;

const G={
 regaliz:{nombre:'Regaliz',color:'#7A5CFF',ojos:{abre:.8,mx:.75,my:.1,pupila:.42},
  // cuerpo de largo L con el suelo en y=0 y la cabeza a la izquierda
  cuerpo(L,o,f,k){const R=L;
   return `<path d="M60-440C160-452 260-420 380-420L${R-330}-420C${R-210}-424 ${R-90}-440 ${R-20}-372C${R+40}-310 ${R+14}-220 ${R+2}-170C${R-8}-120 ${R+2}-60 ${R-4}-26C${R-8} 2 ${R-30} 2 ${R-60} 2L${R-118} 2C${R-146} 2 ${R-146}-40 ${R-112}-44C${R-92}-48 ${R-100}-92 ${R-128}-128C${R-150}-150 ${R-200}-146 ${R-240}-146L${R-250}-146C${R-244}-100 ${R-226}-70 ${R-228}-30C${R-230} 2 ${R-250} 2 ${R-276} 2L${R-330} 2C${R-358} 2 ${R-358}-40 ${R-324}-44C${R-304}-50 ${R-330}-120 ${R-372}-146L420-146C380-140 356-120 352-90L350-30C350 2 330 2 306 2L236 2C208 2 208-40 242-44C262-48 258-90 250-132C236-126 222-124 206-124L206-30C206 2 186 2 162 2L92 2C64 2 64-40 98-44C118-48 112-100 92-150C40-190-10-260-6-340Z" fill="${k}"/>
   ${linea(`M${R-40}-352C${R+70}-420 ${R+84}-560 ${R+20}-640C${R-30}-700 ${R-110}-680 ${R-104}-620`,k,62)}
   ${cara(10,-452,1.72,-5,k,(k===f?'':nariz(f))+dosOjos(o,f,k,{ang:-.1}))}`},
  dibuja(o,f,k,c){return `<g transform="translate(200 716)">${this.cuerpo(1700,o,f,k)}</g><g transform="translate(-880 1322)">${this.cuerpo(1700,o,f,k)}</g>`}},
 /*andar*/
 albondiga:{nombre:'Albóndiga',color:'#FF7A1A',ojos:{abre:.36,mx:0,my:.35,pupila:.5},
  dibuja(o,f,k,c){return `<path d="M250 420C214 330 196 236 214 150C218 128 238 124 256 140C330 200 392 268 424 330C500 312 580 312 656 330C688 268 750 200 824 140C842 124 862 128 866 150C884 236 866 330 830 420C1040 520 1180 720 1180 960C1180 1260 940 1470 540 1470C140 1470-100 1260-100 960C-100 720 40 520 250 420Z" fill="${k}"/>
   ${ojo(342,610,122,104,3,o,f,k,.03)}${ojo(738,610,122,104,-3,o,f,k,-.03)}
   ${c?`<path d="M512 716Q540 704 568 716Q562 744 540 750Q518 744 512 716Z" fill="${f}"/>`+linea('M540 752C540 790 500 802 474 782M540 752C540 790 580 802 606 782',f,8)+linea('M196 742L22 716M198 786L30 806M884 742L1058 716M882 786L1050 806',f,7):''}`}},
 asun:{nombre:'Asun',color:'#12C2B0',ojos:{abre:1,mx:-.35,my:0,pupila:.66},
  dibuja(o,f,k,c){return `<g transform="translate(968 700) rotate(-9) scale(4.7)"><path d="${CARA}" fill="${k}"/>${ojo(-47,-14,38,36,6,o,f,k)}${ojo(47,-14,38,36,-6,o,f,k)}
   ${c?linea('M-76 40L-142 28M-74 50L-138 56M-67 60L-112 74',k,1.5):''}</g>
   <g transform="translate(0 76)"><path d="M1140 1090C1000 1080 850 1078 776 1096C716 1110 700 1150 712 1186C726 1228 780 1240 850 1240C960 1244 1060 1236 1140 1240Z" fill="${k}"/>${c?linea('M716 1146L788 1142M722 1194L790 1186',f,8):''}</g>`}},
 chicle:{nombre:'Chicle',color:'#FF6FB0',ojos:{abre:0,mx:0,my:0,pupila:.3},
  dibuja(o,f,k,c){return `${linea('M985 560C1090 430 1040 300 930 250C820 200 760 110 830-60',k,74)}
   <path d="M900 640C830 760 780 850 790 930C798 990 800 1040 792 1086C786 1110 772 1112 748 1116C712 1122 714 1164 750 1164L830 1164C856 1164 868 1150 872 1120L930 900Z" fill="${k}"/>
   <path d="M300 1010C330 900 440 850 520 780C610 700 660 570 770 500C870 436 1010 450 1064 560C1112 664 1072 770 1040 850C1016 920 1024 1010 1026 1100C1026 1150 1016 1164 984 1164L890 1164C852 1164 852 1122 890 1116C920 1110 926 1096 922 1050C916 980 890 930 850 900C760 910 690 990 600 1070C520 1140 380 1160 320 1110Z" fill="${k}"/>
   ${linea('M560 1010C400 1090 200 1110-60 1090',k,104)}${linea('M560 1040C440 1112 330 1118 120 1112',k,104)}
   ${c?linea('M560 1064C470 1088 400 1080 330 1070',f,7)+linea('M66 1104L112 1100M66 1132L112 1130',f,7)+linea('M868 880C846 820 858 750 900 700',f,7):''}
   ${cara(330,880,2.05,-13,k,(c?nariz(f)+linea('M0 34C0 46-14 50-22 42M0 34C0 46 14 50 22 42',f,3.4):'')+dosOjos(o,f,k,{y:-8,giro:-6}))}`}},
 matilde:{nombre:'Matilde',color:'#FFC91F',ojos:{abre:.5,mx:.8,my:.1,pupila:.4},
  dibuja(o,f,k,c){return `<path d="M470 500C640 500 700 600 790 740C920 940 990 1130 980 1400L110 1400C90 1130 170 940 300 740C360 640 380 520 470 500Z" fill="${k}"/>
   ${linea('M860 1290C1010 1290 1080 1180 1180 1200',k,96)}
   ${c?linea('M560 660C576 740 580 800 578 870',f,8)+linea('M812 1040C880 1130 890 1240 850 1340M262 1040C194 1130 184 1240 224 1340',f,8):''}
   <g transform="translate(500 440) rotate(-7) scale(2.35)"><path d="${CARA}" fill="${k}"/><path d="M-88-32C-98-10-118-2-121 12C-122 22-116 26-114 32C-112 48-96 60-64 68Z" fill="${k}"/>
   ${ojo(-74,-14,24,25,14,o,f,k,.16)}${c?linea('M-106 34L-160 24M-104 42L-156 52',k,3):''}</g>`}},
 bulto:{nombre:'Bulto',color:'#FF3B3B',ojos:{abre:.74,mx:0,my:-.1,pupila:.55},
  dibuja(o,f,k,c){const s=k==='#0C0A10'&&c&&f!=='#0C0A10'?'#FFC4AE':k;return `${linea('M860 700C1010 640 1040 500 980 400C940 330 860 350 870 420',k,72)}
   <path d="M196 800L30 690L-6 760L150 880Z" fill="${s==='#FFC4AE'?'#EE9C82':s}"/><path d="M884 800L1050 720L1090 790L930 880Z" fill="${s==='#FFC4AE'?'#EE9C82':s}"/>
   <path d="M120 850C60 740 130 640 250 600C330 560 400 540 520 540C700 540 800 570 880 640C980 720 990 800 950 870Z" fill="${k}"/>
   <path d="M170 830L910 830L880 1290L200 1290Z" fill="${s}"/>
   <path d="M150 690C50 770 80 898 220 890C300 884 320 868 400 876C480 886 560 900 640 880C700 868 840 910 900 888C1010 880 1016 760 900 664L540 640Z" fill="${k}"/>
   ${linea('M800 800C816 880 814 960 806 1020',k,108)}${c?linea('M786 1046L788 1018M816 1048L816 1020',f,7):''}
   ${cara(420,560,2.4,6,k,(c?nariz(f)+linea('M0 34C0 46-14 50-22 42M0 34C0 46 14 50 22 42',f,3.2):'')+dosOjos(o,f,k,{ang:-.1}))}`}}
};
// Regaliz andando (reel): patas como trazos que giran desde la cadera
window.regalizAnda=(L,fase,o,f,k)=>{const pata=(x,d)=>{const a=Math.sin(fase+d),lev=Math.max(0,Math.cos(fase+d))*46,fx=x-a*78;
 return linea(`M${x}-200C${x+18}-140 ${x-a*30+20}-100 ${fx+12} ${-52-lev}L${fx} ${-30-lev}L${fx-34} ${-29-lev}`,k,62)};
 const bob=Math.sin(fase*2)*7;
 return pata(180,0)+pata(330,Math.PI)+pata(L-260,Math.PI*.6)+pata(L-90,Math.PI*1.6)+`<g transform="translate(0 ${bob})"><path d="M60-440C160-452 260-420 380-420L${L-330}-420C${L-210}-424 ${L-90}-440 ${L-20}-372C${L+40}-310 ${L+6}-200 ${L-60}-160C${L-140}-130 ${L-240}-146 ${L-330}-146L420-146C300-140 180-110 110-150C40-190-10-260-6-340Z" fill="${k}"/>`+
 linea(`M${L-40}-352C${L+70}-420 ${L+84}-560 ${L+20}-640C${L-30}-700 ${L-110}-680 ${L-104}-620`,k,62)+cara(10,-452,1.72,-5+Math.sin(fase*2+.6)*1.5,k,nariz(f)+dosOjos(o,f,k,{ang:-.1}))+`</g>`};
window.GATOS=G;
window.gato=function(id,p={}){const g=G[id],f=p.fondo||g.color,k=p.tinta||'#0C0A10';return g.dibuja({...g.ojos,...(p.ojos||{})},f,k,p.detalle!==false)};
window.ojo=ojo;
})();
