'use client'

// Prevent static prerendering — this page uses browser APIs (WebGL, innerHeight)
export const dynamic = 'force-dynamic'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

// ─── NeuroGrowth Landing — WebGL neural strand animation ──────────────────────
// Inspired by Ambrel Grid's scroll-driven strand reel.
// Pure WebGL2, no Three.js, no external deps.
// Colors: deep navy bg, cyan/teal strands, white text.

const C = {
  bg:   '#050D1A',
  hi:   '#E8F4FF',
  mid:  '#00D4FF',
  deep: '#0066AA',
}

const HEX = (h: string) => [
  parseInt(h.slice(1,3),16)/255,
  parseInt(h.slice(3,5),16)/255,
  parseInt(h.slice(5,7),16)/255,
] as [number,number,number]

const lin = (c: number[]) => c.map(v => v*v) as [number,number,number]

const C_HI   = lin(HEX(C.hi))
const C_MID  = lin(HEX(C.mid))
const C_DEEP = lin(HEX(C.deep))
const C_BG   = HEX(C.bg)

// ── GLSL shared strand function ───────────────────────────────────────────────
const STRAND_FN = `
#define PI 3.14159265

float rndF(float seed){
  seed=fract(seed*0.1031);
  seed*=seed+33.33;
  seed*=seed+seed;
  return fract(seed);
}

vec3 strandPos(float u, vec4 s1, vec4 s2, int uMode, vec4 uP0, vec4 uP1, float uTime){
  if(uMode==0){
    // FAN: strands radiate from origin, each bending to angle s1.x
    float th0  = s1.x * uP0.y;
    float L    = uP0.x;
    float wav  = uP1.y;
    float droop= uP0.z;
    float speed= 0.4 + 0.5*s2.x;
    vec2 p = vec2(0.);
    int N = 24;
    float ds = u / float(N);
    for(int i=0;i<N;i++){
      float s = (float(i)+0.5)*ds;
      float k = uP1.x;
      float th = th0*(1.-exp(-s/max(k,0.001)))
        + wav*sin(s*mix(2.5,4.5,s2.y) + s2.w - uTime*speed)
          *smoothstep(0.,0.3,s)
        - droop*s*0.6*(0.5+0.5*s2.y);
      p += vec2(cos(th), sin(th)) * ds;
    }
    p *= L;
    float az = (s2.z-0.5)*1.2;
    return vec3(p.x, p.y*cos(az), p.y*sin(az)*0.5);
  } else {
    // RING: circle of strands, spreading outward
    float R   = uP0.x*(0.9+0.3*s2.x);
    float ph  = s2.z*2.*PI;
    float tilt= uP0.y;
    float r   = R * u;
    float a   = ph + uP0.z*u*s1.x;
    float wav = uP1.y*sin(u*4.+s2.w*3.-uTime*0.5)*smoothstep(0.,0.4,u);
    return vec3(cos(a)*r, sin(a)*r + wav, -tilt*(r-0.0));
  }
}`

const VS = `#version 300 es
precision highp float;

in vec2 aB;
in vec4 aS1;
in vec4 aS2;

uniform mat4 uVP;
uniform mat4 uM;
uniform int  uMode;
uniform vec4 uP0, uP1;
uniform float uRev, uTime, uFill, uAlpha, uWidth, uDpr;
uniform vec2 uRes;
uniform vec3 uHi, uMid, uDeep;

out vec3 vCol;
out float vA;
out float vX;

${STRAND_FN}

#define CAMZ 6.0

vec2 scr(vec4 c){ return c.xy/c.w * 0.5 * uRes; }

void main(){
  float u = aB.x;
  float e = 0.007;

  vec4 c0 = uVP * uM * vec4(strandPos(u,       aS1,aS2,uMode,uP0,uP1,uTime),1.);
  vec4 ca = uVP * uM * vec4(strandPos(max(u-e,0.),aS1,aS2,uMode,uP0,uP1,uTime),1.);
  vec4 cb = uVP * uM * vec4(strandPos(min(u+e,1.),aS1,aS2,uMode,uP0,uP1,uTime),1.);

  if(c0.w < 0.08){ gl_Position=vec4(2.,2.,2.,1.); vA=0.; return; }

  vec2 s0 = scr(c0), sa = scr(ca), sb = scr(cb);
  vec2 dir = sb-sa;
  dir = length(dir)>1e-4 ? normalize(dir) : vec2(1.,0.);
  vec2 n = vec2(-dir.y, dir.x);

  float persp = CAMZ / c0.w;
  float wpx   = uWidth * uDpr * persp * (0.5 + 0.8*aS1.y);
  vec2 sp = s0 + n * aB.y * (wpx*0.5 + uDpr*0.8);
  gl_Position = vec4(sp/(0.5*uRes)*c0.w, c0.z, c0.w);

  // visibility
  float vis = uAlpha * step(aS1.w, uFill);
  vis *= 1. - smoothstep(uRev-0.05, uRev+0.001, u);
  vis *= mix(0.08, 1., smoothstep(0., 0.3, u));
  vis *= 0.3 + 0.9*aS1.z*aS1.z;

  // colour
  float m = abs(aS1.x)*0.9 + u*0.5;
  vec3 col = mix(uHi, uMid,  smoothstep(0.05, 0.6, m));
  col      = mix(col, uDeep, smoothstep(0.55, 1.3, m));

  vCol = col;
  vA   = vis * clamp(uWidth*uDpr*persp*0.6/wpx, 0., 1.);
  vX   = aB.y;
}
`

const FS = `#version 300 es
precision highp float;
in vec3 vCol;
in float vA;
in float vX;
out vec4 o;
void main(){
  float prof = exp(-vX*vX*2.4);
  float hl   = exp(-vX*vX*16.) * 0.5;
  float a    = (prof+hl) * vA;
  o = vec4(vCol*a, a);
}
`

const VS_Q = `#version 300 es
in vec2 aQ; out vec2 vUv;
void main(){ vUv=aQ*0.5+0.5; gl_Position=vec4(aQ,0.,1.); }`

const FS_BLUR = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uT; uniform vec2 uD;
void main(){
  vec4 c = texture(uT,vUv)*0.227027;
  c += (texture(uT,vUv+uD*1.3846)+texture(uT,vUv-uD*1.3846))*0.316216;
  c += (texture(uT,vUv+uD*3.2308)+texture(uT,vUv-uD*3.2308))*0.070270;
  o = c;
}`

const FS_COMP = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uS, uB1, uB2;
uniform vec3 uBg, uHi;
uniform vec4 uGlow;
uniform vec2 uRes;
void main(){
  vec3 s  = texture(uS, vUv).rgb;
  vec3 b1 = texture(uB1,vUv).rgb;
  vec3 b2 = texture(uB2,vUv).rgb;
  vec3 c  = s + b1*0.28 + b2*0.38;
  vec2 px = vec2(vUv.x, 1.-vUv.y) * uRes;
  float d = length(px - uGlow.xy) / (uGlow.w*uRes.y + 1.);
  c += uHi * (exp(-d*d)*0.9 + exp(-d*d*0.08)*0.08) * uGlow.z;
  c = vec3(1.) - exp(-c*0.95);
  o = vec4(uBg + c*(1.-uBg), 1.);
}`

// ── Helpers ───────────────────────────────────────────────────────────────────
const rndF = (seed: number) => {
  let a = seed | 0
  return () => {
    a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const lerp = (a: number, b: number, t: number) => a+(b-a)*t
const clamp = (x: number, a=0, b=1) => Math.min(b, Math.max(a, x))
const seg = (s: number, a: number, b: number) => clamp((s-a)/(b-a))
const eo = (t: number) => 1 - Math.pow(1-t, 3)

// Monotone cubic interpolation
function track(keys: [number,number][]) {
  const n = keys.length
  const xs = keys.map(k=>k[0]), ys = keys.map(k=>k[1])
  const d: number[] = [], m: number[] = new Array(n)
  for(let i=0;i<n-1;i++) d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]))
  m[0]=d[0]||0; m[n-1]=d[n-2]||0
  for(let i=1;i<n-1;i++) m[i]=(d[i-1]*d[i]<=0)?0:(d[i-1]+d[i])/2
  for(let i=0;i<n-1;i++){
    if(d[i]===0){m[i]=0;m[i+1]=0;continue}
    const a=m[i]/d[i],b=m[i+1]/d[i],h=a*a+b*b
    if(h>9){const t=3/Math.sqrt(h);m[i]=t*a*d[i];m[i+1]=t*b*d[i]}
  }
  m[0]=0; m[n-1]=0
  return (x: number) => {
    if(x<=xs[0]) return ys[0]; if(x>=xs[n-1]) return ys[n-1]
    let i=0; while(x>xs[i+1]) i++
    const h=xs[i+1]-xs[i], t=(x-xs[i])/h, t2=t*t, t3=t2*t
    return (2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*m[i+1]
  }
}

export default function LandingPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [introFrac, setIntroFrac] = useState(0)
  const [scrollFrac, setScrollFrac] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current as HTMLCanvasElement

    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false }) as WebGL2RenderingContext
    if (!gl) return

    const hasFloat = gl.getExtension('EXT_color_buffer_float')
    const SEG = 80, CAMZ = 6, FOV = 30*Math.PI/180
    let W=1,H=1,DPR=1
    let HH = CAMZ*Math.tan(FOV/2), HW = HH

    // ── Compile shaders ──────────────────────────────────────────────────────
    function shd(type: number, src: string) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s)); throw new Error('shader')
      }
      return s
    }
    function mkProg(vs: string, fs: string) {
      const p = gl.createProgram()!
      gl.attachShader(p, shd(gl.VERTEX_SHADER, vs))
      gl.attachShader(p, shd(gl.FRAGMENT_SHADER, fs))
      gl.bindAttribLocation(p,0,'aQ'); gl.linkProgram(p)
      const u: Record<string,WebGLUniformLocation|null> = {}
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
      for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i)!;u[a.name]=gl.getUniformLocation(p,a.name)}
      return { p, u }
    }

    const pS  = mkProg(VS, FS)
    const pBl = mkProg(VS_Q, FS_BLUR)
    const pC  = mkProg(VS_Q, FS_COMP)

    // ── Buffers ──────────────────────────────────────────────────────────────
    function mkBuf(data: Float32Array, loc: number, size: number, div: number) {
      const b = gl.createBuffer()!
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      if(loc >= 0){
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
        if(div) gl.vertexAttribDivisor(loc, div)
      }
    }

    // strand base quad strip
    const base = new Float32Array((SEG+1)*4)
    for(let i=0;i<=SEG;i++) base.set([i/SEG,-1,i/SEG,1],i*4)

    function makeSet(n: number, seed: number, angleFn: (r:()=>number)=>number) {
      const rnd = rndF(seed)
      const s1 = new Float32Array(n*4), s2 = new Float32Array(n*4)
      for(let i=0;i<n;i++){
        s1.set([angleFn(rnd), rnd(), rnd(), rnd()], i*4)
        s2.set([rnd(), 0.8+rnd()*0.4, rnd(), rnd()*6.283], i*4)
      }
      const vao = gl.createVertexArray()!; gl.bindVertexArray(vao)
      mkBuf(base, gl.getAttribLocation(pS.p,'aB'), 2, 0)
      mkBuf(s1,   gl.getAttribLocation(pS.p,'aS1'), 4, 1)
      mkBuf(s2,   gl.getAttribLocation(pS.p,'aS2'), 4, 1)
      gl.bindVertexArray(null)
      return { n, vao }
    }

    const FAN = makeSet(320, 7, r => {
      const sg = r()<0.5?-1:1
      return clamp(sg*(0.04+0.72*Math.pow(r(),0.7)), -1.1, 1.1)
    })
    const RING = makeSet(600, 29, r => (r()-0.5)*0.6)

    // quad VAO for fullscreen passes
    const vaoQ = gl.createVertexArray()!; gl.bindVertexArray(vaoQ)
    mkBuf(new Float32Array([-1,-1,1,-1,-1,1,1,1]), 0, 2, 0)
    gl.bindVertexArray(null)

    // ── FBOs ─────────────────────────────────────────────────────────────────
    type FBO = { f: WebGLFramebuffer, t: WebGLTexture, w: number, h: number }
    let fS: FBO, fA: FBO, fB: FBO, fC: FBO, fD: FBO

    function mkFbo(w: number, h: number): FBO {
      const t = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0,
        hasFloat ? gl.RGBA16F : gl.RGBA8, w, h, 0,
        gl.RGBA, hasFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      const f = gl.createFramebuffer()!
      gl.bindFramebuffer(gl.FRAMEBUFFER, f)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
      return { f, t, w, h }
    }

    function resize() {
      DPR = Math.min(devicePixelRatio||1, 2)
      W = Math.round(innerWidth*DPR); H = Math.round(innerHeight*DPR)
      canvas.width = W; canvas.height = H
      HW = HH * innerWidth / innerHeight
      fS = mkFbo(W,H); fA = mkFbo(W>>2,H>>2); fB = mkFbo(W>>2,H>>2)
      fC = mkFbo(W>>3,H>>3); fD = mkFbo(W>>3,H>>3)
    }
    resize()

    // ── Math utils ───────────────────────────────────────────────────────────
    type Mat4 = number[]
    const wx = (sx: number) => (sx-0.5)*2*HW
    const wy = (sy: number) => (0.5-sy)*2*HH

    const M = {
      persp(f:number,a:number,n:number,fa:number):Mat4{
        const t=1/Math.tan(f/2)
        return[t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]
      },
      mul(a:Mat4,b:Mat4):Mat4{
        const o=new Array(16)
        for(let c=0;c<4;c++) for(let r=0;r<4;r++){
          let s=0; for(let k=0;k<4;k++) s+=a[k*4+r]*b[c*4+k]; o[c*4+r]=s
        }
        return o
      },
      tr(x:number,y:number,z:number):Mat4{return[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]},
      ry(a:number):Mat4{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
      rz(a:number):Mat4{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
      rx(a:number):Mat4{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
      chain(...ms:Mat4[]):Mat4{return ms.reduce((a,b)=>M.mul(a,b))},
    }

    // ── Animation tracks ─────────────────────────────────────────────────────
    const TR = {
      grow:   track([[0,0],[0.4,0.3],[0.8,0.6],[1.4,0.85],[2.2,1]]),
      fill:   track([[0,0.2],[1.0,1]]),
      fanYaw: track([[0,0],[1.5,0.08],[4,0.18],[8,0.28]]),
      fanX:   track([[0,0.78],[3,0.78],[5,0.6],[8,0.5]]),
      fanY:   track([[0,0.5],[3,0.52],[5,0.44],[8,0.4]]),
      ringA:  track([[3,0],[3.5,0.4],[4.5,1]]),
      ringR:  track([[3,0.5],[4,0.9],[5,1.4],[7,1.8]]),
      ringTilt:track([[3,0.6],[5,0.4],[7,0.15]]),
      ringAlpha:track([[3,0],[3.3,1],[9,1],[9.5,0]]),
      camZ:   track([[0,-1],[3,-0.5],[5,0.5],[7,1.2],[8,1.8]]),
      camX:   track([[0,0],[3,0],[5,0.08],[7,0.14],[8,0.18]]),
      camY:   track([[0,0],[4,0],[6,0.04],[8,0.07]]),
    }

    // ── Uniform setters ──────────────────────────────────────────────────────
    type Obj = {
      set: typeof FAN
      mode: number
      M: Mat4
      p0: [number,number,number,number]
      p1: [number,number,number,number]
      rev: number
      fill: number
      alpha: number
      width: number
    }

    let VP: Mat4

    function drawObj(o: Obj) {
      if (o.alpha < 0.003) return
      gl.useProgram(pS.p)
      gl.uniformMatrix4fv(pS.u.uVP, false, VP)
      gl.uniformMatrix4fv(pS.u.uM,  false, o.M)
      gl.uniform1i(pS.u.uMode,  o.mode)
      gl.uniform4fv(pS.u.uP0,   o.p0)
      gl.uniform4fv(pS.u.uP1,   o.p1)
      gl.uniform1f(pS.u.uRev,   o.rev)
      gl.uniform1f(pS.u.uFill,  o.fill)
      gl.uniform1f(pS.u.uAlpha, o.alpha)
      gl.uniform1f(pS.u.uWidth, o.width)
      gl.uniform1f(pS.u.uTime,  gTime)
      gl.uniform1f(pS.u.uDpr,   DPR)
      gl.uniform2f(pS.u.uRes,   W, H)
      gl.uniform3fv(pS.u.uHi,   C_HI)
      gl.uniform3fv(pS.u.uMid,  C_MID)
      gl.uniform3fv(pS.u.uDeep, C_DEEP)
      gl.bindVertexArray(o.set.vao)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG+1)*2, o.set.n)
    }

    function blur(src: FBO, dst: FBO, dx: number, dy: number) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f)
      gl.viewport(0, 0, dst.w, dst.h)
      gl.useProgram(pBl.p)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t)
      gl.uniform1i(pBl.u.uT, 0)
      gl.uniform2f(pBl.u.uD, dx/src.w, dy/src.h)
      gl.bindVertexArray(vaoQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    // ── Scene ────────────────────────────────────────────────────────────────
    let gTime = 0

    function buildScene(tau: number, it: number) {
      const grow = TR.grow(it), fill = TR.fill(it)
      const objs: Obj[] = []

      // Hero fan — radiates from right side, strands reveal left→right
      objs.push({
        set: FAN, mode: 0,
        M: M.chain(
          M.tr(wx(TR.fanX(tau)), wy(TR.fanY(tau)), TR.camZ(tau)),
          [-1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],  // mirror X so fan opens left
          M.ry(TR.fanYaw(tau))
        ),
        p0: [2.2*HW, 2.0, 0.3*seg(tau,3,5), 0.4],
        p1: [0.28, 0.015+0.1*seg(tau,3,6), 0, 1],
        rev: grow,
        fill: fill * lerp(1, 0.6, seg(tau,5,8)),
        alpha: lerp(1, 0.6, seg(tau,5,8)),
        width: 1.8,
      })

      // Ring / iris after scroll
      if (tau > 3) {
        objs.push({
          set: RING, mode: 1,
          M: M.chain(
            M.tr(wx(0.5)+TR.camX(tau)*HW*2, wy(0.5)+TR.camY(tau)*HH*2, 0),
            M.rx(TR.ringTilt(tau))
          ),
          p0: [TR.ringR(tau)*Math.min(HW,HH), TR.ringTilt(tau), 0.4, 0],
          p1: [0.1, 0.03, 0, 1],
          rev: TR.ringA(tau),
          fill: 1,
          alpha: TR.ringAlpha(tau),
          width: 1.4,
        })
      }

      return { objs, glow: [W*0.68, H*0.5, 0.35*grow, 0.015] as [number,number,number,number] }
    }

    function render(tau: number, it: number) {
      gTime = performance.now()/1000
      VP = M.mul(
        M.persp(FOV, W/H, 0.05, 60),
        M.tr(0, 0, -CAMZ)
      )

      const st = buildScene(tau, it)

      gl.bindFramebuffer(gl.FRAMEBUFFER, fS.f)
      gl.viewport(0,0,W,H)
      gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE)
      st.objs.forEach(drawObj)
      gl.disable(gl.BLEND)

      blur(fS,fA,1,0); blur(fA,fB,0,1); blur(fB,fA,2,0); blur(fA,fB,0,2)
      blur(fB,fC,1,0); blur(fC,fD,0,1); blur(fD,fC,2,0); blur(fC,fD,0,2)

      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0,0,W,H)
      gl.useProgram(pC.p)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fS.t); gl.uniform1i(pC.u.uS, 0)
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fB.t); gl.uniform1i(pC.u.uB1, 1)
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, fD.t); gl.uniform1i(pC.u.uB2, 2)
      gl.uniform3fv(pC.u.uBg, C_BG)
      gl.uniform3fv(pC.u.uHi, C_HI)
      gl.uniform4f(pC.u.uGlow, ...st.glow)
      gl.uniform2f(pC.u.uRes, W, H)
      gl.bindVertexArray(vaoQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    // ── Loop ─────────────────────────────────────────────────────────────────
    const TOTAL_SCROLL = 4000   // px of scroll range
    const SCROLL_K = 9          // story units per TOTAL_SCROLL px
    let sSm = 0, itSm = 0, last = -1, animId = 0

    function frame(now: number) {
      const dt = last < 0 ? 16.7 : Math.min(64, now-last); last = now
      const targetS = Math.min(scrollY, TOTAL_SCROLL) / TOTAL_SCROLL * SCROLL_K
      sSm = targetS + (sSm-targetS)*Math.exp(-dt/180)
      if(Math.abs(targetS-sSm)<0.0003) sSm=targetS

      const targetI = Math.min((now-startT)/2800, 1)
      itSm = targetI + (itSm-targetI)*Math.exp(-dt/120)

      setIntroFrac(itSm)
      setScrollFrac(sSm/SCROLL_K)

      render(sSm, itSm*2.5)
      animId = requestAnimationFrame(frame)
    }

    const startT = performance.now()
    animId = requestAnimationFrame(frame)

    const onResize = () => resize()
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  const [winH, setWinH] = useState(0)
  useEffect(() => {
    setWinH(window.innerHeight)
    const onResize = () => setWinH(window.innerHeight)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const navAlpha = clamp(introFrac*3)
  const heroAlpha = clamp(introFrac*2.5) * (1 - clamp((scrollFrac-0.3)/0.2))
  const heroY = -scrollFrac*0.5*winH*0.6

  return (
    <div style={{ position:'relative', background: C.bg, minHeight:'100vh', overflowX:'hidden' }}>

      {/* Scroll spacer */}
      <div style={{ height: 4000 }} aria-hidden />

      {/* Fixed stage */}
      <div style={{ position:'fixed', inset:0, zIndex:0 }}>
        <canvas ref={canvasRef} style={{ width:'100%', height:'100%', display:'block' }} />
      </div>

      {/* Nav */}
      <nav style={{
        position:'fixed', top:0, left:0, right:0, zIndex:20,
        height:68, display:'flex', alignItems:'center',
        padding:'0 clamp(20px,4vw,56px)',
        justifyContent:'space-between',
        opacity: navAlpha,
        transition:'opacity 0.3s',
      }}>
        {/* Logo wordmark */}
        <div style={{
          fontFamily:'var(--font-sans)', fontSize:'clamp(14px,1.1vw,18px)',
          fontWeight:500, color:'#fff', letterSpacing:'-0.02em',
          display:'flex', alignItems:'center', gap:8,
        }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="11" r="10" stroke="#00D4FF" strokeWidth="1.5" opacity="0.6"/>
            <circle cx="11" cy="11" r="4"  fill="#00D4FF"/>
            <line x1="11" y1="1"  x2="11" y2="5"  stroke="#00D4FF" strokeWidth="1.5"/>
            <line x1="11" y1="17" x2="11" y2="21" stroke="#00D4FF" strokeWidth="1.5"/>
            <line x1="1"  y1="11" x2="5"  y2="11" stroke="#00D4FF" strokeWidth="1.5"/>
            <line x1="17" y1="11" x2="21" y2="11" stroke="#00D4FF" strokeWidth="1.5"/>
          </svg>
          NeuroGrowth<span style={{color:'#00D4FF'}}>.</span>
        </div>

        {/* Links */}
        <ul style={{
          display:'flex', gap:'clamp(12px,2vw,32px)',
          listStyle:'none', padding:0, margin:0,
        }} className="landing-nav-links">
          {['Services','Solutions','About','Resources'].map(l => (
            <li key={l}>
              <Link href={`/${l.toLowerCase()}`} style={{
                fontSize:'clamp(10px,0.8vw,12px)', fontWeight:600,
                letterSpacing:'0.08em', color:'rgba(255,255,255,0.75)',
                textDecoration:'none', textTransform:'uppercase',
                transition:'color 0.2s',
              }}
                onMouseEnter={e=>{e.currentTarget.style.color='#fff'}}
                onMouseLeave={e=>{e.currentTarget.style.color='rgba(255,255,255,0.75)'}}
              >{l}</Link>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <Link href="/contact" style={{
          height: 40, minHeight:36,
          padding:'0 22px',
          display:'flex', alignItems:'center',
          borderRadius:999,
          background:'rgba(0,212,255,0.12)',
          border:'1px solid rgba(0,212,255,0.35)',
          color:'#fff',
          fontSize:'clamp(10px,0.8vw,12px)',
          fontWeight:600, letterSpacing:'0.08em',
          textDecoration:'none', textTransform:'uppercase',
          backdropFilter:'blur(12px)',
          transition:'background 0.2s',
        }}
          onMouseEnter={e=>{e.currentTarget.style.background='rgba(0,212,255,0.22)'}}
          onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,212,255,0.12)'}}
        >
          Book a Call
        </Link>
      </nav>

      {/* Hero text — bottom left */}
      <div style={{
        position:'fixed',
        left:'clamp(20px,4vw,56px)',
        bottom:'clamp(40px,8vh,88px)',
        zIndex:10,
        maxWidth:640,
        opacity: heroAlpha,
        transform:`translateY(${typeof window!=='undefined'?heroY:0}px)`,
        transition:'opacity 0.1s',
      }}>

        {/* Eyebrow */}
        <div style={{
          display:'inline-flex', alignItems:'center', gap:10, marginBottom:20,
          padding:'5px 14px', borderRadius:999,
          background:'rgba(0,212,255,0.10)',
          border:'1px solid rgba(0,212,255,0.28)',
          backdropFilter:'blur(8px)',
        }}>
          <span style={{
            width:6, height:6, borderRadius:'50%',
            background:'#00D4FF', boxShadow:'0 0 8px #00D4FF',
            display:'inline-block', flexShrink:0,
            animation:'neuroPulse 2s ease-in-out infinite',
          }}/>
          <span style={{
            fontSize:'clamp(9px,0.8vw,11px)', fontWeight:600,
            letterSpacing:'0.2em', color:'#00D4FF', textTransform:'uppercase',
          }}>
            AI Engineering Studio · Nairobi
          </span>
        </div>

        {/* Headline */}
        <h1 style={{
          margin:'0 0 20px',
          fontFamily:'var(--font-sans)',
          fontSize:'clamp(32px,5vw,76px)',
          fontWeight:400,
          lineHeight:1.02,
          letterSpacing:'-0.04em',
          color:'#fff',
        }}>
          Accelerating<br/>
          Growth Through<br/>
          <span style={{
            background:'linear-gradient(135deg,#00AAFF 0%,#00D4FF 45%,#00FFCC 100%)',
            WebkitBackgroundClip:'text',
            WebkitTextFillColor:'transparent',
            backgroundClip:'text',
          }}>Intelligence.</span>
        </h1>

        {/* Sub */}
        <p style={{
          margin:'0 0 36px',
          fontSize:'clamp(14px,1.2vw,17px)',
          lineHeight:1.7,
          color:'rgba(255,255,255,0.6)',
          maxWidth:500,
        }}>
          We help ambitious businesses harness AI, automation, marketing
          and technology to build smarter, more efficient and scalable growth systems.
        </p>

        {/* Tagline */}
        <p style={{
          margin:'0 0 32px',
          fontSize:'clamp(10px,0.8vw,12px)',
          fontWeight:600,
          letterSpacing:'0.14em',
          color:'rgba(0,212,255,0.75)',
          textTransform:'uppercase',
        }}>
          Strategy&nbsp;&nbsp;·&nbsp;&nbsp;Automation&nbsp;&nbsp;·&nbsp;&nbsp;Marketing&nbsp;&nbsp;·&nbsp;&nbsp;Innovation
        </p>

        {/* Buttons */}
        <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
          <Link href="/contact" style={{
            height:46, padding:'0 30px',
            display:'inline-flex', alignItems:'center',
            borderRadius:999,
            background:'linear-gradient(135deg,#00a83a 0%,#008c2e 50%,#007025 100%)',
            color:'#fff', fontSize:'clamp(11px,0.9vw,13px)',
            fontWeight:600, letterSpacing:'0.07em', textDecoration:'none',
            boxShadow:'0 0 20px rgba(0,140,46,0.45), 0 4px 16px rgba(0,112,37,0.35)',
            transition:'all 0.22s',
          }}>
            Schedule a Call →
          </Link>
          <Link href="/home" style={{
            height:46, padding:'0 28px',
            display:'inline-flex', alignItems:'center',
            borderRadius:999,
            background:'rgba(255,255,255,0.07)',
            border:'1px solid rgba(255,255,255,0.15)',
            backdropFilter:'blur(12px)',
            color:'rgba(255,255,255,0.8)',
            fontSize:'clamp(11px,0.9vw,13px)',
            fontWeight:500, letterSpacing:'0.05em', textDecoration:'none',
            transition:'all 0.22s',
          }}>
            Explore Our Work
          </Link>
        </div>

        {/* Social proof */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginTop:28 }}>
          <div style={{ display:'flex' }}>
            {['SL','JM','AR','KO'].map((init,i)=>(
              <div key={init} style={{
                width:28, height:28, borderRadius:'50%',
                background:'linear-gradient(135deg,#00AAFF,#00FFCC)',
                border:'2px solid rgba(5,13,26,0.8)',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:9, fontWeight:700, color:'#000',
                marginLeft: i===0?0:-9, flexShrink:0,
              }}>{init}</div>
            ))}
          </div>
          <span style={{ fontSize:12, color:'rgba(255,255,255,0.45)' }}>
            <span style={{ color:'#00D4FF', fontWeight:600 }}>50+</span> African businesses growing with AI
          </span>
        </div>
      </div>

      {/* Scroll hint */}
      <div style={{
        position:'fixed', bottom:32, right:'clamp(20px,4vw,56px)',
        zIndex:10, opacity: heroAlpha,
        display:'flex', flexDirection:'column', alignItems:'center', gap:6,
      }}>
        <span style={{
          writingMode:'vertical-rl', fontSize:9, fontWeight:600,
          letterSpacing:'0.22em', textTransform:'uppercase',
          color:'rgba(255,255,255,0.3)',
        }}>Scroll</span>
        <div style={{
          width:1, height:40,
          background:'linear-gradient(to bottom,rgba(0,212,255,0.6),transparent)',
          animation:'neuroScroll 2s ease-in-out infinite',
        }}/>
      </div>

      <style>{`
        .landing-nav-links { display:flex; }
        @media(max-width:680px){ .landing-nav-links{ display:none !important; } }
        @keyframes neuroPulse {
          0%,100%{opacity:1;transform:scale(1)}
          50%{opacity:0.5;transform:scale(0.85)}
        }
        @keyframes neuroScroll {
          0%,100%{opacity:0.3;transform:scaleY(1)}
          50%{opacity:1;transform:scaleY(1.2)}
        }
      `}</style>
    </div>
  )
}
