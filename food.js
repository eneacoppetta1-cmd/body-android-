/* BODY - Alimentazione: riepilogo, diario, bevande, aggiunta (cerca / scansiona / manuale / foto con Gemini) */
(function () {
  var S = Store, ST = function () { return S.get(); };
  var date = S.dkey();
  var MEALS = [['bk', 'Colazione', 'coffee'], ['lu', 'Pranzo', 'salad'], ['di', 'Cena', 'soup'], ['sn', 'Spuntini', 'cookie'], ['free', 'Senza pasto', 'bookmark']];
  var SRC = { ver: ['Verificato', 'ok'], inc: ['Incompleto', 'warn'], miss: ['Dati mancanti', 'warn'], est: ['Stimato', ''], man: ['Manuale', ''], ia: ['Stima IA', ''] };
  function mealByHour() { var h = new Date().getHours() + new Date().getMinutes() / 60; return h < 11 ? 'bk' : h < 16 ? 'lu' : h < 18.5 ? 'sn' : 'di'; }
  function r0(x) { return Math.round(x); }
  function fm(x) { return S.nf(x, 0); }
  function dateLabel(k) {
    var d = S.pkey(k), t = S.dkey(), diff = S.daysBetween(S.pkey(t), d);
    var base = d.getDate() + ' ' + S.MON[d.getMonth()];
    return diff === 0 ? 'Oggi · ' + base : diff === -1 ? 'Ieri · ' + base : diff === 1 ? 'Domani · ' + base : S.DS[d.getDay()] + ' · ' + base;
  }

  /* ---------- schermata ---------- */
  function render(el, anim) {
    var s = ST(), g = s.goals, tot = S.totals(date), items = S.foodOf(date);
    var pc = function (v, t) { return Math.max(0, Math.min(100, t ? v / t * 100 : 0)); };
    var bw = function (p, st) { return '<div class="bar' + (st || '') + '"><i data-w="' + p + '" style="width:' + (anim ? 0 : p) + '%' + (st === ' wat' ? ';background:var(--water)' : '') + '"></i></div>'; };
    var left = g.kcal - tot.kcal;
    var macros = [['Proteine', tot.p, g.p], ['Carboidrati', tot.c, g.c], ['Grassi', tot.f, g.f]].map(function (m) {
      return '<div style="min-width:0"><div class="g">' + m[0] + '</div><div style="font-size:15px;font-weight:500;margin:2px 0 6px">' + fm(m[1]) + ' <span style="font-size:12px;font-weight:400;color:var(--tx2)">/ ' + m[2] + ' g</span></div>' + bw(pc(m[1], m[2])) + '</div>';
    }).join('');
    var meals = MEALS.map(function (m) {
      var its = items.filter(function (x) { return (x.meal || 'free') === m[0]; }), kc = 0;
      its.forEach(function (x) { kc += S.calc(x).kcal; });
      var rows = its.map(function (x) {
        var c = S.calc(x);
        return '<div class="fit" data-act="edit:' + x.id + '"><div style="flex:1;min-width:0"><div class="n" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(x.name) + '</div><div class="m">' + r0(c.kcal) + ' kcal · P ' + r0(c.p) + ' · C ' + r0(c.c) + ' · G ' + r0(c.f) + '</div></div><div class="qchip press">' + r0(x.qty) + ' ' + (x.unit || 'g') + ic('pencil', 12, 'color:var(--tx2)') + '</div></div>';
      }).join('');
      var sub = m[0] === 'free' ? (its.length ? its.length + (its.length === 1 ? ' alimento' : ' alimenti') : 'Aggiungi senza assegnare') : (its.length ? its.length + (its.length === 1 ? ' alimento' : ' alimenti') : 'Ancora niente');
      return '<div class="meal"' + (its.length ? ' style="padding-bottom:10px"' : '') + '><div class="ic" style="' + (m[0] === 'free' ? 'background:transparent;border:0.5px dashed var(--goal)' : '') + '">' + ic(m[2], 18) + '</div><div class="mt" style="flex:1;min-width:0"><b>' + m[1] + '</b><span>' + sub + '</span></div>' + (m[0] !== 'free' ? '<span style="font-size:14px;font-weight:500;' + (its.length ? '' : 'color:var(--tx3)') + '">' + r0(kc) + ' kcal</span>' : '') + '<button class="plus press" data-act="add:' + m[0] + '" aria-label="Aggiungi">' + ic('plus', 16) + '</button></div>' + rows;
    }).join('');
    var dr = S.drinksOf(date);
    var chips = [150, 250, 500].map(function (v) { return '<button class="chip lg press" style="flex:1;justify-content:center;height:34px;border-radius:17px;font-size:13px" data-act="w:' + v + '">' + ic('droplet', 15, 'color:var(--water)') + v + ' ml</button>'; }).join('');
    var dchips = Home.DRINKS.map(function (d) { return '<button class="chip press" data-act="d:' + d.id + '" style="height:30px">' + d.n + ' <span style="font-size:11px;font-weight:400;color:var(--tx2)">' + d.kcal + ' kcal</span></button>'; }).join('') + '<button class="chip press" style="height:30px" data-act="d:custom">+ Altra</button>';
    var dlist = dr.length ? '<div style="border-top:0.5px solid var(--sep);padding-top:6px">' + dr.slice().reverse().slice(0, 6).map(function (d) { return '<div class="fit" style="padding:6px 0 0 0" data-act="deldrink:' + d.id + '"><div style="flex:1"><div class="n">' + esc(d.name) + '</div><div class="m">' + (d.kcal ? d.kcal + ' kcal' : 'senza energia') + '</div></div><div class="qchip">' + d.ml + ' ml' + ic('x', 12, 'color:var(--tx2)') + '</div></div>'; }).join('') + '</div>' : '';
    el.innerHTML = '<div class="col">' +
      '<div class="row rise" style="--i:0;justify-content:space-between;padding:14px 2px 0;align-items:flex-start"><div><div class="h1">Alimentazione</div><div class="dsel"><button data-act="dprev" aria-label="Giorno precedente">' + ic('chevron-left', 16, 'color:var(--tx2)') + '</button><span>' + dateLabel(date) + '</span><button data-act="dnext" aria-label="Giorno successivo">' + ic('chevron-right', 16, 'color:var(--tx2)') + '</button></div></div><button class="rbtn press" style="width:44px;height:44px" data-act="goals" aria-label="Obiettivi">' + ic('target', 21) + '</button></div>' +
      '<div class="card rise" style="--i:1;padding:16px;display:flex;flex-direction:column;gap:14px"><div><div class="row" style="justify-content:space-between;align-items:baseline"><div><span style="font-size:34px;font-weight:500;line-height:1.1;letter-spacing:-0.02em">' + fm(tot.kcal) + '</span> <span style="font-size:14px;color:var(--tx2)">/ ' + fm(g.kcal) + ' kcal</span></div><span style="font-size:13px;font-weight:500">' + (left >= 0 ? fm(left) + ' rimaste' : fm(-left) + ' oltre') + '</span></div><div style="margin-top:10px">' + bw(pc(tot.kcal, g.kcal), ' t8') + '</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px">' + macros + '</div>' +
      '<div style="border-top:0.5px solid var(--sep);padding-top:12px"><div class="row" style="gap:10px">' + ic('droplet', 20, 'color:var(--water)') + '<div style="flex:1"><div class="row" style="justify-content:space-between;font-size:13px"><b>Idratazione</b><span style="color:var(--tx2)">' + litres(tot.ml) + ' / ' + litres(g.water) + ' L</span></div><div style="margin-top:6px">' + bw(pc(tot.ml, g.water), ' wat') + '</div></div></div></div></div>' +
      '<div class="sec rise" style="--i:2"><b>Aggiungi cibo</b></div>' +
      '<div class="row rise" style="--i:3;gap:8px">' + [['search', 'Cerca', 'search'], ['barcode', 'Scansiona', 'scan'], ['pencil', 'Manuale', 'manual'], ['camera', 'Foto', 'photo']].map(function (t) { return '<button class="addt press" data-act="' + t[2] + '">' + ic(t[0], 21) + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="sec rise" style="--i:4"><b>Diario alimentare</b><span>' + items.length + (items.length === 1 ? ' voce' : ' voci') + '</span></div>' +
      '<div class="card rise" style="--i:5;overflow:hidden">' + meals + '</div>' +
      '<div class="sec rise" style="--i:6"><b>Bevande</b><span>' + litres(tot.ml) + ' / ' + litres(g.water) + ' L</span></div>' +
      '<div class="card rise" style="--i:7;padding:14px;display:flex;flex-direction:column;gap:12px"><div class="row" style="gap:8px">' + chips + '</div><div class="wrapc" style="border-top:0.5px solid var(--sep);padding-top:12px">' + dchips + '</div>' + dlist + '</div>' +
      '</div>';
    if (anim) animBars(el);
  }

  /* ---------- azioni ---------- */
  function action(a, el) {
    var p = a.split(':'), k = p[0];
    if (k === 'dprev') { date = S.dkey(S.addDays(S.pkey(date), -1)); App.refresh(true); }
    else if (k === 'dnext') { date = S.dkey(S.addDays(S.pkey(date), 1)); App.refresh(true); }
    else if (k === 'goals') goalsCard();
    else if (k === 'add') addChooser(p[1]);
    else if (k === 'search') searchCard(mealByHour());
    else if (k === 'scan') scanFlow(mealByHour());
    else if (k === 'manual') manualCard(mealByHour());
    else if (k === 'photo') photoFlow(mealByHour());
    else if (k === 'edit') editCard(p[1]);
    else if (k === 'w') Home.quickWater(+p[1], date);
    else if (k === 'd') { if (p[1] === 'custom') Home.customDrinkCard(date); else Home.drinkCard(Home.DRINKS.filter(function (d) { return d.id === p[1]; })[0], date); }
    else if (k === 'deldrink') { var l = S.drinksOf(date), i = l.findIndex(function (x) { return x.id === p[1]; }); if (i >= 0) confirmCard('Eliminare ' + l[i].name + '?', function () { l.splice(i, 1); S.save(); H.tap(); App.refresh(); }); }
  }
  function confirmCard(title, fn, sub, label) {
    fcard({ title: title, sub: sub, acts: [{ l: 'Annulla' }, { l: label || 'Elimina', pri: true, fn: fn }] });
  }

  function addChooser(meal) {
    var nm = MEALS.filter(function (m) { return m[0] === meal; })[0][1];
    var api = fcard({
      title: 'Aggiungi a ' + nm.toLowerCase(), sub: 'Scegli come inserire l\'alimento',
      body: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + [['search', 'Cerca', 'search'], ['barcode', 'Scansiona', 'scan'], ['pencil', 'Manuale', 'manual'], ['camera', 'Foto', 'photo']].map(function (t) { return '<button class="addt press" style="height:72px;background:var(--tile);box-shadow:none" data-go="' + t[2] + '">' + ic(t[0], 22) + t[1] + '</button>'; }).join('') + '</div>'
    });
    $$('[data-go]', api.el).forEach(function (b) { b.addEventListener('click', function () { H.tap(); api.close(); var g = b.dataset.go; setTimeout(function () { ({ search: searchCard, scan: scanFlow, manual: manualCard, photo: photoFlow })[g](meal); }, 200); }); });
  }

  /* chip pasti riutilizzabile */
  function mealChips(sel) {
    return '<div class="fld"><label>Pasto</label><div class="wrapc" id="mchips">' + MEALS.map(function (m) { return '<button class="chip' + (m[0] === sel ? ' sel' : '') + '" data-m="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div></div>';
  }
  function bindMeals(root, set) {
    $$('#mchips .chip', root).forEach(function (c) { c.addEventListener('click', function () { H.tap(); set(c.dataset.m); $$('#mchips .chip', root).forEach(function (x) { x.classList.toggle('sel', x === c); }); }); });
  }

  /* ---------- cerca ---------- */
  function searchCard(meal) {
    var timer, seq = 0;
    var api = fcard({
      title: 'Cerca un alimento', sub: 'Elenco locale e Open Food Facts',
      body: '<div class="row" style="gap:8px"><input class="inp" id="fs-q" placeholder="Per esempio yogurt greco" autocomplete="off"></div><div id="fs-r" style="max-height:44vh;overflow:auto"></div>',
      acts: [{ l: 'Chiudi' }]
    });
    var q = $('#fs-q', api.el), r = $('#fs-r', api.el), cache = {};
    function row(f) {
      var tag = SRC[f.src] || SRC.est;
      return '<div class="res" data-i="' + esc(f.id) + '"><div style="flex:1;min-width:0"><div class="rn">' + esc(f.name) + '</div><div class="rm">' + (f.brand ? esc(f.brand) + ' · ' : '') + r0(f.k100) + ' kcal / 100 g</div></div><span class="tag ' + tag[1] + '">' + tag[0] + '</span></div>';
    }
    var found = {};
    function show(list, loading, msg) {
      list.forEach(function (f) { found[f.id] = f; });
      r.innerHTML = list.map(row).join('') + (loading ? '<div class="row" style="justify-content:center;padding:14px"><div class="spinner"></div></div>' : '') + (msg ? '<div class="empty">' + msg + '</div>' : '');
    }
    function go() {
      var t = q.value.trim(), my = ++seq; var loc = FoodDB.searchLocal(t); show(loc, t.length >= 3);
      if (t.length < 3) return;
      FoodDB.searchOFF(t).then(function (off) { if (my !== seq) return; show(loc.concat(off), false, off.length || loc.length ? '' : 'Nessun risultato. Prova con un altro nome o usa l\'inserimento manuale.'); })
        .catch(function () { if (my !== seq) return; show(loc, false, loc.length ? 'Open Food Facts non raggiungibile: mostro solo l\'elenco locale.' : 'Nessun risultato e nessuna connessione. Usa l\'inserimento manuale.'); });
    }
    q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(go, 350); });
    r.addEventListener('click', function (e) { var t = e.target.closest('.res'); if (!t) return; H.tap(); var f = found[t.dataset.i]; if (f) { api.close(); setTimeout(function () { qtyCard(f, meal); }, 200); } });
    show(FoodDB.searchLocal(''));
    setTimeout(function () { q.focus(); }, 400);
  }

  /* ---------- quantità e aggiunta ---------- */
  function qtyCard(f, meal) {
    var qty = f.serv && f.serv > 0 ? f.serv : 100, m = meal, st = stepper(qty, 5, 1, 2000, 'grammi');
    var tag = SRC[f.src] || SRC.est;
    var info = (f.ing ? '<div class="note"><b>Ingredienti</b> · ' + esc(f.ing.slice(0, 220)) + (f.ing.length > 220 ? '…' : '') + '</div>' : '') +
      (f.all && f.all.length ? '<div class="note"><b>Allergeni</b> · ' + esc(f.all.join(', ')) + '</div>' : '') +
      (f.src === 'inc' || f.src === 'miss' ? '<div class="note">Alcuni valori nutrizionali mancano nel database: i totali possono essere sottostimati.</div>' : '') +
      (f.src === 'est' ? '<div class="note">Valori indicativi medi per 100 g: puoi correggerli dopo l\'inserimento.</div>' : '');
    var api = fcard({
      title: f.name, sub: (f.brand ? f.brand + ' · ' : '') + tag[0],
      body: st.html + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center" id="qm"></div>' + mealChips(m) + info,
      acts: [{ l: 'Annulla' }, { l: 'Aggiungi', pri: true, fn: function () { addItem(f, qty, m); } }]
    });
    function upd() {
      var x = qty / 100; $('#qm', api.el).innerHTML = [['kcal', f.k100 * x], ['Prot.', f.p100 * x], ['Carb.', f.c100 * x], ['Grassi', f.f100 * x]].map(function (v) { return '<div class="tile" style="padding:8px 4px"><div class="g">' + v[0] + '</div><div style="font-size:16px;font-weight:500">' + r0(v[1]) + '</div></div>'; }).join('');
    }
    st.bind(api.el, function (v) { qty = v; upd(); }); bindMeals(api.el, function (x) { m = x; }); upd();
  }
  function addItem(f, qty, meal, extra) {
    var it = { id: S.uid(), meal: meal, name: f.name, brand: f.brand || '', qty: qty, unit: f.unit || 'g', k100: f.k100, p100: f.p100, c100: f.c100, f100: f.f100, src: f.src || 'est', ing: f.ing || '', all: f.all || [], code: f.code || '' };
    S.foodOf(date).push(it); S.save(); H.ok(); toast(f.name + ' aggiunto'); App.refresh();
  }
  function editCard(id) {
    var l = S.foodOf(date), it = l.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    var qty = it.qty, m = it.meal || 'free', st = stepper(qty, 5, 1, 3000, 'grammi'), tag = SRC[it.src] || SRC.est;
    var api = fcard({
      title: it.name, sub: tag[0] + ' · tocca per correggere quantità e valori',
      body: st.html + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center" id="qm"></div>' +
        '<div class="fld"><label>Valori per 100 g (modificabili)</label><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px"><input class="inp" style="padding:0 6px;text-align:center" id="e-k" inputmode="decimal" value="' + r0(it.k100) + '"><input class="inp" style="padding:0 6px;text-align:center" id="e-p" inputmode="decimal" value="' + S.r1(it.p100) + '"><input class="inp" style="padding:0 6px;text-align:center" id="e-c" inputmode="decimal" value="' + S.r1(it.c100) + '"><input class="inp" style="padding:0 6px;text-align:center" id="e-f" inputmode="decimal" value="' + S.r1(it.f100) + '"></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center" class="g"><span>kcal</span><span>Prot.</span><span>Carb.</span><span>Grassi</span></div></div>' + mealChips(m) +
        (it.ing ? '<div class="note"><b>Ingredienti</b> · ' + esc(it.ing.slice(0, 220)) + '</div>' : '') + (it.all && it.all.length ? '<div class="note"><b>Allergeni</b> · ' + esc(it.all.join(', ')) + '</div>' : ''),
      acts: [{ l: 'Elimina', fn: function () { var i = l.indexOf(it); if (i >= 0) l.splice(i, 1); S.save(); H.warn(); App.refresh(); } }, { l: 'Salva', pri: true, fn: function () {
        function v(i) { var x = parseFloat($(i, api.el).value.replace(',', '.')); return isFinite(x) && x >= 0 ? x : 0; }
        var nk = v('#e-k'), np = v('#e-p'), nc = v('#e-c'), nf = v('#e-f');
        if (nk !== r0(it.k100) || np !== S.r1(it.p100) || nc !== S.r1(it.c100) || nf !== S.r1(it.f100)) { it.k100 = nk; it.p100 = np; it.c100 = nc; it.f100 = nf; if (it.src === 'ver' || it.src === 'inc' || it.src === 'miss') it.src = 'man'; }
        it.qty = qty; it.meal = m; S.save(); H.ok(); App.refresh();
      } }]
    });
    function upd() { var x = qty / 100, k = parseFloat($('#e-k', api.el).value) || 0, p = parseFloat($('#e-p', api.el).value) || 0, c = parseFloat($('#e-c', api.el).value) || 0, f = parseFloat($('#e-f', api.el).value) || 0; $('#qm', api.el).innerHTML = [['kcal', k * x], ['Prot.', p * x], ['Carb.', c * x], ['Grassi', f * x]].map(function (v) { return '<div class="tile" style="padding:8px 4px"><div class="g">' + v[0] + '</div><div style="font-size:16px;font-weight:500">' + r0(v[1]) + '</div></div>'; }).join(''); }
    st.bind(api.el, function (v) { qty = v; upd(); }); bindMeals(api.el, function (x) { m = x; });
    ['#e-k', '#e-p', '#e-c', '#e-f'].forEach(function (i) { $(i, api.el).addEventListener('input', upd); }); upd();
  }

  /* ---------- manuale ---------- */
  function manualCard(meal) {
    var m = meal;
    var api = fcard({
      title: 'Alimento manuale', sub: 'Inserisci i valori per la quantità consumata',
      body: '<div class="fld"><label>Nome</label><input class="inp" id="m-n" placeholder="Per esempio Torta della nonna"></div>' +
        '<div class="fld"><label>Quantità (g)</label><input class="inp" id="m-q" inputmode="decimal" value="100"></div>' +
        '<div class="fld"><label>Valori totali per questa quantità</label><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px"><input class="inp" style="padding:0 6px;text-align:center" id="m-k" inputmode="decimal" placeholder="kcal"><input class="inp" style="padding:0 6px;text-align:center" id="m-p" inputmode="decimal" placeholder="P"><input class="inp" style="padding:0 6px;text-align:center" id="m-c" inputmode="decimal" placeholder="C"><input class="inp" style="padding:0 6px;text-align:center" id="m-f" inputmode="decimal" placeholder="G"></div><div class="g" style="display:grid;grid-template-columns:repeat(4,1fr);text-align:center"><span>kcal</span><span>Prot.</span><span>Carb.</span><span>Grassi</span></div></div>' + mealChips(m),
      acts: [{ l: 'Annulla' }, { l: 'Aggiungi', pri: true, fn: function () {
        function v(i) { var x = parseFloat($(i, api.el).value.replace(',', '.')); return isFinite(x) && x >= 0 ? x : 0; }
        var n = $('#m-n', api.el).value.trim(), q = v('#m-q'), k = v('#m-k'), p = v('#m-p'), c = v('#m-c'), f = v('#m-f');
        if (!n) { toast('Inserisci il nome'); return false; } if (q <= 0) { toast('Inserisci la quantità'); return false; }
        if (!k && (p || c || f)) k = 4 * p + 4 * c + 9 * f;
        addItem({ name: n, k100: k / q * 100, p100: p / q * 100, c100: c / q * 100, f100: f / q * 100, src: 'man' }, q, m);
      } }]
    });
    bindMeals(api.el, function (x) { m = x; });
  }

  /* ---------- obiettivi ---------- */
  function goalsCard() {
    var g = ST().goals;
    var api = fcard({
      title: 'Obiettivi giornalieri', sub: 'Proposti da BODY, modificabili. Valori di riferimento, non limiti rigidi.',
      body: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + [['Energia (kcal)', 'g-k', g.kcal], ['Acqua (ml)', 'g-w', g.water], ['Proteine (g)', 'g-p', g.p], ['Carboidrati (g)', 'g-c', g.c], ['Grassi (g)', 'g-f', g.f]].map(function (x) { return '<div class="fld"><label>' + x[0] + '</label><input class="inp" id="' + x[1] + '" inputmode="numeric" value="' + x[2] + '"></div>'; }).join('') + '</div>',
      acts: [{ l: 'Annulla' }, { l: 'Salva', pri: true, fn: function () {
        function v(i, mn, mx, d) { var x = parseFloat($(i, api.el).value); return isFinite(x) ? Math.min(mx, Math.max(mn, x)) : d; }
        g.kcal = v('#g-k', 1200, 5000, g.kcal); g.water = v('#g-w', 500, 6000, g.water); g.p = v('#g-p', 20, 400, g.p); g.c = v('#g-c', 20, 800, g.c); g.f = v('#g-f', 10, 250, g.f);
        S.save(); H.ok(); App.refresh();
      } }]
    });
  }

  /* ---------- fotocamera in-app ---------- */
  function camera(opts, cb) {
    opts = opts || {};
    var ov = h('<div class="fcb" style="padding:0;background:#000;align-items:stretch;z-index:70"><div style="position:relative;flex:1;display:flex;flex-direction:column"><video playsinline muted autoplay style="flex:1;width:100%;object-fit:cover;min-height:0"></video>' +
      '<div style="position:absolute;top:calc(var(--sat) + 12px);left:12px;right:12px;display:flex;justify-content:space-between"><button class="rbtn" id="cm-x">' + ic('x', 20) + '</button><span class="chipg" style="height:36px;padding:0 14px;border-radius:18px;background:rgba(0,0,0,.45);color:#fff;font-size:13px;font-weight:500;display:flex;align-items:center">' + esc(opts.hint || '') + '</span></div>' +
      (opts.barcode ? '<div style="position:absolute;left:12%;right:12%;top:38%;height:22%;border:2px solid rgba(255,255,255,.85);border-radius:18px;pointer-events:none"></div>' : '') +
      '<div style="position:absolute;left:0;right:0;bottom:calc(var(--sab) + 28px);display:flex;align-items:center;justify-content:center;gap:28px">' +
      (opts.barcode ? '' : '<button class="rbtn" id="cm-g" style="width:52px;height:52px">' + ic('photo', 22) + '</button><button id="cm-s" style="width:74px;height:74px;border-radius:50%;background:#fff;border:5px solid rgba(255,255,255,.5);background-clip:padding-box"></button><span style="width:52px"></span>') + '</div></div></div>');
    var vid = $('video', ov), stream = null, stopped = false, loop = 0;
    function stop() { stopped = true; clearTimeout(loop); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); }
    function close() { stop(); popBack(back); ov.classList.add('out'); setTimeout(function () { ov.remove(); }, 250); }
    function back() { close(); }
    pushBack(back); $('#app').appendChild(ov); requestAnimationFrame(function () { ov.classList.add('in'); });
    $('#cm-x', ov).addEventListener('click', function () { H.tap(); close(); });
    function fromFile() {
      var f = h('<input type="file" accept="image/*" style="display:none">'); document.body.appendChild(f);
      f.addEventListener('change', function () { var file = f.files && f.files[0]; f.remove(); if (!file) return; read(file); }); f.click();
    }
    function read(file) { var rd = new FileReader(); rd.onload = function () { shrink(rd.result, function (d) { close(); cb(d); }); }; rd.readAsDataURL(file); }
    function shrink(url, done) {
      var im = new Image(); im.onload = function () { var m = 1024, s = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); var u = c.toDataURL('image/jpeg', 0.82); done({ url: u, b64: u.split(',')[1], mime: 'image/jpeg' }); }; im.onerror = function () { toast('Immagine non leggibile'); close(); }; im.src = url;
    }
    var g = $('#cm-g', ov); if (g) g.addEventListener('click', function () { H.tap(); fromFile(); });
    var sh = $('#cm-s', ov); if (sh) sh.addEventListener('click', function () {
      if (!vid.videoWidth) return; H.heavy(); var c = document.createElement('canvas'); c.width = vid.videoWidth; c.height = vid.videoHeight; c.getContext('2d').drawImage(vid, 0, 0);
      shrink(c.toDataURL('image/jpeg', 0.9), function (d) { close(); cb(d); });
    });
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Fotocamera non disponibile: scegli una foto'); if (!opts.barcode) fromFile(); else { close(); } return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then(function (s) {
      if (stopped) { s.getTracks().forEach(function (t) { t.stop(); }); return; } stream = s; vid.srcObject = s; vid.play();
      if (opts.barcode && opts.detect) { (function tick() { if (stopped) return; opts.detect(vid).then(function (code) { if (code && !stopped) { close(); cb(code); } else loop = setTimeout(tick, 250); }).catch(function () { loop = setTimeout(tick, 400); }); })(); }
    }).catch(function () { toast('Permesso fotocamera negato'); if (!opts.barcode) { /* resta la galleria */ } else close(); });
  }

  /* ---------- foto con Gemini ---------- */
  function photoFlow(meal) {
    var key = ST().settings.gemini;
    if (!key) { keyCard(function () { photoFlow(meal); }); return; }
    camera({ hint: 'Inquadra il piatto' }, function (img) { analyzeCard(img, meal); });
  }
  function keyCard(then) {
    var api = fcard({
      title: 'Chiave Gemini', sub: 'Serve una volta sola. Resta salvata solo su questo telefono.',
      body: '<div class="fld"><label>Chiave API di Google AI Studio</label><input class="inp" id="k-v" type="password" placeholder="AIza..." autocomplete="off"></div><div class="note">La chiave si crea gratis su aistudio.google.com (Get API key). Le foto vengono inviate a Gemini solo quando premi analizza.</div>',
      acts: [{ l: 'Annulla' }, { l: 'Salva', pri: true, fn: function () { var v = $('#k-v', api.el).value.trim(); if (v.length < 20) { toast('Chiave non valida'); return false; } ST().settings.gemini = v; S.save(); H.ok(); if (then) setTimeout(then, 250); } }]
    });
  }
  function analyzeCard(img, meal) {
    var m = meal, cancelled = false;
    var api = fcard({
      title: 'Analisi del piatto', sub: 'Gemini sta guardando la foto',
      body: '<img src="' + img.url + '" style="width:100%;height:190px;object-fit:cover;border-radius:18px"><div id="an-b" class="row" style="justify-content:center;gap:10px;padding:6px 0"><div class="spinner"></div><span class="g">Analisi in corso…</span></div>',
      acts: [{ l: 'Annulla', fn: function () { cancelled = true; } }], onclose: function () { cancelled = true; }
    });
    Gemini.analyze(img.b64, img.mime, ST().settings.gemini).then(function (res) {
      if (cancelled) return;
      if (!res.items.length) { fail('Non ho riconosciuto cibo nella foto. Riprova con una foto più chiara o inserisci a mano.'); return; }
      api.close(); setTimeout(function () { reviewCard(img, res, m); }, 250);
    }).catch(function (e) {
      if (cancelled) return;
      var msg = e && e.code === 'key' ? 'La chiave Gemini non è valida o non ha accesso. Controllala nel profilo.' : e && e.code === 'quota' ? 'Limite di richieste Gemini raggiunto. Riprova tra poco.' : e && e.code === 'net' ? 'Connessione assente o troppo lenta.' : (e && e.msg) || 'Analisi non riuscita.';
      fail(msg);
    });
    function fail(msg) {
      var b = $('#an-b', api.el); if (!b) return; b.innerHTML = '<div class="note" style="text-align:center;color:var(--tx)">' + esc(msg) + '</div>';
      H.warn(); $('.sub', api.el) && ($('.sub', api.el).textContent = 'Non riuscita');
      var a = $('.acts button', api.el); if (a) a.textContent = 'Chiudi';
    }
  }
  function reviewCard(img, res, meal) {
    var m = meal, items = res.items.map(function (x) { return Object.assign({}, x, { on: true }); });
    var api = fcard({
      title: 'Conferma i valori', sub: 'Stima di Gemini: controlla e correggi le porzioni prima di inserire.',
      body: '<img src="' + img.url + '" style="width:100%;height:120px;object-fit:cover;border-radius:18px"><div id="rv-l"></div><div class="tile row" style="justify-content:space-between"><div><div class="g">Totale selezionato</div><div style="font-size:18px;font-weight:500" id="rv-t"></div></div><div class="g" id="rv-m" style="text-align:right"></div></div>' + mealChips(m) + (res.note ? '<div class="note">' + esc(res.note) + '</div>' : '') + '<div class="note">I valori sono una stima da foto e possono differire dal piatto reale.</div>',
      acts: [{ l: 'Non inserire' }, { l: 'Inserisci', pri: true, fn: function () {
        var sel = items.filter(function (x) { return x.on && x.grams > 0; }); if (!sel.length) { toast('Nessun alimento selezionato'); return false; }
        sel.forEach(function (x) { S.foodOf(date).push({ id: S.uid(), meal: m, name: x.name, brand: '', qty: x.grams, unit: 'g', k100: x.k100, p100: x.p100, c100: x.c100, f100: x.f100, src: x.q === 'inc' ? 'inc' : 'ia', ing: '', all: [], code: '' }); });
        S.save(); H.ok(); toast(sel.length + (sel.length === 1 ? ' alimento inserito' : ' alimenti inseriti')); App.refresh();
      } }]
    });
    function paint() {
      $('#rv-l', api.el).innerHTML = items.map(function (x, i) {
        var f = x.grams / 100;
        return '<div class="res" style="cursor:default;gap:8px;opacity:' + (x.on ? 1 : .45) + '"><button class="plus" data-t="' + i + '" style="' + (x.on ? 'background:var(--ink);color:var(--onink)' : '') + '">' + ic(x.on ? 'check' : 'plus', 15) + '</button><div style="flex:1;min-width:0"><div class="rn">' + esc(x.name) + '</div><div class="rm">' + r0(x.k100 * f) + ' kcal · P ' + r0(x.p100 * f) + ' · C ' + r0(x.c100 * f) + ' · G ' + r0(x.f100 * f) + (x.q === 'inc' ? ' · incompleto' : '') + '</div></div><div class="row" style="gap:4px"><button class="plus" data-d="' + i + ':-10">' + ic('minus', 14) + '</button><span style="min-width:44px;text-align:center;font-size:13px;font-weight:500">' + x.grams + ' g</span><button class="plus" data-d="' + i + ':10">' + ic('plus', 14) + '</button></div></div>';
      }).join('');
      var t = { k: 0, p: 0, c: 0, f: 0 }; items.forEach(function (x) { if (!x.on) return; var f = x.grams / 100; t.k += x.k100 * f; t.p += x.p100 * f; t.c += x.c100 * f; t.f += x.f100 * f; });
      $('#rv-t', api.el).innerHTML = r0(t.k) + ' <small style="font-size:12px;color:var(--tx2);font-weight:400">kcal</small>'; $('#rv-m', api.el).innerHTML = 'P ' + r0(t.p) + ' · C ' + r0(t.c) + ' · G ' + r0(t.f);
    }
    api.el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-t]'), d = e.target.closest('[data-d]');
      if (t) { H.tap(); var x = items[+t.dataset.t]; x.on = !x.on; paint(); }
      if (d) { H.tap(); var p = d.dataset.d.split(':'), y = items[+p[0]]; y.grams = Math.max(10, Math.min(1500, y.grams + +p[1])); paint(); }
    });
    bindMeals(api.el, function (x) { m = x; }); paint();
  }

  /* ---------- codice a barre ---------- */
  function scanFlow(meal) {
    window.__barcode = function (code) { lookup(code, meal); };
    if (window.AndroidBridge && AndroidBridge.scanBarcode) { try { AndroidBridge.scanBarcode(); return; } catch (e) { } }
    if (window.BarcodeDetector && navigator.mediaDevices) {
      var det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
      camera({ barcode: true, hint: 'Inquadra il codice a barre', detect: function (v) { return det.detect(v).then(function (r) { return r.length ? r[0].rawValue : null; }); } }, function (code) { lookup(code, meal); });
      return;
    }
    codeCard(meal);
  }
  function codeCard(meal) {
    var api = fcard({
      title: 'Codice a barre', sub: 'Scrivi le cifre sotto il codice',
      body: '<input class="inp" id="bc" inputmode="numeric" placeholder="Per esempio 8076800195057">',
      acts: [{ l: 'Annulla' }, { l: 'Cerca', pri: true, fn: function () { var c = $('#bc', api.el).value.replace(/\D/g, ''); if (c.length < 8) { toast('Codice troppo corto'); return false; } setTimeout(function () { lookup(c, meal); }, 250); } }]
    });
  }
  function lookup(code, meal) {
    var cancelled = false;
    var api = fcard({ title: 'Cerco il prodotto', sub: code, body: '<div class="row" style="justify-content:center;padding:10px"><div class="spinner"></div></div>', acts: [{ l: 'Annulla', fn: function () { cancelled = true; } }], onclose: function () { cancelled = true; } });
    FoodDB.byCode(code).then(function (f) {
      if (cancelled) return; api.close();
      if (f) setTimeout(function () { qtyCard(f, meal); }, 250);
      else setTimeout(function () { fcard({ title: 'Prodotto non trovato', sub: 'Il codice ' + code + ' non è nel database. Puoi inserirlo a mano.', acts: [{ l: 'Chiudi' }, { l: 'Inserisci a mano', pri: true, fn: function () { setTimeout(function () { manualCard(meal); }, 250); } }] }); }, 250);
    }).catch(function () {
      if (cancelled) return; api.close();
      setTimeout(function () { fcard({ title: 'Connessione assente', sub: 'Non riesco a interrogare Open Food Facts. Riprova più tardi o inserisci a mano.', acts: [{ l: 'Chiudi' }, { l: 'Inserisci a mano', pri: true, fn: function () { setTimeout(function () { manualCard(meal); }, 250); } }] }); }, 250);
    });
  }

  window.Food = { render: render, action: action, confirmCard: confirmCard, goalsCard: goalsCard, keyCard: keyCard, setDate: function (d) { date = d; } };
})();
