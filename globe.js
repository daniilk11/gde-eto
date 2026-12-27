// Глобус: бумажная карта рисуется шейдером, контуры и подписи поверх на 2D-холсте
const $=i=>document.getElementById(i);
const G=(()=>{
const gc=$('gl'),cv=$('ov'),x=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const proj=d3.geoOrthographic().clipAngle(90).precision(.5),path=d3.geoPath(proj,x);
let W=0,H=0,dpr=1,z=1,rot=[-20,-25],raf=0,fly=null,vel=null,moving=0,spin=false;
const o={onTap:null,layer:()=>{},lines:null,mix:0,zmax:14};
/* ---- WebGL ---- */
const gl=gc.getContext('webgl2',{premultipliedAlpha:true,antialias:false});let U={},base,pol;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;uniform vec2 C,rot;uniform float R,mixA,px;uniform sampler2D A,B;out vec4 o;
void main(){vec2 d=gl_FragCoord.xy-C;float l=length(d);float ring=R+9.*px;
 float sh=.22*(1.-smoothstep(ring-1.,ring+1.,length(d+vec2(0.,7.*px))));
 float inR=1.-smoothstep(ring-1.,ring+1.,l);vec4 c=vec4(0.169,0.102,0.071,1.)*sh;c=mix(c,vec4(1.),inR);
 vec2 q=d/R;float r2=dot(q,q);float zz=sqrt(max(0.,1.-r2));
 float sl=sin(rot.y),cl=cos(rot.y);float lat=asin(clamp(zz*sl+q.y*cl,-1.,1.)),lon=rot.x+atan(q.x,zz*cl-q.y*sl);
 vec2 uv=vec2(lon/6.2831853+.5,.5-lat/3.14159265);
 vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=round(dx.x);dy.x-=round(dy.x);
 vec3 t=textureGrad(A,uv,dx,dy).rgb;vec4 m=textureGrad(B,uv,dx,dy);
 float lum=dot(t,vec3(.3,.55,.15));t=mix(t,m.rgb/max(m.a,.001)*(.72+.42*lum),m.a*mixA);
 t*=1.-.22*smoothstep(.72,1.,sqrt(r2));
 o=mix(c,vec4(t,1.),1.-smoothstep(R-1.,R+.5,l));}`;
if(gl){const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(pr,h)}
 gl.linkProgram(pr);gl.useProgram(pr);for(const u of['C','rot','R','mixA','px','A','B'])U[u]=gl.getUniformLocation(pr,u);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);
 const mk=(unit,rgb)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(rgb));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
 base=mk(0,[43,147,182,255]);pol=mk(1,[0,0,0,0]);
 const an=gl.getExtension('EXT_texture_filter_anisotropic');for(const u of[0,1]){gl.activeTexture(gl.TEXTURE0+u);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4)}}
function tex(unit,src){if(!gl)return;const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);gl.activeTexture(gl.TEXTURE0+unit);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,unit===1);
 if(src.width>max){const c=document.createElement('canvas');c.width=max;c.height=max/2;c.getContext('2d').drawImage(src,0,0,max,max/2);src=c}
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);paint()}
/* ---- кадр ---- */
const R=()=>Math.max(40,Math.min(W/2-20,H/2-20))*z,cen=()=>[W/2,H/2-2];
function size(){const r=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;for(const c of[gc,cv]){c.width=W*dpr;c.height=H*dpr}draw()}
const paint=()=>{raf||(raf=requestAnimationFrame(()=>{raf=0;draw()}))};
let slow;function busy(){moving=1;clearTimeout(slow);slow=setTimeout(()=>{moving=0;paint()},160)}
function draw(){if(!W)return;const r=R(),[cx,cy]=cen();proj.translate([cx,cy]).scale(r).rotate(rot);
 if(gl){gl.viewport(0,0,gc.width,gc.height);gl.uniform2f(U.C,cx*dpr,gc.height-cy*dpr);gl.uniform2f(U.rot,-rot[0]/57.29578,-rot[1]/57.29578);gl.uniform1f(U.R,r*dpr);gl.uniform1f(U.px,dpr);gl.uniform1f(U.mixA,o.mix);gl.drawArrays(gl.TRIANGLES,0,3)}
 x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
 if(!gl){x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle='#2b93b6';x.fill();if(o.land){x.beginPath();path(o.land);x.fillStyle='#c9d58a';x.fill()}}
 o.layer({x,path,proj,r,W,H,z,moving,near:c=>d3.geoDistance(c,[-rot[0],-rot[1]])})}
const clamp=v=>Math.max(1,Math.min(o.zmax,v)),turn=(dx,dy)=>{const k=57.3/R();rot=[rot[0]+dx*k,Math.max(-88,Math.min(88,rot[1]-dy*k))]};
function goTo(c,zt){vel=null;zt=clamp(zt);const a=rot.slice(),za=z,dl=((-c[0]-a[0])%360+540)%360-180,b=[a[0]+dl,-c[1]];
 if(still){rot=b;z=zt;fly=null;return paint()}
 const t0=performance.now(),me=fly={},hop=Math.abs(dl)+Math.abs(b[1]-a[1])>40?.35:0;(function f(t){if(fly!==me)return;const k=Math.max(0,Math.min(1,(t-t0)/850)),e=k*k*(3-2*k);rot=[a[0]+dl*e,a[1]+(b[1]-a[1])*e];z=Math.max(1,(za+(zt-za)*e)*(1-hop*Math.sin(Math.PI*e)));busy();draw();k<1?requestAnimationFrame(f):(fly=null)})(t0)}
function zoom(k){fly=vel=null;z=clamp(z*k);busy();paint()}
let last=0;function idle(t){if(!spin)return;if(t-last>32){if(!P.size&&!fly&&!vel&&!document.hidden){rot=[rot[0]+(last?Math.min(60,t-last)*.006:0),rot[1]];draw()}last=t}requestAnimationFrame(idle)}
const P=new Map();let st=null,gap=0;
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch{}fly=vel=null;P.set(e.pointerId,[e.offsetX,e.offsetY]);if(P.size===1)st={p:[e.offsetX,e.offsetY],m:false,v:[0,0],t:e.timeStamp};else{st&&(st.m=true);gap=0}});
cv.addEventListener('pointermove',e=>{const a=P.get(e.pointerId);if(!a)return;const n=[e.offsetX,e.offsetY];
 if(P.size===1&&st){if(!st.m&&Math.hypot(n[0]-st.p[0],n[1]-st.p[1])<8)return;st.m=true;const dx=n[0]-a[0],dy=n[1]-a[1];turn(dx,dy);st.v=[st.v[0]*.6+dx*.4,st.v[1]*.6+dy*.4];st.t=e.timeStamp}
 P.set(e.pointerId,n);if(P.size===2){const[p,q]=[...P.values()],g=Math.hypot(p[0]-q[0],p[1]-q[1]);if(gap)z=clamp(z*g/gap);gap=g;turn((n[0]-a[0])/2,(n[1]-a[1])/2)}busy();paint()});
const up=e=>{if(!P.delete(e.pointerId)||P.size)return;const s=st;st=null;if(!s||e.type==='pointercancel')return;if(!s.m)return o.onTap?.(e.offsetX,e.offsetY);
 if(still||e.timeStamp-s.t>60)return;const v=vel=s.v;(function f(){if(vel!==v)return;if(Math.hypot(...v)<.25){vel=null;return}turn(...v);v[0]*=.94;v[1]*=.94;busy();draw();requestAnimationFrame(f)})()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{if(spin)return;e.preventDefault();zoom(Math.exp(-e.deltaY*.002))},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[30,0],ArrowRight:[-30,0],ArrowUp:[0,30],ArrowDown:[0,-30]}[e.key];if(k){fly=vel=null;turn(...k);busy();paint()}else if(e.key==='+'||e.key==='=')zoom(1.4);else if(e.key==='-')zoom(1/1.4);else if(e.key==='Enter')o.onTap?.(...cen());else return;e.preventDefault()});
$('zin').onclick=()=>zoom(1.6);$('zout').onclick=()=>zoom(1/1.6);
const inv=(a,b)=>{const[cx,cy]=cen();if(Math.hypot(a-cx,b-cy)>R())return null;const g=proj.invert([a,b]);return g&&!isNaN(g[0])?g:null};
Object.assign(o,{proj,inv,tex,goTo,paint,R,start(){const ro=new ResizeObserver(size);ro.observe(cv)},setSpin(v){if(v&&!spin&&!still){spin=true;last=0;requestAnimationFrame(idle)}if(!v)spin=false}});
return Object.defineProperty(o,'view',{get:()=>({rot,z}),set(v){fly=vel=null;rot=v.rot;z=v.z}})})();
