/* BODY - Profilo (si apre dalla foto in Home) */
(function () {
  var S = Store, ST = function () { return S.get(); };
  var Opts = {
    ages: ['Meno di 18', '18-24', '25-34', '35-44', '45-54', '55 o più'],
    levels: ['Principiante', 'Intermedio', 'Esperto'],
    goals: ['Aumentare la forza', 'Migliorare la resistenza', 'Sviluppare il controllo del corpo', 'Migliorare la mobilità', 'Imparare il calisthenics', 'Migliorare la costanza', 'Costruire una buona base atletica'],
    equipment: ['Sedia stabile', 'Parete', 'Zaino leggero', 'Tappetino', 'Elastici', 'Sbarra'],
    whens: ['Mattina', 'Pomeriggio', 'Sera', 'Non importa'],
    wheres: ['Casa', 'Palestra', 'Entrambi'],
    minutes: [20, 30, 40, 50],
    dislikable: ['Push-up', 'Squat', 'Rematore con zaino', 'Glute bridge', 'Dead bug', 'Split squat', 'Hip hinge', 'Bird dog', 'Reverse lunge', 'Plank']
  };
  window.Opts = Opts;

  function bmi(w, h) { if (!w || !h) return null; var v = w / Math.pow(h / 100, 2); var l = v < 18.5 ? 'sotto la media' : v < 25 ? 'nella media' : v < 30 ? 'sopra la media' : 'oltre la media'; return { v: Math.round(v * 10) / 10, l: l }; }
  window.bmiOf = bmi;

  /* calcolo obiettivi proposti (equilibrati, modificabili) */
  window.proposeGoals = function () {
    var p = ST().profile, w = p.weight || 70, h = p.height || 172, ageMid = { 'Meno di 18': 17, '18-24': 21, '25-34': 30, '35-44': 40, '45-54': 50, '55 o più': 62 }[p.ageR] || 30;
    var bmr = 10 * w + 6.25 * h - 5 * ageMid - 78; /* media tra formule maschile e femminile */
    var kcal = Math.max(1600, Math.round(bmr * 1.45 / 50) * 50);
    var pr = Math.round(w * 1.4 / 5) * 5, fat = Math.round(kcal * 0.28 / 9 / 5) * 5, carb = Math.round((kcal - pr * 4 - fat * 9) / 4 / 5) * 5;
    return { kcal: kcal, p: pr, c: carb, f: fat, water: Math.round(w * 35 / 100) * 100 };
  };

  function open() {
    var p = pushPage({ html: '<div id="pf"></div>', onclose: function () { } });
    wireBackLater(p);
    paint(p);
  }
  function wireBackLater(p) { }
  function paint(p) {
    var s = ST(), P = s.profile, root = $('#pf', p.el), b = bmi(P.weight, P.height), th = document.documentElement.getAttribute('data-theme');
    var ini = (P.name || 'B').charAt(0).toUpperCase();
    var row = function (t, v, act, sub) { return '<div class="lrow press" data-pa="' + act + '"><div style="flex:1;min-width:0"><div class="t">' + t + '</div>' + (sub ? '<div class="s">' + sub + '</div>' : '') + '</div><div class="vv">' + (v || '') + '</div>' + ic('chevron-right', 17, 'color:var(--tx3)') + '</div>'; };
    var tile = function (l, v, u) { return '<div class="tile"><div class="l">' + l + '</div><div class="v">' + v + (u ? ' <small>' + u + '</small>' : '') + '</div></div>'; };
    var eq = (P.equipment || []).length ? P.equipment.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join('') : '<span class="g">Nessuna, solo corpo libero</span>';
    var main = P.main || (P.goals && P.goals[0]) || '–';
    root.innerHTML = backHdr('Profilo') +
      '<div class="col" style="margin-top:12px">' +
      '<div class="card" style="overflow:hidden"><div style="padding:16px;display:flex;flex-direction:column;gap:14px"><div class="row" style="gap:12px"><div class="avatar" style="width:56px;height:56px;font-size:22px">' + esc(ini) + '</div><div style="flex:1;min-width:0"><div style="font-size:20px;font-weight:500">' + esc(P.name || 'Il tuo profilo') + '</div><div style="font-size:13px;color:var(--tx2);margin-top:2px">Profilo personale</div></div><button class="chip press" style="height:32px;padding:0 12px 0 10px" data-pa="body">' + ic('pencil', 14) + 'Modifica</button></div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">' + tile('Peso', P.weight ? S.nf(P.weight, 1) : '–', P.weight ? 'kg' : '') + tile('Altezza', P.height || '–', P.height ? 'cm' : '') + tile('Età', P.ageR ? P.ageR.replace(' o più', '+') : '–', '') + '</div>' +
      (b ? '<div class="note">Indice di massa corporea ' + S.nf(b.v, 1) + ' · ' + b.l + '. È solo un valore indicativo.</div>' : '') + '</div>' +
      row('Obiettivo principale', esc(main), 'goals', (P.goals || []).length > 1 ? (P.goals.length) + ' obiettivi selezionati' : '') +
      row('Livello di esperienza', esc(P.level), 'level') +
      row('Preferenze', P.days + ' giorni · ' + P.minutes + ' min', 'prefs', esc(P.where) + (P.when ? ' · ' + esc(P.when) : '')) +
      '<div class="lrow press" data-pa="equip" style="flex-direction:column;align-items:stretch;gap:8px"><div class="row"><div class="t" style="flex:1">Attrezzatura disponibile</div>' + ic('chevron-right', 17, 'color:var(--tx3)') + '</div><div class="wrapc" style="gap:6px">' + eq + '</div></div></div>' +
      '<div class="sec"><b>Programma</b></div><div class="card" style="overflow:hidden">' + row('Varianti consigliate', '', 'variants', 'In base alle tue risposte') + row('Esercizi da sostituire', '', 'subs', 'Scegli alternative negli allenamenti') + '</div>' +
      '<div class="sec"><b>Impostazioni</b></div><div class="card" style="overflow:hidden">' +
      '<div class="lrow"><div class="t" style="flex:1">Tema</div><div class="seg"><button data-pa="th:light" class="' + (th === 'light' ? 'on' : '') + '">Chiaro</button><button data-pa="th:dark" class="' + (th === 'dark' ? 'on' : '') + '">Scuro</button></div></div>' +
      '<div class="lrow" data-pa="hap"><div class="t" style="flex:1">Feedback aptico</div><div class="toggle ' + (s.settings.haptics !== false ? 'on' : '') + '"><i></i></div></div>' +
      '<div class="lrow press" data-pa="gem"><div style="flex:1"><div class="t">Chiave Gemini</div><div class="s">Per l\'analisi delle foto dei piatti</div></div><div class="vv">' + (s.settings.gemini ? 'Impostata' : 'Da impostare') + '</div>' + ic('chevron-right', 17, 'color:var(--tx3)') + '</div></div>' +
      '<div class="sec"><b>Dati</b></div><div class="card" style="overflow:hidden">' +
      '<div class="lrow press" data-pa="export"><div style="flex:1"><div class="t">Esporta i dati</div><div class="s">Copia di tutti i dati in formato JSON</div></div>' + ic('chevron-right', 17, 'color:var(--tx3)') + '</div>' +
      '<div class="lrow press" data-pa="redo"><div style="flex:1"><div class="t">Rifai la configurazione iniziale</div><div class="s">Riparti dall\'onboarding mantenendo lo storico</div></div>' + ic('chevron-right', 17, 'color:var(--tx3)') + '</div>' +
      '<div class="lrow press" data-pa="wipe"><div style="flex:1"><div class="t">Ricomincia da zero</div><div class="s">Elimina tutti i dati dal telefono</div></div>' + ic('chevron-right', 17, 'color:var(--tx3)') + '</div></div>' +
      '<div class="g" style="text-align:center;padding:6px 0">BODY · dati salvati solo su questo telefono</div></div>';
    wireBack(p);
    $$('[data-pa]', root).forEach(function (r) { r.addEventListener('click', function () { H.tap(); act(r.dataset.pa, p); }); });
  }

  function chipsSel(list, sel, multi, id) {
    return '<div class="wrapc" id="' + id + '">' + list.map(function (x) { return '<button class="chip lg' + (sel.indexOf(x) >= 0 ? ' sel' : '') + '" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>';
  }
  function bindChips(root, id, sel, multi, done) {
    $$('#' + id + ' .chip', root).forEach(function (c) {
      c.addEventListener('click', function () {
        H.tap(); var v = c.dataset.v, i = sel.indexOf(v);
        if (multi) { if (i >= 0) sel.splice(i, 1); else sel.push(v); } else { sel.length = 0; sel.push(v); }
        $$('#' + id + ' .chip', root).forEach(function (x) { x.classList.toggle('sel', sel.indexOf(x.dataset.v) >= 0); });
        if (done) done();
      });
    });
  }

  function act(a, p) {
    var s = ST(), P = s.profile, k = a.split(':');
    function after() { S.save(); H.ok(); paint(p); App.refresh(); }
    if (k[0] === 'body') {
      var api = fcard({
        title: 'Dati personali', sub: 'Servono per personalizzare obiettivi e allenamenti',
        body: '<div class="fld"><label>Nome</label><input class="inp" id="p-n" value="' + esc(P.name) + '" placeholder="Facoltativo"></div><div style="display:flex;gap:10px"><div class="fld" style="flex:1"><label>Peso (kg)</label><input class="inp" id="p-w" inputmode="decimal" value="' + (P.weight || '') + '"></div><div class="fld" style="flex:1"><label>Altezza (cm)</label><input class="inp" id="p-h" inputmode="numeric" value="' + (P.height || '') + '"></div></div><div class="fld"><label>Fascia d\'età</label>' + chipsSel(Opts.ages, [P.ageR], false, 'p-a') + '</div>',
        acts: [{ l: 'Annulla' }, { l: 'Salva', pri: true, fn: function () {
          var w = parseFloat($('#p-w', api.el).value.replace(',', '.')), h = parseFloat($('#p-h', api.el).value);
          if (w && (w < 25 || w > 300)) { toast('Peso non valido'); return false; } if (h && (h < 100 || h > 250)) { toast('Altezza non valida'); return false; }
          P.name = $('#p-n', api.el).value.trim(); P.weight = w || null; P.height = h || null; P.ageR = ag[0] || P.ageR; after();
        } }]
      });
      var ag = [P.ageR]; bindChips(api.el, 'p-a', ag, false);
    } else if (k[0] === 'goals') {
      var sel = (P.goals || []).slice(), main = P.main || sel[0] || '';
      var api2 = fcard({
        title: 'Obiettivi', sub: 'Seleziona quelli che ti interessano e tocca la stella per il principale',
        body: '<div id="g-l"></div>', acts: [{ l: 'Annulla' }, { l: 'Salva', pri: true, fn: function () { P.goals = sel; P.main = sel.indexOf(main) >= 0 ? main : (sel[0] || ''); after(); } }]
      });
      var paintG = function () {
        $('#g-l', api2.el).innerHTML = Opts.goals.map(function (g) { var on = sel.indexOf(g) >= 0; return '<div class="opt press" style="margin-bottom:8px;' + (on ? '' : 'box-shadow:none;background:var(--tile)') + '" data-g="' + esc(g) + '' + '"><span style="flex:1">' + g + '</span>' + (on ? '<button class="ico" data-star="' + esc(g) + '" style="padding:4px">' + ic(main === g ? 'star' : 'star', 18, main === g ? 'opacity:1' : 'opacity:.35') + '</button>' : '') + '</div>'; }).join('');
        $$('[data-g]', api2.el).forEach(function (el) { el.addEventListener('click', function (e) { H.tap(); var g = el.dataset.g, st = e.target.closest('[data-star]'); if (st) { main = st.dataset.star; } else { var i = sel.indexOf(g); if (i >= 0) { sel.splice(i, 1); if (main === g) main = sel[0] || ''; } else { sel.push(g); if (!main) main = g; } } paintG(); }); });
      };
      paintG();
    } else if (k[0] === 'level') {
      var lv = [P.level], api3 = fcard({ title: 'Livello di esperienza', sub: 'Influenza le varianti degli esercizi, non il programma', body: chipsSel(Opts.levels, lv, false, 'l-c'), acts: [{ l: 'Annulla' }, { l: 'Salva', pri: true, fn: function () { P.level = lv[0]; after(); } }] });
      bindChips(api3.el, 'l-c', lv, false);
    } else if (k[0] === 'prefs') {
      var mn = [P.minutes], wh = [P.where], wn = [P.when || 'Non importa'];
      var api4 = fcard({
        title: 'Preferenze', sub: 'Il programma resta Full Body, 3 volte a settimana (lun, mer, ven)',
        body: '<div class="fld"><label>Tempo a disposizione (min)</label>' + chipsSel(Opts.minutes, mn, false, 'pm') + '</div><div class="fld"><label>Dove ti alleni</label>' + chipsSel(Opts.wheres, wh, false, 'pw') + '</div><div class="fld"><label>Momento preferito</label>' + chipsSel(Opts.whens, wn, false, 'pt') + '</div>',
        acts: [{ l: 'Annulla' }, { l: 'Salva', pri: true, fn: function () { P.minutes = +mn[0]; P.where = wh[0]; P.when = wn[0]; after(); } }]
      });
      /* i minuti sono numeri: confronto per stringa */
      $$('#pm .chip', api4.el).forEach(function (c) { c.classList.toggle('sel', +c.dataset.v === P.minutes); c.addEventListener('click', function () { mn[0] = +c.dataset.v; $$('#pm .chip', api4.el).forEach(function (x) { x.classList.toggle('sel', x === c); }); }); });
      bindChips(api4.el, 'pw', wh, false); bindChips(api4.el, 'pt', wn, false);
    } else if (k[0] === 'equip') {
      var eq = (P.equipment || []).slice(), api5 = fcard({ title: 'Attrezzatura', sub: 'Il programma è a corpo libero: queste cose servono solo ogni tanto', body: chipsSel(Opts.equipment, eq, true, 'eq-c'), acts: [{ l: 'Annulla' }, { l: 'Salva', pri: true, fn: function () { P.equipment = eq; after(); } }] });
      bindChips(api5.el, 'eq-c', eq, true);
    } else if (k[0] === 'variants') {
      variantsCard();
    } else if (k[0] === 'subs') {
      fcard({ title: 'Sostituire un esercizio', sub: 'Apri un allenamento dal programma, tocca un esercizio e scegli "Sostituisci". Le sostituzioni restano salvate.', acts: [{ l: 'Ok', pri: true }] });
    } else if (k[0] === 'th') { s.settings.theme = k[1]; applyTheme(); S.save(); H.tap(); paint(p); }
    else if (k[0] === 'hap') { s.settings.haptics = s.settings.haptics === false; S.save(); if (s.settings.haptics) H.ok(); paint(p); }
    else if (k[0] === 'gem') {
      if (!s.settings.gemini) Food.keyCard(function () { paint(p); });
      else fcard({ title: 'Chiave Gemini', sub: 'La chiave è salvata su questo telefono.', acts: [{ l: 'Chiudi' }, { l: 'Rimuovi', pri: true, fn: function () { s.settings.gemini = ''; S.save(); paint(p); } }] });
    }
    else if (k[0] === 'export') exportData();
    else if (k[0] === 'redo') Food.confirmCard('Rifare la configurazione?', function () { s.ob.done = false; s.ob.step = 0; S.save(true); closeAllPages(); Onb.start(); }, 'Le tue risposte restano modificabili. Lo storico non viene toccato.', 'Continua');
    else if (k[0] === 'wipe') Food.confirmCard('Ricominciare da zero?', function () { S.reset(); closeAllPages(); applyTheme(); Onb.start(); }, 'Profilo, diario, sonno e allenamenti verranno eliminati da questo telefono. Non si può annullare.', 'Elimina tutto');
  }

  function variantsCard() {
    var rows = ['A', 'B', 'C'].map(function (w) {
      var b = Plan.build(w);
      return '<div style="margin-bottom:10px"><div style="font-size:13px;font-weight:500;margin-bottom:4px">' + Plan.WORKOUTS[w].name + '</div>' + b.items.filter(function (x) { return x.part === 'main'; }).map(function (x) { return '<div class="exr" style="cursor:default;padding:7px 0"><b style="font-size:12px">' + esc(x.name) + '</b><span style="font-size:11px">' + (x.easy ? 'più semplice' : x.note ? 'con nota' : 'standard') + '</span></div>'; }).join('') + '</div>';
    }).join('');
    fcard({ title: 'Varianti consigliate', sub: 'Scelte dalle tue risposte su livello, attrezzatura e valutazione iniziale', body: '<div style="max-height:50vh;overflow:auto">' + rows + '</div>', acts: [{ l: 'Chiudi', pri: true }] });
  }

  function exportData() {
    var json = JSON.stringify(ST(), function (k, v) { return k === 'gemini' ? undefined : v; }, 2);
    if (window.AndroidBridge && AndroidBridge.shareText) { AndroidBridge.shareText('BODY - dati', json); return; }
    try { var bl = new Blob([json], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'body-dati.json'; document.body.appendChild(a); a.click(); a.remove(); toast('Dati esportati'); }
    catch (e) { toast('Esportazione non disponibile'); }
  }

  window.Profile = { open: open };
})();
