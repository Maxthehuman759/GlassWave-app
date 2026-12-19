import React, { useEffect, useRef, useState } from 'react';
import { Move } from 'lucide-react';
import cyberChillWallpaper from '../assets/images/cyber_waifu_chill_1797197903816.jpg';
import { BackgroundPresetId, LiquidGlassConfig } from '../types/media';

interface AppleLiquidGlassPlaygroundProps {
  config: LiquidGlassConfig;
  backgroundPreset: BackgroundPresetId;
  customWallpaperUrl?: string;
}

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// Real-time multi-layer optical glass refraction shader
// Draws the backdrop image + vinyl disc + gradient spheres + rounded-rect SDF glass lens
// with Snell bevel refraction, chromatic aberration, Fresnel rim, specular highlight, and blur.
const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;

  uniform sampler2D u_tex;
  uniform float u_hasTex;
  uniform vec2 u_res;
  uniform vec2 u_texRes;
  uniform vec2 u_lensCenter; // in pixels (bottom-left origin)
  uniform vec2 u_lensHalf;   // half width, half height in pixels
  uniform float u_radius;    // corner radius in pixels
  uniform float u_blur;      // blur amount 0..32
  uniform float u_refract;   // refraction 0..1
  uniform float u_chroma;    // chromatic aberration 0..0.25
  uniform float u_edge;      // edge highlight 0..1
  uniform float u_spec;      // specular 0..1
  uniform float u_fresnel;   // fresnel 0..2
  uniform float u_distort;   // distortion 0..1
  uniform float u_bevel;     // bevel z-radius 0..60
  uniform float u_opacity;   // tint opacity 0.15..1
  uniform float u_sat;       // saturation 0..2
  uniform float u_bright;    // brightness -0.4..0.4
  uniform float u_bevelMode; // 0..3
  uniform vec3 u_solidColor;
  uniform float u_isSolid;

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  vec2 coverUV(vec2 fragPx, vec2 viewRes, vec2 imgRes) {
    vec2 uv = fragPx / viewRes;
    uv.y = 1.0 - uv.y;
    float viewAspect = viewRes.x / max(viewRes.y, 1.0);
    float imgAspect = imgRes.x / max(imgRes.y, 1.0);
    if (viewAspect > imgAspect) {
      float scale = imgAspect / viewAspect;
      uv.y = (uv.y - 0.5) * scale + 0.5;
    } else {
      float scale = viewAspect / imgAspect;
      uv.x = (uv.x - 0.5) * scale + 0.5;
    }
    return clamp(uv, 0.0, 1.0);
  }

  vec3 sampleScene(vec2 fragPx) {
    vec3 col;
    if (u_isSolid > 0.5) {
      col = u_solidColor;
    } else if (u_hasTex > 0.5) {
      vec2 tuv = coverUV(fragPx, u_res, u_texRes);
      col = texture2D(u_tex, tuv).rgb;
    } else {
      vec2 uv = fragPx / u_res;
      col = mix(vec3(0.05, 0.07, 0.14), vec3(0.18, 0.12, 0.34), uv.y);
      col = mix(col, vec3(0.06, 0.30, 0.44), smoothstep(0.25, 0.95, uv.x));
    }

    // Subtle dark scrim so white headline and glass lens read cleanly
    col *= 0.88;

    // Metallic brushed vinyl disc (upper right)
    vec2 discCenter = vec2(u_res.x * 0.805, u_res.y * 0.57);
    float discOuter = min(u_res.x, u_res.y) * 0.255;
    float dDisc = length(fragPx - discCenter);
    if (dDisc < discOuter) {
      vec2 lp = (fragPx - discCenter) / discOuter;
      float r = length(lp);
      float ang = atan(lp.y, lp.x);
      vec3 plate = vec3(0.09, 0.11, 0.14);
      if (r < 0.72) {
        float groove = sin(r * 135.0) * 0.04;
        float sheen = pow(max(0.0, cos(ang * 2.0 + 1.2)), 3.0) * 0.28;
        float brushed = 0.56 + 0.14 * sin(ang - 0.6) + sheen + groove;
        plate = mix(vec3(0.28, 0.35, 0.40), vec3(0.84, 0.91, 0.95), clamp(brushed, 0.0, 1.0));
        // Dark bevel ring
        float ring = smoothstep(0.70, 0.72, r) * 0.55;
        plate = mix(plate, vec3(0.10, 0.12, 0.15), ring);
        // Inner aluminum hub
        if (r < 0.20) {
          plate = mix(plate, vec3(0.48, 0.56, 0.62), smoothstep(0.20, 0.17, r));
        }
        // Center spindle hole
        if (r < 0.055) {
          plate = vec3(0.08, 0.10, 0.13);
        }
      } else {
        // Subtle brushed dark sleeve lines
        float brush = sin(lp.y * 220.0) * 0.012;
        plate += brush;
      }
      float aa = smoothstep(discOuter, discOuter - 1.5, dDisc);
      col = mix(col, plate, aa);
    }

    // Bottom-right vibrant orange sphere
    vec2 cOrange = vec2(u_res.x * 0.688, u_res.y * 0.16);
    float rOrange = min(u_res.x, u_res.y) * 0.155;
    float dOrange = length(fragPx - cOrange);
    if (dOrange < rOrange + 1.5) {
      vec2 n = (fragPx - cOrange) / rOrange;
      vec3 g = mix(vec3(1.0, 0.42, 0.08), vec3(1.0, 0.78, 0.10), clamp(n.y * 0.5 + 0.55, 0.0, 1.0));
      col = mix(col, g, smoothstep(rOrange + 1.0, rOrange - 1.0, dOrange));
    }

    // Bottom-right tilted cyan rounded square
    vec2 cBlue = vec2(u_res.x * 0.822, u_res.y * 0.17);
    vec2 pBlue = fragPx - cBlue;
    float ca = cos(-0.26), sa = sin(-0.26);
    pBlue = mat2(ca, -sa, sa, ca) * pBlue;
    float bHalf = min(u_res.x, u_res.y) * 0.125;
    float dBlue = sdRoundBox(pBlue, vec2(bHalf), bHalf * 0.34);
    if (dBlue < 1.5) {
      vec2 n = pBlue / bHalf;
      vec3 g = mix(vec3(0.02, 0.42, 0.98), vec3(0.05, 0.78, 1.0), clamp((n.x + n.y) * 0.35 + 0.55, 0.0, 1.0));
      col = mix(col, g, smoothstep(1.0, -1.0, dBlue));
    }

    // Bottom-right emerald green sphere
    vec2 cGreen = vec2(u_res.x * 0.922, u_res.y * 0.175);
    float rGreen = min(u_res.x, u_res.y) * 0.095;
    float dGreen = length(fragPx - cGreen);
    if (dGreen < rGreen + 1.5) {
      vec2 n = (fragPx - cGreen) / rGreen;
      vec3 g = mix(vec3(0.02, 0.68, 0.46), vec3(0.08, 0.92, 0.64), clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
      col = mix(col, g, smoothstep(rGreen + 1.0, rGreen - 1.0, dGreen));
    }

    return col;
  }

  vec3 sampleBlurred(vec2 fragPx, float blurRadius) {
    if (blurRadius < 0.35) {
      return sampleScene(fragPx);
    }
    vec3 acc = vec3(0.0);
    float total = 0.0;
    // Compact 9-tap rotated kernel for smooth optical blur
    for (int ix = -1; ix <= 1; ix++) {
      for (int iy = -1; iy <= 1; iy++) {
        vec2 off = vec2(float(ix), float(iy)) * blurRadius * 0.62;
        float w = (ix == 0 && iy == 0) ? 2.0 : 1.0;
        acc += sampleScene(fragPx + off) * w;
        total += w;
      }
    }
    // Second wider ring for silky frosted feel
    if (blurRadius > 6.0) {
      vec2 ring[4];
      ring[0] = vec2(1.0, 0.0);
      ring[1] = vec2(-1.0, 0.0);
      ring[2] = vec2(0.0, 1.0);
      ring[3] = vec2(0.0, -1.0);
      for (int i = 0; i < 4; i++) {
        acc += sampleScene(fragPx + ring[i] * blurRadius * 1.15) * 0.75;
        total += 0.75;
      }
    }
    return acc / total;
  }

  vec3 adjustColor(vec3 col, float sat, float bright) {
    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = mix(vec3(luma), col, sat);
    col += vec3(bright * 0.45);
    return clamp(col, 0.0, 1.0);
  }

  void main() {
    vec2 fragPx = v_uv * u_res;
    vec3 baseCol = sampleScene(fragPx);

    vec2 p = fragPx - u_lensCenter;
    float d = sdRoundBox(p, u_lensHalf, min(u_radius, min(u_lensHalf.x, u_lensHalf.y)));

    // Soft cast shadow under glass panel
    float shadow = smoothstep(34.0, -4.0, d + 10.0) * 0.36;
    vec3 col = baseCol * (1.0 - shadow * smoothstep(-2.0, 6.0, d));

    if (d < 1.5) {
      // SDF surface normal via finite differences
      float eps = 1.5;
      float dx = sdRoundBox(p + vec2(eps, 0.0), u_lensHalf, u_radius) - sdRoundBox(p - vec2(eps, 0.0), u_lensHalf, u_radius);
      float dy = sdRoundBox(p + vec2(0.0, eps), u_lensHalf, u_radius) - sdRoundBox(p - vec2(0.0, eps), u_lensHalf, u_radius);
      vec2 grad = normalize(vec2(dx, dy) + vec2(0.0001));

      float bevelWidth = max(14.0, u_bevel * 1.25);
      float edgeBand = 1.0 - clamp(-d / bevelWidth, 0.0, 1.0);

      // Shape curve per bevel mode (0: Biconvex, 1: Concave, 2: Flat Rim, 3: Prism Edge)
      float curve = pow(edgeBand, 2.2);
      if (u_bevelMode > 0.5 && u_bevelMode < 1.5) {
        curve = -pow(edgeBand, 1.8) * 0.85;
      } else if (u_bevelMode > 1.5 && u_bevelMode < 2.5) {
        curve = smoothstep(0.65, 1.0, edgeBand) * 0.9;
      } else if (u_bevelMode > 2.5) {
        curve = pow(edgeBand, 1.2) * 1.35;
      }

      // Optional radial dome distortion
      vec2 normP = p / max(u_lensHalf, vec2(1.0));
      vec2 dome = normP * length(normP) * u_distort * 38.0;

      // Primary refraction displacement
      vec2 refractOffset = -grad * curve * u_refract * 68.0 - dome;

      // Chromatic aberration RGB channel split along refraction vector
      vec2 caShift = grad * curve * u_chroma * 125.0 + normP * u_chroma * 10.0;
      vec3 refracted;
      if (u_chroma > 0.003) {
        float r = sampleBlurred(fragPx + refractOffset + caShift, u_blur).r;
        float g = sampleBlurred(fragPx + refractOffset, u_blur).g;
        float b = sampleBlurred(fragPx + refractOffset - caShift, u_blur).b;
        refracted = vec3(r, g, b);
      } else {
        refracted = sampleBlurred(fragPx + refractOffset, u_blur);
      }

      refracted = adjustColor(refracted, max(0.0, u_sat), u_bright);

      // Subtle cool glass tint controlled by opacity slider
      float tintMix = clamp(u_opacity * 0.28, 0.04, 0.45);
      refracted = mix(refracted, vec3(0.11, 0.17, 0.28), tintMix);

      // Fresnel rim reflection + rainbow prism edge shimmer
      float rim = pow(edgeBand, max(1.2, 4.2 - u_fresnel * 1.2));
      vec3 rimTint = mix(vec3(0.88, 0.95, 1.0), vec3(0.56, 0.84, 1.0), 0.5 + 0.5 * grad.y);
      refracted += rimTint * rim * (0.28 + u_edge * 0.55);

      // Top-left directional specular sheen
      float specAngle = clamp(dot(grad, normalize(vec2(-0.65, 0.76))), 0.0, 1.0);
      float spec = pow(specAngle, 3.0) * smoothstep(0.35, 1.0, edgeBand) * (0.15 + u_spec * 0.75);
      refracted += vec3(1.0) * spec;

      // Crisp 1.2px inner glass border highlight
      float innerLine = smoothstep(-2.4, -0.4, d) * smoothstep(1.2, -0.2, d);
      refracted += vec3(0.95, 0.98, 1.0) * innerLine * (0.32 + u_edge * 0.48);

      float aa = smoothstep(1.2, -0.8, d);
      col = mix(col, refracted, aa);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const AppleLiquidGlassPlayground: React.FC<AppleLiquidGlassPlaygroundProps> = ({
  config,
  backgroundPreset,
  customWallpaperUrl,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glStateRef = useRef<{
    gl: WebGLRenderingContext;
    program: WebGLProgram;
    tex: WebGLTexture;
    uniforms: Record<string, WebGLUniformLocation | null>;
    imgLoaded: boolean;
    imgW: number;
    imgH: number;
  } | null>(null);

  const [lensPos, setLensPos] = useState({ x: 39, y: 63 }); // % from left, % from top
  const [dragging, setDragging] = useState(false);
  const [webglReady, setWebglReady] = useState(false);

  const isCustomColor =
    backgroundPreset === 'custom' &&
    Boolean(customWallpaperUrl && customWallpaperUrl.startsWith('#'));

  const resolvedImageSrc =
    backgroundPreset === 'custom' && customWallpaperUrl && !isCustomColor
      ? customWallpaperUrl
      : cyberChillWallpaper;

  // Initialize WebGL once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) {
      setWebglReady(false);
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([15, 23, 42, 255])
    );

    const names = [
      'u_tex',
      'u_hasTex',
      'u_res',
      'u_texRes',
      'u_lensCenter',
      'u_lensHalf',
      'u_radius',
      'u_blur',
      'u_refract',
      'u_chroma',
      'u_edge',
      'u_spec',
      'u_fresnel',
      'u_distort',
      'u_bevel',
      'u_opacity',
      'u_sat',
      'u_bright',
      'u_bevelMode',
      'u_solidColor',
      'u_isSolid',
    ];
    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    for (const n of names) {
      uniforms[n] = gl.getUniformLocation(program, n);
    }

    glStateRef.current = {
      gl,
      program,
      tex,
      uniforms,
      imgLoaded: false,
      imgW: 1,
      imgH: 1,
    };
    setWebglReady(true);

    return () => {
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      glStateRef.current = null;
    };
  }, []);

  // Load wallpaper texture into WebGL whenever source changes
  useEffect(() => {
    const state = glStateRef.current;
    if (!state || isCustomColor) return;

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled || !glStateRef.current) return;
      const { gl, tex } = glStateRef.current;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        glStateRef.current.imgLoaded = true;
        glStateRef.current.imgW = img.naturalWidth || 1600;
        glStateRef.current.imgH = img.naturalHeight || 900;
      } catch {
        glStateRef.current.imgLoaded = false;
      }
      drawFrame();
    };
    img.onerror = () => {
      if (!cancelled && glStateRef.current) {
        glStateRef.current.imgLoaded = false;
        drawFrame();
      }
    };
    img.src = resolvedImageSrc;

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedImageSrc, isCustomColor, webglReady]);

  const drawFrame = () => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const state = glStateRef.current;
    if (!canvas || !stage || !state) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = stage.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const { gl, program, uniforms } = state;
    gl.viewport(0, 0, targetW, targetH);
    gl.useProgram(program);

    // Parse solid hex color if custom color selected
    let sr = 0.05;
    let sg = 0.07;
    let sb = 0.12;
    if (isCustomColor && customWallpaperUrl) {
      const hex = customWallpaperUrl.replace('#', '');
      if (hex.length === 6) {
        sr = parseInt(hex.slice(0, 2), 16) / 255;
        sg = parseInt(hex.slice(2, 4), 16) / 255;
        sb = parseInt(hex.slice(4, 6), 16) / 255;
      }
    }

    const lensW = Math.min(rect.width * 0.44, 300) * dpr;
    const lensH = Math.min(rect.height * 0.46, 178) * dpr;
    const cx = (lensPos.x / 100) * targetW;
    const cy = (1 - lensPos.y / 100) * targetH;

    gl.uniform1i(uniforms.u_tex, 0);
    gl.uniform1f(uniforms.u_hasTex, state.imgLoaded ? 1 : 0);
    gl.uniform2f(uniforms.u_res, targetW, targetH);
    gl.uniform2f(uniforms.u_texRes, state.imgW, state.imgH);
    gl.uniform2f(uniforms.u_lensCenter, cx, cy);
    gl.uniform2f(uniforms.u_lensHalf, lensW * 0.5, lensH * 0.5);
    gl.uniform1f(uniforms.u_radius, Math.min(config.cornerRadius, 44) * dpr);
    gl.uniform1f(uniforms.u_blur, config.blur * dpr * 0.7);
    gl.uniform1f(uniforms.u_refract, config.refraction);
    gl.uniform1f(uniforms.u_chroma, config.chromaticAberration);
    gl.uniform1f(uniforms.u_edge, config.edgeHighlight);
    gl.uniform1f(uniforms.u_spec, config.specular);
    gl.uniform1f(uniforms.u_fresnel, config.fresnel);
    gl.uniform1f(uniforms.u_distort, config.distortion);
    gl.uniform1f(uniforms.u_bevel, config.bevelZ * dpr * 0.7);
    gl.uniform1f(uniforms.u_opacity, config.opacity);
    gl.uniform1f(uniforms.u_sat, config.saturation);
    gl.uniform1f(uniforms.u_bright, config.brightness);
    gl.uniform1f(uniforms.u_bevelMode, Number(config.bevelMode) || 0);
    gl.uniform3f(uniforms.u_solidColor, sr, sg, sb);
    gl.uniform1f(uniforms.u_isSolid, isCustomColor ? 1 : 0);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  useEffect(() => {
    drawFrame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, lensPos, isCustomColor, customWallpaperUrl, webglReady]);

  useEffect(() => {
    const onResize = () => drawFrame();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, lensPos, isCustomColor, customWallpaperUrl]);

  const updateLensFromPointer = (clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const nx = Math.max(20, Math.min(80, ((clientX - rect.left) / rect.width) * 100));
    const ny = Math.max(26, Math.min(76, ((clientY - rect.top) / rect.height) * 100));
    setLensPos({ x: nx, y: ny });
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={(e) => {
        if (!dragging) return;
        updateLensFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerLeave={() => setDragging(false)}
      className="relative h-[380px] sm:h-[420px] rounded-[24px] overflow-hidden border border-white/15 bg-[#09071A] select-none touch-none"
    >
      {/* Live WebGL Refractive Canvas */}
      <canvas
        ref={canvasRef}
        aria-label="Interactive Apple Liquid Glass optical refraction preview"
        className="absolute inset-0 w-full h-full block"
      />

      {/* Top-Left Title Copy over Scene */}
      <div className="relative z-10 p-6 sm:p-8 max-w-sm pointer-events-none">
        <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-sky-300/95">
          WebGL Shader Pipeline
        </div>
        <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
          Apple Liquid Glass
        </h3>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-100/90 leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)]">
          Drag the panel over the vinyl disc, text, and vibrant gradient spheres
          to see real-time optical refraction.
        </p>
      </div>

      {/* Draggable Glass Panel Overlay (aligns cleanly with WebGL SDF lens) */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Drag optical glass panel to inspect refraction"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          setDragging(true);
          updateLensFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          updateLensFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => setDragging(false)}
        onKeyDown={(e) => {
          const step = 4;
          if (e.key === 'ArrowLeft') setLensPos((p) => ({ ...p, x: Math.max(20, p.x - step) }));
          if (e.key === 'ArrowRight') setLensPos((p) => ({ ...p, x: Math.min(80, p.x + step) }));
          if (e.key === 'ArrowUp') setLensPos((p) => ({ ...p, y: Math.max(26, p.y - step) }));
          if (e.key === 'ArrowDown') setLensPos((p) => ({ ...p, y: Math.min(76, p.y + step) }));
        }}
        style={{
          left: `${lensPos.x}%`,
          top: `${lensPos.y}%`,
          width: 'min(44%, 300px)',
          height: 'min(46%, 178px)',
          transform: 'translate(-50%, -50%)',
          borderRadius: `${Math.min(config.cornerRadius, 44)}px`,
          backdropFilter: webglReady
            ? undefined
            : `blur(${config.blur}px) saturate(${Math.round(config.saturation * 100)}%)`,
          backgroundColor: webglReady ? 'transparent' : `rgba(12,24,38,${config.opacity * 0.5})`,
          border: webglReady ? '1px solid transparent' : '1px solid rgba(255,255,255,0.35)',
        }}
        className="absolute z-20 p-4 sm:p-5 flex flex-col justify-between cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-sky-400"
      >
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
          <span className="inline-flex items-center gap-1.5 font-semibold text-white tracking-wide drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
            <Move className="w-3.5 h-3.5 text-sky-300" />
            <span>Draggable Glass</span>
          </span>
          <span className="text-slate-100/90 tabular-nums drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
            R: {config.cornerRadius}px
          </span>
        </div>

        <div className="my-auto">
          <div className="font-display text-base sm:text-lg font-bold text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)]">
            Optical Glass Panel
          </div>
          <div className="text-xs text-slate-100/90 mt-0.5 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
            Bends light in real time with WebGL
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-100/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
          <span>Drag anywhere to move</span>
          <span className="font-mono">{dragging ? 'Moving' : 'Float: Active'}</span>
        </div>
      </div>

      {/* Bottom Live Readout */}
      <div className="absolute bottom-3.5 left-4 z-10 px-3.5 py-1.5 rounded-full bg-black/65 border border-white/15 backdrop-blur-md text-[11px] font-mono text-slate-200 tabular-nums pointer-events-none">
        {webglReady ? 'WebGL Shader: Active' : 'CSS Fallback: Active'} · Refraction:{' '}
        <span className="text-sky-300">{config.refraction.toFixed(2)}</span> · Blur:{' '}
        <span className="text-sky-300">{config.blur}px</span>
      </div>
    </div>
  );
};
