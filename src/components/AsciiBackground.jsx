import React, { useEffect, useRef } from 'react';

// Full-screen grid of ASCII characters behind the whole site. The GPU works out
// every character's position, so the page itself does almost no work per frame.

// Sparse to dense: "density" picks a character along this ramp
const GLYPHS = " .`':,-~=+*x0#%@";
const FONT_SIZE = 13; // CSS px
const CELL_W = 11;
const CELL_H = 16;
const GLYPH_BOX = 18; // leaves room for a character to rotate

const MAX_RIPPLES = 12;
const RIPPLE_LIFE = 8; // seconds until a shockwave has fully settled
const IDLE_FRAME_MS = 30; // ~30fps when nothing but the idle wave is moving

const VERTEX = `
precision highp float;
attribute vec2 a_pos;
attribute vec3 a_rand;
uniform vec2 u_size;
uniform float u_time;
uniform float u_pointSize;
uniform vec4 u_ripples[${MAX_RIPPLES}]; // x, y, age in seconds, active
uniform vec3 u_mouse; // x, y, energy
varying float v_glyph;
varying float v_alpha;
varying vec2 v_rot;

const float SPEED = 620.0; // shockwave speed, px per second

void main() {
  // Idle motion: overlapping sine waves drift through position and density
  float w1 = sin(a_pos.x * 0.011 + u_time * 0.70);
  float w2 = sin(a_pos.y * 0.017 - u_time * 0.55 + a_pos.x * 0.004);
  float w3 = sin((a_pos.x + a_pos.y) * 0.007 + u_time * 0.40);
  float wave = (w1 + w2 + w3) / 3.0;
  vec2 offset = vec2(w2 * 1.6, w1 * 2.2);
  float density = 0.36 + wave * 0.24 + (a_rand.x - 0.5) * 0.16;
  float light = 0.0;
  float angle = 0.0;

  vec2 randomDir = vec2(cos(a_rand.y * 6.2832), sin(a_rand.y * 6.2832));
  float spin = a_rand.z * 2.0 - 1.0;

  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = u_ripples[i];
    if (r.w < 0.5) continue;
    vec2 away = a_pos - r.xy;
    float d = length(away);
    float t = r.z - d / SPEED; // time since the wavefront reached this character
    if (t <= 0.0) continue;

    float hit = smoothstep(0.0, 0.06, t);
    float reach = exp(-d / 850.0);

    // Damped spring: pushed outward, swings back, settles where it started.
    // Each swing trails the first, which reads as a series of ripples.
    float fade = hit * reach * exp(-2.3 * t);
    float ring = fade * sin(16.0 * t);
    offset += (away / max(d, 1.0)) * ring * 26.0;

    // Close to the click, characters scatter and tumble, then drift home
    float scatter = exp(-(d * d) / 32000.0) * hit * exp(-1.5 * t);
    offset += randomDir * scatter * (20.0 + 45.0 * a_rand.x);
    angle += spin * (scatter * 5.0 + ring * 1.2);

    float crest = 0.5 + 0.5 * cos(16.0 * t);
    float glow = fade * crest * crest;
    density += glow * 0.55 + scatter * (a_rand.z - 0.35) * 0.9;
    light += glow * 0.70 + scatter * 0.25;
  }

  // The cursor nudges nearby characters aside while it moves
  vec2 fromMouse = a_pos - u_mouse.xy;
  float md = length(fromMouse);
  float near = exp(-(md * md) / 8000.0) * u_mouse.z;
  offset += (fromMouse / max(md, 1.0)) * near * 11.0;
  angle += spin * near * 0.7;
  density += near * 0.22;
  light += near * 0.14;

  // Keep rapid clicking from flinging characters too far
  float len = length(offset);
  offset *= 80.0 / max(80.0, len);

  vec2 p = (a_pos + offset) / u_size;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
  gl_PointSize = u_pointSize;
  v_glyph = floor(clamp(density, 0.07, 0.999) * ${GLYPHS.length}.0);
  v_alpha = min(0.17 + wave * 0.06 + light, 0.85);
  v_rot = vec2(cos(angle), sin(angle));
}`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D u_atlas;
varying float v_glyph;
varying float v_alpha;
varying vec2 v_rot;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  c = vec2(c.x * v_rot.x - c.y * v_rot.y, c.x * v_rot.y + c.y * v_rot.x) + 0.5;
  if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0) discard;
  float a = texture2D(u_atlas, vec2((floor(v_glyph + 0.5) + c.x) / ${GLYPHS.length}.0, c.y)).a;
  gl_FragColor = vec4(1.0, 1.0, 1.0, a * v_alpha);
}`;

// Fixed pseudo-random value per character, so resizing (or a phone's address bar
// hiding) keeps the pattern instead of reshuffling it
const noise = (column, row, seed) => {
  const n = Math.sin(column * 127.1 + row * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

const createProgram = (gl) => {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('ASCII background shader failed:', gl.getProgramInfoLog(program));
    return null;
  }
  return program;
};

// One row of characters, drawn at the exact size they appear on screen
const drawAtlas = (gl, box, dpr) => {
  const atlas = document.createElement('canvas');
  atlas.width = box * GLYPHS.length;
  atlas.height = box;
  const ctx = atlas.getContext('2d');
  ctx.font = `500 ${FONT_SIZE * dpr}px "JetBrains Mono", "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  [...GLYPHS].forEach((char, i) => ctx.fillText(char, (i + 0.5) * box, box / 2));
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
};

const startBackground = (canvas, isStatic) => {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  const program = gl && createProgram(gl);
  if (!program) return () => {}; // no WebGL: the page keeps its plain black background

  const uniform = Object.fromEntries(
    ['u_size', 'u_time', 'u_pointSize', 'u_ripples', 'u_mouse'].map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ])
  );
  const buffer = gl.createBuffer();
  const texture = gl.createTexture();
  const rippleData = new Float32Array(MAX_RIPPLES * 4);
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0, energy: 0 };
  let ripples = [];
  let count = 0;
  let frame = 0;
  let lastDraw = 0;
  let stale = true; // canvas size or font changed, so rebuild before drawing

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  [['a_pos', 2, 0], ['a_rand', 3, 8]].forEach(([name, size, offset]) => {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 20, offset);
  });
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 1);

  const rebuild = () => {
    stale = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);

    const columns = Math.ceil(width / CELL_W);
    const rows = Math.ceil(height / CELL_H);
    count = columns * rows;
    const data = new Float32Array(count * 5);
    for (let i = 0; i < count; i++) {
      const column = i % columns;
      const row = Math.floor(i / columns);
      data[i * 5] = (column + 0.5) * CELL_W;
      data[i * 5 + 1] = (row + 0.5) * CELL_H;
      data[i * 5 + 2] = noise(column, row, 1);
      data[i * 5 + 3] = noise(column, row, 2);
      data[i * 5 + 4] = noise(column, row, 3);
    }
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

    const box = Math.round(GLYPH_BOX * dpr);
    drawAtlas(gl, box, dpr);
    gl.uniform2f(uniform.u_size, width, height);
    gl.uniform1f(uniform.u_pointSize, box);
  };

  const draw = (now) => {
    if (!isStatic) frame = requestAnimationFrame(draw);
    const seconds = now / 1000;
    ripples = ripples.filter((r) => seconds - r.start < RIPPLE_LIFE);
    const isBusy = ripples.length > 0 || mouse.energy > 0.01;
    if (!stale && !isBusy && now - lastDraw < IDLE_FRAME_MS) return;

    if (stale) rebuild();
    const dt = Math.min((now - lastDraw) / 1000, 0.1);
    lastDraw = now;

    // Ease towards the cursor so the disturbance trails slightly behind it
    const follow = 1 - Math.exp(-14 * dt);
    mouse.x += (mouse.targetX - mouse.x) * follow;
    mouse.y += (mouse.targetY - mouse.y) * follow;
    mouse.energy *= Math.exp(-2.2 * dt);

    rippleData.fill(0);
    ripples.forEach((r, i) => rippleData.set([r.x, r.y, seconds - r.start, 1], i * 4));

    gl.uniform1f(uniform.u_time, isStatic ? 0 : seconds);
    gl.uniform4fv(uniform.u_ripples, rippleData);
    gl.uniform3f(uniform.u_mouse, mouse.x, mouse.y, mouse.energy);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
  };

  const refresh = () => {
    stale = true;
    if (isStatic) requestAnimationFrame(draw);
  };

  const handleClick = (e) => {
    if (e.detail === 0) return; // keyboard "clicks" have no position
    ripples = [...ripples, { x: e.clientX, y: e.clientY, start: performance.now() / 1000 }].slice(-MAX_RIPPLES);
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    if (mouse.energy < 0.01) {
      // Start at the cursor instead of sweeping in from where it was last seen
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }
    const distance = Math.hypot(e.clientX - mouse.targetX, e.clientY - mouse.targetY);
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;
    mouse.energy = Math.min(1, mouse.energy + Math.min(distance, 60) / 150);
  };

  window.addEventListener('resize', refresh);
  if (!isStatic) {
    // Listen only: links, buttons and cards still receive every event. Capture
    // means a click is seen even where a component stops it from bubbling.
    window.addEventListener('click', handleClick, { capture: true, passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
  }
  document.fonts?.load(`500 ${FONT_SIZE}px "JetBrains Mono"`).then(refresh, () => {});
  frame = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', refresh);
    window.removeEventListener('click', handleClick, { capture: true });
    window.removeEventListener('pointermove', handlePointerMove);
    gl.deleteBuffer(buffer);
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
  };
};

const AsciiBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    // People who ask their system for less motion get a still grid
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop = startBackground(canvas, reducedMotion.matches);

    const restart = () => {
      stop();
      stop = startBackground(canvas, reducedMotion.matches);
    };
    // The browser may drop the GPU context, for example after sleep
    const handleLost = (e) => {
      e.preventDefault();
      stop();
      stop = () => {};
    };

    reducedMotion.addEventListener('change', restart);
    canvas.addEventListener('webglcontextlost', handleLost);
    canvas.addEventListener('webglcontextrestored', restart);
    return () => {
      reducedMotion.removeEventListener('change', restart);
      canvas.removeEventListener('webglcontextlost', handleLost);
      canvas.removeEventListener('webglcontextrestored', restart);
      stop();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 w-full h-full pointer-events-none"
    />
  );
};

export default AsciiBackground;
