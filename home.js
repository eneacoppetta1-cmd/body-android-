/* BODY - Home + carte rapide (sonno, acqua, bevande) */
(function () {
  var S = Store, ST = function () { return S.get(); };
  var QL = ['Scarso', 'Discreto', 'Buono'];

  function litres(ml) { return (ml / 1000).toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  window.litres = litres;

  function sleepToday() { return ST().sleep[S.dkey()] || null; }
  function lastSleep() {
    var k = Object.keys(ST().sleep).sort(); return k.length ? ST().sleep[k[k.length - 1]] : null;
  }

  /* ---------- carta sonno ---------- */
  function sleepCard(dateKey, after) {
    dateKey = dateKey || S.dkey();
    var cur = ST().sleep[dateKey], prev = lastSleep();
    var bed = cur ? cur.bed : (prev ? prev.bed : '23:30'), wake = cur ? cur.wake : (prev ? prev.wake : '07:00'), q = cur ? cur.q : 1;
    var body = '<div style="display:flex;gap:10px"><div class="fld" style="flex:1"><label>Vado a dormire</label><input class="inp" type="time" id="sl-bed" value="' + bed + '"></div><div class="fld" style="flex:1"><label>Mi sveglio</label><input class="inp" type="time" id="sl-wake" value="' + wake + '"></div></div>' +
      '<div style="text-align:center"><div style="font-size:28px;font-weight:500;letter-spacing:-0.01em" id="sl-dur"></div><div class="g">durata del sonno</div></div>' +
      '<div class="fld"><label>Qualità percepita</label><div class="q3" id="sl-q">' + QL.map(function (l, i) { return '<button data-i="' + i + '" class="' + (i === q ? 'on' : '') + '">' + l + '</button>'; }).join('') + '</div></div>' +
      (!cur && prev ? '<div class="note">Orari proposti dall\'ultima registrazione: modificali se serve.</div>' : '');
    var api = fcard({
      title: cur ? 'Modifica il sonno' : 'Registra il sonno', sub: 'Stanotte', body: body,
      acts: [{ l: 'Annulla' }, { l: 'Salva', pri: true, fn: function () {
        var b = $('#sl-bed', api.el).value, w = $('#sl-wake', api.el).value; if (!b || !w) { toast('Inserisci entrambi gli orari'); return false; }
        ST().sleep[dateKey] = { bed: b, wake: w, q: q, min: S.sleepMin(b, w) }; S.save(); H.ok(); toast('Sonno salvato'); if (after) after(); App.refresh();
      } }].concat(cur ? [] : [])
    });
    function upd() { var b = $('#sl-bed', api.el).value, w = $('#sl-wake', api.el).value; $('#sl-dur', api.el).textContent = (b && w) ? S.fmtMin(S.sleepMin(b, w)) : '–'; }
    $('#sl-bed', api.el).addEventListener('input', upd); $('#sl-wake', api.el).addEventListener('input', upd); upd();
    $$('#sl-q button', api.el).forEach(function (bt) { bt.addEventListener('click', function () { H.tap(); q = +bt.dataset.i; $$('#sl-q button', api.el).forEach(function (x) { x.classList.toggle('on', x === bt); }); }); });
    return api;
  }

  /* ---------- carta acqua / bevanda ---------- */
  var DRINKS = [
    { id: 'caffe', n: 'Caffè', ml: 30, kcal: 2, p: 0.1, c: 0.3, f: 0 },
    { id: 'te', n: 'Tè', ml: 200, kcal: 0, p: 0, c: 0, f: 0 },
    { id: 'succo', n: 'Succo', ml: 200, kcal: 90, p: 0.8, c: 21, f: 0.2 },
    { id: 'latte', n: 'Latte', ml: 200, kcal: 92, p: 6.6, c: 9.6, f: 3.6 }
  ];
  function addDrink(d, key) {
    key = key || S.dkey(); S.drinksOf(key).push({ id: S.uid(), name: d.name, ml: d.ml, kcal: d.kcal || 0, p: d.p || 0, c: d.c || 0, f: d.f || 0, t: Date.now() });
    S.save(); H.ok();
  }
  function quickWater(ml, key) { addDrink({ name: 'Acqua', ml: ml }, key); toast('+' + ml + ' ml'); App.refresh(); }

  function waterCard(key) {
    key = key || S.dkey(); var ml = 250, st = stepper(250, 50, 0, 3000, 'ml');
    var api = fcard({
      title: 'Registra acqua', sub: 'Oggi: ' + litres(S.totals(key).ml) + ' / ' + litres(ST().goals.water) + ' L',
      body: '<div class="wrapc" style="justify-content:center">' + [150, 250, 330, 500].map(function (v) { return '<button class="chip lg" data-v="' + v + '">' + ic('droplet', 15, 'color:var(--water)') + v + ' ml</button>'; }).join('') + '</div>' + st.html,
      acts: [{ l: 'Annulla' }, { l: 'Aggiungi', pri: true, fn: function () { if (ml > 0) quickWater(ml, key); } }]
    });
    var sc = st.bind(api.el, function (v) { ml = v; });
    $$('.chip[data-v]', api.el).forEach(function (c) { c.addEventListener('click', function () { H.tap(); ml = +c.dataset.v; $('.stepper input', api.el).value = ml; }); });
    return api;
  }
  function drinkCard(d, key) {
    key = key || S.dkey();
    var ml = d.ml, name = d.n, kc = d.kcal, st = stepper(ml, 10, 0, 2000, 'ml');
    var api = fcard({
      title: name, sub: kc ? 'Valori stimati per la quantità scelta' : null,
      body: st.html + '<div class="tile" style="text-align:center"><div class="g">Energia</div><div style="font-size:18px;font-weight:500" id="dk-k">' + Math.round(kc * ml / d.ml) + ' <small style="font-size:12px;color:var(--tx2);font-weight:400">kcal</small></div></div>',
      acts: [{ l: 'Annulla' }, { l: 'Aggiungi', pri: true, fn: function () { var f = ml / d.ml; addDrink({ name: name, ml: ml, kcal: Math.round(d.kcal * f), p: r1(d.p * f), c: r1(d.c * f), f: r1(d.f * f) }, key); toast(name + ' aggiunto'); App.refresh(); } }]
    });
    function r1(x) { return Math.round(x * 10) / 10; }
    st.bind(api.el, function (v) { ml = v; $('#dk-k', api.el).firstChild.nodeValue = Math.round(d.kcal * v / d.ml) + ' '; });
    return api;
  }
  function customDrinkCard(key) {
    key = key || S.dkey();
    var api = fcard({
      title: 'Altra bevanda', sub: 'Le calorie sono facoltative',
      body: '<div class="fld"><label>Nome</label><input class="inp" id="cd-n" placeholder="Per esempio Spremuta"></div><div style="display:flex;gap:10px"><div class="fld" style="flex:1"><label>Quantità (ml)</label><input class="inp" id="cd-ml" inputmode="numeric" value="200"></div><div class="fld" style="flex:1"><label>Energia (kcal)</label><input class="inp" id="cd-k" inputmode="numeric" placeholder="0"></div></div>',
      acts: [{ l: 'Annulla' }, { l: 'Aggiungi', pri: true, fn: function () {
        var n = $('#cd-n', api.el).value.trim() || 'Bevanda', ml = parseFloat($('#cd-ml', api.el).value) || 0, k = parseFloat($('#cd-k', api.el).value) || 0;
        if (ml <= 0) { toast('Inserisci la quantità'); return false; }
        addDrink({ name: n, ml: ml, kcal: k }, key); toast(n + ' aggiunto'); App.refresh();
      } }]
    });
  }

  /* ---------- Home ---------- */
  function render(el, anim) {
    var now = new Date(), s = ST(), tot = S.totals(S.dkey()), cy = Plan.cycle();
    var name = s.profile.name || '', ini = (name || 'B').charAt(0).toUpperCase();
    var mon = S.monday(now), cal = '';
    for (var i = 0; i < 7; i++) {
      var d = S.addDays(mon, i), today = S.dkey(d) === S.dkey(now), sun = d.getDay() === 0;
      cal += '<div class="d' + (today ? ' today' : '') + (sun ? ' sun' : '') + '"><span class="l">' + S.DS[d.getDay()] + '</span><div class="c press">' + d.getDate() + '</div></div>';
    }
    /* card allenamento */
    var tw = Plan.todayWorkout(), todaySes = s.sessions.filter(function (x) { return x.date === S.dkey(); })[0], live = s.live;
    var title, sub, badge = '', btn, act;
    if (live) { title = live.name; sub = 'Allenamento in pausa · ' + live.doneSets + (live.doneSets === 1 ? ' serie fatta' : ' serie fatte'); btn = 'Riprendi allenamento'; act = 'resume'; }
    else if (tw) {
      var b = Plan.build(tw); title = Plan.WORKOUTS[tw].name; sub = 'Oggi · ' + b.totalSets + ' serie · ' + b.minutes + ' min';
      if (todaySes && todaySes.wk === tw) { badge = '<div class="badge">' + ic('circle-check', 15) + 'Completato</div>'; btn = 'Inizia un altro allenamento'; act = 'prog'; }
      else { btn = 'Inizia l\'allenamento'; act = 'start:' + tw; }
    } else {
      var nx = Plan.nextWorkout(); title = 'Giorno di riposo'; sub = 'Prossimo · ' + S.DAYS[nx.date.getDay()] + ' · ' + Plan.WORKOUTS[nx.wk].name; btn = 'Vedi il programma'; act = 'prog';
    }
    var st0 = 'style="width:0"', pct = function (v, t) { return Math.max(0, Math.min(100, t ? v / t * 100 : 0)); };
    var wp = pct(tot.ml, s.goals.water);
    var wk = S.sessionsInWeek(mon), wmin = Math.round(wk.reduce(function (a, x) { return a + x.dur; }, 0) / 60), wsets = wk.reduce(function (a, x) { return a + (x.setsDone || 0); }, 0);
    /* sonno */
    var sl = sleepToday(), q = sl ? sl.q : -1;
    var sleepH = sl ? S.fmtMin(sl.min) : '– h – min';
    var segs = [0, 1, 2].map(function (i) { return '<div style="flex:1;height:6px;border-radius:3px;background:' + (i <= q ? 'var(--ink)' : 'var(--barOff)') + '"></div>'; }).join('');
    var labs = QL.map(function (l, i) { return '<span' + (i === q ? ' style="color:var(--tx);font-weight:500"' : '') + '>' + l + '</span>'; }).join('');

    el.innerHTML =
      '<div class="col">' +
      '<div class="row rise" style="--i:0;justify-content:space-between;padding:16px 2px 0"><div><div class="h1">Ciao' + (name ? ', ' + esc(name) : '') + '</div><div style="font-size:14px;color:var(--tx2b);margin-top:2px">' + S.DAYS[now.getDay()] + ' ' + now.getDate() + ' ' + S.MON[now.getMonth()] + '</div></div><button class="avatar press" data-act="profile" aria-label="Profilo">' + esc(ini) + '</button></div>' +
      '<div class="cal rise" style="--i:1">' + cal + '</div>' +
      '<div class="card rise" style="--i:2;border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:14px">' +
      '<div class="row" style="gap:12px;cursor:pointer" data-act="prog"><div class="ic ic40">' + ic('stretching', 20) + '</div><div style="flex:1;min-width:0"><div style="font-size:19px;font-weight:500;line-height:1.2">' + esc(title) + '</div><div style="font-size:13px;color:var(--tx2);margin-top:2px">' + esc(sub) + '</div></div>' + badge + '</div>' +
      '<button class="btnb press" data-act="' + act + '">' + ic('player-play', 16) + btn + '</button></div>' +
      '<div class="hscroll rise" style="--i:3">' +
      '<div class="hcard press" style="width:208px" data-act="food"><div style="padding:12px 14px 0"><div style="font-size:15px;font-weight:500">Alimentazione</div><div style="font-size:12px;color:var(--tx2);margin-top:1px">' + fmt.n(tot.kcal) + ' / ' + fmt.n(s.goals.kcal) + ' kcal</div></div>' +
      '<svg width="208" height="64" viewBox="0 0 208 64" style="position:absolute;left:0;bottom:0" role="img" aria-label="Ciotola con verdure"><ellipse cx="104" cy="60" rx="42" ry="4" fill="var(--bowl)"/><circle cx="84" cy="30" r="8" fill="#E4453A"/><circle cx="102" cy="24" r="10" fill="#6BB04A"/><circle cx="121" cy="29" r="9" fill="#F3B63F"/><path d="M66 32 H142 C142 50 127 60 104 60 C81 60 66 50 66 32 Z" fill="#E8734A"/></svg></div>' +
      '<div class="hcard press" style="width:320px" data-act="water"><div style="padding:12px 14px 0;display:flex;flex-direction:column;gap:8px;position:relative"><div class="row" style="gap:6px;font-size:15px;font-weight:500">' + ic('droplet', 18, 'color:var(--water)') + 'Acqua</div><div style="font-size:24px;font-weight:500;line-height:1.1;letter-spacing:-0.01em">' + litres(tot.ml) + ' L <span style="font-size:12px;font-weight:400;color:var(--tx2)">/ ' + litres(s.goals.water) + ' L</span></div><div style="width:130px;height:4px;border-radius:2px;background:var(--track2)"><div data-w="' + wp + '" style="width:' + (anim ? 0 : wp) + '%;height:4px;border-radius:2px;background:var(--ink);transition:width .9s var(--ease)"></div></div></div>' +
      '<svg class="wave" width="320" height="34" viewBox="0 0 320 34" preserveAspectRatio="none" style="position:absolute;left:0;bottom:0"><path d="M0 14 C40 4 80 4 120 14 C160 24 200 24 240 14 C270 7 295 8 320 12 V34 H0 Z" fill="var(--wave1)"/><path d="M0 24 C40 16 80 16 120 24 C160 32 200 32 240 24 C270 18 295 19 320 22 V34 H0 Z" fill="var(--wave2)"/></svg></div></div>' +
      '<div class="sec rise" style="--i:4;margin-top:2px"><b>Statistiche</b><span data-act="stats" style="cursor:pointer">Vedi tutto</span></div>' +
      '<div class="hscroll rise" style="--i:5">' +
      sc('stretching', 'Allenamenti', wk.length, 'questa settimana', 'work') + sc('clock', 'Tempo', wmin + ' min', 'questa settimana', 'stats') + sc('repeat', 'Serie', wsets, 'completate in settimana', 'stats') + '</div>' +
      '<div class="card rise press" style="--i:6;padding:14px;display:flex;flex-direction:column;gap:12px" data-act="sleep"><div class="row" style="justify-content:space-between"><div class="row" style="gap:6px;font-size:15px;font-weight:500">' + ic('moon', 18, 'color:var(--moon)') + 'Sonno</div><span class="pill" data-act="sleep">' + ic('plus', 14) + (sl ? 'Modifica' : 'Registra') + '</span></div>' +
      '<div class="row" style="align-items:baseline;gap:6px"><span style="font-size:28px;font-weight:500;line-height:1.1;letter-spacing:-0.01em">' + sleepH + '</span><span class="g">' + (sl ? 'stanotte' : 'nessuna registrazione') + '</span></div>' +
      '<div><div style="display:flex;gap:6px">' + segs + '</div><div style="display:flex;justify-content:space-between;margin-top:6px;font-size:12px;color:var(--tx2)">' + labs + '</div></div></div>' +
      '</div>';
    if (anim) animBars(el);
  }
  function sc(icn, t, v, s, act) { return '<div class="hcard sc press" data-act="' + act + '"><div class="t">' + ic(icn, 16) + t + '</div><div class="v">' + v + '</div><div class="s">' + s + '</div></div>'; }

  window.Home = { render: render, sleepCard: sleepCard, waterCard: waterCard, drinkCard: drinkCard, customDrinkCard: customDrinkCard, quickWater: quickWater, DRINKS: DRINKS, addDrink: addDrink, QL: QL };
})();
