import{r as D,j as Ee}from"./vendor-react-Cl4tADlv.js";const Ne="https://images.unsplash.com/photo-1693250707557-a846a014b321?q=80&w=1400&auto=format&fit=crop",ze=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Ge=`#version 300 es
precision highp float;
uniform sampler2D uPrevious;
uniform vec2 uTexture;
uniform vec2 uView;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uSoftness;
uniform float uStrength;
uniform float uFade;
out vec4 outColor;

float segment(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
  return length(p - a - ab * h);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uTexture;
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uView;
  float trail = max(texture(uPrevious, uv).r - uFade, 0.0);
  float band = max(uRadius * uSoftness, 1.0);
  float brush = clamp((uRadius - segment(p, uFrom, uTo)) / band, 0.0, 1.0);
  brush = brush * brush * (3.0 - 2.0 * brush);
  outColor = vec4(max(trail, brush * uStrength), 0.0, 0.0, 1.0);
}`,Ve=`#version 300 es
precision highp float;
uniform sampler2D uImage;
uniform sampler2D uMask;
uniform vec2 uResolution;
uniform vec2 uView;
uniform float uDpr;
uniform vec4 uFrame;
uniform float uTexels;
uniform float uMode;
uniform float uShape;
uniform float uCell;
uniform float uAngle;
uniform float uScale;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform vec3 uPaper;
uniform float uContrast;
uniform float uBrightness;
uniform float uInvert;
uniform float uRough;
uniform float uShift;
uniform vec3 uMatte;
uniform float uKey;
uniform float uReverse;
uniform float uIntro;
uniform vec4 uBursts[4];
uniform float uBurstWidth;
out vec4 outColor;

const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
const vec3 CYAN = vec3(0.0, 0.64, 0.93);
const vec3 MAGENTA = vec3(0.92, 0.07, 0.56);
const vec3 YELLOW = vec3(1.0, 0.91, 0.0);
const vec3 KEY = vec3(0.11, 0.1, 0.12);
const vec3 RED = vec3(1.0, 0.16, 0.12);
const vec3 GREEN = vec3(0.12, 1.0, 0.3);
const vec3 BLUE = vec3(0.16, 0.32, 1.0);

mat2 rotate(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec4 photo(vec2 p, float lod, float margin) {
  vec2 uv = (p - uFrame.xy) / uFrame.zw;
  vec4 c = textureLod(uImage, clamp(uv, 0.0, 1.0), lod);
  vec2 slack = margin * uCell / uFrame.zw;
  vec2 inside = step(-slack, uv) * step(uv, 1.0 + slack);
  float keep = inside.x * inside.y * c.a;
  keep *= mix(1.0, smoothstep(0.05, 0.2, distance(c.rgb, uMatte)), uKey);
  return vec4(c.rgb, keep);
}

float grade(float v) {
  v = clamp((v - 0.5) * uContrast + 0.5 + uBrightness, 0.0, 1.0);
  return mix(v, 1.0 - v, uInvert);
}

vec3 gradeColor(vec3 c) {
  return vec3(grade(c.r), grade(c.g), grade(c.b));
}

vec3 tone(vec3 c) {
  return pow(max(c, 0.0), vec3(1.5));
}

float press(float t, float alpha) {
  return (0.05 + clamp(t, 0.0, 1.0) * 0.89) * alpha;
}

float plate(float t, float alpha) {
  return (0.02 + clamp(t, 0.0, 1.0) * 0.92) * alpha;
}

vec3 decode(vec3 c) {
  return pow(max(c, 0.0), vec3(2.2));
}

vec4 separate(vec3 color) {
  vec3 target = clamp(tone(gradeColor(color)) / max(tone(uPaper), vec3(0.02)), 0.0, 1.0);
  vec3 absorbC = 1.0 - decode(CYAN);
  vec3 absorbM = 1.0 - decode(MAGENTA);
  vec3 absorbY = 1.0 - decode(YELLOW);
  float bright = pow(max(max(target.r, target.g), target.b), 0.4545);
  float key = pow(clamp(1.0 - bright / 0.62, 0.0, 1.0), 1.4) * 0.95;
  vec3 rest = clamp(target / max(1.0 - key * (1.0 - decode(KEY)), vec3(0.03)), 0.0, 1.0);
  vec3 a = 1.0 - rest;
  for (int i = 0; i < 3; i++) {
    vec3 tc = 1.0 - a.x * absorbC;
    vec3 tm = 1.0 - a.y * absorbM;
    vec3 ty = 1.0 - a.z * absorbY;
    mat3 slope = mat3(-absorbC * tm * ty, -absorbM * tc * ty, -absorbY * tc * tm);
    if (abs(determinant(slope)) < 1e-6) break;
    a = clamp(a - inverse(slope) * (tc * tm * ty - rest), 0.0, 1.0);
  }
  return vec4(a, key);
}

vec3 emit(vec3 color) {
  vec3 target = max(tone(gradeColor(color)) - tone(uPaper), 0.0);
  mat3 lights = mat3(decode(RED), decode(GREEN), decode(BLUE));
  return clamp(inverse(lights) * target, 0.0, 1.0);
}

float metric(vec2 f) {
  if (uShape < 0.5) return length(f);
  if (uShape < 1.5) return length(f * vec2(0.8, 1.15));
  if (uShape < 2.5) return max(abs(f.x), abs(f.y));
  if (uShape < 3.5) return abs(f.x) + abs(f.y);
  if (uShape < 4.5) return abs(f.y);
  return min(abs(f.x), abs(f.y));
}

float reach(float t) {
  t = clamp(t, 0.0, 1.0);
  if (uShape < 0.5) return t < 0.785 ? sqrt(t / 3.14159) : mix(0.5, 0.72, (t - 0.785) / 0.215);
  if (uShape < 1.5) return t < 0.7 ? sqrt(t * 0.92 / 3.14159) : mix(0.4497, 0.72, (t - 0.7) / 0.3);
  if (uShape < 2.5) return 0.5 * sqrt(t) + 0.02 * t;
  if (uShape < 3.5) return t < 0.5 ? sqrt(t * 0.5) : 1.0 - sqrt((1.0 - t) * 0.5);
  if (uShape < 4.5) return 0.52 * t;
  return (1.0 - sqrt(1.0 - t)) * 0.5 + 0.02 * t;
}

vec2 center(vec2 p, float angle) {
  vec2 q = rotate(angle) * p / uCell;
  vec2 c = floor(q) + 0.5;
  if (uShape > 3.5 && uShape < 4.5) c.x = q.x;
  return rotate(-angle) * c * uCell;
}

float dots(vec2 p, float angle, float t, float seed, float grow) {
  vec2 q = rotate(angle) * p / uCell;
  float d = metric(fract(q) - 0.5);
  d += (noise(p * 0.42 + seed * 17.0) - 0.5) * uRough * 0.18;
  float r = reach(t) * uScale * grow;
  float w = max(fwidth(d), 0.0001) * 0.75;
  return smoothstep(r + w, r - w, d) * clamp(r / (w * 2.0), 0.0, 1.0);
}

float coverage(vec4 image) {
  float shade = dot(tone(gradeColor(image.rgb)), LUMA);
  float paper = dot(tone(uPaper), LUMA);
  float span = dot(tone(uInk), LUMA) - paper;
  float t = abs(span) < 0.02 ? 1.0 - shade : (shade - paper) / span;
  return press(t, image.a);
}

float burst(vec2 p) {
  float value = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 b = uBursts[i];
    if (b.w <= 0.0) continue;
    float offset = distance(p, b.xy) - b.z;
    float edge = offset > 0.0 ? offset / (uBurstWidth * 0.35) : -offset / uBurstWidth;
    value = max(value, clamp(1.0 - edge, 0.0, 1.0) * b.w);
  }
  return value;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uDpr;
  float lod = log2(max(uCell * uTexels, 1.0));
  float base = uAngle;
  vec2 drift = vec2(uShift, uShift * -0.6);

  vec2 field = p / max(uView.x, uView.y) - uView / max(uView.x, uView.y) * 0.5;
  float delay = length(field) * 1.15 + hash(floor(p / uCell)) * 0.06;
  float grow = smoothstep(0.0, 1.0, clamp((uIntro * 1.7 - delay) / 0.45, 0.0, 1.0));

  vec3 print = uPaper;
  if (uMode < 0.5) {
    float k = dots(p, base, coverage(photo(center(p, base), lod, 0.5)), 0.0, grow);
    print = mix(uPaper, uInk, k);
  } else if (uMode < 1.5) {
    float second = base + 0.5236;
    float tA = coverage(photo(center(p, base), lod, 0.5));
    float tB = coverage(photo(center(p + drift, second) - drift, lod, 0.5));
    float kA = dots(p, base, pow(tA, 1.9), 0.0, grow);
    float kB = dots(p + drift, second, clamp(tB * 1.3, 0.0, 1.0) * 0.8, 1.0, grow);
    if (dot(uPaper, LUMA) > 0.5) {
      print = uPaper * mix(vec3(1.0), uAccent, kB) * mix(vec3(1.0), uInk, kA);
    } else {
      print = min(uPaper + uAccent * kB + uInk * kA, vec3(1.0));
    }
  } else if (dot(uPaper, LUMA) > 0.5) {
    float ac = base - 0.5236;
    float am = base + 0.5236;
    float ay = base - 0.7854;
    vec4 sc = photo(center(p + drift, ac) - drift, lod, 0.5);
    vec4 sm = photo(center(p - drift, am) + drift, lod, 0.5);
    vec4 sy = photo(center(p + drift.yx, ay) - drift.yx, lod, 0.5);
    vec4 sk = photo(center(p, base), lod, 0.5);
    float kc = sc.a > 0.0 ? dots(p + drift, ac, plate(separate(sc.rgb).x, sc.a), 1.0, grow) : 0.0;
    float km = sm.a > 0.0 ? dots(p - drift, am, plate(separate(sm.rgb).y, sm.a), 2.0, grow) : 0.0;
    float ky = sy.a > 0.0 ? dots(p + drift.yx, ay, plate(separate(sy.rgb).z, sy.a), 3.0, grow) : 0.0;
    float kk = sk.a > 0.0 ? dots(p, base, plate(separate(sk.rgb).w, sk.a), 4.0, grow) : 0.0;
    print = uPaper;
    print *= mix(vec3(1.0), CYAN, kc);
    print *= mix(vec3(1.0), MAGENTA, km);
    print *= mix(vec3(1.0), YELLOW, ky);
    print *= mix(vec3(1.0), KEY, kk);
  } else {
    float ar = base - 0.5236;
    float ag = base + 0.5236;
    vec4 sr = photo(center(p + drift, ar) - drift, lod, 0.5);
    vec4 sg = photo(center(p - drift, ag) + drift, lod, 0.5);
    vec4 sb = photo(center(p, base), lod, 0.5);
    float kr = dots(p + drift, ar, plate(emit(sr.rgb).x, sr.a), 1.0, grow);
    float kg = dots(p - drift, ag, plate(emit(sg.rgb).y, sg.a), 2.0, grow);
    float kb = dots(p, base, plate(emit(sb.rgb).z, sb.a), 3.0, grow);
    print = min(uPaper + RED * kr + GREEN * kg + BLUE * kb, vec3(1.0));
  }

  vec2 maskUv = vec2(p.x / uView.x, 1.0 - p.y / uView.y);
  float shown = max(texture(uMask, maskUv).r, burst(p));
  shown = mix(shown, 1.0 - shown, uReverse);
  shown = shown * shown * (3.0 - 2.0 * shown);
  vec2 q = rotate(base) * p / uCell;
  float d = metric(fract(q) - 0.5);
  float r = reach(1.0) * 1.08 * shown;
  float w = max(fwidth(d), 0.0001) * 0.75;
  float k = smoothstep(r + w, r - w, d) * clamp(r / (w * 2.0), 0.0, 1.0);
  vec4 sharp = photo(p, 0.0, 0.0);
  vec3 real = mix(uPaper, sharp.rgb, sharp.a);
  outColor = vec4(mix(print, real, k), 1.0);
}`,Oe={mono:0,duotone:1,color:2},qe={dot:0,ellipse:1,square:2,diamond:3,line:4,cross:5},xe=4,be=1.3,We=1.4,Re=.5,V=(r,E,v)=>Math.min(v,Math.max(E,r)),Te=(r,E,v)=>{const s=r.createShader(E);return s?(r.shaderSource(s,v),r.compileShader(s),r.getShaderParameter(s,r.COMPILE_STATUS)?s:(r.deleteShader(s),null)):null},Ae=(r,E)=>{const v=Te(r,r.VERTEX_SHADER,ze),s=Te(r,r.FRAGMENT_SHADER,E),u=r.createProgram();return!v||!s||!u?null:(r.attachShader(u,v),r.attachShader(u,s),r.bindAttribLocation(u,0,"aPosition"),r.linkProgram(u),r.deleteShader(v),r.deleteShader(s),r.getProgramParameter(u,r.LINK_STATUS)?u:(r.deleteProgram(u),null))},we=(r,E,v)=>{const s={};for(const u of v)s[u]=r.getUniformLocation(E,u);return s},Ye=(r,E,v)=>[E*(.5+.32*Math.sin(r*.53)+.08*Math.sin(r*1.31+.6)),v*(.5+.27*Math.sin(r*.71+1.1)+.07*Math.cos(r*1.57))],Ke=(r,E)=>{r.canvas.width=32,r.canvas.height=32,r.clearRect(0,0,32,32),r.drawImage(E,0,0,32,32);const s=r.getImageData(0,0,32,32).data,u=[0,0,0],O=[0,0,0];let w=0,q=0;for(let b=0;b<32;b++)for(let x=0;x<32;x++){if(x>0&&b>0&&x<31&&b<31)continue;const k=(b*32+x)*4;s[k+3]<250&&q++;for(let S=0;S<3;S++){const B=s[k+S]/255;u[S]+=B,O[S]+=B*B}w++}const W=[u[0]/w,u[1]/w,u[2]/w],Z=W.reduce((b,x,k)=>b+Math.sqrt(Math.max(0,O[k]/w-x*x)),0)/3;return{matte:W,plain:q<w*.5&&Z<.06}},$e=({src:r=Ne,fit:E="cover",mode:v="mono",shape:s="dot",cellSize:u=6,angle:O=45,dotScale:w=1,inkColor:q="#120f17",accentColor:W="#ff4f2a",paperColor:Z="#ffffff",contrast:b=1.1,brightness:x=0,invert:k=!1,roughness:S=0,misregistration:B=0,revealRadius:ye=160,softness:Me=.6,linger:Se=1.2,reverse:_e=!1,wander:Fe=!1,clickBurst:ke=!0,intro:Ue=!0,className:Pe="",style:Le})=>{const ae=D.useRef(null),oe=D.useRef(null),ee=D.useRef(null),ne={fit:E,mode:Oe[v]??0,shape:qe[s]??0,cellSize:V(u,2,80),angle:O,dotScale:V(w,.2,2),inkColor:String(q),accentColor:String(W),paperColor:String(Z),contrast:b,brightness:x,invert:k,roughness:V(S,0,1),misregistration:V(B,0,1),revealRadius:Math.max(0,ye),softness:V(Me,0,1),linger:Math.max(0,Se),reverse:_e,wander:Fe,clickBurst:ke,intro:Ue},Y=D.useRef(ne);return Y.current=ne,D.useEffect(()=>{const d=ae.current,R=oe.current,e=R?.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1});if(!d||!R||!e)return;const K=Ae(e,Ge),H=Ae(e,Ve);if(!K||!H)return;const T=we(e,K,["uPrevious","uTexture","uView","uFrom","uTo","uRadius","uSoftness","uStrength","uFade"]),n=we(e,H,["uImage","uMask","uResolution","uView","uDpr","uFrame","uTexels","uMode","uShape","uCell","uAngle","uScale","uInk","uAccent","uPaper","uContrast","uBrightness","uInvert","uRough","uShift","uMatte","uKey","uReverse","uIntro","uBursts","uBurstWidth"]),j=e.createVertexArray(),ie=e.createBuffer();e.bindVertexArray(j),e.bindBuffer(e.ARRAY_BUFFER,ie),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null);const se=!!e.getExtension("EXT_color_buffer_float"),$=e.createTexture();e.bindTexture(e.TEXTURE_2D,$),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR);const J=(t,o)=>{const i=e.createTexture();e.bindTexture(e.TEXTURE_2D,i),se?e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,t,o,0,e.RGBA,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA,t,o,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);const f=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,f),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,i,0),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.bindFramebuffer(e.FRAMEBUFFER,null),{texture:i,framebuffer:f,width:t,height:o}},ue=t=>{e.deleteFramebuffer(t.framebuffer),e.deleteTexture(t.texture)};let g=[J(2,2),J(2,2)];const U=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),ce=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,fe=new Map,y=[],P=new Float32Array(xe*4),c={x:0,y:0,inside:!1,fresh:!0,placed:!1},p={x:0,y:0,px:0,py:0},a={width:1,height:1,dpr:1,image:null,matte:[0,0,0],key:0,introStart:0,presence:0,drift:0,trailUntil:0};let L=0,I=0,X=!0,N=!0;const te=t=>{const o=fe.get(t);if(o)return o;let i=[0,0,0];if(U&&t){U.clearRect(0,0,1,1),U.fillStyle="#000000",U.fillStyle=/^[0-9a-f]{3,8}$/i.test(t)?`#${t}`:t,U.fillRect(0,0,1,1);const[f,l,h]=U.getImageData(0,0,1,1).data;i=[f/255,l/255,h/255]}return fe.set(t,i),i},Ie=t=>{const{image:o,width:i,height:f}=a;if(!o)return[0,0,i,f];const l=(t.fit==="cover"?Math.max:Math.min)(i/o.naturalWidth,f/o.naturalHeight),h=o.naturalWidth*l,A=o.naturalHeight*l;return[(i-h)/2,(f-A)/2,h,A]};let re=!1;const Ce=()=>{const t=Math.max(1,d.clientWidth),o=Math.max(1,d.clientHeight),i=Math.min(window.devicePixelRatio||1,2);a.width=t,a.height=o,a.dpr=i,R.width=Math.max(1,Math.round(t*i)),R.height=Math.max(1,Math.round(o*i));const f=Math.max(2,Math.round(t*Re)),l=Math.max(2,Math.round(o*Re));if(f!==g[0].width||l!==g[0].height){const h=g;g=[J(f,l),J(f,l)],e.bindFramebuffer(e.READ_FRAMEBUFFER,h[0].framebuffer),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,g[0].framebuffer),e.blitFramebuffer(0,0,h[0].width,h[0].height,0,0,f,l,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.FRAMEBUFFER,null),h.forEach(ue)}c.placed||(c.x=t/2,c.y=o/2)},le=()=>{re=!0,_()},De=(t,o)=>{const i=se?0:.0058823529411764705;e.bindFramebuffer(e.FRAMEBUFFER,g[1].framebuffer),e.viewport(0,0,g[1].width,g[1].height),e.useProgram(K),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,g[0].texture),e.uniform1i(T.uPrevious,0),e.uniform2f(T.uTexture,g[1].width,g[1].height),e.uniform2f(T.uView,a.width,a.height),e.uniform2f(T.uFrom,p.px,p.py),e.uniform2f(T.uTo,p.x,p.y),e.uniform1f(T.uRadius,t.revealRadius*(.45+.55*a.presence)),e.uniform1f(T.uSoftness,t.softness),e.uniform1f(T.uStrength,a.presence),e.uniform1f(T.uFade,Math.max(t.linger>0?o/t.linger:1,i)),e.bindVertexArray(j),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),g.reverse()},me=(t,o)=>{const[i,f,l,h]=Ie(t),A=a.image,G=A?!t.intro||ce?1:Math.min(1,(o-a.introStart)/1e3/We):0;return e.viewport(0,0,R.width,R.height),e.useProgram(H),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,$),e.uniform1i(n.uImage,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,g[0].texture),e.uniform1i(n.uMask,1),e.uniform2f(n.uResolution,R.width,R.height),e.uniform2f(n.uView,a.width,a.height),e.uniform1f(n.uDpr,R.width/a.width),e.uniform4f(n.uFrame,i,f,l,h),e.uniform1f(n.uTexels,A?A.naturalWidth/l:1),e.uniform1f(n.uMode,t.mode),e.uniform1f(n.uShape,t.shape),e.uniform1f(n.uCell,t.cellSize),e.uniform1f(n.uAngle,t.angle*Math.PI/180),e.uniform1f(n.uScale,t.dotScale),e.uniform3fv(n.uInk,te(t.inkColor)),e.uniform3fv(n.uAccent,te(t.accentColor)),e.uniform3fv(n.uPaper,te(t.paperColor)),e.uniform1f(n.uContrast,t.contrast),e.uniform1f(n.uBrightness,t.brightness),e.uniform1f(n.uInvert,t.invert?1:0),e.uniform1f(n.uRough,t.roughness),e.uniform1f(n.uShift,t.misregistration*t.cellSize*.35),e.uniform3fv(n.uMatte,a.matte),e.uniform1f(n.uKey,a.key),e.uniform1f(n.uReverse,t.reverse?1:0),e.uniform1f(n.uIntro,1-(1-G)*(1-G)),e.uniform4fv(n.uBursts,P),e.uniform1f(n.uBurstWidth,Math.max(60,t.revealRadius*.9)),e.bindVertexArray(j),e.drawArrays(e.TRIANGLES,0,3),e.bindVertexArray(null),G},de=t=>{if(L=0,re&&(re=!1,Ce()),!N||!X||document.hidden)return;const o=Y.current,i=I?Math.min(.05,Math.max(0,(t-I)/1e3)):1/60;I=t;const f=o.wander&&!ce;let l=c.x,h=c.y;if(!c.inside&&f){a.drift=Math.min(1,a.drift+i/1.2);const[m,C]=Ye(t/1e3,a.width,a.height),F=a.drift*a.drift*(3-2*a.drift);l+=(m-l)*F,h+=(C-h)*F}else a.drift=0;const A=c.inside||f;if(a.presence+=((A?1:0)-a.presence)*(1-Math.exp(-i/.16)),c.fresh)p.x=p.px=l,p.y=p.py=h,c.fresh=!1;else{const m=1-Math.exp(-i/.035);p.x+=(l-p.x)*m,p.y+=(h-p.y)*m}P.fill(0);for(let m=y.length-1;m>=0;m--)(t-y[m].start)/1e3>=be&&y.splice(m,1);y.forEach((m,C)=>{const F=Math.max(0,(t-m.start)/1e3/be),Xe=Math.hypot(Math.max(m.x,a.width-m.x),Math.max(m.y,a.height-m.y))+80;P[C*4]=m.x,P[C*4+1]=m.y,P[C*4+2]=Xe*Math.sin(F*Math.PI/2),P[C*4+3]=1-F*F*F}),a.presence>.002&&(a.trailUntil=t+o.linger*1e3+200),De(o,i),p.px=p.x,p.py=p.y;const G=me(o,t);A||a.presence>.002||y.length>0||t<a.trailUntil||a.image&&G<1?L=requestAnimationFrame(de):I=0},_=()=>{!L&&N&&X&&!document.hidden&&(L=requestAnimationFrame(de))},M=new Image;M.crossOrigin="anonymous",M.decoding="async",M.onload=()=>{if(!N)return;e.bindTexture(e.TEXTURE_2D,$),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,M),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR);const t=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});if(t)try{const o=Ke(t,M);a.matte=o.matte,a.key=o.plain?1:0}catch{a.key=0}a.image=M,a.introStart=performance.now(),_()},M.src=r;const Be=t=>{const o=d.getBoundingClientRect();c.x=t.clientX-o.left,c.y=t.clientY-o.top,c.placed=!0},z=t=>{Be(t),c.inside||(c.inside=!0,c.fresh=!0),_()},Q=()=>{c.inside=!1,_()},pe=t=>{z(t),!(!Y.current.clickBurst||t.pointerType==="mouse"&&t.button!==0)&&(y.push({x:c.x,y:c.y,start:performance.now()}),y.length>xe&&y.shift())},he=()=>{I=0,_()};d.addEventListener("pointermove",z,{passive:!0}),d.addEventListener("pointerenter",z,{passive:!0}),d.addEventListener("pointerdown",pe,{passive:!0}),d.addEventListener("pointerleave",Q,{passive:!0}),d.addEventListener("pointercancel",Q,{passive:!0}),document.addEventListener("visibilitychange",he);const ve=new ResizeObserver(le);ve.observe(d);const ge=new IntersectionObserver(t=>{X=t.some(o=>o.isIntersecting),X&&(I=0,_())});return ge.observe(d),le(),ee.current=()=>{!L&&N&&X&&(me(Y.current,performance.now()),_())},()=>{N=!1,cancelAnimationFrame(L),ee.current=null,M.onload=null,ve.disconnect(),ge.disconnect(),d.removeEventListener("pointermove",z),d.removeEventListener("pointerenter",z),d.removeEventListener("pointerdown",pe),d.removeEventListener("pointerleave",Q),d.removeEventListener("pointercancel",Q),document.removeEventListener("visibilitychange",he),g.forEach(ue),e.deleteTexture($),e.deleteBuffer(ie),e.deleteVertexArray(j),e.deleteProgram(K),e.deleteProgram(H)}},[r]),D.useEffect(()=>{ee.current?.()}),Ee.jsx("div",{ref:ae,className:["relative h-full w-full overflow-hidden",Pe].filter(Boolean).join(" "),style:Le,children:Ee.jsx("canvas",{ref:oe,className:"absolute inset-0 block h-full w-full","aria-hidden":"true"})})};export{$e as default};
