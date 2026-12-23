/* Innotest logo in 3D — raymarched extrusion of the real logo mark (two pieces).
   LogoMark(canvas, opt) -> {st, draw}
   st: join 0..1 (pieces apart -> joined), spin, mx, my, ox, oy, zoom */
(function(){
const VS=`#version 300 es
in vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float; out vec4 o;
uniform vec2 R, M, OFF; uniform float J, SPIN, ZOOM, T; uniform vec3 BG;
#define S 15.
// logo mark polygons, from the Innotest SVG (y flipped, centred, scaled)
const int N1=12; const int N2=4;
vec2 P(vec2 a){return vec2((a.x-17.6)/S, -(a.y-20.)/S);}
float sdPoly(vec2 p, vec2 v[12], int n){
  float d=dot(p-v[0],p-v[0]); float s=1.;
  for(int i=0,j=n-1;i<n;j=i,i++){
    vec2 e=v[j]-v[i], w=p-v[i]; vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.); d=min(d,dot(b,b));
    bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c)))s*=-1.;
  } return s*sqrt(d);}
vec2 A[12]; vec2 B[12];
void initPolys(){
  A[0]=P(vec2(10.66,5.)); A[1]=P(vec2(4.86,8.53)); A[2]=P(vec2(24.04,20.33)); A[3]=P(vec2(24.03,20.91));
  A[4]=P(vec2(10.32,28.67)); A[5]=P(vec2(9.82,28.37)); A[6]=P(vec2(9.82,20.04)); A[7]=P(vec2(4.86,17.6));
  A[8]=P(vec2(4.86,30.97)); A[9]=P(vec2(11.67,35.)); A[10]=P(vec2(30.15,23.66)); A[11]=P(vec2(30.41,17.02));
  B[0]=P(vec2(9.90,13.66)); B[1]=P(vec2(4.86,10.63)); B[2]=P(vec2(4.86,15.76)); B[3]=P(vec2(9.90,18.36));
  for(int i=4;i<12;i++)B[i]=B[3];
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float extrude(float d2,float z,float h,float r){vec2 w=vec2(d2+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
vec3 world(vec3 p){ p.yz*=rot(-.12+M.y*.25); p.xz*=rot(-.38+M.x*.5+SPIN); return p; }
vec2 map(vec3 p){
  p=world(p);
  float k=smoothstep(0.,1.,J);
  float d1=extrude(sdPoly(p.xy,A,N1),p.z,.13,.035);
  vec3 q=p-vec3(-.55*(1.-k),.25*(1.-k),.9*(1.-k));       // the small piece flies in and docks
  q.xy*=rot((1.-k)*.6);
  float d2=extrude(sdPoly(q.xy,B,N2),q.z,.13,.035);
  return d1<d2?vec2(d1,1.):vec2(d2,2.);
}
vec3 nor(vec3 p){vec2 e=vec2(.0008,0.);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float shadow(vec3 ro,vec3 rd){float r=1.,t=.02;for(int i=0;i<28;i++){float h=map(ro+rd*t).x;r=min(r,9.*h/t);t+=clamp(h,.02,.25);if(r<.003||t>5.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<5;i++){float h=.03*float(i);o+=(h-map(p+n*h).x)*s;s*=.7;}return clamp(1.-2.*o,0.,1.);}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  initPolys();
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y - OFF;
  vec3 ro=vec3(0.,0.,4.2), rd=normalize(vec3(uv,-1.8*ZOOM));
  vec3 col=BG; float t=0.; vec2 h=vec2(1.);
  for(int i=0;i<110;i++){h=map(ro+rd*t);if(h.x<.0006||t>9.)break;t+=h.x*.9;}
  if(t>=9.){ // soft contact shadow: the mark floats over a white floor
    float s=smoothstep(.9,0.,length((uv-vec2(.02,-.42))*vec2(.9,3.4)))*smoothstep(.3,1.,J); col*=1.-.07*s; }
  else{
    vec3 p=ro+rd*t, n=nor(p);
    vec3 L=normalize(vec3(-.5,.8,.8)), L2=normalize(vec3(.8,.1,.5));
    float dif=clamp(dot(n,L),0.,1.)*shadow(p+n*.003,L), dif2=clamp(dot(n,L2),0.,1.), sky=.5+.5*n.y;
    vec3 hv=normalize(L-rd); float spe=pow(clamp(dot(n,hv),0.,1.),48.);
    float fre=pow(1.-clamp(dot(n,-rd),0.,1.),4.);
    vec3 wn=world(p); vec3 wnn=normalize(nor(p));
    vec3 base = h.y<1.5 ? vec3(.004,.42,.17) : vec3(.035,.20,.12);   // brand green / deep green piece
    float side=1.-abs(dot(n,normalize(vec3(world(vec3(0.,0.,1.))))));
    float o2=ao(p,n);
    vec3 c=base*(.30+.95*dif+.25*dif2+.25*sky)*o2 + vec3(1.)*spe*.45 + fre*.35*vec3(.92,.97,.94);
    col=c;
  }
  col=pow(col,vec3(.97)); col+=(hash(gl_FragCoord.xy)-.5)*.01;
  o=vec4(col,1.);
}`;
window.LogoMark=function(cv,opt){
  opt=opt||{}; const gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o;};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const U={};['R','M','OFF','J','SPIN','ZOOM','T','BG'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
  const st={join:opt.join??1,spin:0,mx:0,my:0,ox:opt.ox||0,oy:opt.oy||0,zoom:opt.zoom||1,dpr:opt.dpr||Math.min(1.5,devicePixelRatio||1)};
  const bg=opt.bg||[.965,.972,.968];
  function size(){cv.width=Math.round(cv.clientWidth*st.dpr);cv.height=Math.round(cv.clientHeight*st.dpr);gl.viewport(0,0,cv.width,cv.height);}
  function draw(t){ if(cv.width!==Math.round(cv.clientWidth*st.dpr))size();
    gl.uniform2f(U.R,cv.width,cv.height);gl.uniform2f(U.M,st.mx,st.my);gl.uniform2f(U.OFF,st.ox,st.oy);gl.uniform1f(U.J,st.join);gl.uniform1f(U.SPIN,st.spin);gl.uniform1f(U.ZOOM,st.zoom);gl.uniform1f(U.T,t||0);gl.uniform3f(U.BG,...bg);gl.drawArrays(gl.TRIANGLES,0,3);}
  size(); addEventListener('resize',size);
  return {st,draw,gl};
};
})();
