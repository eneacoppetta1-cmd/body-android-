/* BODY — animazioni procedurali degli esercizi sul modello 3D (posa iniziale, traiettoria, posa finale, ritorno). */
(function () {
  'use strict';
  var R = window.BodyRig, K = R.K, M = R.math;
  var PI = Math.PI;
  var sm = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var vl = function (a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
  var deg = function (d) { return d * PI / 180; };
  // curva a tratti con easing smoothstep: pts=[[u,v],...]
  function curve(u, pts) {
    if (u <= pts[0][0]) return pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      if (u <= pts[i][0]) { var a = pts[i - 1], b = pts[i]; return lerp(a[1], b[1], sm((u - a[0]) / (b[0] - a[0] || 1))); }
    }
    return pts[pts.length - 1][1];
  }
  var HX = K.HIPX, LAT = [[-1, 0, 0], [1, 0, 0]];
  function body(p, pel, tor, head) { return { p: p, pel: pel, tor: tor, head: head }; }
  // posizione di un punto nel sistema del bacino / del busto
  function pf(P, loc) { return M.add(P.p, M.mv(M.rx(P.pel), loc)); }
  function tf(P, loc) { return M.add(pf(P, [0, 0, K.SPINE]), M.mv(M.rx(P.tor), loc)); }
  var standAnk = function (s) { return [s * HX, 0, K.ANKLE_Z]; };
  var KP = function (s) { return [s * 0.25, -1, 0]; };       // ginocchia in avanti, leggermente aperte
  var EP = function (s) { return [s * 0.55, 0.8, -0.3]; };   // gomiti indietro e in fuori
  function plantedLegs(P, ya) {
    P.legL = { ik: [-HX, ya || 0, K.ANKLE_Z], pole: KP(-1) }; P.legR = { ik: [HX, ya || 0, K.ANKLE_Z], pole: KP(1) };
  }
  // corpo allineato lungo una retta caviglie -> spalle (push-up / plank)
  function lineBody(A, alpha) {
    var v = [0, -Math.sin(alpha), Math.cos(alpha)];
    return { v: v, hip: M.add(A, M.mul(v, 0.718)), S: M.add(A, M.mul(v, 1.318)) };
  }
  var wallProp = function (x, y, z, sx, sy, sz) { return { c: [x, y, z], s: [sx, sy, sz], col: [0.88, 0.88, 0.89] }; };
  var chairProps = function (cx, cy) { // sedia stabile: seduta + 4 gambe
    var col = [0.55, 0.43, 0.32], out = [{ c: [cx, cy, 0.44], s: [0.62, 0.46, 0.05], col: col }];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { out.push({ c: [cx + q[0] * 0.27, cy + q[1] * 0.19, 0.21], s: [0.05, 0.05, 0.42], col: [0.45, 0.35, 0.27] }); });
    return out;
  };

  var A = {};
  function def(id, o) { o.id = id; A[id] = o; }

  // ---------- SQUAT ----------
  function squatPose(u, T) {
    var d = curve(u, T);
    var P = body([0, 0.26 * d, 0.87 - 0.335 * d], 0.45 * d, 0.62 * d, 0.22 * d);
    plantedLegs(P, 0);
    P.armL = { f: 1.45 * d, ab: 0.08 }; P.armR = { f: 1.45 * d, ab: 0.08 };
    return P;
  }
  var squatCam = { t: [0, 0.1, 0.9], d: 4.4, floor: 1.4 };
  def('squat', { dur: 3.6, cam: squatCam, phases: [[0.45, 'Scendi'], [0.55, 'Fermo in basso'], [0.95, 'Risali'], [1, 'Posizione alta']],
    pose: function (u) { return squatPose(u, [[0, 0], [0.45, 1], [0.55, 1], [0.95, 0], [1, 0]]); } });
  def('squat_slow', { dur: 7, cam: squatCam, phases: [[0.43, 'Scendi lentamente'], [0.57, 'Pausa in basso'], [0.93, 'Risali'], [1, 'Posizione alta']],
    pose: function (u) { return squatPose(u, [[0, 0], [0.43, 1], [0.57, 1], [0.93, 0], [1, 0]]); } });

  // ---------- PUSH-UP AL MURO ----------
  def('wall_pushup', { dur: 3.6, cam: { t: [0, 0.3, 0.85], d: 4.8, floor: 1.7, fy: 0.3 }, phases: [[0.45, 'Avvicinati al muro'], [0.55, 'Fermo'], [0.95, 'Spingi'], [1, 'Braccia tese']],
    pose: function (u) {
      var d = curve(u, [[0, 0], [0.45, 1], [0.55, 1], [0.95, 0], [1, 0]]);
      var al = lerp(0.52, 0.90, d), A0 = [0, 0.95, K.ANKLE_Z], L = lineBody(A0, al);
      var P = body(L.hip, al, al, al * 0.85);
      P.legL = { ik: [-HX, 0.95, K.ANKLE_Z], pole: KP(-1) }; P.legR = { ik: [HX, 0.95, K.ANKLE_Z], pole: KP(1) };
      P.legL.pitch = 0; P.legR.pitch = 0;
      P.armL = { ik: [-0.33, -0.30, 1.30], pole: EP(-1) }; P.armR = { ik: [0.33, -0.30, 1.30], pole: EP(1) };
      P.props = [wallProp(0, -0.35, 1.1, 2.4, 0.08, 2.4)];
      return P;
    } });

  // ---------- PUSH-UP INCLINATI ----------
  def('incline_pushup', { dur: 3.8, cam: { t: [0, 0.35, 0.65], d: 4.6, floor: 1.7, fy: 0.3 }, phases: [[0.45, 'Scendi con il petto'], [0.55, 'Fermo in basso'], [0.95, 'Spingi'], [1, 'Braccia tese']],
    pose: function (u) {
      var d = curve(u, [[0, 0], [0.45, 1], [0.55, 1], [0.95, 0], [1, 0]]);
      var al = lerp(0.79, 1.08, d), ya = 0.885, L = lineBody([0, ya, K.ANKLE_Z], al);
      var P = body(L.hip, al, al, al * 0.8);
      P.legL = { ik: [-HX, ya, K.ANKLE_Z], pole: KP(-1) }; P.legR = { ik: [HX, ya, K.ANKLE_Z], pole: KP(1) };
      P.armL = { ik: [-0.30, -0.05, 0.46], pole: EP(-1) }; P.armR = { ik: [0.30, -0.05, 0.46], pole: EP(1) };
      P.props = chairProps(0, -0.05);
      return P;
    } });

  // ---------- PLANK ----------
  def('plank', { dur: 4, cam: { t: [0, 0.2, 0.4], d: 3.9, floor: 1.5, fy: 0.2 }, phases: [[1, 'Tieni la posizione']],
    pose: function (u) {
      var al = deg(84) + 0.012 * Math.sin(u * PI * 2), ya = 0.78, L = lineBody([0, ya, 0.25], al);
      var P = body(L.hip, al + 0.02, al, al - 0.1);
      P.legL = { ik: [-HX, ya, 0.25], pole: KP(-1), pitch: 1.2 }; P.legR = { ik: [HX, ya, 0.25], pole: KP(1), pitch: 1.2 };
      var ys = L.S[1], sz = L.S[2];
      P.armL = { ik: [-0.27, ys - 0.335, 0.065], pole: [0, 0.4, -1] }; P.armR = { ik: [0.27, ys - 0.335, 0.065], pole: [0, 0.4, -1] };
      return P;
    } });

  // ---------- GLUTE BRIDGE ----------
  function bridgePose(h, march) {
    var S0 = [0, 0.62, 0.14], dz = S0[2] - h, dy = Math.sqrt(Math.max(0.0001, 0.36 - dz * dz));
    var a = Math.atan2(-dy, dz);
    var P = body([0, S0[1] - dy, h], a + 0.18, a, -PI / 2 + 0.05);
    P.legL = { ik: [-HX, -0.42, K.ANKLE_Z], pole: [-0.1, -0.2, 1] }; P.legR = { ik: [HX, -0.42, K.ANKLE_Z], pole: [0.1, -0.2, 1] };
    P.armL = { ik: [-0.34, 0.03, 0.07], pole: [0, 0, 1] }; P.armR = { ik: [0.34, 0.03, 0.07], pole: [0, 0, 1] };
    return P;
  }
  var bridgeCam = { t: [0, 0.1, 0.35], d: 3.5, floor: 1.4, fy: 0.1 };
  def('glute_bridge', { dur: 3.8, cam: bridgeCam, phases: [[0.4, 'Solleva il bacino'], [0.55, 'Stringi i glutei'], [0.92, 'Scendi lentamente'], [1, 'Posizione di partenza']],
    pose: function (u) { var d = curve(u, [[0, 0], [0.4, 1], [0.55, 1], [0.92, 0], [1, 0]]); return bridgePose(0.14 + 0.37 * d); } });

  // ---------- DEAD BUG ----------
  def('dead_bug', { dur: 6, cam: { t: [0, 0.25, 0.45], d: 3.7, floor: 1.5, fy: 0.25 }, phases: [[0.25, 'Estendi braccio e gamba opposti'], [0.5, 'Torna al centro'], [0.75, 'Cambia lato'], [1, 'Torna al centro']],
    pose: function (u) {
      var eA = curve(u, [[0, 0], [0.12, 1], [0.2, 1], [0.3, 0], [0.5, 0]]);
      var eB = curve(u, [[0, 0], [0.5, 0], [0.62, 1], [0.7, 1], [0.8, 0], [1, 0]]);
      var P = body([0, 0.0, 0.14], -PI / 2, -PI / 2, -PI / 2);
      P.armL = { f: lerp(deg(90), deg(168), eA) }; P.armR = { f: lerp(deg(90), deg(168), eB) };
      P.legR = { f: lerp(deg(90), deg(14), eA), k: lerp(deg(90), 0, eA) }; P.legL = { f: lerp(deg(90), deg(14), eB), k: lerp(deg(90), 0, eB) };
      return P;
    } });

  // ---------- BIRD DOG / CAT-COW (quadrupedia) ----------
  function quad(tor, pel, head, hz) {
    hz = hz || 0.39;
    var P = body([0, 0, hz], pel, tor, head);
    var S = tf(P, [0, 0, K.SH_UP]);
    P.legL = { ik: [-HX, 0.40, 0.15], pole: [0, -1, 0], yaw: PI }; P.legR = { ik: [HX, 0.40, 0.15], pole: [0, -1, 0], yaw: PI };
    P.armL = { ik: [-K.SHX, S[1], 0.065], pole: [0, 0.8, -0.3] }; P.armR = { ik: [K.SHX, S[1], 0.065], pole: [0, 0.8, -0.3] };
    return P;
  }
  def('bird_dog', { dur: 8, cam: { t: [0, 0.0, 0.4], d: 4.2, floor: 1.6 }, phases: [[0.12, 'Estendi braccio e gamba opposti'], [0.38, 'Tieni la posizione'], [0.5, 'Torna al centro'], [0.62, 'Cambia lato'], [0.88, 'Tieni la posizione'], [1, 'Torna al centro']],
    pose: function (u) {
      var eA = curve(u, [[0, 0], [0.12, 1], [0.38, 1], [0.5, 0], [1, 0]]);
      var eB = curve(u, [[0, 0], [0.5, 0], [0.62, 1], [0.88, 1], [1, 0]]);
      var P = quad(1.34, 1.34, 1.2);
      var S = tf(P, [0, 0, K.SH_UP]);
      // braccio destro + gamba sinistra, poi braccio sinistro + gamba destra
      P.armR = { ik: vl([K.SHX, S[1], 0.065], [K.SHX, S[1] - 0.64, S[2] + 0.0], eA), pole: [0.5, 0.8, -0.3] };
      P.armL = { ik: vl([-K.SHX, S[1], 0.065], [-K.SHX, S[1] - 0.64, S[2] + 0.0], eB), pole: [-0.5, 0.8, -0.3] };
      P.legL = { ik: vl([-HX, 0.40, 0.15], [-HX, 0.70, 0.42], eA), pole: [0, -1, 0], yaw: PI * (1 - eA), pitch: 1.2 * eA };
      P.legR = { ik: vl([HX, 0.40, 0.15], [HX, 0.70, 0.42], eB), pole: [0, -1, 0], yaw: PI * (1 - eB), pitch: 1.2 * eB };
      return P;
    } });
  def('cat_cow', { dur: 6, cam: { t: [0, 0.0, 0.4], d: 4.2, floor: 1.6 }, phases: [[0.5, 'Inspira: schiena morbida, sguardo in alto'], [1, 'Espira: schiena arrotondata']],
    pose: function (u) {
      var c = curve(u, [[0, 0], [0.5, 1], [1, 0]]); // 0 = gatto, 1 = mucca
      var P = quad(lerp(1.5, 1.2, c), lerp(1.12, 1.5, c), lerp(1.65, 0.95, c), lerp(0.40, 0.385, c));
      return P;
    } });

  // ---------- SPLIT SQUAT ASSISTITO ----------
  def('split_squat', { dur: 4.4, cam: { t: [0, 0, 0.8], d: 4.5, floor: 1.5 }, phases: [[0.45, 'Scendi in verticale'], [0.55, 'Fermo in basso'], [0.95, 'Risali'], [1, 'Posizione alta']],
    pose: function (u) {
      var s = curve(u, [[0, 0], [0.45, 1], [0.55, 1], [0.95, 0], [1, 0]]);
      var P = body([0, 0, lerp(0.72, 0.43, s)], 0.04, 0.04, 0.0);
      P.legL = { ik: [-HX, -0.40, K.ANKLE_Z], pole: [0, -1, 0.1] };
      P.legR = { ik: [HX, 0.40, 0.255], pole: [0, 0.1, -1], pitch: 0.9 };
      P.armR = { ik: [0.80, -0.02, 1.02], pole: [0.5, 0.8, -0.4] }; P.armL = { f: 0.1, e: 0.0 };
      P.props = [wallProp(0.86, 0, 1.0, 0.06, 2.6, 2.4)];
      return P;
    } });

  // ---------- REVERSE LUNGE ASSISTITO ----------
  def('reverse_lunge', { dur: 8, cam: { t: [0, 0.1, 0.8], d: 4.6, floor: 1.6 }, phases: [[0.12, 'Fai un passo indietro'], [0.24, 'Scendi'], [0.36, 'Fermo in basso'], [0.48, 'Spingi e torna su'], [0.62, 'Cambia gamba'], [0.74, 'Scendi'], [0.86, 'Fermo in basso'], [1, 'Spingi e torna su']],
    pose: function (u) {
      var half = u < 0.5 ? 0 : 1, h = (u * 2) % 1;
      var s = curve(h, [[0, 0], [0.45, 1], [0.6, 1], [0.95, 0], [1, 0]]);
      var P = body([0, 0.12 * s, 0.87 - 0.37 * s], 0.0, 0.12 * s, 0.05);
      var back = { ik: [0, 0.58 * s, lerp(K.ANKLE_Z, 0.255, s)], pole: [0, 0.1, -1], pitch: 0.9 * s };
      var front = { ik: [0, 0, K.ANKLE_Z], pole: [0, -1, 0.1] };
      var L = half === 0 ? back : front, Rr = half === 0 ? front : back;
      P.legL = { ik: [-HX, L.ik[1], L.ik[2]], pole: L.pole, pitch: L.pitch || 0 };
      P.legR = { ik: [HX, Rr.ik[1], Rr.ik[2]], pole: Rr.pole, pitch: Rr.pitch || 0 };
      P.armR = { ik: [0.80, 0.0, 1.0], pole: [0.5, 0.8, -0.4] };
      P.armL = { ik: pf(P, [-0.30, -0.02, 0.17]), pole: [-1, 0.5, 0] };
      P.props = [wallProp(0.86, 0, 1.0, 0.06, 2.6, 2.4)];
      return P;
    } });

  // ---------- HIP HINGE ----------
  def('hip_hinge', { dur: 4.2, cam: { t: [0, 0.1, 0.85], d: 4.4, floor: 1.5 }, phases: [[0.45, 'Porta indietro il bacino'], [0.55, 'Schiena piatta'], [0.95, 'Torna in piedi'], [1, 'Posizione alta']],
    pose: function (u) {
      var d = curve(u, [[0, 0], [0.45, 1], [0.55, 1], [0.95, 0], [1, 0]]);
      var P = body([0, 0.26 * d, 0.87 - 0.075 * d], 1.0 * d, 1.1 * d, 0.5 * d);
      plantedLegs(P, 0);
      P.armL = { ik: pf(P, [-0.31, -0.02, 0.17]), pole: [-1, 0.5, 0] }; P.armR = { ik: pf(P, [0.31, -0.02, 0.17]), pole: [1, 0.5, 0] };
      return P;
    } });

  // ---------- REMATORE CON ZAINO ----------
  def('bag_row', { dur: 3.6, cam: { t: [0, 0.05, 0.8], d: 4.5, floor: 1.5 }, phases: [[0.15, 'Braccia lunghe'], [0.45, 'Tira lo zaino verso le costole'], [0.55, 'Stringi le scapole'], [0.92, 'Scendi lentamente'], [1, 'Braccia lunghe']],
    pose: function (u) {
      var r = curve(u, [[0, 0], [0.15, 0], [0.45, 1], [0.55, 1], [0.92, 0], [1, 0]]);
      var P = body([0, 0.26, 0.79], 0.85, 1.05, 0.55);
      plantedLegs(P, 0);
      var S = tf(P, [0, 0, K.SH_UP]);
      var ext = [0.2, S[1], S[2] - 0.55], pull = [0.14, S[1] + 0.20, S[2] - 0.30];
      var h = vl(ext, pull, r);
      P.armL = { ik: [-h[0], h[1], h[2]], pole: [-0.4, 1, 0] }; P.armR = { ik: [h[0], h[1], h[2]], pole: [0.4, 1, 0] };
      P.props = [{ c: [0, h[1], h[2] - 0.17], s: [0.30, 0.14, 0.36], col: [0.24, 0.30, 0.46], noShadow: false }];
      return P;
    } });

  // ---------- RISCALDAMENTO / DEFATICAMENTO ----------
  def('march', { dur: 1.6, cam: { t: [0, 0, 0.95], d: 4.4, floor: 1.4 }, phases: [[1, 'Ginocchia alte, ritmo regolare']],
    pose: function (u) {
      var s = Math.sin(u * PI * 2), a = Math.max(0, s), b = Math.max(0, -s);
      var P = body([0, 0, 0.87], 0, 0, 0);
      P.legL = { f: 1.15 * a, k: 1.5 * a }; P.legR = { f: 1.15 * b, k: 1.5 * b };
      P.armR = { f: 0.8 * s, e: 0.9 }; P.armL = { f: -0.8 * s, e: 0.9 };
      return P;
    } });
  def('shoulder_circles', { dur: 3.2, cam: { t: [0, 0, 0.95], d: 4.4, floor: 1.4 }, phases: [[1, 'Cerchi ampi e controllati']],
    pose: function (u) {
      var P = body([0, 0, 0.87], 0, 0, 0);
      P.armL = { f: u * PI * 2, ab: 0.2 }; P.armR = { f: u * PI * 2, ab: 0.2 };
      return P;
    } });
  def('hip_circles', { dur: 3.2, cam: { t: [0, 0, 0.9], d: 4.3, floor: 1.4 }, phases: [[1, 'Cerchi con il bacino, piedi fermi']],
    pose: function (u) {
      var f = u * PI * 2, P = body([0.07 * Math.cos(f), 0.07 * Math.sin(f), 0.855], 0.10 * Math.sin(f), -0.05 * Math.sin(f), 0);
      P.roll = 0.10 * Math.cos(f); P.troll = -0.06 * Math.cos(f);
      plantedLegs(P, 0);
      P.armL = { ik: pf(P, [-0.31, -0.02, 0.17]), pole: [-1, 0.5, 0] }; P.armR = { ik: pf(P, [0.31, -0.02, 0.17]), pole: [1, 0.5, 0] };
      return P;
    } });
  def('breath', { dur: 6, cam: { t: [0, 0, 0.95], d: 4.4, floor: 1.4 }, phases: [[0.5, 'Inspira: braccia in alto'], [1, 'Espira: braccia in basso']],
    pose: function (u) {
      var c = curve(u, [[0, 0], [0.45, 1], [0.55, 1], [1, 0]]);
      var P = body([0, 0, 0.87], 0, -0.06 * c, -0.12 * c);
      P.armL = { f: 2.95 * c, ab: 0.35 * (1 - c) + 0.2 }; P.armR = { f: 2.95 * c, ab: 0.35 * (1 - c) + 0.2 };
      return P;
    } });
  def('chest_stretch', { dur: 6, cam: { t: [0, 0, 0.95], d: 4.4, floor: 1.4, az: PI - 0.6 }, phases: [[1, 'Apri il petto, spalle lontane dalle orecchie']],
    pose: function (u) {
      var c = curve(u, [[0, 0], [0.5, 1], [1, 0]]);
      var P = body([0, 0, 0.87], 0, -0.06, -0.08);
      var f = -(0.75 + 0.45 * c);
      P.armL = { f: f, ab: 0.12 }; P.armR = { f: f, ab: 0.12 };
      return P;
    } });
  def('quad_stretch', { dur: 12, cam: { t: [0, 0.05, 0.95], d: 4.4, floor: 1.4 }, phases: [[0.5, 'Gamba sinistra: porta il tallone al gluteo'], [1, 'Gamba destra: porta il tallone al gluteo']],
    pose: function (u) {
      var half = u < 0.5 ? 0 : 1, h = (u * 2) % 1, e = curve(h, [[0, 0], [0.15, 1], [0.85, 1], [1, 0]]);
      var P = body([0, 0, 0.87], 0, -0.03 * e, 0);
      var bent = { f: lerp(0, -0.12, e), k: lerp(0, 2.45, e) }, straight = { f: 0, k: 0 };
      P.legL = half === 0 ? bent : straight; P.legR = half === 0 ? straight : bent;
      var J = R.solve(P), info = J._info;
      var lift = half === 0 ? 'L' : 'R', oth = half === 0 ? 'R' : 'L', sd = half === 0 ? -1 : 1;
      P['arm' + lift] = { ik: M.add(info['An' + lift], [0, 0.02, 0.04]), pole: [sd * 0.6, 0.8, 0] };
      P['arm' + oth] = { f: 0.9, ab: 0.15 };
      return P;
    } });
  def('child_pose', { dur: 7, cam: { t: [0, -0.15, 0.3], d: 3.7, floor: 1.4, fy: -0.15 }, phases: [[0.5, 'Siediti sui talloni, respira'], [1, 'Allunga le braccia in avanti']],
    pose: function (u) {
      var c = curve(u, [[0, 0], [0.5, 1], [1, 0]]);
      var hip = [0, 0.20, 0.30];
      var al = 1.45 + 0.04 * c;
      var P = body(hip, 1.2, al, 1.75);
      P.legL = { ik: [-0.17, 0.46, 0.15], pole: [0, -1, -0.3], yaw: PI }; P.legR = { ik: [0.17, 0.46, 0.15], pole: [0, -1, -0.3], yaw: PI };
      var S = tf(P, [0, 0, K.SH_UP]);
      P.armL = { ik: [-0.30, S[1] - 0.50 - 0.04 * c, 0.065], pole: [-0.3, 0.8, 0.4] }; P.armR = { ik: [0.30, S[1] - 0.50 - 0.04 * c, 0.065], pole: [0.3, 0.8, 0.4] };
      return P;
    } });
  def('fold', { dur: 7, cam: { t: [0, 0.0, 0.7], d: 4.3, floor: 1.4 }, phases: [[0.5, 'Piegati in avanti, lascia pesare la testa'], [1, 'Risali piano, vertebra dopo vertebra']],
    pose: function (u) {
      var c = curve(u, [[0, 0], [0.5, 1], [1, 0]]);
      var al = lerp(0.0, 1.38, curve(u, [[0, 0], [0.3, 1], [0.6, 1.05], [1, 0]]) > 1 ? 1 : curve(u, [[0, 0], [0.3, 1], [0.7, 1], [1, 0]]));
      var d = curve(u, [[0, 0], [0.3, 1], [0.7, 1], [1, 0]]);
      var P = body([0, 0.14 * d, 0.87 - 0.03 * d], 1.25 * d, 1.45 * d, 1.75 * d);
      plantedLegs(P, 0);
      var S = tf(P, [0, 0, K.SH_UP]);
      P.armL = { ik: [-0.22, S[1] - 0.02, Math.max(0.22, S[2] - 0.62)], pole: [-0.5, 0.5, 0] }; P.armR = { ik: [0.22, S[1] - 0.02, Math.max(0.22, S[2] - 0.62)], pole: [0.5, 0.5, 0] };
      return P;
    } });

  // inquadrature: figura in piedi più lontana per non tagliare testa e braccia alzate
  ({ squat: 5.2, squat_slow: 5.2, hip_hinge: 5.0, march: 5.2, shoulder_circles: 5.4, hip_circles: 5.0, breath: 5.6, chest_stretch: 5.2, quad_stretch: 5.2, fold: 5.0, split_squat: 5.1, reverse_lunge: 5.3, bag_row: 5.0 });
  Object.keys({ squat: 5.2, squat_slow: 5.2, hip_hinge: 5.0, march: 5.2, shoulder_circles: 5.4, hip_circles: 5.0, breath: 5.6, chest_stretch: 5.2, quad_stretch: 5.2, fold: 5.0, split_squat: 5.1, reverse_lunge: 5.3, bag_row: 5.0 }).forEach(function (k) {
    var v = { squat: 5.2, squat_slow: 5.2, hip_hinge: 5.0, march: 5.2, shoulder_circles: 5.4, hip_circles: 5.0, breath: 5.6, chest_stretch: 5.2, quad_stretch: 5.2, fold: 5.0, split_squat: 5.1, reverse_lunge: 5.3, bag_row: 5.0 }[k];
    A[k].cam = Object.assign({}, A[k].cam, { d: v });
  });
  // etichetta di fase in base al ciclo
  function phaseLabel(anim, u) {
    for (var i = 0; i < anim.phases.length; i++) if (u <= anim.phases[i][0]) return anim.phases[i][1];
    return anim.phases[anim.phases.length - 1][1];
  }
  window.BodyAnims = { A: A, phaseLabel: phaseLabel };
})();
