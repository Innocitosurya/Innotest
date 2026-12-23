/* Test Matrix — WebGL2 instanced tiles on a white plane (Variation 2).
   Every tile is a test. A run sweeps from you to the horizon: tiles lift and turn green.
   A few clusters fail (coral) until `fix` heals them. The cursor sends a ripple through the grid.
   TestMatrix(canvas, opt) -> {st, draw}   st: wave 0..1, fix 0..1, cam 0..1, mx, my, t */
(function(){
const VS=`#version 300 es
precision highp float;
in vec2 v; in vec3 inst;            // v: corner -0.5..0.5, inst: x, z, rand
uniform mat4 PV; uniform float T, WAVE, FIX; uniform vec2 M;
out vec2 lp; out vec3 col; out float fog; out float edge;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 b=inst.xy; float r=inst.z;
  float front=mix(9.,-70.,WAVE);
  float passed=smoothstep(front-.6,front+.6,b.y);           // tiles nearer than the front have run
  float head=exp(-pow((b.y-front)*.9,2.));                  // the run head band
  float failC=step(.84,noise(b*.3+3.1))*step(-30.,b.y)*step(b.y,-4.)*step(abs(b.x),14.);
  float healed=smoothstep(0.,1.,FIX);
  // gentle surface: a slow swell + a ripple from the cursor
  vec2 mpos=vec2(M.x*9.,-6.+M.y*-4.);
  float d=length(b-mpos);
  float ripple=sin(d*1.6-T*4.)*exp(-d*.28)*.18;
  float y=.10*sin(b.x*.18+T*.6)*sin(b.y*.15+T*.4) + ripple + head*.35;
  vec3 pos=vec3(b.x+v.x*.44, y, b.y+v.y*.44);
  lp=v*2.;
  vec3 idle=vec3(.905,.925,.915), mint=vec3(.78,.91,.83), strong=vec3(.07,.62,.32), fail=vec3(.95,.40,.33);
  vec3 pass=mix(mint,strong,pow(r,7.)*.85);
  vec3 c=mix(idle, mix(pass, mix(fail,pass,healed), failC), passed);
  c=mix(c, vec3(.05,.70,.35), head*.85*(1.-step(.999,WAVE)));
  col=c; edge=passed;
  float dist=length(pos.xz-vec2(0.,9.));
  fog=smoothstep(12.,64.,dist);
  gl_Position=PV*vec4(pos,1.);
}`;
const FS=`#version 300 es
precision highp float; in vec2 lp; in vec3 col; in float fog; in float edge; out vec4 o;
void main(){
  vec2 q=abs(lp)-vec2(.78); float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.2;   // rounded square
  float aa=fwidth(d);
  float a=1.-smoothstep(-aa,aa,d);
  if(a<.01)discard;
  float rim=smoothstep(-.16,-.02,d);                                               // hairline edge
  vec3 c=mix(col, col*.86, rim);
  c=mix(c, vec3(1.), fog);
  o=vec4(c, a*(1.-fog*.2));
}`;
function persp(f,a,n,fa){const t=1/Math.tan(f/2);return [t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0];}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);};
function look(e,c,u){const z=norm(sub(e,c)),x=norm(cross(u,z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1];}
function mul(a,b){const o=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o;}
window.TestMatrix=function(cv,opt){
  opt=opt||{}; const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true});
  const mk=(vs,fs)=>{const p=gl.createProgram();[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o);});gl.linkProgram(p);return p;};
  const pr=mk(VS,FS); const vao=gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,.5,.5,-.5,-.5,.5,.5,-.5,.5]),gl.STATIC_DRAW);
  let l=gl.getAttribLocation(pr,'v');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  const I=[]; for(let z=9;z>-72;z-=.5){ const span=12+(-z+9)*.9; for(let x=-span;x<=span;x+=.5){ I.push(x,z,Math.random()); } }
  const N=I.length/3; const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(I),gl.STATIC_DRAW);
  l=gl.getAttribLocation(pr,'inst');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,1);
  const U=n=>gl.getUniformLocation(pr,n);
  const st={wave:opt.wave??0,fix:opt.fix??0,cam:0,mx:0,my:0,t:0,dpr:opt.dpr||Math.min(1.5,devicePixelRatio||1)};
  function size(){cv.width=Math.round(cv.clientWidth*st.dpr);cv.height=Math.round(cv.clientHeight*st.dpr);gl.viewport(0,0,cv.width,cv.height);}
  size(); addEventListener('resize',size);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  function draw(){
    if(cv.width!==Math.round(cv.clientWidth*st.dpr))size();
    gl.clearColor(1,1,1,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(pr); gl.bindVertexArray(vao);
    const a=cv.width/cv.height;
    const eye=[st.mx*1.2, 4.2+st.cam*3.5, 11-st.cam*2], at=[st.mx*2, -.5, -22];
    gl.uniformMatrix4fv(U('PV'),false,new Float32Array(mul(persp(.55,a,.1,200),look(eye,at,[0,1,0]))));
    gl.uniform1f(U('T'),st.t); gl.uniform1f(U('WAVE'),st.wave); gl.uniform1f(U('FIX'),st.fix); gl.uniform2f(U('M'),st.mx,st.my);
    gl.drawArraysInstanced(gl.TRIANGLES,0,6,N);
  }
  return {st,draw,gl,N};
};
})();
