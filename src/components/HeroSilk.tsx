"use client";

import { useEffect, useRef } from "react";

const VERTEX = `attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

const FRAGMENT = `precision mediump float;
uniform vec2 resolution;
uniform float time;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
}
void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  vec2 p = uv * vec2(resolution.x / resolution.y, 1.0);
  float t = time * 0.075;
  float bend = noise(p * 1.2 + vec2(t * 0.08, 0.0));
  float wave = sin(p.x * 3.1 + p.y * 4.8 + bend * 3.0 + t);
  float fold = pow(0.5 + 0.5 * wave, 3.0);
  float second = pow(0.5 + 0.5 * sin(p.x * 2.2 - p.y * 3.8 + bend * 2.0 - t * 0.4), 7.0);
  vec3 color = mix(vec3(0.016, 0.024, 0.047), vec3(0.038, 0.11, 0.29), fold);
  color += vec3(0.08, 0.17, 0.35) * pow(fold, 5.0) * 0.65;
  color += vec3(0.025, 0.08, 0.23) * second;
  color *= 0.5 + 0.5 * smoothstep(0.0, 0.8, uv.y);
  gl_FragColor = vec4(color, 1.0);
}`;

/** Fond de soie bleu : aucune dépendance, animation suspendue hors écran. */
export function HeroSilk() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const gl = element.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const shaders: WebGLShader[] = [];
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };
    const vertex = compile(gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    const dispose = () => {
      shaders.forEach((shader) => gl.deleteShader(shader));
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
    };
    if (!vertex || !fragment || !program || !buffer) { dispose(); return; }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "resolution");
    const time = gl.getUniformLocation(program, "time");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = true;
    let last = 0;
    const started = performance.now();
    const still = () => reduced.matches || document.documentElement.dataset.mouvement === "reduit";
    const paint = (now: number) => {
      gl.uniform2f(resolution, element.width, element.height);
      gl.uniform1f(time, still() ? 0 : (now - started) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    const animate = (now: number) => {
      if (!visible || document.hidden || still()) { frame = 0; return; }
      if (now - last >= 1000 / 30) { paint(now); last = now; }
      frame = requestAnimationFrame(animate);
    };
    const resume = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      paint(performance.now());
      if (visible && !document.hidden && !still()) frame = requestAnimationFrame(animate);
    };
    const size = new ResizeObserver(() => {
      // Un plafond de résolution garde ce décor léger sur les écrans Retina.
      const dpr = Math.min(devicePixelRatio, 1.5, 1440 / Math.max(1, element.clientWidth));
      element.width = Math.max(1, Math.round(element.clientWidth * dpr));
      element.height = Math.max(1, Math.round(element.clientHeight * dpr));
      gl.viewport(0, 0, element.width, element.height);
      paint(performance.now());
    });
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
    const preferences = new MutationObserver(resume);
    size.observe(element);
    intersection.observe(element);
    preferences.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mouvement"] });
    reduced.addEventListener("change", resume);
    document.addEventListener("visibilitychange", resume);
    element.dataset.ready = "true";
    resume();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      intersection.disconnect();
      preferences.disconnect();
      reduced.removeEventListener("change", resume);
      document.removeEventListener("visibilitychange", resume);
      dispose();
    };
  }, []);
  return <canvas ref={canvas} className="home-silk" aria-hidden="true" />;
}
