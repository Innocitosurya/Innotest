/* Silk ribbon — soft, blurred brand-green ribbons flowing across a white page (Variation 3 hero).
   Silk(canvas) -> {st, draw}. st: t, mx, my (−1..1), hover (0..1, eased), energy (0..1) */
(function () {
  const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 R, M; uniform float T, H, E;
// one ribbon: a wavy centre line, a soft core and a wide glow, coloured along its length
vec3 ino(float t){ t=clamp(t,0.,1.);
  vec3 y=vec3(1.,.753,.216), p=vec3(.929,.271,.51), u=vec3(.663,.369,1.), c=vec3(.141,.859,1.);
  return t<.35? mix(y,p,t/.35) : t<.75? mix(p,u,(t-.35)/.4) : mix(u,c,(t-.75)/.25); }
vec4 ribbon(vec2 uv, float seed, float amp, float width, float speed, vec3 c1, vec3 c2, vec3 c3){
  float x = uv.x;
  // centre line: a few slow sines, tilted like the reference, pulled toward the cursor when hovering
  float y = 0.55*x - .02 + amp*(sin(x*1.6 + T*speed + seed) * .55 + sin(x*2.9 - T*speed*1.3 + seed*2.) * .28 + sin(x*.7 + T*speed*.6 + seed*3.) * .35);
  float pull = exp(-pow((x - M.x)*1.6, 2.)) * H;               // only near the cursor's x
  y = mix(y, M.y, pull * .55);
  float w = width * (0.75 + .45*sin(x*1.3 + T*.4 + seed)) * (1. + E*.35);
  float d = uv.y - y;
  float core = exp(-d*d/(w*w*.12));
  float glow = exp(-d*d/(w*w*2.6));
  // fade the ribbon in from the left/right edges so it floats
  float ends = smoothstep(-1.5, -.45, x) * smoothstep(1.5, .35, x);
  float k = clamp(.5 + .5*sin(x*1.1 + T*.35 + seed), 0., 1.);
  float gt = clamp((x + 1.25) / 2.5 + .12*sin(T*.3 + seed) + c1.r*.0, 0., 1.);
  vec3 col = mix(ino(gt + c1.g*.0), vec3(1.), smoothstep(.55, 1., core) * .35);
  float a = (core*.85 + glow*.38) * ends;
  return vec4(col, a);
}
void main(){
  vec2 uv = (gl_FragCoord.xy - .5*R) / R.y * 1.15;
  vec3 bg = vec3(1.);
  vec3 deep = vec3(.004,.42,.17), green = vec3(.04,.58,.26), mint = vec3(.62,.89,.73), aqua = vec3(.36,.80,.66), lime = vec3(.80,.95,.62);
  vec4 r1 = ribbon(uv, 0.0, .20, .17, .55, deep, green, mint);
  vec4 r2 = ribbon(uv + vec2(.06, .10), 2.1, .26, .11, .42, aqua, green, lime);
  vec4 r3 = ribbon(uv - vec2(.04, .12), 4.3, .18, .06, .70, mint, deep, vec3(1.));
  vec3 col = bg;
  col = mix(col, r2.rgb, clamp(r2.a*.42, 0., 1.));
  col = mix(col, r1.rgb, clamp(r1.a*.82, 0., 1.));
  col = mix(col, r3.rgb, clamp(r3.a*.40, 0., 1.));
  // a soft light that follows the cursor
  float spot = exp(-dot(uv - M, uv - M) * 3.5) * H * .12;
  col = mix(col, vec3(1.), spot);
  // film grain keeps the gradients from banding
  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (g - .5) * .012;
  o = vec4(col, 1.);
}`;
  window.Silk = function (cv, opt = {}) {
    const gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['R', 'M', 'T', 'H', 'E'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    const st = { t: 0, mx: 0, my: 0, hover: 0, energy: 0, dpr: opt.dpr || Math.min(1.25, devicePixelRatio || 1) };
    function size() { cv.width = Math.round(cv.clientWidth * st.dpr); cv.height = Math.round(cv.clientHeight * st.dpr); gl.viewport(0, 0, cv.width, cv.height); }
    function draw() {
      if (cv.width !== Math.round(cv.clientWidth * st.dpr)) size();
      const asp = cv.width / cv.height;
      gl.uniform2f(U.R, cv.width, cv.height);
      gl.uniform2f(U.M, st.mx * asp * .5 * 1.15, -st.my * .5 * 1.15);
      gl.uniform1f(U.T, st.t); gl.uniform1f(U.H, st.hover); gl.uniform1f(U.E, st.energy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    size(); addEventListener('resize', size);
    return { st, draw, gl };
  };
})();
