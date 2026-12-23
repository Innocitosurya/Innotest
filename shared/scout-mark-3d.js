/* The real Scout AI mark (Scout AI White.svg) in 3D: domed head, side antennas with green tips,
   ear pads, dark visor with two green smiling eyes. Built in the SVG's own units (24×24) so it matches the logo.
   ScoutMark(canvas,{bg}) -> {st,draw}. st: t, mx, my, spin, zoom, ox, oy */
(function () {
  const VS = `#version 300 es
in vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 R, M, OFF; uniform float T, SPIN, ZOOM, ALPHA, BOB; uniform vec3 BG;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sdRB(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sdCapY(vec3 p,float a,float b,float r){p.y-=clamp(p.y,a,b);return length(p)-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
// world -> svg units (x right, y down, z toward viewer)
vec3 W(vec3 p){ p.y-=sin(T*1.1)*.25*BOB; p.yz*=rot(-.12+M.y*.22); p.xz*=rot(-.3+M.x*.5+SPIN); return vec3(p.x+12., -p.y+13., p.z); }
vec2 map(vec3 w){
  vec3 s=W(w); vec3 m=vec3(12.-abs(s.x-12.), s.y, s.z);      // mirrored for the two sides
  float lower=sdRB(s-vec3(12.,14.1,0.),vec3(8.31,5.1,3.8),3.1);
  float dome =sdRB(s-vec3(12.,8.9,0.),vec3(5.17,4.1,3.5),3.4);
  float head=smin(lower,dome,1.1);
  float visor=sdRB(s-vec3(12.,13.94,3.55),vec3(6.5,3.05,.8),2.7);
  float ear=sdRB(m-vec3(2.55,13.94,0.),vec3(.95,2.03,2.3),.85);
  float stalk=sdCapY(m-vec3(2.6,0.,0.),8.6,11.9,.3);
  float ball=length(m-vec3(2.62,8.03,0.))-.9;
  vec2 r=vec2(head,1.);
  if(visor<r.x) r=vec2(visor,2.);
  if(ear<r.x) r=vec2(ear,3.);
  if(stalk<r.x) r=vec2(stalk,1.);
  if(ball<r.x) r=vec2(ball,4.);
  return r;
}
vec3 nor(vec3 p){vec2 e=vec2(.004,0.);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float shadow(vec3 ro,vec3 rd){float r=1.,t=.08;for(int i=0;i<32;i++){float h=map(ro+rd*t).x;r=min(r,8.*h/t);t+=clamp(h,.08,1.2);if(r<.003||t>30.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<5;i++){float h=.16*float(i);o+=(h-map(p+n*h).x)*s;s*=.7;}return clamp(1.-1.6*o,0.,1.);}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y - OFF;
  vec3 ro=vec3(0.,0.,46.), rd=normalize(vec3(uv,-1.75*ZOOM));
  vec3 col=BG; float t=0.; vec2 h=vec2(1.);
  for(int i=0;i<140;i++){h=map(ro+rd*t);if(h.x<.003||t>90.)break;t+=h.x*.9;}
  float hit=t<90.?1.:0.;
  if(t>=90.){ float s=smoothstep(1.,0.,length((uv-vec2(0.,-.37))*vec2(1.,3.8))); col*=1.-.09*s; }
  else{
    vec3 p=ro+rd*t, n=nor(p), q=W(p);
    vec3 L=normalize(vec3(-.5,.8,.8)), L2=normalize(vec3(.8,.15,.5));
    float dif=clamp(dot(n,L),0.,1.)*shadow(p+n*.02,L), dif2=clamp(dot(n,L2),0.,1.), sky=.5+.5*n.y;
    vec3 hv=normalize(L-rd); float spe=pow(clamp(dot(n,hv),0.,1.),70.);
    float fre=pow(1.-clamp(dot(n,-rd),0.,1.),4.); float oc=ao(p,n);
    vec3 base=vec3(.955,.96,.955); float gloss=.5; vec3 emi=vec3(0.);
    if(h.y==2.){ base=vec3(.035,.06,.05); gloss=1.;
      // the two smiling eyes from the logo: arcs through (8.03,14.03)-(9.69,14.03) and (14.31..15.97)
      vec2 e=vec2(12.-abs(q.x-12.), q.y);
      float d=abs(length(e-vec2(8.86,14.30))-.88)-.2; float m=step(e.y,14.12);
      float eye=(1.-smoothstep(-.02,.06,d))*m*step(3.9,q.z);
      float glow=exp(-max(d,0.)*5.)*m*step(3.9,q.z)*.35;
      emi+=vec3(.06,.78,.38)*eye*1.15 + vec3(.02,.5,.22)*glow; }
    if(h.y==3.) base=vec3(.86,.885,.875);
    if(h.y==4.){ base=vec3(.004,.47,.19); gloss=.9; emi+=vec3(.0,.08,.03); }
    col=base*(.30+.9*dif+.22*dif2+.26*sky)*oc + vec3(1.)*spe*gloss + fre*.22*vec3(.92,.97,.94) + emi;
  }
  col+=(hash(gl_FragCoord.xy)-.5)*.008;
  o = ALPHA>.5 ? vec4(col*hit, hit) : vec4(col,1.);
}`;
  window.ScoutMark = function (cv, opt = {}) {
    const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['R', 'M', 'OFF', 'T', 'SPIN', 'ZOOM', 'BG', 'ALPHA', 'BOB'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    const st = { t: 0, mx: 0, my: 0, spin: 0, zoom: opt.zoom || 1, ox: 0, oy: 0, dpr: opt.dpr || Math.min(1.5, devicePixelRatio || 1) };
    const bg = opt.bg || [.95, .975, .96];
    function size() { cv.width = Math.round(cv.clientWidth * st.dpr); cv.height = Math.round(cv.clientHeight * st.dpr); gl.viewport(0, 0, cv.width, cv.height); }
    function draw() { if (cv.width !== Math.round(cv.clientWidth * st.dpr)) size();
      gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.M, st.mx, st.my); gl.uniform2f(U.OFF, st.ox, st.oy);
      gl.uniform1f(U.T, st.t); gl.uniform1f(U.SPIN, st.spin); gl.uniform1f(U.ZOOM, st.zoom); gl.uniform3f(U.BG, ...bg); gl.uniform1f(U.ALPHA, opt.transparent ? 1 : 0); gl.uniform1f(U.BOB, st.bob == null ? 1 : st.bob); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    size(); addEventListener('resize', size);
    return { st, draw, gl };
  };
})();
