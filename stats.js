/* BODY - Statistiche (tab) + storici */
(function () {
  var S = Store, ST = function () { return S.get(); };
  var foodMode = 'week';
  function r0(x) { return Math.round(x); }

  function chart(vals, labels, o) {
    o = o || {}; var H0 = o.h || 96, mx = Math.max.apply(null, vals.concat([o.goal || 0, 1])) * 1.08, cols = '', cls = o.cls || '';
    vals.forEach(function (v, i) {
      var hh = v > 0 ? Math.max(4, v / mx * (H0 - 20)) : 4, on = i === o.on, fut = o.fut && o.fut[i];
      cols += '<div class="cb' + (on ? ' on' : '') + (fut ? ' fut' : '') + '"><i data-h="' + hh.toFixed(1) + '" style="height:0' + (v <= 0 && !on ? ';background:var(--barOff)' : '') + '"></i><span>' + labels[i] + '</span></div>';
    });
    var gl = o.goal ? '<div class="goalline" style="bottom:' + (20 + o.goal / mx * (H0 - 20)).toFixed(1) + 'px"></div>' : '';
    return '<div class="chart ' + cls + '" style="height:' + H0 + 'px">' + gl + cols + '</div>';
  }

  function weekCounts(n) {
    var mon = S.monday(new Date()), out = [], lab = [];
    for (var i = n - 1; i >= 0; i--) { var m = S.addDays(mon, -7 * i); out.push(S.sessionsInWeek(m).length); lab.push(m.getDate()); }
    return { v: out, l: lab };
  }

  function render(el, anim) {
    var s = ST(), ses = s.sessions, now = new Date(), g = s.goals;
    /* allenamenti */
    var total = ses.length, wc = weekCounts(8), firstW = ses.length ? Math.max(1, Math.min(8, Math.floor(S.daysBetween(S.pkey(ses[0].date), now) / 7) + 1)) : 1;
    var freq = total ? (wc.v.reduce(function (a, b) { return a + b; }, 0) / Math.min(8, firstW)) : 0;
    var avgMin = total ? Math.round(ses.reduce(function (a, x) { return a + x.dur; }, 0) / total / 60) : 0;
    var tile = function (l, v, u) { return '<div class="tile"><div class="l">' + l + '</div><div class="v">' + v + (u ? ' <small>' + u + '</small>' : '') + '</div></div>'; };
    var wlab = wc.l.map(function (x, i) { return i === 7 ? 'Ora' : x; });
    /* cibo */
    var fbody, fa, fb;
    if (foodMode === 'week') {
      var vals = [], labs = [], tc = 0, nn = 0, tw = 0, nw = 0, mp = 0, mc = 0, mf = 0;
      for (var i = 6; i >= 0; i--) {
        var d = S.addDays(now, -i), k = S.dkey(d), t = S.totals(k); vals.push(Math.round(t.kcal)); labs.push(S.DS[d.getDay()]);
        if (t.nFood) { tc += t.kcal; nn++; mp += t.p; mc += t.c; mf += t.f; } if (t.ml) { tw += t.ml; nw++; }
      }
      fbody = chart(vals, labs, { h: 118, goal: g.kcal, on: 6 }); fa = nn ? fmN(tc / nn) : '–'; fb = nw ? litres(tw / nw) + ' L' : '–';
      var mac = nn ? 'P ' + r0(mp / nn) + ' g · C ' + r0(mc / nn) + ' g · G ' + r0(mf / nn) + ' g al giorno' : 'Nessun dato registrato';
      fbody += '<div class="g" style="text-align:center;margin-top:-4px">Macronutrienti medi: ' + mac + '</div>';
    } else {
      var items = S.foodOf(S.dkey()), per = { bk: 0, lu: 0, di: 0, sn: 0, free: 0 };
      items.forEach(function (x) { per[x.meal || 'free'] += S.calc(x).kcal; });
      var tt = S.totals(S.dkey());
      fbody = chart([per.bk, per.lu, per.di, per.sn, per.free].map(r0), ['Colaz.', 'Pranzo', 'Cena', 'Spunt.', 'Altro'], { h: 118 }) + '<div class="g" style="text-align:center;margin-top:-4px">Oggi · P ' + r0(tt.p) + ' g · C ' + r0(tt.c) + ' g · G ' + r0(tt.f) + ' g</div>';
      fa = fmN(tt.kcal); fb = litres(tt.ml) + ' L';
    }
    /* sonno */
    var sl = [], sv = [], sd = [];
    for (var j = 6; j >= 0; j--) { var dd = S.addDays(now, -j), rec = s.sleep[S.dkey(dd)]; sv.push(rec ? rec.min : 0); sd.push(S.DS[dd.getDay()].charAt(0)); }
    var recs = sv.filter(function (x) { return x > 0; }), avgS = recs.length ? recs.reduce(function (a, b) { return a + b; }, 0) / recs.length : 0;
    var todaySl = s.sleep[S.dkey()], qs = []; Object.keys(s.sleep).sort().slice(-7).forEach(function (k) { qs.push(s.sleep[k].q); });
    var avgQ = qs.length ? Home.QL[Math.round(qs.reduce(function (a, b) { return a + b; }, 0) / qs.length)] : '–';
    var hist = [['Storico allenamenti', 'hist'], ['Storico del sonno', 'sleephist']].map(function (r) { return '<div class="lrow press" data-act="' + r[1] + '"><div style="flex:1"><div class="t">' + r[0] + '</div></div>' + ic('chevron-right', 17, 'color:var(--tx3)') + '</div>'; });

    el.innerHTML = '<div class="col">' +
      '<div class="h1 rise" style="--i:0;padding:14px 2px 0">Statistiche</div>' +
      '<div class="sec rise" style="--i:1"><b>Allenamenti</b><span data-act="work" style="cursor:pointer">Programma</span></div>' +
      '<div class="card rise" style="--i:2;overflow:hidden"><div style="padding:14px;display:flex;flex-direction:column;gap:14px"><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">' + tile('Sessioni', total) + tile('Frequenza', S.nf(freq, 1), '/sett.') + tile('Durata', avgMin, 'min') + '</div>' +
      '<div><div class="g" style="margin-bottom:8px">Sessioni a settimana · ultime 8</div>' + (total ? chart(wc.v, wlab, { h: 96, on: 7 }) : '<div class="empty" style="padding:22px 0">Completa il primo allenamento per vedere i progressi.</div>') + '</div></div>' + hist[0] + '</div>' +
      '<div class="sec rise" style="--i:3"><b>Alimentazione</b><span data-act="food" style="cursor:pointer">Apri diario</span></div>' +
      '<div class="card rise" style="--i:4;padding:14px;display:flex;flex-direction:column;gap:14px"><div class="row" style="justify-content:space-between"><div class="seg"><button data-act="fm:day" class="' + (foodMode === 'day' ? 'on' : '') + '">Giorno</button><button data-act="fm:week" class="' + (foodMode === 'week' ? 'on' : '') + '">Settimana</button></div><span class="g">' + (foodMode === 'week' ? 'kcal al giorno' : 'kcal per pasto') + '</span></div>' + fbody +
      '<div style="display:flex;gap:8px"><div class="tile" style="flex:1"><div class="l">' + (foodMode === 'week' ? 'Media calorie' : 'Calorie oggi') + '</div><div class="v">' + fa + '</div></div><div class="tile" style="flex:1"><div class="l">' + (foodMode === 'week' ? 'Idratazione media' : 'Bevande oggi') + '</div><div class="v">' + fb + '</div></div></div></div>' +
      '<div class="sec rise" style="--i:5"><b>Sonno</b><span data-act="sleephist" style="cursor:pointer">Storico</span></div>' +
      '<div class="card rise" style="--i:6;padding:14px;display:flex;flex-direction:column;gap:14px"><div class="row" style="justify-content:space-between"><div class="row" style="gap:6px;font-size:15px;font-weight:500">' + ic('moon', 18, 'color:var(--moon)') + 'Stanotte</div><button class="pill press" data-act="sleep">' + ic('plus', 14) + (todaySl ? 'Modifica' : 'Registra') + '</button></div>' +
      '<div class="row" style="justify-content:space-between;align-items:flex-end"><div><div style="font-size:28px;font-weight:500;line-height:1.1;letter-spacing:-0.01em">' + (todaySl ? S.fmtMin(todaySl.min) : '– h – min') + '</div><div class="g" style="margin-top:4px">' + (todaySl ? 'Letto ' + todaySl.bed + ' · Sveglia ' + todaySl.wake : 'Nessuna registrazione') + '</div></div>' + (todaySl ? '<span class="chip">Qualità: ' + Home.QL[todaySl.q] + '</span>' : '') + '</div>' +
      chart(sv, sd, { h: 96, on: 6, cls: 'moon' }) +
      '<div style="display:flex;gap:8px"><div class="tile" style="flex:1"><div class="l">Durata media</div><div class="v">' + (avgS ? S.fmtMin(avgS) : '–') + '</div></div><div class="tile" style="flex:1"><div class="l">Qualità media</div><div class="v">' + avgQ + '</div></div></div></div>' +
      '</div>';
    if (anim !== false) animBars(el);
  }
  function fmN(x) { return S.nf(x, 0); }

  function action(a) {
    var p = a.split(':');
    if (p[0] === 'fm') { foodMode = p[1]; App.refresh(false); }
    else if (p[0] === 'hist') histPage();
    else if (p[0] === 'sleephist') sleepHistPage();
  }

  /* ---------- storico allenamenti ---------- */
  function histPage() {
    var ses = ST().sessions.slice().reverse();
    var rows = ses.map(function (x) {
      var d = S.pkey(x.date);
      return '<div class="lrow press" data-sid="' + x.id + '"><div class="ic">' + ic('stretching', 18) + '</div><div style="flex:1;min-width:0"><div class="t">' + esc(x.name) + '</div><div class="s">' + S.DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + S.MON[d.getMonth()] + ' · ' + x.phase + ' sett. ' + (x.cw + 1) + '</div></div><div class="vv">' + Math.round(x.dur / 60) + ' min<br>' + x.setsDone + ' serie</div></div>';
    }).join('');
    var p = pushPage({
      html: backHdr('Storico allenamenti', 'Tutte le sessioni completate') + (ses.length ? '<div class="card" style="overflow:hidden;margin-top:12px">' + rows + '</div>' : '<div class="card empty" style="margin-top:12px">Ancora nessun allenamento completato.</div>')
    });
    wireBack(p);
    $$('[data-sid]', p.el).forEach(function (r) { r.addEventListener('click', function () { H.tap(); var x = ST().sessions.filter(function (y) { return y.id === r.dataset.sid; })[0]; if (x) sessionDetail(x); }); });
  }
  function sessionDetail(x) {
    var ex = x.ex.map(function (e) { return '<div class="exr" style="cursor:default"><b>' + esc(e.name) + '</b><span>' + e.setsDone + '/' + e.setsPlanned + ' serie' + (e.secs ? ' · ' + e.secs + ' s' : '') + '</span></div>'; }).join('');
    fcard({ title: x.name, sub: x.date + ' · ' + Math.round(x.dur / 60) + ' min · ~' + x.kcal + ' kcal (stima)', body: '<div style="max-height:46vh;overflow:auto">' + ex + '</div>' + (x.rating !== undefined ? '<div class="note">Come è andata: ' + ['Male', 'Bene', 'Benissimo'][x.rating] + ' · Difficoltà: ' + ['Facile', 'Giusta', 'Difficile'][x.diff] + '</div>' : ''), acts: [{ l: 'Chiudi', pri: true }] });
  }
  /* ---------- storico sonno ---------- */
  function sleepHistPage() {
    var keys = Object.keys(ST().sleep).sort().reverse();
    var rows = keys.map(function (k) { var r = ST().sleep[k], d = S.pkey(k); return '<div class="lrow press" data-sk="' + k + '"><div class="ic">' + ic('moon', 18, 'color:var(--moon)') + '</div><div style="flex:1"><div class="t">' + S.fmtMin(r.min) + '</div><div class="s">' + S.DS[d.getDay()] + ' ' + d.getDate() + ' ' + S.MON[d.getMonth()] + ' · ' + r.bed + ' → ' + r.wake + '</div></div><div class="vv">' + Home.QL[r.q] + '</div></div>'; }).join('');
    var p = pushPage({ html: backHdr('Storico del sonno', 'Tocca una notte per modificarla') + (keys.length ? '<div class="card" style="overflow:hidden;margin-top:12px">' + rows + '</div>' : '<div class="card empty" style="margin-top:12px">Nessuna notte registrata.</div>') });
    wireBack(p);
    $$('[data-sk]', p.el).forEach(function (r) { r.addEventListener('click', function () { H.tap(); Home.sleepCard(r.dataset.sk, function () { p.close(); setTimeout(sleepHistPage, 300); }); }); });
  }

  window.backHdr = function (t, sub) {
    return '<div style="padding:10px 2px 0;display:flex;flex-direction:column;gap:10px"><button class="rbtn press" data-back aria-label="Indietro">' + ic('chevron-left', 20) + '</button><div><div class="h1">' + t + '</div>' + (sub ? '<div style="font-size:14px;color:var(--tx2b);margin-top:2px">' + sub + '</div>' : '') + '</div></div>';
  };
  window.wireBack = function (p) { var b = $('[data-back]', p.el); if (b) b.addEventListener('click', function () { H.tap(); p.back(); }); };

  window.Stats = { render: render, action: action, histPage: histPage, chart: chart };
})();
