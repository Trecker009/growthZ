import { useEffect, useRef } from 'react';

export default function HeroSilkCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance'
    });
    if (!gl) return undefined;

    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    // Exact liquid-silk caustic color flow shader from pulled aivideos
    const fsSrc = `
      precision highp float;
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uMotion;
      varying vec2 vUv;

      float h(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }

      vec3 gzPalette(float t) {
        vec3 cBlue    = vec3(0.004, 0.373, 0.973); // #015FF8
        vec3 cViolet  = vec3(0.478, 0.235, 0.984); // #7A3CFB
        vec3 cMagenta = vec3(0.851, 0.039, 1.000); // #D90AFF
        vec3 cCoral   = vec3(1.000, 0.353, 0.408); // #FF5A68
        vec3 c = mix(cBlue, cViolet, smoothstep(0.05, 0.42, t));
        c = mix(c, cMagenta, smoothstep(0.38, 0.72, t));
        c = mix(c, cCoral,   smoothstep(0.68, 0.98, t));
        return c;
      }

      void main() {
        float asp = uRes.x / max(uRes.y, 1.0);
        vec2 p = (vUv - 0.5) * vec2(asp, 1.0);
        float t = uTime * 0.28 * uMotion;

        float wave = 0.15 * sin(p.x * 1.35 - t * 0.95 + 0.35)
                   + 0.055 * cos(p.x * 2.2 + t * 0.65)
                   + 0.20 * p.x - 0.05;
        float d = p.y - wave;

        float sharp = mix(11.0, 4.5, smoothstep(-0.35 * asp, 0.45 * asp, p.x));
        float shadowSide = exp(-max(d, 0.0) * sharp);
        float bloomSide  = exp(-max(-d, 0.0) * 2.25);
        float fold = shadowSide * bloomSide;

        float xFade = smoothstep(0.62 * asp, -0.28 * asp, p.x);
        float ridge = exp(-abs(d) * mix(22.0, 7.0, smoothstep(-0.3 * asp, 0.4 * asp, p.x))) * (0.35 + 0.65 * xFade);

        vec2 uw = (p - vec2(-0.40 * asp, 0.36)) / vec2(0.52 * asp, 0.40);
        float upperWash = exp(-dot(uw, uw) * 1.9) * 0.36;

        float colorT = clamp(vUv.x * 0.85 + 0.15 * sin(t * 0.4 + p.y * 1.5), 0.0, 1.0);
        vec3 foldCol = gzPalette(colorT);
        vec3 upperCol = mix(vec3(0.004, 0.373, 0.973), vec3(0.478, 0.235, 0.984), smoothstep(-0.4, 0.3, p.x));

        vec3 c = vec3(0.012, 0.016, 0.036);
        c += foldCol * fold * (0.42 + 0.46 * xFade);
        c += mix(foldCol, vec3(0.90, 0.86, 1.0), 0.48) * ridge * 0.52;
        c += upperCol * upperWash;

        float edgeVig = mix(1.04, 0.68, smoothstep(0.28, 0.92, length(vUv - 0.5)));
        c *= edgeVig;

        float n = (h(vUv * uRes + fract(uTime)) + h(vUv * uRes + fract(uTime) + 17.3) - 1.0) * 0.005;
        gl_FragColor = vec4(max(c + n, 0.0), 1.0);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };

    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return undefined;

    const prog = gl.createProgram();
    if (!prog) return undefined;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMotion = gl.getUniformLocation(prog, 'uMotion');
    gl.uniform1f(uMotion, reduceMotion ? 0 : 1);

    let heroVisible = true;
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      // Always apply viewport & uRes to current program (handles React StrictMode remounts)
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let io;
    if ('IntersectionObserver' in window && canvas.parentElement) {
      io = new IntersectionObserver(
        (entries) => {
          heroVisible = entries[0].isIntersecting;
        },
        { threshold: 0.01 }
      );
      io.observe(canvas.parentElement);
    }

    const draw = (now) => {
      if (heroVisible) {
        gl.uniform1f(uTime, now * 0.001);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (!reduceMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (io) io.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
