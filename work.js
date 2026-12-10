/* BODY - Allenamenti: programma, riepilogo, esecuzione con modello 3D, fine allenamento */
(function () {
  var S = Store, ST = function () { return S.get(); };
  var RL = { warm: 'Riscaldamento', main: 'Principale', cool: 'Defaticamento' };
  function fmt2(s) { s = Math.max(0, Math.ceil(s)); return S.pad(Math.floor(s / 60)) + ':' + S.pad(s % 60); }
  function repsTxt(it) { return it.unit === 'sec' ? it.secs + ' s' : it.unit === 'side' ? it.reps + ' per lato' : it.reps; }
  function setTxt(it) { return it.sets + ' × ' + (it.unit === 'sec' && it.part === 'main' ? it.secs + ' s' : it.unit === 'side' ? it.reps + ' per lato' : it.reps); }

  /* ---------- pagina Allenamenti ---------- */
  function openProgram() {
    var s = ST(), cy = Plan.cycle(), ws = Plan.weekStatus(), tw = Plan.todayWorkout();
    var p = pushPage({ html: '<div id="wp"></div>' });
    var root = $('#wp', p.el);
    var segs = [0, 1, 2, 3].map(function (i) { return '<i class="' + (i < cy.cw ? 'on' : i === cy.cw ? 'cur' : '') + '"></i>'; }).join('');
    var next = null;
    ['A', 'B', 'C'].forEach(function (w) { if (!next && !ws[w].done && (ws[w].today || !ws[w].past)) next = w; });
    var nx = null; if (!next) { var n2 = Plan.nextWorkout(S.addDays(S.monday(new Date()), 6)); nx = n2; }
    var cards = ['A', 'B', 'C'].map(function (w) {
      var st = ws[w], W = Plan.WORKOUTS[w], b = Plan.build(w), cls = st.done ? 'done' : (w === next ? 'cur' : 'todo');
      var tag = st.done ? '<span class="tag ok">Completato</span>' : st.today ? '<span class="tag ok">Oggi</span>' : st.past ? '<span class="tag warn">Saltato</span>' : '<span class="tag">' + W.label + '</span>';
      return '<div class="card press" style="padding:14px;display:flex;gap:12px;align-items:flex-start" data-w="' + w + '"><div class="wnum ' + cls + '">' + (st.done ? ic('check', 16) : w) + '</div><div style="flex:1;min-width:0"><div class="row" style="justify-content:space-between"><div style="font-size:15px;font-weight:500">' + W.name + '</div>' + tag + '</div><div class="g" style="margin-top:3px;line-height:1.4">' + W.label + ' · ' + b.minutes + ' min · ' + b.totalSets + ' serie</div><div class="g" style="margin-top:3px;line-height:1.4">' + b.items.filter(function (x) { return x.part === 'main'; }).map(function (x) { return esc(x.name); }).join(' · ') + '</div></div></div>';
    }).join('');
    var nextTitle, nextSub, nextW;
    if (next) { nextW = next; nextTitle = Plan.WORKOUTS[next].name; nextSub = ws[next].today ? 'Oggi' : Plan.WORKOUTS[next].label; }
    else { nextW = nx.wk; nextTitle = Plan.WORKOUTS[nx.wk].name; nextSub = S.DAYS[nx.date.getDay()] + ' della prossima settimana'; }
    var live = s.live;
    root.innerHTML = backHdr('Allenamenti', 'Full Body · 3 volte a settimana · circa 40 minuti') + '<div class="col" style="margin-top:12px">' +
      '<div class="card" style="padding:16px;display:flex;flex-direction:column;gap:12px"><div class="row" style="justify-content:space-between"><div><div style="font-size:15px;font-weight:500">' + cy.phase + '</div><div class="g" style="margin-top:2px">' + (cy.deload ? 'Settimana di recupero · ciclo ' + cy.cycleNo : 'Settimana ' + (cy.cw + 1) + ' di 3 · ciclo ' + cy.cycleNo) + '</div></div><span class="tag ok">' + cy.short + '</span></div><div class="phases">' + segs + '</div>' +
      '<div class="note">' + (cy.deload ? 'Deload: meno serie, stessi movimenti, nessun record da battere. Serve a recuperare.' : cy.cw === 0 ? 'Settimana 1: impara gli esercizi e consolida la tecnica.' : cy.cw === 1 ? 'Settimana 2: una serie in più sugli esercizi principali, solo se recupero e tecnica lo consentono.' : 'Settimana 3: continua la progressione senza superare un volume gestibile.') + '</div></div>' +
      (live ? '<div class="card" style="padding:14px;display:flex;flex-direction:column;gap:12px"><div class="row" style="gap:12px"><div class="ic ic40">' + ic('player-pause', 18) + '</div><div style="flex:1"><div style="font-size:15px;font-weight:500">Allenamento in pausa</div><div class="g">' + esc(live.name) + ' · ' + live.doneSets + (live.doneSets === 1 ? ' serie fatta' : ' serie fatte') + '</div></div></div><button class="btnb press" data-resume>' + ic('player-play', 16) + 'Riprendi</button></div>' : '') +
      '<div class="sec"><b>Prossimo allenamento</b><span>' + nextSub + '</span></div>' +
      '<div class="card press" style="padding:14px;display:flex;align-items:center;gap:12px" data-w="' + nextW + '"><div class="ic ic40">' + ic('stretching', 20) + '</div><div style="flex:1"><div style="font-size:17px;font-weight:500">' + nextTitle + '</div><div class="g" style="margin-top:2px">Apri il riepilogo</div></div>' + ic('chevron-right', 18, 'color:var(--tx3)') + '</div>' +
      '<div class="sec"><b>Questa settimana</b><span>Lun · Mer · Ven</span></div>' + cards + '</div>';
    wireBack(p);
    $$('[data-w]', root).forEach(function (c) { c.addEventListener('click', function () { H.tap(); openSummary(c.dataset.w); }); });
    var rs = $('[data-resume]', root); if (rs) rs.addEventListener('click', function () { H.tap(); resume(); });
  }

  /* ---------- scheda esercizio ---------- */
  function infoCard(it, onChange, slotKey) {
    var E = Plan.EX[it.id], P = ST().plan;
    var alts = (Plan.ALTS[it.id] || []).filter(function (a) { return a !== it.id; });
    var base = it.base || it.id;
    var api = fcard({
      title: it.name, sub: it.part === 'main' ? setTxt(it) + ' · recupero ' + it.rest + ' s' : RL[it.part] + ' · ' + it.secs + ' s',
      body: '<div class="note" style="font-size:13px;color:var(--tx)">' + esc(E.desc) + '</div>' +
        '<div class="wrapc">' + E.muscles.map(function (m) { return '<span class="chip">' + esc(m) + '</span>'; }).join('') + '</div>' +
        '<div><div class="q" style="margin:0 0 4px">Come eseguirlo</div><div class="howto">' + E.steps.map(function (t, i) { return '<div class="st"><div class="n">' + (i + 1) + '</div><div class="tx">' + esc(t) + '</div></div>'; }).join('') + '</div></div>' +
        (E.easier ? '<div class="tile"><div class="l">Variante più semplice</div><div style="font-size:13px;margin-top:2px">' + esc(E.easier) + '</div></div>' : '') +
        '<div><div class="q" style="margin:0 0 4px">Errori comuni</div>' + E.errors.map(function (t) { return '<div class="note" style="padding:2px 0">• ' + esc(t) + '</div>'; }).join('') + '</div>' +
        (E.equip ? '<div class="note">Attrezzatura: ' + esc(E.equip) + '</div>' : '') + (it.note ? '<div class="note"><b>Per te</b> · ' + esc(it.note) + '</div>' : '') +
        (slotKey && (alts.length || P.sub[slotKey]) ? '<div class="fld"><label>Sostituisci con</label><div class="wrapc">' + alts.map(function (a) { return '<button class="chip lg" data-sub="' + a + '">' + esc(Plan.EX[a].name) + '</button>'; }).join('') + (P.sub[slotKey] ? '<button class="chip lg" data-sub="">Ripristina originale</button>' : '') + '</div></div>' : ''),
      acts: [{ l: 'Chiudi', pri: true }]
    });
    $$('[data-sub]', api.el).forEach(function (b) { b.addEventListener('click', function () { H.ok(); if (b.dataset.sub) P.sub[slotKey] = b.dataset.sub; else delete P.sub[slotKey]; S.save(); api.close(); if (onChange) onChange(); }); });
  }

  /* ---------- riepilogo ---------- */
  function openSummary(wk) {
    var extra = null;
    function buildNow() { return Plan.build(wk, extra === null ? {} : { extra: extra }); }
    var b = buildNow(); if (extra === null) extra = b.extra;
    var tile = function (l, v) { return '<div class="card" style="padding:10px 12px"><div class="g">' + l + '</div><div style="font-size:18px;font-weight:500;margin-top:1px">' + v + '</div></div>'; };
    var p = pushPage({ html: '<div id="sm"></div>', bar: '<button class="btnl press" id="sm-go">Continua ' + ic('arrow-right', 18) + '</button>' });
    var root = $('#sm', p.el);
    function paint() {
      b = buildNow(); var cy = b.cy, W = Plan.WORKOUTS[wk];
      var warm = b.items.filter(function (x) { return x.part === 'warm'; }), main = b.items.filter(function (x) { return x.part === 'main'; }), cool = b.items.filter(function (x) { return x.part === 'cool'; });
      var gateRow = (cy.cw === 1 || cy.cw === 2) ? '<div class="card" style="padding:14px;display:flex;align-items:center;gap:12px"><div style="flex:1"><div style="font-size:14px;font-weight:500">Serie extra della settimana</div><div class="g" style="margin-top:2px;line-height:1.4">' + esc(b.gate.why) + '. Puoi cambiare tu la scelta.</div></div><div class="toggle ' + (extra ? 'on' : '') + '" id="sm-ex"><i></i></div></div>' : '';
      var blk = function (n, t, min, sub, body) { return '<div class="card" style="padding:14px;display:flex;gap:12px;align-items:flex-start"><div class="wnum todo" style="background:var(--chip)">' + n + '</div><div style="flex:1;min-width:0"><div class="row" style="justify-content:space-between"><div style="font-size:15px;font-weight:500">' + t + '</div><span class="g">' + min + '</span></div>' + (sub ? '<div class="g" style="line-height:1.4;margin-top:3px">' + sub + '</div>' : '') + (body || '') + '</div></div>'; };
      var rows = main.map(function (x, i) { return '<div class="exr" data-i="' + i + '"><b>' + esc(x.name) + '</b><span>' + setTxt(x) + '</span></div>'; }).join('');
      root.innerHTML = backHdr(W.name, W.label + ' · ' + cy.label) + '<div class="col" style="margin-top:12px"><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">' + tile('Durata', b.minutes + ' min') + tile('Blocchi', 3) + tile('Esercizi', b.items.length) + '</div>' + gateRow +
        blk(1, 'Riscaldamento', '5 min', warm.map(function (x) { return esc(x.name); }).join(' · ')) +
        blk(2, 'Allenamento principale', '~30 min', '', '<div style="margin-top:6px;padding-left:0">' + rows + '</div>') +
        blk(3, 'Defaticamento', '5 min', cool.map(function (x) { return esc(x.name); }).join(' · ')) +
        '<div class="note" style="padding:0 4px">' + (cy.deload ? 'Settimana di Deload: serie ridotte, niente record. ' : '') + 'Recuperi: ' + '60-90 s sugli esercizi principali, 30-60 s su complementari e core. Se ti serve più tempo, prendilo.</div></div>';
      wireBack(p);
      $$('.exr', root).forEach(function (r) { r.addEventListener('click', function () { H.tap(); var i = +r.dataset.i, it = main[i]; infoCard(it, paint, wk + i); }); });
      var ex = $('#sm-ex', root); if (ex) ex.addEventListener('click', function () { H.tap(); extra = !extra; paint(); });
    }
    paint();
    $('#sm-go', p.el).addEventListener('click', function () {
      H.heavy();
      var live = ST().live;
      if (live) { Food.confirmCard('C\'è un allenamento in pausa', function () { ST().live = null; S.save(); startSession(buildNow()); }, 'Se ne inizi uno nuovo, quello in pausa verrà eliminato.', 'Inizia nuovo'); return; }
      startSession(buildNow());
    });
  }

  /* ---------- esecuzione ---------- */
  var X = null; /* sessione in corso */
  function startSession(b, saved) {
    var live = saved || { id: S.uid(), wk: b.wk, name: b.name, date: S.dkey(), ts: Date.now(), cw: b.cy.cw, cycleNo: b.cy.cycleNo, phase: b.cy.phase, items: b.items, idx: 0, setNo: 1, elapsed: 0, rec: {}, doneSets: 0, extra: b.extra };
    X = { L: live, items: live.items, idx: live.idx, setNo: live.setNo, mode: 'ready', left: 0, run: false, paused: false, active: live.elapsed * 1000, last: performance.now(), endAt: 0, view: 'lat', iv: 0, rig: null, ended: false };
    var p = pushPage({
      html: '<div id="ex"></div>',
      bar: '<button class="btnl ghost press" id="x-skip" aria-label="Salta">' + ic('player-skip-forward', 21) + '</button><button class="btnl press" id="x-main"></button>',
      onback: function () { askExit(); return false; }
    });
    X.page = p;
    buildExec();
    X.iv = setInterval(tick, 200);
    X.rIv = setInterval(function () { phaseLabel(); }, 120);
    p.el.addEventListener('click', function (e) { var t = e.target.closest('[data-x]'); if (t) xaction(t.dataset.x); });
    $('#x-main', p.el).addEventListener('click', function () { xaction('main'); });
    $('#x-skip', p.el).addEventListener('click', function () { xaction('skip'); });
    loadItem(!!saved);
    saveLive();
  }
  function resume() { var L = ST().live; if (!L) return; startSession(null, L); }

  function buildExec() {
    var root = $('#ex', X.page.el);
    root.innerHTML = '<div class="row" style="justify-content:space-between;padding-top:6px;gap:8px"><button class="rbtn press" data-x="back">' + ic('chevron-left', 20) + '</button><div style="text-align:center;min-width:0"><div id="x-t" style="font-size:18px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div><div id="x-s" class="g" style="margin-top:2px"></div></div><button class="rbtn press" data-x="info">' + ic('info-circle', 20) + '</button></div>' +
      '<div class="seglist" id="x-seg" style="margin-top:12px"></div>' +
      '<div class="card v3" style="margin-top:12px"><canvas id="x-cv"></canvas>' +
      '<div class="row" style="position:absolute;left:12px;right:12px;top:12px;justify-content:space-between;gap:8px;pointer-events:none"><div class="chipg" id="x-drag" style="position:static;flex:none;transition:opacity .6s">' + ic('cube-3d-sphere', 15) + 'Trascina per ruotare</div><div class="chipg" id="x-ph" style="position:static;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block;line-height:28px;background:var(--ink);color:var(--onink);border-color:transparent"></div></div>' +
      '<div class="row" style="position:absolute;left:12px;right:12px;bottom:12px;justify-content:space-between"><div class="row" style="gap:6px"><button class="vw on" data-v="lat" data-x="v:lat">Laterale</button><button class="vw" data-v="fro" data-x="v:fro">Frontale</button><button class="vw" data-v="top" data-x="v:top">Alto</button></div><button class="rbtn press" id="x-pp" data-x="pp" style="width:34px;height:34px;background:var(--ink);color:var(--onink)">' + ic('player-pause', 16) + '</button></div></div>' +
      '<div class="timer" style="margin-top:12px"><div class="a" id="x-a"></div><div class="big" id="x-big"></div><div class="b" id="x-b"></div><div class="row" id="x-adj" style="justify-content:center;gap:8px;margin-top:10px"></div></div>' +
      '<div class="wrapc" id="x-mu" style="justify-content:center;margin-top:12px"></div>' +
      '<div id="x-note"></div>' +
      '<div class="sec" style="margin-top:12px"><b>Come eseguirlo</b></div><div class="card howto" id="x-how" style="padding:6px 14px;margin-top:8px"></div>';
    setTimeout(function () { var d = $('#x-drag', root); if (d && window.innerWidth < 460) d.style.opacity = 0; }, 3500);
    /* rig 3D */
    var cv = $('#x-cv', root);
    try {
      var rig = new BodyRig.Rig(cv); rig.load(BODY_GLB); rig.dark = document.documentElement.getAttribute('data-theme') === 'dark'; X.rig = rig; rig.start();
    } catch (e) { console.error(e); $('.v3', root).innerHTML = '<div class="empty" style="padding-top:100px">Il modello 3D non è disponibile su questo dispositivo.</div>'; X.rig = null; }
  }

  function cur() { return X.items[X.idx]; }
  function loadItem(resumeSet) {
    var it = cur(), root = X.page.el, E = Plan.EX[it.id], A = BodyAnims.A[it.anim];
    if (!resumeSet) X.setNo = 1;
    X.mode = 'ready'; X.run = false; X.left = it.unit === 'sec' ? it.secs : 0;
    $('#x-t', root).textContent = it.name;
    $('#x-s', root).textContent = 'Esercizio ' + (X.idx + 1) + ' di ' + X.items.length + ' · ' + RL[it.part];
    $('#x-seg', root).innerHTML = X.items.map(function (x, i) { return '<i><u style="transform:scaleX(' + (i < X.idx ? 1 : i === X.idx ? 0.5 : 0) + ')"></u></i>'; }).join('');
    $('#x-mu', root).innerHTML = E.muscles.map(function (m) { return '<span class="chip w">' + esc(m) + '</span>'; }).join('');
    $('#x-how', root).innerHTML = E.steps.map(function (t, i) { return '<div class="st"><div class="n">' + (i + 1) + '</div><div class="tx">' + esc(t) + '</div></div>'; }).join('');
    var notes = (it.note ? '<div class="note" style="margin-top:10px;padding:0 4px"><b>Per te</b> · ' + esc(it.note) + '</div>' : '') + (A && A.id && it.easy ? '<div class="note" style="margin-top:6px;padding:0 4px">L\'animazione mostra la versione standard del movimento.</div>' : '');
    $('#x-note', root).innerHTML = notes;
    if (X.rig && A) { X.rig.setAnim(A); X.rig.setView(X.view); X.rig.playing = true; paintPP(); }
    paint(); X.page.pg.scrollTop = 0;
  }
  function paintPP() { var b = $('#x-pp', X.page.el); if (b) b.innerHTML = ic(X.rig && X.rig.playing ? 'player-pause' : 'player-play', 16); }
  function phaseLabel() {
    if (!X || !X.rig || !X.rig.anim) return; var a = X.rig.anim, e = $('#x-ph', X.page.el); if (!e) return;
    var t = BodyAnims.phaseLabel(a, X.rig.lastU || 0); if (e.textContent !== t) e.textContent = t;
  }

  function paint() {
    var it = cur(), root = X.page.el, a = $('#x-a', root), big = $('#x-big', root), b = $('#x-b', root), adj = $('#x-adj', root), mb = $('#x-main', root);
    var timed = it.unit === 'sec', main = it.part === 'main';
    var lab = X.paused ? 'In pausa' : (X.mode === 'rest' ? 'Recupero' : (X.mode === 'work' ? 'Lavoro' : (timed ? 'Pronto' : 'Lavoro')));
    a.textContent = (main ? 'Serie ' + X.setNo + ' di ' + it.sets + ' · ' : '') + lab;
    if (X.mode === 'rest') { big.textContent = fmt2(X.left); big.style.fontSize = '60px'; b.textContent = X.setNo < it.sets || !(X.idx + 1 >= X.items.length) ? (X.setNo < it.sets ? 'Poi serie ' + (X.setNo + 1) : 'Poi ' + X.items[X.idx + 1].name) : 'Ultimo esercizio completato'; }
    else if (timed) { big.textContent = fmt2(X.left); b.textContent = main ? 'Poi recupero ' + it.rest + ' s' : 'Poi ' + (X.items[X.idx + 1] ? X.items[X.idx + 1].name : 'fine'); }
    else { big.textContent = it.reps.replace('-', '–'); big.style.fontSize = '60px'; b.textContent = it.unit === 'side' ? 'ripetizioni per lato · poi recupero ' + it.rest + ' s' : 'ripetizioni · poi recupero ' + it.rest + ' s'; }
    var adjH = '';
    if (X.mode === 'rest') adjH = '<button class="chip w press" data-x="rest:-15">−15 s</button><button class="chip w press" data-x="rest:15">+15 s</button><button class="chip w press" data-x="pause">' + ic(X.paused ? 'player-play' : 'player-pause', 14) + (X.paused ? 'Riprendi' : 'Pausa') + '</button>';
    else adjH = '<button class="chip w press" data-x="pause">' + ic(X.paused ? 'player-play' : 'player-pause', 14) + (X.paused ? 'Riprendi sessione' : 'Pausa sessione') + '</button>';
    adj.innerHTML = adjH;
    var label, icn;
    if (X.paused) { label = 'Riprendi'; icn = 'player-play'; }
    else if (X.mode === 'rest') { label = 'Salta recupero'; icn = 'player-skip-forward'; }
    else if (timed) { label = X.run ? 'Pausa' : (X.left < it.secs ? 'Riprendi' : 'Avvia'); icn = X.run ? 'player-pause' : 'player-play'; }
    else { label = 'Serie completata'; icn = 'check'; }
    mb.innerHTML = ic(icn, 18) + label;
  }

  function tick() {
    if (!X) return; var now = performance.now(), dt = now - X.last; X.last = now;
    if (X.paused) return;
    X.active += dt;
    if (X.mode === 'rest' || (X.mode === 'work' && X.run)) {
      X.left = (X.endAt - now) / 1000;
      if (X.left <= 0) { X.left = 0; if (X.mode === 'rest') endRest(); else { H.ok(); completeSet(); } return; }
      var big = $('#x-big', X.page.el); var t = fmt2(X.left); if (big && big.textContent !== t) { big.textContent = t; if (X.left <= 3.0 && X.left > 0 && Math.ceil(X.left) !== X._lastBeep) { X._lastBeep = Math.ceil(X.left); H.tap(); } }
    }
  }

  function xaction(a) {
    if (!X) return; var it = cur(), p = a.split(':');
    if (a === 'back') { askExit(); return; }
    if (a === 'info') { var main = X.items.filter(function (x) { return x.part === 'main'; }); infoCard(it, null, null); return; }
    if (p[0] === 'v') { X.view = p[1]; X.rig && X.rig.setView(p[1]); $$('.vw', X.page.el).forEach(function (b) { b.classList.toggle('on', b.dataset.v === p[1]); }); H.tap(); return; }
    if (a === 'pp') { if (X.rig) { X.rig.playing = !X.rig.playing; paintPP(); H.tap(); } return; }
    if (a === 'pause') { togglePause(); return; }
    if (p[0] === 'rest') { var d = +p[1]; X.left = Math.max(5, X.left + d); X.endAt = performance.now() + X.left * 1000; it.rest = Math.max(15, it.rest + d); H.tap(); paint(); return; }
    if (a === 'skip') { H.tap(); Food.confirmCard('Saltare questo esercizio?', function () { nextItem(true); }, 'Non verrà contato tra gli esercizi completati.', 'Salta'); return; }
    if (a === 'main') {
      if (X.paused) { togglePause(); return; }
      if (X.mode === 'rest') { H.tap(); endRest(); return; }
      if (it.unit === 'sec') {
        if (X.run) { X.run = false; X.mode = 'ready'; X.endAt = 0; H.tap(); paint(); }
        else { X.run = true; X.mode = 'work'; X.endAt = performance.now() + X.left * 1000; H.heavy(); paint(); }
        return;
      }
      completeSet();
    }
  }
  function togglePause() {
    X.paused = !X.paused; H.tap();
    if (X.paused) { X._pl = X.left; if (X.rig) X.rig.playing = false; }
    else { if (X.mode === 'rest' || X.run) X.endAt = performance.now() + X._pl * 1000; if (X.rig) X.rig.playing = true; X.last = performance.now(); }
    paintPP(); paint();
  }
  function rec(it) { return X.L.rec[it.key] || (X.L.rec[it.key] = { done: 0, skipped: false }); }
  function completeSet() {
    var it = cur(), r = rec(it); r.done++; if (it.part === 'main') X.L.doneSets++; H.ok(); saveLive();
    var more = X.setNo < it.sets, isLast = X.idx + 1 >= X.items.length;
    if (more || (it.part === 'main' && !isLast && X.items[X.idx + 1].part === 'main')) {
      X.mode = 'rest'; X.run = false; X.left = it.rest; X.endAt = performance.now() + X.left * 1000; X._lastBeep = 0; paint(); return;
    }
    nextItem(false);
  }
  function endRest() {
    var it = cur();
    if (X.setNo < it.sets) { X.setNo++; X.mode = 'ready'; X.run = false; X.left = it.unit === 'sec' ? it.secs : 0; H.tap(); paint(); saveLive(); }
    else nextItem(false);
  }
  function nextItem(skipped) {
    if (skipped) rec(cur()).skipped = true;
    if (X.idx + 1 >= X.items.length) { finish(); return; }
    X.idx++; X.setNo = 1; H.tap(); loadItem(false); saveLive();
  }
  function saveLive() {
    if (!X) return; var L = X.L, it = cur(), idx = X.idx, sn = X.setNo;
    if (X.mode === 'rest') { if (sn < it.sets) sn++; else { idx++; sn = 1; } }
    if (idx >= X.items.length) idx = X.items.length - 1;
    L.idx = idx; L.setNo = sn; L.elapsed = Math.round(X.active / 1000); ST().live = L; S.save();
  }
  function askExit() {
    if (!X) { return; }
    if (X.ended) { Food.confirmCard('Uscire senza salvare?', function () { ST().live = null; S.save(); teardown(true); }, 'L\'allenamento non è stato ancora salvato.', 'Esci'); return; }
    var L = X.L, anyMain = L.doneSets > 0;
    var api = fcard({
      title: 'Uscire dall\'allenamento?', sub: 'L\'allenamento non viene segnato come completato se esci.',
      body: '<div class="col" style="gap:8px"><button class="btnb press" data-q="stay">Continua l\'allenamento</button>' +
        '<button class="btnb press" data-q="pause" style="background:var(--chip);color:var(--tx)">Metti in pausa e esci</button>' +
        (anyMain ? '<button class="btnb press" data-q="save" style="background:var(--chip);color:var(--tx)">Termina e salva quello che hai fatto</button>' : '') +
        '<button class="btnb press" data-q="drop" style="background:var(--chip);color:var(--tx)">Esci senza salvare</button></div>'
    });
    $$('[data-q]', api.el).forEach(function (b) {
      b.addEventListener('click', function () {
        H.tap(); var q = b.dataset.q; api.close();
        if (q === 'pause') { saveLive(); teardown(true); }
        else if (q === 'drop') { ST().live = null; S.save(); teardown(true); toast('Allenamento non salvato'); }
        else if (q === 'save') { finish(true); }
      });
    });
  }
  function teardown(closePage) {
    if (!X) return; clearInterval(X.iv); clearInterval(X.rIv); if (X.rig) X.rig.stop(); var p = X.page; X = null;
    if (closePage) p.close(); App.refresh();
  }

  /* ---------- fine allenamento ---------- */
  function finish(partial) {
    var L = X.L, secs = Math.round(X.active / 1000); X.ended = true; clearInterval(X.iv); clearInterval(X.rIv); if (X.rig) X.rig.stop();
    var P = ST().profile, kg = P.weight || 70, kcal = Plan.kcalEstimate(secs, kg);
    var done = 0, total = X.items.length;
    X.items.forEach(function (it) { var r = L.rec[it.key]; if (r && r.done >= it.sets && !r.skipped) done++; else if (r && r.done > 0 && it.part !== 'main' && !r.skipped) done++; });
    var pg = X.page, root = $('#ex', pg.el); var sel = { r: 1, d: 1 }; var wasPartial = !!partial || done < total;
    $('.pagebar', pg.el).innerHTML = '<button class="btnl press" id="x-save">' + ic('check', 18) + 'Salva allenamento</button>';
    root.innerHTML = '<div style="padding:30px 2px 0;text-align:center"><div class="obhero" style="margin:0 auto;width:72px;height:72px;border-radius:24px">' + ic('circle-check', 34) + '</div><div class="h1" style="margin-top:16px">' + (wasPartial ? 'Allenamento interrotto' : 'Allenamento completato') + '</div><div style="font-size:14px;color:var(--tx2b);margin-top:2px">' + esc(L.name) + ' · ' + L.phase + ' sett. ' + (L.cw + 1) + '</div></div>' +
      '<div class="col" style="margin-top:18px"><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px"><div class="card" style="padding:10px 12px"><div class="g">Durata</div><div style="font-size:18px;font-weight:500">' + Math.max(1, Math.round(secs / 60)) + ' min</div></div><div class="card" style="padding:10px 12px"><div class="g">Esercizi</div><div style="font-size:18px;font-weight:500">' + done + '/' + total + '</div></div><div class="card" style="padding:10px 12px"><div class="g">Calorie</div><div style="font-size:18px;font-weight:500">~' + kcal + '</div></div></div>' +
      '<div class="note" style="padding:0 4px">Le calorie sono una stima approssimativa basata su durata e peso.</div>' +
      '<div class="q" style="margin-top:8px">Com\'è andato l\'allenamento?</div><div class="q3" id="f-r">' + ['Male', 'Bene', 'Benissimo'].map(function (l, i) { return '<button data-i="' + i + '" class="' + (i === 1 ? 'on' : '') + '">' + l + '</button>'; }).join('') + '</div>' +
      '<div class="q">Quanto è stato difficile?</div><div class="q3" id="f-d">' + ['Facile', 'Giusto', 'Difficile'].map(function (l, i) { return '<button data-i="' + i + '" class="' + (i === 1 ? 'on' : '') + '">' + l + '</button>'; }).join('') + '</div>' +
      '<div class="note" style="padding:0 4px">Il tuo parere serve a decidere se aggiungere serie nelle prossime settimane.</div></div>';
    function bind(id, k) { $$('#' + id + ' button', root).forEach(function (b) { b.addEventListener('click', function () { H.tap(); sel[k] = +b.dataset.i; $$('#' + id + ' button', root).forEach(function (x) { x.classList.toggle('on', x === b); }); }); }); }
    bind('f-r', 'r'); bind('f-d', 'd');
    H.ok(); pg.pg.scrollTop = 0;
    var saved = false;
    $('#x-save', pg.el).addEventListener('click', function () {
      if (saved) return; saved = true; H.ok();
      var s = ST(); if (!s.sessions.some(function (x) { return x.id === L.id; })) {
        var ex = X.items.map(function (it) { var r = L.rec[it.key] || { done: 0 }; return { id: it.id, name: it.name, part: it.part, setsPlanned: it.sets, setsDone: Math.min(r.done, it.sets), reps: it.unit === 'sec' ? null : it.reps, secs: it.unit === 'sec' ? it.secs : 0, unit: it.unit, skipped: !!r.skipped }; }).filter(function (e) { return e.setsDone > 0 || e.skipped; });
        s.sessions.push({ id: L.id, date: L.date, ts: L.ts, wk: L.wk, name: L.name, phase: L.phase, cw: L.cw, cycleNo: L.cycleNo, dur: secs, ex: ex, setsDone: L.doneSets, rating: sel.r, diff: sel.d, kcal: kcal, incomplete: wasPartial });
      }
      s.live = null; S.save(true);
      var p = X.page; clearInterval(X.iv); X = null; closeAllPages(); toast('Allenamento salvato'); App.refresh();
    });
  }

  window.Work = { openProgram: openProgram, openSummary: openSummary, resume: resume, startFromHome: function (wk) { openSummary(wk); } };
})();
