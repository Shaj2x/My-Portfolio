import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { THEME_CHANGE } from "./themes";

/*
 * A light blue silk ground: soft diagonal folds with a pearly sheen, drifting slowly, drawn by one small
 * WebGL fragment shader (no library). Light and low-contrast so the words sit on it easily. It draws
 * at a reduced resolution (silk is soft), stops while off screen or in a hidden tab, and under
 * reduced motion paints one still frame. Without WebGL the CSS gradient behind it stands in.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uShadow;
uniform vec3 uLit;
uniform float uSheen;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

// the height of the cloth at a point: long diagonal folds bent by slower crossing waves
float cloth(vec2 q, float t){
  float a = q.x * 0.85 + q.y * 0.6;
  float bend = 0.6 * sin(q.y * 1.7 - t * 1.6) + 0.4 * sin(q.x * 1.1 + q.y * 0.8 + t * 1.1);
  float big  = sin(a * 2.6 + bend * 2.4 + t * 2.2);
  float mid  = sin(a * 5.3 - bend * 1.6 - t * 1.7) * 0.32;
  float fine = sin(a * 11.0 + bend * 3.0 + t * 1.3) * 0.06;
  return big + mid + fine;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 q = uv * vec2(uRes.x / uRes.y, 1.0) * 2.1;
  float t = uTime * 0.07;
  // light the cloth as a surface: its slope gives a normal, lit from the upper left
  float e = 0.004;
  float h  = cloth(q, t);
  float hx = cloth(q + vec2(e, 0.0), t) - h;
  float hy = cloth(q + vec2(0.0, e), t) - h;
  vec3 n = normalize(vec3(-hx / e * 0.22, -hy / e * 0.22, 1.0));
  vec3 L = normalize(vec3(-0.45, 0.55, 0.75));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  // silk's long narrow sheen
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(clamp(dot(n, H), 0.0, 1.0), 34.0);
  vec3 col = mix(uShadow, uLit, smoothstep(0.25, 0.98, diff));
  col += spec * uSheen;
  // a soft lift toward the middle, and fine grain so it never bands
  col *= mix(0.97, 1.02, 1.0 - distance(uv, vec2(0.5, 0.45)) * 0.5);
  col += (hash(gl_FragCoord.xy + t) - 0.5) / 255.0 * 2.0;
  gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);
}`;

export const Silk = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uShadow = gl.getUniformLocation(prog, "uShadow");
    const uLit = gl.getUniformLocation(prog, "uLit");
    const uSheen = gl.getUniformLocation(prog, "uSheen");
    // the cloth's colours come from the page's colour scheme: lit folds lean toward white, shaded
    // folds toward the scheme's dark colour (on dark schemes, toward black, with a softer sheen)
    const paint = () => {
      const css = getComputedStyle(canvas);
      const read = (name: string) => css.getPropertyValue(name).trim().split(/\s+/).map((n) => Number(n) / 255);
      const bg = read("--svc-bg");
      const ink = read("--svc-navy");
      if (bg.length !== 3 || bg.some(Number.isNaN)) return;
      const lum = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2];
      const mixTo = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
      const dark = lum < 0.35;
      const text = read("--svc-text");
      const tint = read("--svc-accent-tint");
      const lit = dark ? mixTo(tint.length === 3 ? tint : bg, text, 0.06) : mixTo(bg, [1, 1, 1], 0.4);
      const shade = dark ? mixTo(bg, [0, 0, 0], 0.4) : mixTo(bg, ink.length === 3 ? ink : [0, 0, 0], 0.13);
      gl.uniform3f(uShadow, shade[0], shade[1], shade[2]);
      gl.uniform3f(uLit, lit[0], lit[1], lit[2]);
      gl.uniform1f(uSheen, dark ? 0.05 : 0.14);
    };
    paint();

    // silk is soft: half resolution is plenty and keeps it cheap
    const SCALE = 0.5;
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * SCALE));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    const draw = (time: number) => {
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    resize();
    let visible = true;
    let raf = 0;
    const start = performance.now();
    const loop = () => {
      draw((performance.now() - start) / 1000 + 20);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      cancelAnimationFrame(raf);
      if (reduce) draw(20);
      else if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(20);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", kick);
    const repaint = () => {
      paint();
      if (reduce) draw(20);
    };
    window.addEventListener(THEME_CHANGE, repaint);
    kick();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", kick);
      window.removeEventListener(THEME_CHANGE, repaint);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [reduce]);

  return (
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-svc-bg via-svc-tint to-svc-bg" aria-hidden="true">
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
};
