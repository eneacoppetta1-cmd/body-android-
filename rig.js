/* BODY — motore 3D: carica il modello GLB reale, lo articola (scheletro a giunti + IK a due ossa) e lo disegna con WebGL. Nessuna libreria esterna. */
(function () {
  'use strict';
  // ---------- algebra ----------
  var add = function (a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; };
  var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
  var mul = function (a, s) { return [a[0] * s, a[1] * s, a[2] * s]; };
  var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  var cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
  var len = function (a) { return Math.sqrt(dot(a, a)); };
  var norm = function (a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  var rx = function (a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  var ry = function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  var rz = function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  var mm = function (A, B) {
    var o = new Array(9);
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
    return o;
  };
  var mv = function (R, v) { return [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]]; };
  var fromBasis = function (x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  function m4(R, t, s) {
    s = s || [1, 1, 1];
    return new Float32Array([R[0] * s[0], R[3] * s[0], R[6] * s[0], 0, R[1] * s[1], R[4] * s[1], R[7] * s[1], 0, R[2] * s[2], R[5] * s[2], R[8] * s[2], 0, t[0], t[1], t[2], 1]);
  }
  function persp(fovy, asp, n, f) {
    var t = 1 / Math.tan(fovy / 2), o = new Float32Array(16);
    o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o;
  }
  function lookAt(e, c, up) {
    var z = norm(sub(e, c)), x = norm(cross(up, z)), y = cross(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
  }
  function m4mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; }
    return o;
  }

  // ---------- costanti dello scheletro (misurate sul modello, z in alto, davanti = -y) ----------
  var K = { HIPX: 0.115, LEG_A: 0.32, LEG_B: 0.40, ARM_A: 0.315, ARM_B: 0.335, SHX: 0.39, SPINE: 0.16, SH_UP: 0.44, NECK_UP: 0.50, HIP_Z: 0.87, ANKLE_Z: 0.15 };
  // gruppi: parti del GLB e perno a riposo (z già traslata di -0.01 perché la suola tocchi z=0)
  var GROUPS = {
    pelvis: { parts: ['pants_hips', 'waistband', 'left_pocket', 'right_pocket'], pivot: [0, 0, 0.87] },
    torso: { parts: ['black_tshirt_torso', 'shirt_shoulder_bar'], pivot: [0, 0, 1.03] },
    head: { parts: ['neck', 'head_blank_face', 'hair_cap', 'hair_fringe', 'hair_side_left', 'hair_side_right', 'hair_back', 'hair_back_left_lock', 'hair_back_right_lock'], pivot: [0, 0, 1.53] },
    upL: { parts: ['left_shoulder', 'left_upper_arm'], pivot: [-0.39, 0, 1.47] },
    loL: { parts: ['left_elbow', 'left_forearm', 'left_hand'], pivot: [-0.39, 0, 1.155] },
    upR: { parts: ['right_shoulder', 'right_upper_arm'], pivot: [0.39, 0, 1.47] },
    loR: { parts: ['right_elbow', 'right_forearm', 'right_hand'], pivot: [0.39, 0, 1.155] },
    thL: { parts: ['left_thigh'], pivot: [-0.115, 0, 0.87] },
    shL: { parts: ['left_shin'], pivot: [-0.115, 0, 0.55] },
    ftL: { parts: ['shoe_left'], pivot: [-0.115, 0, 0.15] },
    thR: { parts: ['right_thigh'], pivot: [0.115, 0, 0.87] },
    shR: { parts: ['right_shin'], pivot: [0.115, 0, 0.55] },
    ftR: { parts: ['shoe_right'], pivot: [0.115, 0, 0.15] }
  };

  // ---------- GLB ----------
  function parseGLB(buf) {
    var dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('GLB non valido');
    var jl = dv.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl)));
    var bo = 20 + jl + 8; // inizio BIN
    var bin = buf.slice(bo);
    function acc(i) {
      var a = json.accessors[i], bv = json.bufferViews[a.bufferView], off = (bv.byteOffset || 0) + (a.byteOffset || 0);
      var n = a.count;
      if (a.componentType === 5126) return new Float32Array(bin, off, n * (a.type === 'VEC3' ? 3 : 1));
      if (a.componentType === 5121) return new Uint8Array(bin, off, n * 4);
      if (a.componentType === 5125) return new Uint32Array(bin, off, n);
      throw new Error('accessor non supportato');
    }
    var parts = {};
    json.nodes.forEach(function (nd) {
      if (nd.mesh === undefined) return;
      var pr = json.meshes[nd.mesh].primitives[0];
      var pos = acc(pr.attributes.POSITION), col = acc(pr.attributes.COLOR_0), idx = acc(pr.indices);
      parts[nd.name] = { pos: Array.prototype.slice.call(pos), col: Array.prototype.slice.call(col), idx: Array.prototype.slice.call(idx) };
    });
    return parts;
  }
  function b64ToBuf(b64) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; }

  // ---------- IK a due ossa ----------
  function ik2(P, T, pole, a, b) {
    var d = sub(T, P), D = len(d) || 1e-6, u = mul(d, 1 / D);
    var Dc = Math.min(Math.max(D, Math.abs(a - b) + 0.02), a + b - 0.0008);
    var x = (a * a - b * b + Dc * Dc) / (2 * Dc), h = Math.sqrt(Math.max(0, a * a - x * x));
    var pp = sub(pole, mul(u, dot(pole, u)));
    if (len(pp) < 1e-4) pp = [0, -1, 0];
    pp = norm(pp);
    var Kn = add(add(P, mul(u, x)), mul(pp, h)), E = add(P, mul(u, Dc));
    return { K: Kn, E: E, reach: D <= a + b };
  }
  function boneR(dir) { // asse "giù" locale -> dir; x locale il più vicino possibile a +X mondo
    var z = mul(dir, -1), X = [1, 0, 0], x = sub(X, mul(dir, dot(X, dir)));
    if (len(x) < 1e-3) { var Y = [0, 1, 0]; x = sub(Y, mul(dir, dot(Y, dir))); }
    x = norm(x); var y = cross(z, x);
    return fromBasis(x, y, z);
  }

  // ---------- risoluzione della posa ----------
  function limbFKArm(Rt, S, side, f, ab, e) {
    var Ru = mm(Rt, mm(ry(-side * (ab || 0)), rx(-(f || 0))));
    var E = add(S, mv(Ru, [0, 0, -K.ARM_A])), Rl = mm(Ru, rx(-(e || 0)));
    return { Ru: Ru, E: E, Rl: Rl, H: add(E, mv(Rl, [0, 0, -K.ARM_B])) };
  }
  function solve(P) {
    var J = {}, warn = [];
    var Rp = mm(rx(P.pel || 0), ry(P.roll || 0)), Rt = mm(rx(P.tor || 0), ry(P.troll || 0)), Rh = mm(rx(P.head || 0), ry(P.hroll || 0));
    var p = P.p;
    J.pelvis = { R: Rp, t: p };
    var sp = add(p, mv(Rp, [0, 0, K.SPINE]));
    J.torso = { R: Rt, t: sp };
    var neck = add(sp, mv(Rt, [0, 0, K.NECK_UP]));
    J.head = { R: Rh, t: neck };
    var info = { sp: sp, neck: neck, Rp: Rp, Rt: Rt };
    [['L', -1], ['R', 1]].forEach(function (sd) {
      var n = sd[0], side = sd[1];
      // braccio
      var S = add(sp, mv(Rt, [side * K.SHX, 0, K.SH_UP])), A = P['arm' + n] || { f: 0 };
      info['S' + n] = S;
      if (A.ik) {
        var r = ik2(S, A.ik, A.pole || [0, 1, -0.3], K.ARM_A, K.ARM_B);
        J['up' + n] = { R: boneR(norm(sub(r.K, S))), t: S };
        J['lo' + n] = { R: boneR(norm(sub(r.E, r.K))), t: r.K };
        info['E' + n] = r.K; info['H' + n] = r.E;
        if (!r.reach) warn.push('arm' + n);
      } else {
        var f = limbFKArm(Rt, S, side, A.f, A.ab, A.e);
        J['up' + n] = { R: f.Ru, t: S }; J['lo' + n] = { R: f.Rl, t: f.E };
        info['E' + n] = f.E; info['H' + n] = f.H;
      }
      // gamba
      var Hp = add(p, mv(Rp, [side * K.HIPX, 0, 0])), L = P['leg' + n] || { f: 0 };
      info['Hp' + n] = Hp;
      if (L.ik) {
        var q = ik2(Hp, L.ik, L.pole || [0, -1, 0], K.LEG_A, K.LEG_B);
        J['th' + n] = { R: boneR(norm(sub(q.K, Hp))), t: Hp };
        J['sh' + n] = { R: boneR(norm(sub(q.E, q.K))), t: q.K };
        J['ft' + n] = { R: mm(rz(L.yaw || 0), rx(L.pitch || 0)), t: q.E };
        info['Kn' + n] = q.K; info['An' + n] = q.E;
        if (!q.reach) warn.push('leg' + n);
      } else {
        var Ru = mm(Rp, mm(ry(-side * (L.ab || 0)), rx(-(L.f || 0))));
        var Kn = add(Hp, mv(Ru, [0, 0, -K.LEG_A])), Rl = mm(Ru, rx(L.k || 0));
        var An = add(Kn, mv(Rl, [0, 0, -K.LEG_B]));
        J['th' + n] = { R: Ru, t: Hp }; J['sh' + n] = { R: Rl, t: Kn };
        J['ft' + n] = { R: mm(Rl, rx(L.pitch || 0)), t: An };
        info['Kn' + n] = Kn; info['An' + n] = An;
      }
    });
    J._info = info; J._warn = warn;
    return J;
  }

  // ---------- renderer ----------
  var VS = 'attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 M;uniform mat4 VP;uniform float uflat;varying vec3 vc;varying float vl;' +
    'void main(){vec4 w=M*vec4(p,1.0);vec3 nn=normalize(mat3(M)*n);float d=max(dot(nn,normalize(vec3(0.45,-0.55,0.72))),0.0);float hm=0.5+0.5*nn.z;vl=0.40+0.40*d+0.20*hm;vc=c;' +
    'if(uflat>0.5){w.x+=w.z*0.20;w.y+=w.z*0.12;w.z=0.004;}gl_Position=VP*w;}';
  var FS = 'precision mediump float;varying vec3 vc;varying float vl;uniform vec4 over;void main(){if(over.a>0.5){gl_FragColor=vec4(over.rgb,1.0);}else{gl_FragColor=vec4(vc*vl,1.0);}}';

  function Rig(canvas) {
    this.cv = canvas;
    var gl = this.gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }) || canvas.getContext('experimental-webgl');
    if (!gl) throw new Error('WebGL non disponibile');
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var pr = this.pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    this.loc = { p: gl.getAttribLocation(pr, 'p'), n: gl.getAttribLocation(pr, 'n'), c: gl.getAttribLocation(pr, 'c'), M: gl.getUniformLocation(pr, 'M'), VP: gl.getUniformLocation(pr, 'VP'), flat: gl.getUniformLocation(pr, "uflat"), over: gl.getUniformLocation(pr, 'over') };
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    this.az = Math.PI; this.el = 0.12; this.taz = this.az; this.tel = this.el; this.dist = 4.2; this.tgt = [0, 0, 0.95]; this.ttgt = [0, 0, 0.95]; this.tdist = 4.2;
    this.playing = true; this.t = 0; this.anim = null; this.running = false; this.dark = false;
    this.groups = {}; this.ready = false;
    var self = this, drag = false, lx = 0, ly = 0;
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', function (e) { drag = true; lx = e.clientX; ly = e.clientY; try { canvas.setPointerCapture(e.pointerId); } catch (x) { } });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      self.az -= dx * 0.012; self.taz = self.az; self.el = Math.max(-0.1, Math.min(1.4, self.el + dy * 0.006)); self.tel = self.el;
    });
    var up = function () { drag = false; };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  }
  function mkBuf(gl, arr) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return b; }
  function boxTris(min, max, col, piv) {
    // 6 facce, 36 vertici interleaved p,n,c
    var out = [], x0 = min[0], y0 = min[1], z0 = min[2], x1 = max[0], y1 = max[1], z1 = max[2];
    var faces = [
      [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]], [[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [-1, 0, 0]],
      [[x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [0, 1, 0]], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]],
      [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]], [[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0], [0, 0, -1]]
    ];
    faces.forEach(function (f) {
      var n = f[4];
      [0, 1, 2, 0, 2, 3].forEach(function (i) { var v = f[i]; out.push(v[0] - piv[0], v[1] - piv[1], v[2] - piv[2], n[0], n[1], n[2], col[0], col[1], col[2]); });
    });
    return out;
  }
  Rig.prototype.load = function (b64) {
    var gl = this.gl, parts = parseGLB(b64ToBuf(b64)), self = this;
    Object.keys(GROUPS).forEach(function (g) {
      var G = GROUPS[g], arr = [];
      G.parts.forEach(function (nm) {
        var pt = parts[nm]; if (!pt) return;
        var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
        for (var i = 0; i < pt.pos.length; i += 3) { for (var k = 0; k < 3; k++) { var v = pt.pos[i + k] - (k === 2 ? 0.01 : 0); if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; } }
        var c = [pt.col[0] / 255, pt.col[1] / 255, pt.col[2] / 255];
        arr = arr.concat(boxTris(mn, mx, c, G.pivot));
      });
      self.groups[g] = { buf: mkBuf(gl, arr), n: arr.length / 9 };
    });
    // cubo unitario (oggetti di scena)
    var cube = boxTris([-0.5, -0.5, -0.5], [0.5, 0.5, 0.5], [1, 1, 1], [0, 0, 0]);
    this.cube = { buf: mkBuf(gl, cube), n: 36 };
    // pavimento
    var disc = [], N = 72;
    for (var i = 0; i < N; i++) {
      var a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2;
      disc.push(0, 0, 0, 0, 0, 1, 1, 1, 1, Math.cos(a0), Math.sin(a0), 0, 0, 0, 1, 1, 1, 1, Math.cos(a1), Math.sin(a1), 0, 0, 0, 1, 1, 1, 1);
    }
    this.disc = { buf: mkBuf(gl, disc), n: N * 3 };
    this.ready = true;
  };
  Rig.prototype.draw = function (buf, n, M, over, flat) {
    var gl = this.gl, L = this.loc;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(L.p); gl.vertexAttribPointer(L.p, 3, gl.FLOAT, false, 36, 0);
    gl.enableVertexAttribArray(L.n); gl.vertexAttribPointer(L.n, 3, gl.FLOAT, false, 36, 12);
    gl.enableVertexAttribArray(L.c); gl.vertexAttribPointer(L.c, 3, gl.FLOAT, false, 36, 24);
    gl.uniformMatrix4fv(L.M, false, M); gl.uniform1f(L.flat, flat ? 1 : 0);
    gl.uniform4f(L.over, over ? over[0] : 0, over ? over[1] : 0, over ? over[2] : 0, over ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, n);
  };
  Rig.prototype.setSize = function () {
    var cv = this.cv, w = cv.clientWidth || 348, h = cv.clientHeight || 250, d = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    this.gl.viewport(0, 0, cv.width, cv.height);
  };
  Rig.prototype.setAnim = function (anim, reset) {
    this.anim = anim; if (reset !== false) this.t = 0;
    var c = anim.cam || {};
    this.ttgt = c.t || [0, 0, 0.95]; this.tdist = c.d || 4.2;
  };
  Rig.prototype.setView = function (v) {
    var c = (this.anim && this.anim.cam) || {};
    if (v === 'lat') { this.taz = (c.az !== undefined ? c.az : Math.PI); this.tel = 0.12; }
    if (v === 'fro') { this.taz = (c.az !== undefined ? c.az : Math.PI) - Math.PI / 2; this.tel = 0.1; }
    if (v === 'top') { this.taz = (c.az !== undefined ? c.az : Math.PI); this.tel = 1.3; }
    // porta l'angolo target al più vicino (evita giri completi)
    var d = this.taz - this.az; d = Math.atan2(Math.sin(d), Math.cos(d)); this.taz = this.az + d;
  };
  Rig.prototype.poseAt = function (t) {
    var a = this.anim; if (!a) return null;
    var u = ((t / a.dur) % 1 + 1) % 1;
    return { P: a.pose(u), u: u };
  };
  Rig.prototype.frame = function (dt) {
    if (!this.ready || !this.anim) return;
    var gl = this.gl, self = this;
    if (this.playing) this.t += dt;
    this.setSize();
    // easing camera
    var k = 1 - Math.pow(0.0015, dt || 0.016);
    this.az += (this.taz - this.az) * k; this.el += (this.tel - this.el) * k; this.dist += (this.tdist - this.dist) * k;
    for (var i = 0; i < 3; i++) this.tgt[i] += (this.ttgt[i] - this.tgt[i]) * k;
    var ps = this.poseAt(this.t), P = ps.P, J = solve(P);
    this.lastWarn = J._warn; this.lastU = ps.u; this.lastInfo = J._info;
    var cv = this.cv, asp = cv.width / cv.height;
    var e = [this.tgt[0] + this.dist * Math.cos(this.el) * Math.cos(this.az), this.tgt[1] + this.dist * Math.cos(this.el) * Math.sin(this.az), this.tgt[2] + this.dist * Math.sin(this.el)];
    var VP = m4mul(persp(0.52, asp, 0.1, 40), lookAt(e, this.tgt, [0, 0, 1]));
    gl.uniformMatrix4fv(this.loc.VP, false, VP);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var floorC = this.dark ? [0.19, 0.19, 0.21] : [0.945, 0.945, 0.945], shC = this.dark ? [0.12, 0.12, 0.13] : [0.865, 0.865, 0.865];
    var I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    var fr = (a_r) => a_r; // placeholder
    var fc = (this.anim.cam && this.anim.cam.floor) || 1.6, fcx = (this.anim.cam && this.anim.cam.fx) || 0, fcy = (this.anim.cam && this.anim.cam.fy) || 0;
    this.draw(this.disc.buf, this.disc.n, m4(I3, [fcx, fcy, 0], [fc, fc, 1]), floorC, false);
    var props = P.props || [];
    // ombre
    Object.keys(this.groups).forEach(function (g) { var j = J[g]; if (!j) return; self.draw(self.groups[g].buf, self.groups[g].n, m4(j.R, j.t), shC, true); });
    props.forEach(function (o) { if (o.noShadow) return; self.draw(self.cube.buf, 36, m4(o.R || I3, o.c, o.s), shC, true); });
    // corpo
    Object.keys(this.groups).forEach(function (g) { var j = J[g]; if (!j) return; self.draw(self.groups[g].buf, self.groups[g].n, m4(j.R, j.t), null, false); });
    props.forEach(function (o) {
      var col = o.col || [0.62, 0.62, 0.64]; if (self.dark) col = col.map(function (x) { return x * 0.9; });
      self.draw(self.cube.buf, 36, m4(o.R || I3, o.c, o.s), col, false);
    });
  };
  Rig.prototype.start = function () {
    if (this.running) return; this.running = true; var self = this, last = performance.now();
    function loop(now) {
      if (!self.running) return;
      var dt = Math.min((now - last) / 1000, 0.1); last = now;
      try { self.frame(dt); } catch (e) { console.error('rig', e); self.running = false; return; }
      self.raf = requestAnimationFrame(loop);
    }
    this.raf = requestAnimationFrame(loop);
  };
  Rig.prototype.stop = function () { this.running = false; if (this.raf) cancelAnimationFrame(this.raf); };

  window.BodyRig = { Rig: Rig, K: K, math: { add: add, sub: sub, mul: mul, dot: dot, cross: cross, len: len, norm: norm, rx: rx, ry: ry, rz: rz, mm: mm, mv: mv }, solve: solve, ik2: ik2 };
})();
