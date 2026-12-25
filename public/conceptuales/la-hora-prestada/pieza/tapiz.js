/* tapiz.js: pinta el año. Una columna por día, una fila por instante. El color sale de la altura del Sol.
   Escala en OKLab con luminosidad siempre creciente. WebGL2; si no hay, una versión en canvas 2D. */
(function(g){
const S=g.Solar;
/* [altura, L, C, H] en OKLCH para escribirla; se interpola en OKLab cartesiano */
const PARADAS=g.PARADAS||[
[-90,.165,.040,272],[-18,.174,.046,272],[-13,.222,.078,276],[-9,.300,.120,286],[-6.4,.378,.150,302],[-4.2,.462,.170,332],[-2.4,.552,.186,8],
[-.833,.655,.190,36],[.7,.728,.170,56],[3,.780,.142,69],[6.5,.818,.106,73],[10.5,.840,.068,60],[15,.851,.036,24],[20,.858,.042,275],[27,.868,.072,252],[42,.886,.082,246],[58,.905,.078,240],[72,.930,.060,234],[90,.940,.054,232]];
const lab=PARADAS.map(([h,L,C,H])=>[h,L,C*Math.cos(H*Math.PI/180),C*Math.sin(H*Math.PI/180)]);
/* interpolación cúbica monótona (Fritsch y Carlson) para que no haya costuras entre paradas */
const X=lab.map(p=>p[0]),pend=[1,2,3].map(k=>{const y=lab.map(p=>p[k]),n=X.length,s=[],m=Array(n).fill(0);for(let i=0;i<n-1;i++)s.push((y[i+1]-y[i])/(X[i+1]-X[i]));
 m[0]=s[0];m[n-1]=s[n-2];for(let i=1;i<n-1;i++){if(s[i-1]*s[i]<=0)m[i]=0;else{const a=X[i]-X[i-1],b=X[i+1]-X[i];m[i]=3*(a+b)/((2*b+a)/s[i-1]+(b+2*a)/s[i])}}return m});
function oklab(h){h=Math.max(-90,Math.min(90,h));let i=0;while(i<X.length-2&&h>X[i+1])i++;const d=X[i+1]-X[i],t=(h-X[i])/d,a=t*t*(3-2*t);
 return[1,2,3].map(k=>{const y0=lab[i][k],y1=lab[i+1][k],m0=pend[k-1][i]*d,m1=pend[k-1][i+1]*d;return y0*(1-a)+y1*a+m0*t*(1-t)*(1-t)+m1*t*t*(t-1)})}
function lineal([L,a,b]){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
 return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>Math.max(0,Math.min(1,v)))}
const gam=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;
const color=h=>lineal(oklab(h)).map(gam);                       /* sRGB 0..1 */
const css=h=>'rgb('+color(h).map(v=>Math.round(v*255)).join(' ')+')';
const lum=h=>{const c=lineal(oklab(h));return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const NL=2048,LUT=new Uint8Array(NL*8);                        /* 16 bits por canal en dos bytes: rg alta, baja */
for(let i=0;i<NL;i++){const c=color(-24+i*99/(NL-1));for(let k=0;k<3;k++){const v=Math.round(c[k]*65535);LUT[i*4+k]=v>>8;LUT[(NL+i)*4+k]=v&255}LUT[i*4+3]=LUT[(NL+i)*4+3]=255}
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec2 res;uniform vec4 cam;uniform vec3 lugar;uniform sampler2D dias;uniform sampler2D lut;uniform float costura;uniform float tope;out vec4 o;
const float R=.017453292519943295;
/* cam = día izquierdo, día derecho, hora de arriba, hora de abajo. lugar = seno y coseno de la latitud, longitud */
void main(){
 float x=(gl_FragCoord.x)/res.x,y=1.-gl_FragCoord.y/res.y;
 float dia=mix(cam.x,cam.y,x),h=mix(cam.z,cam.w,y);float fuera=tope*max(1.2-h,h-24.); /* solo en el vídeo: funde a noche por encima y por debajo del día */
 int d=clamp(int(floor(dia)),0,364);vec4 q=texelFetch(dias,ivec2(d,0),0);      /* declinación, ec. del tiempo, variación diaria de la declinación, desfase */
 float u=h-q.w;float dec=(q.x+q.z*(u-12.)/24.)*R;
 float H=((u*60.+q.y+4.*lugar.z)/4.-180.)*R;
 float a=asin(clamp(lugar.x*sin(dec)+lugar.y*cos(dec)*cos(H),-1.,1.))/R;
 a-=max(0.,fuera)*16.;float f=clamp((a+24.)/99.,0.,1.)*${NL-1}.;int i=int(f);
 vec3 c0=texelFetch(lut,ivec2(i,0),0).rgb*65280./65535.+texelFetch(lut,ivec2(i,1),0).rgb*255./65535.;
 int j=min(i+1,${NL-1});vec3 c1=texelFetch(lut,ivec2(j,0),0).rgb*65280./65535.+texelFetch(lut,ivec2(j,1),0).rgb*255./65535.;
 vec3 c=mix(c0,c1,fract(f));
 float px=(cam.y-cam.x)/res.x,b=fract(dia);                               /* costura entre tiras, solo cuando cabe */
 c*=1.-costura*step(b,px*1.0)*step(px,.34);
 ivec2 g=ivec2(gl_FragCoord.xy)&7;                                       /* tramado fijo de Bayer 8x8 contra las bandas */
 int n=0,xx=g.x^g.y,yy=g.y;for(int k=0;k<3;k++){n=(n<<2)|(((xx>>k)&1)<<1)|((yy>>k)&1);}
 o=vec4(c+(float(n)/64.-.4921875)/255.,1.);
}`;
class Tapiz{
 constructor(canvas){this.c=canvas;this.des=new Float32Array(S.N);this.cam=[0,S.N,0,24];this.costura=0;
  const gl=this.gl=canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,alpha:false});
  if(!gl){this.x=canvas.getContext('2d');return}
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const p=this.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const tex=u=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
  this.td=tex(0);tex(1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,NL,2,0,gl.RGBA,gl.UNSIGNED_BYTE,LUT);
  this.u=n=>gl.getUniformLocation(p,n);gl.uniform1i(this.u('dias'),0);gl.uniform1i(this.u('lut'),1);this.buf=new Float32Array(S.N*4);
 }
 ciudad(c){this.lugar=c;const t=S.tabla(c);this.decl=t;for(let d=0;d<S.N;d++){const a=t[Math.max(0,d-1)].dec,b=t[Math.min(S.N-1,d+1)].dec,k=d===0||d===S.N-1?1:2;
   /* todo referido a las 12 UTC del día d */const s=S.sol(S.T0+d*S.DIA+S.DIA/2);this.buf&&this.buf.set([s.dec,s.et,(b-a)/k,0],d*4)}}
 tam(w,h){if(this.c.width!==w||this.c.height!==h){this.c.width=w;this.c.height=h}}
 pinta(){const{gl,c}=this,w=c.width,h=c.height,D=Math.PI/180,l=this.lugar;if(!gl)return this.plano();
  for(let d=0;d<S.N;d++)this.buf[d*4+3]=this.des[d];
  gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,S.N,1,0,gl.RGBA,gl.FLOAT,this.buf);
  gl.viewport(0,0,w,h);gl.uniform2f(this.u('res'),w,h);gl.uniform4f(this.u('cam'),...this.cam);gl.uniform1f(this.u('costura'),this.costura);gl.uniform1f(this.u('tope'),this.tope?1:0);
  gl.uniform3f(this.u('lugar'),Math.sin(l.lat*D),Math.cos(l.lat*D),l.lon);gl.drawArrays(gl.TRIANGLES,0,3)}
 plano(){const x=this.x,w=this.c.width,h=this.c.height,[a,b,t0,t1]=this.cam,n=Math.max(1,b-a);
  for(let d=Math.floor(a);d<b&&d<S.N;d++){const X0=(d-a)/n*w,gr=x.createLinearGradient(0,0,0,h);for(let i=0;i<=90;i++){const q=t0+(t1-t0)*i/90;gr.addColorStop(i/90,css(S.altura(S.T0+d*S.DIA+(q-this.des[d])*36e5,this.lugar.lat,this.lugar.lon)))}x.fillStyle=gr;x.fillRect(X0,0,w/n+1,h)}}
}
g.Tapiz=Tapiz;g.Cielo={PARADAS,oklab,color,css,lum};
if(typeof module!=='undefined')module.exports=g.Cielo;
})(typeof window!=='undefined'?window:globalThis);
