/* r631 · the mods in 3D: the look of the Instagram stories (points, engraved lines, lights) drawn live, in WebGL2.
   Loaded on demand by mods.js (never on the normal page until MODS is opened, never with reduced motion, without WebGL2, on
   a software renderer, or with ?gl=0): then the 2D tree and the plain cut of mods.js are the page, as before.
   Own small renderer, no library: all there is to draw are points, thick lines and one mask, so a scene is a handful of
   buffers whose movement is worked out in the vertex shader. What lives here:
     Stage   a canvas, its context, its programs (compiled in parallel, never waited for), its size and its quality
     Field   the snow: a plain of points to the horizon, blue lines under it, light travelling over it, flakes in the air
     Figure  drawings of light in space: the reindeer, the sleigh (the reindeer at the foot of the page can use it next)
     winter  the first screen of Winter mode
     turn    the change of world
   THE CAMERA. The page is a window, not a film: the plane z = 0 is the page itself, in CSS px. A point of it is always
   where the page has it, wherever the camera goes, because the camera shifts its lens instead of turning (screen = C +
   (p - C) * F / (F - z), C the eye, F its distance). So the stars of the tree stay under their buttons and the string stays
   tied to its star while the eye moves; what is nearer or farther slides, as it does behind a real window. */
(function () {
  "use strict";
  var W = window, D = document, H = D.documentElement;
  if (W.__czScene) return;
  var NAVY = "#16295A", CREAM = "#F4EDE0", BLUE = "#119BFE", YEL = "#FED012", GSEQ = ["#F65342", "#FED012", "#F4EDE0", "#119BFE"], TAU = 6.28318;
  var clamp = function (v, a, b) { if (a === undefined) { a = 0; b = 1; } return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, u) { return a + (b - a) * u; };
  var smooth = function (u) { u = clamp(u); return u * u * (3 - 2 * u); };
  var outC = function (u) { return 1 - Math.pow(1 - clamp(u), 3); };
  var hash = function (i, j, s) { var h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  /* a damped spring let go at 0, aiming at 1 (f in Hz, z its damping), and the same as a knock that dies out */
  var spring = function (t, f, z) { if (t <= 0) return 0; var w = TAU * f, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
  var knock = function (t, f, z) { if (t <= 0) return 0; var w = TAU * f; return Math.exp(-z * w * t) * Math.sin(w * Math.sqrt(1 - z * z) * t); };
  var cols = {};
  function rgb(c) { var m = cols[c], n; if (m) return m; n = parseInt(c.slice(1), 16); return (cols[c] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]); }
  function mix(a, b, t) { var A = rgb(a), B = rgb(b); return [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)]; }
  var rgba = function (c) { return typeof c === "string" ? rgb(c) : c; };

  /* ── the shaders ── */
  var HEAD = "#version 300 es\nprecision highp float;\n";
  /* uS: canvas in css px, dpr, time. uC: the eye (x, y) and its distance F. uE: where the scene ends at its foot (y0, y1) */
  var CAM = "uniform vec4 uS; uniform vec3 uC; uniform vec2 uE;\n" +
    "vec3 pr(vec3 p){ float d = uC.z - p.z; float k = uC.z / max(d, 1.); return vec3(uC.xy + (p.xy - uC.xy) * k, d < uC.z * .035 ? 0. : k); }\n" +
    "vec4 cl(vec2 s){ return vec4(s.x / uS.x * 2. - 1., 1. - s.y / uS.y * 2., 0., 1.); }\n" +
    "float foot(float y){ return uE.y > 0. ? 1. - smoothstep(uE.x, uE.y, y) : 1.; }\n" +
    "const vec4 OUT = vec4(2., 2., 2., 1.);\n";
  /* the words of the page: the snow thins out round them (r637), point by point (h: each its own patience), over a wide uneven
     patch, lower than long as everything on the ground; under the words themselves there is none. No edge, so no box */
  var QUIET = "uniform vec4 uQ[8];\nfloat quiet(vec2 s, float h){ float k = 1.; for (int i = 0; i < 8; i++) { vec4 q = uQ[i]; if (q.z <= q.x) continue; float t;" +
    " if (i == 0) { vec2 e = (s - (q.xy + q.zw) * .5) / ((q.zw - q.xy) * vec2(.56, 1.2)); t = (length(e) - 1.) / (1. + .3 * sin(s.x * .037 + s.y * .021 + 1.) + .25 * sin(s.x * .017 - s.y * .053)); }" +
    " else t = length(max(max(q.xy - s, s - q.zw), 0.) / (vec2(110., 40.) * (1. + .35 * sin(s.x * .023 + s.y * .031)))); k *= smoothstep(h * .62, h * .62 + .38, t); } return k; }\n";
  /* a point: r its radius in device px. Smaller than a pixel it dims instead of shrinking, so the far rows never crawl */
  var PT = "out vec4 vC; out float vR;\nvoid pt(vec2 s, float r, vec4 c){ float q = max(r, .72); c.a *= min(1., (r * r) / (q * q)); if (c.a < .01) { gl_Position = OUT; return; } vR = q; vC = c; gl_PointSize = 2. * q + 1.5; gl_Position = cl(s); }\n";
  var PTF = HEAD + "in vec4 vC; in float vR; out vec4 o;\nvoid main(){ float a = clamp(vR + .5 - length(gl_PointCoord - .5) * (2. * vR + 1.5), 0., 1.) * vC.a; o = vec4(vC.rgb * a, a); }";
  var DRIFT = "uniform vec4 uD; // scale of the hills, their height, the drift under the tree, -\nfloat drift(vec2 q){ q /= uD.x; return ((sin(q.x / 640. + q.y / 900.) * .5 + .5) * 74. + (sin(q.x / 210. - q.y / 260. + 1.) * .5 + .5) * 26. + (sin(q.y / 480. + 2.) * .5 + .5) * 46.) * uD.x * uD.y - uD.z; }\n";
  var SRC = {
    /* the snow on the ground */
    ground: [HEAD + CAM + QUIET + PT + DRIFT +
      "layout(location=0) in vec3 a; uniform vec4 uT; // tree x, ground y, how much has come (0..1), size\n" +
      "uniform vec4 uL; // the light of the tree: how far its front is, how lit, reach, -\n" +
      "uniform vec4 uZ; // far z, near z, wave speed, wave width\n" +
      "uniform vec4 uP[6]; // rings on the snow: x, z, age, strength\n uniform vec4 uM[2]; // lamps: x, z, reach, strength\n uniform vec3 uA, uB; // snow, light\n" +
      "void main(){ float x = a.x, z = a.y, h = a.z; float y = uT.y - drift(vec2(x, z)); float X = x + uT.x;\n" +
      " float d = length(vec2(x, z)); float w = exp(-pow((d - uL.x) / (uZ.w * 1.6), 2.)) * uL.y * exp(-uL.x / (uL.z * 5.)) * step(1., uL.x);\n" +
      " float g = uL.y * (1. - smoothstep(uL.x - uZ.w, uL.x, d)) * 1.15 * exp(-d / uL.z) * (.82 + .18 * sin(uS.w * 2.2 + h * 40.));\n" +
      " float up = w * .5; for (int i = 0; i < 6; i++) { vec4 p = uP[i]; if (p.w <= 0.) continue; float r = length(vec2(X, z) - p.xy); float q = p.w * exp(-pow((r - p.z * uZ.z) / uZ.w, 2.)) * exp(-p.z * 1.9); w += q; up += q; }\n" +
      " for (int i = 0; i < 2; i++) { vec4 p = uM[i]; if (p.w > 0.) { vec2 r = (vec2(X, z) - p.xy) / p.z; g += p.w * exp(-dot(r, r)); } }\n" +
      " y -= up * uZ.w * .26; vec3 s = pr(vec3(X, y, z)); if (s.z == 0. || s.x < -20. || s.x > uS.x + 20.) { gl_Position = OUT; return; }\n" +
      " float f = clamp((z - uZ.x) / (uZ.y - uZ.x) * 2.4, 0., 1.), k = min(1., w + g); float gr = clamp((uT.z * 1.5 - (uZ.y - z) / (uZ.y - uZ.x)) * 4. , 0., 1.);\n" +
      " float tw = h > .985 ? .7 * max(0., sin(uS.w * 2. + h * 900.)) : 0.;\n" +
      " float r = uT.w * (.55 + .45 * h) * (.62 + .38 * f) * (1. + .55 * min(1., w) + .22 * g + tw) * min(s.z, 1.7) * quiet(s.xy, h) * foot(s.y) * gr * (2. - gr);\n" +
      " pt(s.xy, r * uS.z, vec4(mix(uA, uB, k), .22 + .78 * f)); }", PTF],
    /* the flakes (uW.w = 0) and the stars far behind them (uW.w = 1): one tile of air that wraps round the eye */
    snow: [HEAD + CAM + QUIET + PT +
      "layout(location=0) in vec4 a; uniform vec4 uW; // half width, height, z far, still?\n uniform vec4 uV; // near z, fall px/s, wind px/s, size\n uniform vec4 uK; // colour, how much\n uniform float uF; // how far we have flown\n" +
      "void main(){ float z = mix(uW.z, uV.x, a.z), t = uS.w + 60., q = .7 + .6 * a.w; if (uW.w > 0.) { z = uW.z + mod(a.z * (uV.x - uW.z) + uF, uV.x - uW.z); }\n" +
      " float y = a.y * uW.y + uV.y * q * t, x = a.x * uW.x * 2. + uV.z * q * t + 26. * sin(uS.w * (.7 + a.w) + a.x * 6.283) * (1. - uW.w);\n" +
      " float sp = (uC.z - z) / uC.z; float hw = uW.x * max(.6, sp), hy = uW.y * max(.6, sp); vec2 c = vec2(uC.x + (uS.x * .5 - uC.x) * sp, uC.y + (uS.y * .5 - uC.y) * sp);\n" +
      " x = c.x - hw + mod(x - c.x, 2. * hw); y = c.y - hy * .5 + mod(y - c.y, hy);\n" +
      " vec3 s = pr(vec3(x, y, z)); if (s.z == 0.) { gl_Position = OUT; return; }\n" +
      " float fd = min(1., (z - uW.z) / (uV.x - uW.z) * 5.), tw = uW.w > 0. ? .75 + .25 * sin(uS.w * (1. + 2. * a.w) + a.x * 40.) : 1.;\n" +
      " float r = uV.w * (.45 + .9 * a.w * a.w) * min(s.z, 2.6) * tw * foot(s.y); pt(s.xy, r * uS.z * mix(.35, 1., quiet(s.xy, .5)), vec4(uK.rgb, uK.a * (.25 + .75 * fd))); }", PTF],
    /* the body of the tree: rings of points on a cone, so it stays round wherever the eye is */
    cone: [HEAD + CAM + PT +
      "layout(location=0) in vec4 a; // how far down (0 top, 1 foot), angle, chance, -\n uniform vec4 uN; // tree x, top y, foot y, radius\n uniform vec4 uG; // seconds since it lit, turn, size, how much is left\n uniform vec3 uB, uX; uniform vec3 uO; // what passes in front: x, y, reach\n" +
      "void main(){ float u = a.x, A = a.y + uG.y, L = clamp(uG.x / 1.05, 0., 1.); float w = clamp(((1. - pow(1. - L, 3.)) * 1.5 - (1. - u) * .55 - a.z * .3) * 3., 0., 1.) * uG.w; if (w <= 0.) { gl_Position = OUT; return; }\n" +
      " float open = 1. + .45 * (1. - w); float R = uN.w * (.05 + .95 * u) * open; float sk = exp(-uG.x * 5.) * sin(uG.x * 62.) * 5. * (1. - u * .7) * step(0., uG.x);\n" +
      " vec3 p = vec3(uN.x + cos(A) * R + sk, mix(uN.y, uN.z, u) + sin(A * 3. + u * 40.) * uN.w * .02, sin(A) * R); vec3 s = pr(p); float b = smoothstep(-.35, .5, sin(A));\n" +
      " float tw = .72 + .42 * sin(uS.w * 1.7 + a.z * 30. + a.y), pop = 1. + 1.3 * sin(3.1416 * w) * step(w, .999);\n" +
      " pt(s.xy, uG.z * (.55 + .5 * a.z) * tw * w * pop * mix(.62, 1.08, b) * s.z * uS.z * (uO.z > 0. ? mix(.3, 1., smoothstep(.45, 1., length((s.xy - uO.xy) * vec2(.62, 1.)) / uO.z)) : 1.), vec4(mix(uX, uB, .5 + .5 * b), 1.)); }", PTF],
    /* what is drawn by hand each frame: stars, bulbs, sparks */
    dots: [HEAD + CAM +
      "layout(location=0) in vec3 a; layout(location=1) in vec2 b; layout(location=2) in vec4 c; out vec4 vC; out vec3 vK;\n" +
      "void main(){ vec3 s = pr(a); float rc = max(b.x * s.z * uS.z, .6), m = b.y < .5 ? 1. : b.y < 1.5 ? 3.4 : 5.; if (s.z == 0. || c.a < .01) { gl_Position = OUT; return; } float R = min(rc * m + 1., 255.); vK = vec3(b.y, m, R); vC = c * vec4(1., 1., 1., foot(s.y)); gl_PointSize = 2. * R; gl_Position = cl(s.xy); }",
      HEAD + "in vec4 vC; in vec3 vK; out vec4 o; float disc(vec2 d, float r, float px){ return clamp((r - length(d)) * px + .5, 0., 1.); }\n" +
      "void main(){ vec2 u = (gl_PointCoord - .5) * 2.; float a, px = vK.z; if (vK.x < .5) a = disc(u, 1. - 1. / px, px);\n" +
      " else if (vK.x < 1.5) { a = 0.; float r = 1. / vK.y, p = .72 * r; vec2 c = (floor(u / p) + .5) * p; float q = length(c); if (q > r * 1.25 && q < 1.) { float k = 1. - (q - r) / (1. - r); a = disc(u - c, p * (.44 * k + .03), px); } }\n" +
      " else { float p = 1. / 6.; vec2 g = floor(u / p + .5), c = g * p; float q = length(c); bool arm = g.x == 0. || g.y == 0.; float k = max(0., 1. - q * (arm ? 1. : 1.75)), s = arm ? .47 * sqrt(k) : .34 * k; a = disc(u - c, p * s * step(.12, s), px); a = max(a, disc(u, p * 1.25, px)); }\n" +
      " a *= vC.a; o = vec4(vC.rgb * a, a); }"],
    /* a line in space, as thick as it is near, its ends round */
    lines: [HEAD + CAM +
      "layout(location=0) in vec3 a; layout(location=1) in vec3 b; layout(location=2) in float w; layout(location=3) in vec4 c; out vec2 vP; flat out vec4 vS; flat out vec2 vR; out vec4 vC;\n" +
      "void main(){ vec3 A = a, B = b; float n = uC.z * .955; if (A.z > n && B.z > n) { gl_Position = OUT; return; } if (A.z > n) A = mix(A, B, (A.z - n) / (A.z - B.z)); if (B.z > n) B = mix(B, A, (B.z - n) / (B.z - A.z));\n" +
      " vec3 p = pr(A), q = pr(B); vec2 P = p.xy * uS.z, Q = q.xy * uS.z, d = Q - P; float l = length(d); d = l > .001 ? d / l : vec2(1., 0.); vec2 r = max(vec2(.5), .5 * w * vec2(p.z, q.z) * uS.z); float R = max(r.x, r.y) + 1.;\n" +
      " vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec2 S = (k.x < 0. ? P - d * R : Q + d * R) + vec2(-d.y, d.x) * k.y * R; vP = S; vS = vec4(P, Q); vR = r; vC = c * vec4(1., 1., 1., foot(S.y / uS.z)); gl_Position = cl(S / uS.z); }",
      HEAD + QUIET + "uniform vec4 uS; uniform float uQk; in vec2 vP; flat in vec4 vS; flat in vec2 vR; in vec4 vC; out vec4 o;\nvoid main(){ vec2 d = vS.zw - vS.xy; float h = clamp(dot(vP - vS.xy, d) / max(1e-4, dot(d, d)), 0., 1.); float a = clamp(mix(vR.x, vR.y, h) + .5 - length(vP - vS.xy - d * h), 0., 1.) * vC.a; if (uQk > 0.) a *= quiet(vP / uS.z, .5); o = vec4(vC.rgb * a, a); }"],
    /* the edge of a world: a halftone that grows out of a place (1) or out of a figure (3). uJ.x: what is inside stays (0) or
       goes (1); uJ.y: the coloured points that run ahead of it */
    edge: [HEAD + "void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }",
      HEAD + "uniform vec4 uS, uX, uJ; uniform vec3 uB; uniform vec2 uY; uniform vec2 uH[10]; uniform int uN; out vec4 o;\n" +
      "float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n" +
      "float cov(vec2 p){ if (uN == 0) return uX.z - length((p - uX.xy) * vec2(1., uX.w)); float d = 1e9, s = -1.; for (int i = 0; i < 10; i++) { vec2 a = uH[i], b = uH[i == 0 ? 9 : i - 1], e = b - a, w = p - a, q = w - e * clamp(dot(w, e) / dot(e, e), 0., 1.); d = min(d, dot(q, q)); bvec3 k = bvec3(p.y >= a.y, p.y < b.y, e.x * w.y > e.y * w.x); if (all(k) || all(not(k))) s = -s; } return s * sqrt(d); }\n" +
      "void main(){ vec2 p = vec2(gl_FragCoord.x, uS.y * uS.z - gl_FragCoord.y) / uS.z; float B = uY.x, P = uY.y, c0 = cov(p), m = 0., te = 0.; if (c0 > B + P * 1.5) m = 1.; else if (c0 > -P * 1.5) { vec2 g = floor(p / P); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 q = g + vec2(i, j) + .5; float k = clamp(cov(q * P) / B + (h2(q) - .5) * .22, 0., 1.); if (k <= 0.) continue; float r = P * .76 * pow(k, .7), d = clamp((r - length(p - q * P)) * uS.z + .5, 0., 1.); m = max(m, d); te = max(te, d * (1. - smoothstep(.28, .62, k))); } }\n" +
      " if (uJ.y > 0.) { float a = te * uJ.y; o = vec4(uB * a, a); } else o = vec4(0., 0., 0., uJ.x > .5 ? 1. - m : m); }"]
  };

  /* ── the stage ── */
  function soft(gl) { var e = gl.getExtension("WEBGL_debug_renderer_info"), n = ""; try { n = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (er) {} return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n); }
  var FORCE = /[?&]gl=1(&|$)/.test(location.search), live = 0;
  function Stage() {
    var c = this.c = D.createElement("canvas"), gl, self = this;
    c.className = "mk-gl"; c.setAttribute("aria-hidden", "true"); c.width = c.height = 1;
    gl = this.gl = c.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !FORCE });
    this.dead = !gl || (!FORCE && soft(gl)); this.lost = null; this.w = this.h = 0; this.d = 1; this.t = 0; this.C = [0, 0, 1000]; this.E = [0, 0]; this.Q = new Float32Array(32); this.bufs = [];
    if (this.dead) { this.free(); return; }
    live++; c.addEventListener("webglcontextlost", this._l = function (e) { e.preventDefault(); if (self.dead) return; self.gone = true; if (self.lost) self.lost(); });
    this.par = gl.getExtension("KHR_parallel_shader_compile"); this.P = {};
    Object.keys(SRC).forEach(function (k) {
      var p = gl.createProgram(), s = SRC[k].map(function (src, q) { var h = gl.createShader(q ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, src); gl.compileShader(h); gl.attachShader(p, h); return h; });
      gl.linkProgram(p); self.P[k] = { p: p, s: s, u: null };
    });
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
    this.dyn = { dots: this.vao([[0, 3], [1, 2], [2, 4]], new Float32Array(9 * 1400), true), lines: this.vao([[0, 3], [1, 3], [2, 1], [3, 4]], new Float32Array(11 * 900), true, 1) };
    this.dn = this.ln = 0;
  }
  /* 1: every program is there. 0: still compiling. -1: one failed */
  Stage.prototype.ready = function () {
    var gl = this.gl, k, p, n, i, a; if (this.dead || this.gone) return -1; if (this.ok) return 1;
    if (this.par) for (k in this.P) if (!gl.getProgramParameter(this.P[k].p, this.par.COMPLETION_STATUS_KHR)) return 0;
    for (k in this.P) {
      p = this.P[k]; if (!gl.getProgramParameter(p.p, gl.LINK_STATUS)) { if (W.console && console.warn) console.warn("[3d] " + k, gl.getProgramInfoLog(p.p), p.s.map(function (s) { return gl.getShaderInfoLog(s); }).join("")); this.dead = true; return -1; }
      p.u = {}; n = gl.getProgramParameter(p.p, gl.ACTIVE_UNIFORMS); for (i = 0; i < n; i++) { a = gl.getActiveUniform(p.p, i).name.replace("[0]", ""); p.u[a] = gl.getUniformLocation(p.p, a); }
      p.s.forEach(function (s) { gl.deleteShader(s); });
    }
    return (this.ok = 1);
  };
  /* a buffer and how it is read: spec [[place, floats], ...] packed one after the other */
  Stage.prototype.vao = function (spec, data, dyn, inst) {
    var gl = this.gl, v = gl.createVertexArray(), b = gl.createBuffer(), n = spec.reduce(function (m, s) { return m + s[1]; }, 0), at = 0;
    gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    spec.forEach(function (s) { gl.enableVertexAttribArray(s[0]); gl.vertexAttribPointer(s[0], s[1], gl.FLOAT, false, n * 4, at * 4); if (inst) gl.vertexAttribDivisor(s[0], 1); at += s[1]; });
    gl.bindVertexArray(null); var o = { v: v, b: b, n: data.length / n, f: n, a: dyn ? data : null }; this.bufs.push(o); return o;
  };
  Stage.prototype.drop = function (o) { if (!o || this.dead) return; this.gl.deleteBuffer(o.b); this.gl.deleteVertexArray(o.v); this.bufs = this.bufs.filter(function (q) { return q !== o; }); };
  Stage.prototype.size = function (w, h, d) {
    var c = this.c, W2 = Math.round(w * d), H2 = Math.round(h * d); this.w = w; this.h = h; this.d = d;
    if (c.width !== W2 || c.height !== H2) { c.width = W2; c.height = H2; } c.style.width = w + "px"; c.style.height = h + "px"; this.gl.viewport(0, 0, W2, H2);
  };
  Stage.prototype.use = function (k) { var gl = this.gl, p = this.P[k], u = p.u; gl.useProgram(p.p); if (u.uS) gl.uniform4f(u.uS, this.w, this.h, this.d, this.t % 3600); if (u.uC) gl.uniform3f(u.uC, this.C[0], this.C[1], this.C[2]); if (u.uE) gl.uniform2f(u.uE, this.E[0], this.E[1]); if (u.uQ) gl.uniform4fv(u.uQ, this.Q); return u; };
  Stage.prototype.begin = function (col, a) { var gl = this.gl, c = rgba(col); gl.clearColor(c[0] * a, c[1] * a, c[2] * a, a); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.dn = this.ln = 0; };
  Stage.prototype.points = function (o, n) { var gl = this.gl; gl.bindVertexArray(o.v); gl.drawArrays(gl.POINTS, 0, n === undefined ? o.n : n); };
  Stage.prototype.segs = function (o, n) { var gl = this.gl; gl.bindVertexArray(o.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n === undefined ? o.n : n); };
  /* by hand: dot(kind 0 a disc, 1 the halftone light of a bulb, 2 a star), seg, bulb; flush() draws them, lines first */
  Stage.prototype.dot = function (x, y, z, r, col, al, kind) { var a = this.dyn.dots.a, k = this.dn * 9, c; if (k + 9 > a.length || !(al > 0.01) || !(r > 0)) return; c = rgba(col); a[k] = x; a[k + 1] = y; a[k + 2] = z; a[k + 3] = r; a[k + 4] = kind || 0; a[k + 5] = c[0]; a[k + 6] = c[1]; a[k + 7] = c[2]; a[k + 8] = al > 1 ? 1 : al; this.dn++; };
  Stage.prototype.seg = function (ax, ay, az, bx, by, bz, w, col, al) { var a = this.dyn.lines.a, k = this.ln * 11, c; if (k + 11 > a.length || !(al > 0.01)) return; c = rgba(col); a[k] = ax; a[k + 1] = ay; a[k + 2] = az; a[k + 3] = bx; a[k + 4] = by; a[k + 5] = bz; a[k + 6] = w; a[k + 7] = c[0]; a[k + 8] = c[1]; a[k + 9] = c[2]; a[k + 10] = al; this.ln++; };
  Stage.prototype.bulb = function (x, y, z, r, col, lv, al) { al = al === undefined ? 1 : al; if (lv > 1.02) this.dot(x, y, z, r, col, Math.min(1, (lv - 1) * 2.4) * al, 1); this.dot(x, y, z, r * (lv > 1.02 ? 1 + Math.min(0.2, (lv - 1) * 0.3) : 1), lv >= 0.97 ? col : mix(NAVY, col, 0.26 + 0.74 * clamp(lv)), al); };
  Stage.prototype.ring = function (x, y, z, k, R, n, r, col) { if (k <= 0 || k >= 1) return; for (var i = 0; i < n; i++) { var a = i / n * TAU, q = R * outC(k); this.dot(x + Math.cos(a) * q, y + Math.sin(a) * q, z, r * (1 - k), col, 1); } };
  Stage.prototype.flush = function () {
    var gl = this.gl, L = this.dyn.lines, P = this.dyn.dots, u;
    if (this.ln) { gl.bindBuffer(gl.ARRAY_BUFFER, L.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, L.a, 0, this.ln * 11); u = this.use("lines"); gl.uniform1f(u.uQk, 0); this.segs(L, this.ln); }
    if (this.dn) { gl.bindBuffer(gl.ARRAY_BUFFER, P.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, P.a, 0, this.dn * 9); this.use("dots"); this.points(P, this.dn); }
    this.dn = this.ln = 0;
  };
  /* cut what is drawn to the shape of the new world. e: { x, y, r, ky } or { poly }, band and pitch of the halftone; hole: the shape is what goes */
  Stage.prototype.cut = function (e, tint, hole) {
    var gl = this.gl, u = this.use("edge"), q; gl.bindVertexArray(null); gl.uniform4f(u.uX, e.x || 0, e.y || 0, e.r || 0, e.ky || 1); gl.uniform2f(u.uY, e.band, e.pitch); gl.uniform1i(u.uN, e.poly ? 10 : 0); if (e.poly) { q = new Float32Array(20); e.poly.forEach(function (p, i) { q[i * 2] = p[0]; q[i * 2 + 1] = p[1]; }); gl.uniform2fv(u.uH, q); }
    gl.uniform4f(u.uJ, hole ? 1 : 0, 0, 0, 0); gl.blendFunc(gl.ZERO, gl.SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (tint) { var c = rgba(tint); gl.uniform4f(u.uJ, 0, 1, 0, 0); gl.uniform3f(u.uB, c[0], c[1], c[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  };
  /* everything it held goes back: buffers, programs, the context itself */
  Stage.prototype.free = function () {
    var gl = this.gl, c = this.c, k; if (c.parentNode) c.parentNode.removeChild(c);
    if (!gl || this.freed) return; this.freed = true; if (this._l) { live--; c.removeEventListener("webglcontextlost", this._l); } this.dead = true;
    if (!this.gone) { this.bufs.forEach(function (o) { gl.deleteBuffer(o.b); gl.deleteVertexArray(o.v); }); for (k in this.P || {}) gl.deleteProgram(this.P[k].p); }
    this.bufs = []; k = gl.getExtension("WEBGL_lose_context"); if (k && !this.gone) k.loseContext(); c.width = c.height = 1;
  };

  /* ── the snow ── lay: { vw, vh (the canvas), ph (a phone), F (the eye's distance) }. Units: css px of the page's plane */
  function Field(st) { this.st = st; this.key = ""; this.air = null; this.pul = []; this.lamp = [[0, 0, 1, 0], [0, 0, 1, 0]]; this.front = 0; this.lit = 0; this.grow = 1; this.half = 1; }
  Field.prototype.lay = function (o) {
    var st = this.st, ph = o.ph, F = o.F, q = this.k = ph ? 0.46 : 0.82, key = [o.vw, ph, Math.round(F)].join(":"), i, j, z, x, hw, px = ph ? 12 : 20, pz = ph ? 19 : 31, A = [], B = [], n, L = [];
    this.o = o; this.zf = -3.1 * F; this.zn = 0.8 * F; this.d0 = 0; this.d0 = this.drift(0, 0); if (key === this.key) return; this.key = key; st.drop(this.g); st.drop(this.l); st.drop(this.air);
    /* each row is as wide as the eye sees at its depth (and a little more, for when it moves). Every other point first: half
       of them is still an even field */
    for (z = this.zf, j = 0; z < this.zn; z += pz, j++) { hw = (o.vw * 0.5 + 60) * (F - z) / F + F * 0.32; n = Math.ceil(hw / px); for (i = -n; i <= n; i++) { x = (i + (j & 1) * 0.5) * px; var h = hash(i + 900, j, 5), X = x + (o.vw * 0.5 - o.tx); if ((i & 1) === ((j >> 1) & 1)) A.push(X + (h - 0.5) * px * 0.2, z, h); else B.push(X + (h - 0.5) * px * 0.2, z, h); } }
    this.n1 = A.length / 3; this.g = st.vao([[0, 3]], new Float32Array(A.concat(B)));
    var c = rgb(BLUE); for (i = 0; i < 24; i++) { z = this.zf * Math.pow(1 - i / 24, 1.6) - 0.02 * F; L.push(-F * 6, 0, z, F * 7, 0, z, ph ? 1 : 1.5, c[0], c[1], c[2], 0.6); }
    this.l = st.vao([[0, 3], [1, 3], [2, 1], [3, 4]], new Float32Array(L), false, 1); this.la = new Float32Array(L);
    n = ph ? 300 : 620; A = []; for (i = 0; i < n; i++) for (j = 1; j < 5; j++) A.push(hash(i, j, 1)); this.air = st.vao([[0, 4]], new Float32Array(A));
  };
  Field.prototype.drift = function (x, z) { var q = this.k; x /= q; z /= q; return ((Math.sin(x / 640 + z / 900) * 0.5 + 0.5) * 74 + (Math.sin(x / 210 - z / 260 + 1) * 0.5 + 0.5) * 26 + (Math.sin(z / 480 + 2) * 0.5 + 0.5) * 46) * q * 1.5 - (this.d0 || 0); };
  /* a ring of light that runs over the snow from a place on it */
  Field.prototype.pulse = function (x, z, s) { this.pul.unshift([x, z, this.st.t, s]); this.pul.length = Math.min(6, this.pul.length); };
  /* where on the snow the eye meets a point of the screen: [x, z], or null above the horizon */
  Field.prototype.at = function (sx, sy, gy) { var C = this.st.C, m = (sy - C[1]) / (gy - C[1]); if (!(m > 0.24)) return null; return [C[0] + (sx - C[0]) / m, C[2] - C[2] / m]; };
  Field.prototype.far = function (n, col) { var st = this.st, gl = st.gl, u = st.use("snow"), c = rgba(col), F = st.C[2]; gl.uniform4f(u.uW, st.w * 0.62, st.h * 1.2, -5 * F, 1); gl.uniform4f(u.uV, 0.4 * F, 0, 0, this.o.ph ? 2 : 2.6); gl.uniform4f(u.uK, c[0], c[1], c[2], 0.75); gl.uniform1f(u.uF, this.fly || 0); st.points(this.air, n); };
  Field.prototype.ground = function (gy, col, light) {
    var st = this.st, gl = st.gl, o = this.o, q = this.k, u, a = rgba(col), b = rgba(light), i, p = new Float32Array(24), m = new Float32Array(8), t = st.t;
    if (this.grow > 0.02) { gl.bindBuffer(gl.ARRAY_BUFFER, this.l.b); for (i = 0; i < 24; i++) { this.la[i * 11 + 1] = this.la[i * 11 + 4] = gy + 5; this.la[i * 11 + 10] = 0.5 * smooth(this.grow * 2) * smooth((i + 0.6) / 8) * (1 - smooth((i - 14) / 9)); } gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.la); u = st.use("lines"); gl.uniform1f(u.uQk, 1); st.segs(this.l); }
    u = st.use("ground"); this.pul.forEach(function (r, k) { p[k * 4] = r[0]; p[k * 4 + 1] = r[1]; p[k * 4 + 2] = t - r[2]; p[k * 4 + 3] = t - r[2] < 2.6 ? r[3] : 0; }); this.lamp.forEach(function (r, k) { m.set(r, k * 4); });
    gl.uniform4f(u.uD, q, 1.5, this.d0, 0); gl.uniform4f(u.uT, o.tx, gy, this.grow, (o.ph ? 1.75 : 2.65) * (this.half < 1 ? 1.25 : 1)); gl.uniform4f(u.uL, this.front, this.lit, (o.ph ? 300 : 640), 0); gl.uniform4f(u.uZ, this.zf, this.zn, o.ph ? 330 : 620, o.ph ? 44 : 84);
    gl.uniform4fv(u.uP, p); gl.uniform4fv(u.uM, m); gl.uniform3f(u.uA, a[0], a[1], a[2]); gl.uniform3f(u.uB, b[0], b[1], b[2]); st.points(this.g, this.half < 1 ? this.n1 : undefined);
  };
  Field.prototype.fall = function (col, amt) { var st = this.st, gl = st.gl, u = st.use("snow"), c = rgba(col), F = st.C[2], ph = this.o.ph; gl.uniform4f(u.uW, st.w * 0.62, st.h * 1.25, -1.9 * F, 0); gl.uniform4f(u.uV, 0.74 * F, ph ? 52 : 74, ph ? -16 : -26, ph ? 1.7 : 2.1); gl.uniform4f(u.uK, c[0], c[1], c[2], amt); gl.uniform1f(u.uF, 0); st.points(this.air, Math.round(this.air.n * 0.8 * this.half)); };

  /* ── drawings of light in space: polylines in their own units, bulbs riding them (the reindeer's gait is mods.js') ──
     place(x, y, dz) -> a point of the scene; parts of the far side sit a little behind */
  function rot(pl, cx, cy, a) { var o = [], cs = Math.cos(a), sn = Math.sin(a), q, dx, dy; for (q = 0; q < pl.length; q += 2) { dx = pl[q] - cx; dy = pl[q + 1] - cy; o.push(cx + dx * cs - dy * sn, cy + dx * sn + dy * cs); } return o; }
  function leg(jx, jy, ls, as) { var o = [jx, jy], a = 0, q; for (q = 0; q < ls.length; q++) { a += as[q]; jx += Math.sin(a) * ls[q]; jy += Math.cos(a) * ls[q]; o.push(jx, jy); } o.push(jx + 2.5, jy); return o; }
  function sculpt(st, place, pl, col, al, sp, r, seed, dz) {
    var q, i, p, w = null, n, len, cnt = 0, wc = mix(NAVY, typeof col === "string" ? col : CREAM, 0.6 * al), tk = Math.floor(st.t * 9);
    for (q = 0; q < pl.length; q += 2) { p = place(pl[q], pl[q + 1], dz); if (w) st.seg(w[0], w[1], w[2], p[0], p[1], p[2], r * 0.45, wc, 1); w = p; }
    for (q = 0; q + 3 < pl.length; q += 2) { len = Math.sqrt((pl[q + 2] - pl[q]) * (pl[q + 2] - pl[q]) + (pl[q + 3] - pl[q + 1]) * (pl[q + 3] - pl[q + 1])); n = Math.max(1, Math.round(len / sp)); for (i = 0; i < n + (q + 4 >= pl.length ? 1 : 0); i++) { p = place(lerp(pl[q], pl[q + 2], i / n), lerp(pl[q + 1], pl[q + 3], i / n), dz); cnt++; st.bulb(p[0], p[1], p[2], r, col, al < 1 ? 0.75 : (cnt + seed + tk) % 9 === 0 ? 1.35 : 1); } }
  }
  function deer(st, place, DR, p, r, seed) {
    var LG = [[1, 1, 0.52], [1, 0, 0.42], [0, 1, 0.1], [0, 0, 0]], bob = -5 * Math.sin(TAU * p + 0.6), pitch = 0.09 * Math.cos(TAU * p + 0.2), legs = LG.map(function (l) { var s = TAU * (p - l[2]), fl = Math.max(0, Math.cos(s)), sw = Math.sin(s) * (l[0] ? 0.72 : 0.62); return [l[1], l[0] ? leg(l[1] ? 19 : 23, 2, [18, 21], [sw + 0.08, -1.5 * Math.pow(fl, 1.3)]) : leg(l[1] ? -29 : -25, 0, [15, 16, 13], [0.36 + sw, -0.78 - 0.8 * fl, 0.42 + 0.2 * fl])]; });
    var hd = -0.13 * Math.sin(TAU * p + 1.4), nk = hd < 0 ? hd * 0.6 : 1.55 * hd, hr = hd < 0 ? hd : 1.25 * hd, HD = function (pl) { return rot(rot(pl, 38, -42, hr - nk), 26, -16, nk); }, ps = [];
    legs.forEach(function (l) { if (l[0]) ps.push([l[1], 0.5, -9]); }); DR.ant.forEach(function (a) { ps.push([HD(a.map(function (v, q) { return v + (q & 1 ? 1 : -4); })), 0.5, -8]); });
    ps.push([DR.body, 1, 0], [DR.tail, 1, 0], [rot(DR.neck[0], 26, -16, nk), 1, 0], [[DR.neck[1][0], DR.neck[1][1]].concat(rot([DR.neck[1][2], DR.neck[1][3]], 26, -16, nk)), 1, 0], [HD(DR.head), 1, 0], [HD(DR.ear), 1, 0]); DR.ant.forEach(function (a) { ps.push([HD(a), 1, 4]); }); legs.forEach(function (l) { if (!l[0]) ps.push([l[1], 1, 6]); });
    ps.forEach(function (q, n) { sculpt(st, function (x, y, d) { return place(x, y + bob, d); }, rot(q[0], 0, 0, pitch), CREAM, q[1], 8.4, r * (q[1] < 1 ? 0.85 : 1), seed + n * 5, q[2]); });
  }
  /* a smooth way through points in space, and a place on it by its length */
  function Way(P) {
    var o = [], i, k, d, u, a, L = [0]; for (i = 0; i < P.length - 1; i++) { a = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]; for (k = 0; k < 20; k++) { u = k / 20; o.push([0, 1, 2].map(function (q) { d = a.map(function (v) { return v[q]; }); return 0.5 * (2 * d[1] + (d[2] - d[0]) * u + (2 * d[0] - 5 * d[1] + 4 * d[2] - d[3]) * u * u + (3 * d[1] - d[0] - 3 * d[2] + d[3]) * u * u * u); })); } } o.push(P[P.length - 1]);
    for (i = 1; i < o.length; i++) L.push(L[i - 1] + Math.sqrt(Math.pow(o[i][0] - o[i - 1][0], 2) + Math.pow(o[i][1] - o[i - 1][1], 2) + Math.pow(o[i][2] - o[i - 1][2], 2)));
    this.p = o; this.l = L; this.L = L[L.length - 1]; this.st = P.map(function (v, q) { return L[Math.min(q * 20, L.length - 1)]; });
  }
  Way.prototype.at = function (s) { var lo = 0, hi = this.l.length - 1, m, f, a, b; if (s <= 0) hi = 1; else if (s >= this.L) lo = hi - 1; else while (hi - lo > 1) { m = (lo + hi) >> 1; if (this.l[m] < s) lo = m; else hi = m; } a = this.p[lo]; b = this.p[hi]; f = (s - this.l[lo]) / ((this.l[hi] - this.l[lo]) || 1); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
  /* a drawing carried along a way: it faces where it goes, and stays upright */
  Way.prototype.ride = function (s, sc, dy) {
    var o = this.at(s), a = this.at(s - 26 * sc), b = this.at(s + 26 * sc), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) || 1, u, n; d = [d[0] / l, d[1] / l, d[2] / l];
    u = [-d[1] * d[0], 1 - d[1] * d[1], -d[1] * d[2]]; l = Math.sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]) || 1; u = [u[0] / l, u[1] / l, u[2] / l]; n = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    return function (x, y, z) { y += dy || 0; return [o[0] + (d[0] * x + u[0] * y + n[0] * z) * sc, o[1] + (d[1] * x + u[1] * y + n[1] * z) * sc, o[2] + (d[2] * x + u[2] * y + n[2] * z) * sc]; };
  };

  var S3 = W.__czScene = { Stage: Stage, Field: Field, Way: Way, deer: deer, sculpt: sculpt, u: { clamp: clamp, lerp: lerp, smooth: smooth, outC: outC, hash: hash, spring: spring, knock: knock, rgb: rgb, mix: mix, TAU: TAU, NAVY: NAVY, CREAM: CREAM, YEL: YEL, BLUE: BLUE, GSEQ: GSEQ }, live: function () { return live; } };
})();
