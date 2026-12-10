/* BODY - Onboarding in 8 sezioni (salvataggio continuo, indietro/avanti, saltabile, riepilogo modificabile) */
(function () {
  var S = Store, ST = function () { return S.get(); };
  var SECS = ['Benvenuto', 'Informazioni personali', 'Esperienza e livello', 'Obiettivi', 'Preferenze di allenamento', 'Valutazione iniziale', 'Stile di vita', 'Configurazione finale'];
  var EVO = ['Lo conosco e so eseguirlo', 'Lo conosco ma devo migliorare', 'Non lo conosco', 'Preferisco una variante più semplice'];
  var EXL = [['squat', 'Squat', 'Piedi larghi come le spalle, ti siedi all\'indietro e risali.'], ['pushup', 'Push-up', 'Piegamenti sulle braccia, a terra o con le mani su un appoggio.'], ['plank', 'Plank', 'Corpo in linea, appoggiato su avambracci e punte dei piedi.'], ['bridge', 'Glute bridge', 'Da supino, sollevi il bacino contraendo i glutei.'], ['split', 'Split squat', 'Affondo da fermo, un piede avanti e uno indietro.'], ['bird', 'Bird dog', 'In quadrupedia allunghi braccio e gamba opposti.'], ['dead', 'Dead bug', 'Da supino allunghi braccio e gamba opposti.']];
  var KNOWN = ['Squat', 'Push-up', 'Plank', 'Affondi', 'Ponte per i glutei', 'Mountain climber', 'Burpee', 'Trazioni', 'Dip', 'Nessuno in particolare'];

  /* definizione pagine */
  var PAGES = [
    { sec: 0, kind: 'welcome' },
    { sec: 1, title: 'Come vuoi essere chiamato?', sub: 'Tutto facoltativo: puoi saltare.', qs: [
      { k: 'name', t: 'Il tuo nome', type: 'text', ph: 'Per esempio Enea' },
      { k: 'ageR', t: 'Fascia d\'età', type: 'chips', opts: ['Meno di 18', '18-24', '25-34', '35-44', '45-54', '55 o più'] },
      { k: 'usedApps', t: 'Hai già usato app per allenarti?', type: 'chips', opts: ['Sì, spesso', 'Qualche volta', 'Mai'] }] },
    { sec: 1, title: 'Peso e altezza', sub: 'Servono per proporre gli obiettivi di nutrizione e idratazione e per stimare le calorie.', kind: 'body' },
    { sec: 2, title: 'La tua esperienza', sub: 'Nessun test: ci basta sapere da dove parti.', qs: [
      { k: 'consistent', t: 'Ti sei mai allenato con costanza?', type: 'chips', opts: ['Mai', 'A periodi', 'Sì, con regolarità'] },
      { k: 'since', t: 'Da quanto tempo ti alleni?', type: 'chips', opts: ['Non mi alleno', 'Meno di 3 mesi', '3-12 mesi', '1-3 anni', 'Più di 3 anni'] },
      { k: 'cal', t: 'Hai mai praticato calisthenics?', type: 'chips', opts: ['No', 'Un po\'', 'Sì'] },
      { k: 'known', t: 'Conosci gli esercizi a corpo libero?', type: 'chips', opts: ['Pochi', 'Alcuni', 'Molti'] }] },
    { sec: 2, title: 'Il tuo livello', sub: 'Il livello sceglie le varianti di partenza degli esercizi.', kind: 'level', qs: [
      { k: 'selfLevel', t: 'Come descriveresti la tua esperienza?', type: 'opts', opts: [['Principiante', 'Sto iniziando o riprendendo dopo una pausa'], ['Intermedio', 'Mi alleno con una certa regolarità'], ['Esperto', 'Ho molta esperienza con il corpo libero']] },
      { k: 'structured', t: 'Hai già seguito un programma strutturato?', type: 'chips', opts: ['Sì', 'No'] }] },
    { sec: 2, title: 'Esercizi che conosci', sub: 'Seleziona quello che ti viene in mente, anche niente.', qs: [
      { k: 'knownEx', t: 'Quali esercizi conosci già?', type: 'multi', opts: KNOWN },
      { k: 'hardEx', t: 'Quali trovi più difficili da eseguire?', type: 'multi', opts: KNOWN.slice(0, 9) }] },
    { sec: 3, title: 'I tuoi obiettivi', sub: 'Scegline uno o più, poi tocca la stella per indicare il principale.', kind: 'goals' },
    { sec: 4, title: 'Quando e dove', sub: 'Il programma BODY resta Full Body, 3 volte a settimana, circa 40 minuti. Queste risposte servono a organizzarlo.', qs: [
      { k: 'days', t: 'Quanti giorni alla settimana puoi allenarti?', type: 'chips', opts: ['2', '3', '4', '5 o più'] },
      { k: 'minutes', t: 'Quanto tempo hai a disposizione?', type: 'chips', opts: ['20 min', '30 min', '40 min', '50 min o più'] },
      { k: 'when', t: 'Quando preferisci allenarti?', type: 'chips', opts: ['Mattina', 'Pomeriggio', 'Sera', 'Non importa'] },
      { k: 'where', t: 'Dove ti alleni?', type: 'chips', opts: ['Casa', 'Palestra', 'Entrambi'] }] },
    { sec: 4, title: 'Attrezzatura e preferenze', sub: 'Non serve nulla di obbligatorio.', qs: [
      { k: 'equip', t: 'Quale attrezzatura hai a disposizione?', type: 'multi', opts: ['Sedia stabile', 'Parete', 'Zaino leggero', 'Tappetino', 'Elastici', 'Sbarra'] },
      { k: 'bwPref', t: 'Preferisci allenamenti a corpo libero?', type: 'chips', opts: ['Sì', 'Indifferente', 'Preferisco attrezzi'] },
      { k: 'dislikes', t: 'Ci sono esercizi che non ti piacciono?', type: 'multi', opts: Opts_dislikable() }] },
    { sec: 5, title: 'Valutazione iniziale (1 di 2)', sub: 'Quanto lo conosci e quanto ti senti sicuro? Nessuna prova da fare.', kind: 'eval', from: 0, to: 4 },
    { sec: 5, title: 'Valutazione iniziale (2 di 2)', sub: 'Ancora tre esercizi.', kind: 'eval', from: 4, to: 7 },
    { sec: 6, title: 'Il tuo riposo', sub: 'Tutte facoltative e senza giudizio.', qs: [
      { k: 'sleepH', t: 'Quante ore dormi generalmente?', type: 'chips', opts: ['Meno di 6', '6-7', '7-8', 'Più di 8'] },
      { k: 'sleepReg', t: 'Hai orari di sonno regolari?', type: 'chips', opts: ['Sì', 'Abbastanza', 'No'] },
      { k: 'sleepQ', t: 'Come valuti la qualità del tuo riposo?', type: 'chips', opts: ['Scarsa', 'Discreta', 'Buona'] }] },
    { sec: 6, title: 'Alimentazione', sub: 'Serve solo per personalizzare il diario.', qs: [
      { k: 'meals', t: 'Quanti pasti fai generalmente?', type: 'chips', opts: ['2', '3', '4', '5 o più'] },
      { k: 'mealReg', t: 'Hai orari dei pasti abbastanza regolari?', type: 'chips', opts: ['Sì', 'Abbastanza', 'No'] },
      { k: 'diet', t: 'Segui un\'alimentazione particolare?', type: 'chips', opts: ['Nessuna', 'Vegetariana', 'Vegana', 'Senza glutine', 'Senza lattosio', 'Altro'] },
      { k: 'avoid', t: 'Alimenti che non puoi o non vuoi consumare', type: 'text', ph: 'Facoltativo' }] },
    { sec: 6, title: 'Idratazione', sub: 'Per impostare il tuo obiettivo di acqua.', qs: [
      { k: 'drinkRem', t: 'Ti ricordi di bere durante la giornata?', type: 'chips', opts: ['Spesso', 'A volte', 'Raramente'] },
      { k: 'drinkHab', t: 'Quanto bevi di solito?', type: 'chips', opts: ['Meno di 1 litro', '1-1,5 litri', '1,5-2 litri', 'Più di 2 litri'] }] },
    { sec: 7, title: 'Configurazione finale', sub: 'Controlla le risposte: tocca una riga per modificarla.', kind: 'final' }
  ];
  function Opts_dislikable() { return ['Push-up', 'Squat', 'Rematore con zaino', 'Glute bridge', 'Dead bug', 'Split squat', 'Hip hinge', 'Bird dog', 'Reverse lunge', 'Plank']; }

  var root, step = 0, A;
  function save() { ST().ob.a = A; ST().ob.step = step; syncProfile(); S.save(); }

  function mins(v) { return v ? parseInt(v, 10) || 40 : 40; }
  function suggestLevel() {
    var sc = 0; if (A.consistent === 'Sì, con regolarità') sc += 2; else if (A.consistent === 'A periodi') sc += 1;
    if (A.since === 'Più di 3 anni') sc += 3; else if (A.since === '1-3 anni') sc += 2; else if (A.since === '3-12 mesi') sc += 1;
    if (A.cal === 'Sì') sc += 2; else if (A.cal === 'Un po\'') sc += 1; if (A.known === 'Molti') sc += 1; if (A.structured === 'Sì') sc += 1;
    return sc >= 6 ? 'Esperto' : sc >= 3 ? 'Intermedio' : 'Principiante';
  }
  function syncProfile() {
    var P = ST().profile;
    P.name = A.name || ''; P.ageR = A.ageR || ''; P.weight = A.weight || null; P.height = A.height || null;
    P.level = A.selfLevel || (A.consistent || A.since ? suggestLevel() : 'Principiante');
    P.goals = A.goals || []; P.main = A.main || (A.goals && A.goals[0]) || '';
    P.days = A.days ? parseInt(A.days, 10) || 3 : 3; P.minutes = mins(A.minutes); P.when = A.when || ''; P.where = A.where || 'Casa';
    P.equipment = (A.equip || []).slice(); P.dislikes = (A.dislikes || []).slice(); P.sleepH = A.sleepH || ''; P.foodNotes = [A.diet, A.avoid].filter(Boolean).join(' · ');
  }

  function start() {
    var s = ST(); A = s.ob.a || {}; A.ev = A.ev || {}; step = Math.min(s.ob.step || 0, PAGES.length - 1);
    if (root) root.remove();
    root = h('<div id="ob" style="position:absolute;inset:0;z-index:50;background:var(--bg);overflow:hidden"><div class="ob-wrap" style="position:absolute;inset:0;display:flex;flex-direction:column"><div class="ob-top" style="padding:calc(var(--sat) + 12px) 16px 6px;position:relative;z-index:3;background:var(--bg)"></div><div class="obscroll" style="flex:1;overflow-y:auto;padding:6px 16px calc(var(--sab) + 130px);scrollbar-width:none"></div></div><div class="pageblur"></div><div class="pagebar"></div></div>');
    $('#app').appendChild(root);
    $('#app').classList.add('noanim');
    render(0);
  }

  function chrome(pg) {
    var segs = SECS.map(function (_, i) { return '<i class="' + (i <= pg.sec ? 'on' : '') + '"></i>'; }).join('');
    $('.ob-top', root).innerHTML = '<div class="ob-seg">' + segs + '</div><div class="row" style="justify-content:space-between;margin-top:10px;height:28px"><span class="g" style="font-weight:500">' + (pg.sec + 1) + ' di 8 · ' + SECS[pg.sec] + '</span>' + (pg.kind && (pg.kind === 'welcome' || pg.kind === 'final' || pg.kind === 'goals') ? '' : '<button class="g press" data-skip style="color:var(--tx2b);font-weight:500;padding:4px 2px">Salta</button>') + '</div>';
    var first = step === 0, last = step === PAGES.length - 1;
    $('.pagebar', root).innerHTML = (first ? '' : '<button class="btnl ghost press" data-prev aria-label="Indietro">' + ic('chevron-left', 22) + '</button>') + '<button class="btnl press" data-next>' + (first ? 'Inizia' : last ? 'Inizia con BODY' : 'Avanti') + ' ' + ic(last ? 'check' : 'arrow-right', 18) + '</button>';
    var sk = $('[data-skip]', root); if (sk) sk.addEventListener('click', function () { H.tap(); go(1); });
    var pv = $('[data-prev]', root); if (pv) pv.addEventListener('click', function () { H.tap(); go(-1); });
    $('[data-next]', root).addEventListener('click', function () { next(); });
  }

  function valid() {
    var pg = PAGES[step];
    if (pg.kind === 'goals' && !(A.goals && A.goals.length)) return 'Scegli almeno un obiettivo';
    if (pg.kind === 'level' && !A.selfLevel) return 'Scegli il tuo livello';
    if (pg.kind === 'body') { if (A.weight && (A.weight < 25 || A.weight > 300)) return 'Controlla il peso'; if (A.height && (A.height < 100 || A.height > 250)) return 'Controlla l\'altezza'; }
    return '';
  }
  function next() {
    var e = valid(); if (e) { H.warn(); toast(e); return; }
    if (step === PAGES.length - 1) { finishOnb(); return; }
    H.tap(); go(1);
  }
  var busy = false;
  function go(d) {
    var n = step + d; if (n < 0 || n >= PAGES.length || busy) return; busy = true;
    var sc = $('.obscroll', root); sc.style.transition = 'transform .25s ease,opacity .2s'; sc.style.transform = 'translateX(' + (-30 * d) + 'px)'; sc.style.opacity = 0;
    setTimeout(function () { step = n; save(); render(d); sc.style.transition = 'none'; sc.style.transform = 'translateX(' + (30 * d) + 'px)'; void sc.offsetWidth; sc.style.transition = 'transform .45s var(--ease),opacity .3s'; sc.style.transform = 'none'; sc.style.opacity = 1; sc.scrollTop = 0; setTimeout(function () { busy = false; }, 120); }, 190);
  }
  function jump(i) { step = i; save(); render(0); $('.obscroll', root).scrollTop = 0; }

  /* ---------- rendering pagine ---------- */
  function render() {
    var pg = PAGES[step], sc = $('.obscroll', root);
    if (pg.kind === 'level' && !A.selfLevel && (A.consistent || A.since)) { /* suggerimento non vincolante */ }
    chrome(pg);
    var head = pg.kind === 'welcome' ? '' : '<div style="padding:6px 2px 14px"><div class="h1">' + pg.title + '</div>' + (pg.sub ? '<div style="font-size:14px;color:var(--tx2b);margin-top:6px;line-height:1.4">' + pg.sub + '</div>' : '') + '</div>';
    var body = '';
    if (pg.kind === 'welcome') body = welcome();
    else if (pg.kind === 'body') body = bodyPage();
    else if (pg.kind === 'goals') body = goalsPage();
    else if (pg.kind === 'eval') body = evalPage(pg);
    else if (pg.kind === 'final') body = finalPage();
    if (pg.qs) body += pg.qs.map(qHtml).join('');
    sc.innerHTML = head + '<div class="col" style="gap:4px">' + body + '</div>';
    bindPage(pg, sc);
    if (pg.kind === 'level' && !A.selfLevel && (A.consistent || A.since)) { var sg = suggestLevel(); sc.insertAdjacentHTML('beforeend', '<div class="note" style="padding:8px 4px">In base alle tue risposte ti suggeriamo: <b>' + sg + '</b>. Puoi scegliere liberamente.</div>'); }
  }
  function welcome() {
    var it = [['stretching', 'Organizza gli allenamenti', 'Un programma Full Body semplice, tre volte a settimana.'], ['repeat', 'Segui un programma progressivo', 'Tre settimane di lavoro e una di recupero, senza fretta.'], ['chart-bar', 'Monitora i tuoi progressi', 'Storico e statistiche basate su ciò che registri.'], ['apple', 'Gestisci alimentazione e idratazione', 'Diario, bevande e foto del piatto con Gemini.'], ['moon', 'Tieni traccia del sonno', 'Registra quando dormi e come ti senti.']];
    return '<div style="padding:34px 2px 8px"><div class="obhero" style="width:84px;height:84px">' + ic('stretching', 40) + '</div><div class="h1" style="font-size:34px;margin-top:22px">Benvenuto in BODY</div><div style="font-size:15px;color:var(--tx2b);margin-top:8px;line-height:1.45">Allenamento a corpo libero, alimentazione, idratazione e sonno, in un\'unica app semplice.</div></div>' +
      '<div class="card" style="margin-top:14px;overflow:hidden">' + it.map(function (x) { return '<div class="lrow" style="cursor:default"><div class="ic">' + ic(x[0], 18) + '</div><div style="flex:1"><div class="t">' + x[1] + '</div><div class="s">' + x[2] + '</div></div></div>'; }).join('') + '</div>' +
      '<div class="note" style="padding:12px 4px">Le prossime domande servono a configurare la tua esperienza iniziale. Puoi saltare quelle non obbligatorie e tornare indietro quando vuoi: le risposte vengono salvate man mano.</div>';
  }
  function qHtml(q) {
    var v = A[q.k], h = '<div class="q">' + q.t + '</div>';
    if (q.type === 'text') return h + '<input class="inp" data-q="' + q.k + '" placeholder="' + esc(q.ph || '') + '" value="' + esc(v || '') + '" style="background:var(--card);box-shadow:var(--sh)">';
    if (q.type === 'chips') return h + '<div class="wrapc" data-qc="' + q.k + '">' + q.opts.map(function (o) { return '<button class="chip lg press' + (v === o ? ' sel' : '') + '" data-o="' + esc(o) + '" style="' + (v === o ? '' : 'background:var(--card);box-shadow:var(--sh)') + '">' + esc(o) + '</button>'; }).join('') + '</div>';
    if (q.type === 'multi') { v = v || []; return h + '<div class="wrapc" data-qm="' + q.k + '">' + q.opts.map(function (o) { return '<button class="chip lg press' + (v.indexOf(o) >= 0 ? ' sel' : '') + '" data-o="' + esc(o) + '" style="' + (v.indexOf(o) >= 0 ? '' : 'background:var(--card);box-shadow:var(--sh)') + '">' + esc(o) + '</button>'; }).join('') + '</div>'; }
    if (q.type === 'opts') return h + '<div class="col" style="gap:8px" data-qo="' + q.k + '">' + q.opts.map(function (o) { var on = v === o[0]; return '<button class="opt press' + (on ? ' sel' : '') + '" data-o="' + esc(o[0]) + '" style="text-align:left"><div style="flex:1">' + o[0] + '<small>' + o[1] + '</small></div><span class="ck">' + (on ? ic('check', 13) : '') + '</span></button>'; }).join('') + '</div>';
    return '';
  }
  function bodyPage() {
    var b = bmiOf(A.weight, A.height);
    return '<div style="display:flex;gap:10px"><div class="fld" style="flex:1"><div class="q" style="margin:6px 0 2px">Peso <small>kg</small></div><input class="inp" id="o-w" inputmode="decimal" value="' + (A.weight || '') + '" placeholder="Per esempio 70" style="background:var(--card);box-shadow:var(--sh)"></div><div class="fld" style="flex:1"><div class="q" style="margin:6px 0 2px">Altezza <small>cm</small></div><input class="inp" id="o-h" inputmode="numeric" value="' + (A.height || '') + '" placeholder="Per esempio 175" style="background:var(--card);box-shadow:var(--sh)"></div></div>' +
      '<div class="card" style="padding:16px;margin-top:10px" id="o-bmi">' + bmiHtml(b) + '</div><div class="note" style="padding:8px 4px">L\'indice di massa corporea è solo un valore indicativo: non tiene conto di muscoli, età e struttura. Non influenza il programma.</div>';
  }
  function bmiHtml(b) { return b ? '<div class="g">Indice di massa corporea</div><div style="font-size:34px;font-weight:500;letter-spacing:-0.02em;margin-top:2px">' + S.nf(b.v, 1) + '</div><div class="g" style="margin-top:2px">' + b.l + '</div>' : '<div class="g">Inserisci peso e altezza per calcolare l\'indice di massa corporea.</div>'; }
  function goalsPage() {
    var sel = A.goals || [], main = A.main || sel[0] || '';
    return '<div class="col" style="gap:8px" id="o-goals">' + Opts.goals.map(function (g) {
      var on = sel.indexOf(g) >= 0;
      return '<div class="opt press' + (on ? ' sel' : '') + '" data-g="' + esc(g) + '"><span style="flex:1">' + g + (on && main === g ? '<small>Obiettivo principale</small>' : '') + '</span>' + (on ? '<button data-star="' + esc(g) + '" aria-label="Principale" style="padding:2px;opacity:' + (main === g ? 1 : .45) + '">' + ic('star', 20) + '</button>' : '<span class="ck"></span>') + '</div>';
    }).join('') + '</div><div class="note" style="padding:8px 4px">Gli obiettivi riguardano ciò che vuoi migliorare, non l\'aspetto fisico.</div>';
  }
  function evalPage(pg) {
    return EXL.slice(pg.from, pg.to).map(function (e) {
      var v = A.ev[e[0]];
      return '<div class="card" style="padding:14px;margin-bottom:8px"><div style="font-size:15px;font-weight:500">' + e[1] + '</div><div class="g" style="margin:2px 0 10px;line-height:1.4">' + e[2] + '</div><div class="col" style="gap:6px" data-ev="' + e[0] + '">' + EVO.map(function (o, i) { var on = v === i; return '<button class="chip press' + (on ? ' sel' : '') + '" data-i="' + i + '" style="height:38px;justify-content:flex-start;padding:0 14px;border-radius:14px;font-size:13px;' + (on ? '' : 'background:var(--tile)') + '">' + o + '</button>'; }).join('') + '</div></div>';
    }).join('');
  }
  function finalPage() {
    syncProfile(); var P = ST().profile;
    var b = bmiOf(P.weight, P.height);
    var row = function (t, v, to) { return '<div class="lrow press" data-j="' + to + '"><div style="flex:1;min-width:0"><div class="g">' + t + '</div><div style="font-size:14px;font-weight:500;margin-top:2px">' + (v || '<span style="color:var(--tx3);font-weight:400">Non indicato</span>') + '</div></div>' + ic('pencil', 15, 'color:var(--tx3)') + '</div>'; };
    var vars = ['A', 'B', 'C'].map(function (w) { return Plan.build(w).items.filter(function (x) { return x.part === 'main'; }).map(function (x) { return { n: x.name, e: x.easy, note: x.note, w: w }; }); });
    var vh = '';
    vars.forEach(function (list, i) { vh += '<div style="font-size:12px;color:var(--tx2);margin:8px 0 2px">Workout ' + 'ABC'[i] + '</div>' + list.map(function (x) { return '<div class="exr" style="cursor:default;padding:7px 0"><b style="font-size:12px">' + esc(x.n) + '</b><span style="font-size:11px">' + (x.e ? 'più semplice' : 'standard') + '</span></div>'; }).join(''); });
    var notes = []; ['A', 'B', 'C'].forEach(function (w) { Plan.build(w).items.forEach(function (x) { if (x.part === 'main' && x.note && notes.indexOf(x.note) < 0) notes.push(x.note); }); });
    return '<div class="card" style="overflow:hidden">' +
      row('Livello iniziale', P.level, 4) + row('Obiettivi', (P.goals || []).length ? esc((P.main || P.goals[0])) + ((P.goals.length > 1) ? ' + ' + (P.goals.length - 1) : '') : '', 6) +
      row('Frequenza', 'Full Body · 3 volte a settimana (lun, mer, ven)' + (A.days && parseInt(A.days, 10) !== 3 ? '<br><span class="g">Hai indicato ' + esc(A.days) + ' giorni: il programma resta a 3.</span>' : ''), 7) +
      row('Durata preferita', P.minutes + ' min · programma circa 40 min', 7) + row('Dove ti alleni', esc(P.where) + (P.when ? ' · ' + esc(P.when) : ''), 7) +
      row('Attrezzatura', P.equipment.length ? esc(P.equipment.join(', ')) : 'Solo corpo libero', 8) +
      row('Dati personali', [P.name, P.ageR, P.weight ? P.weight + ' kg' : '', P.height ? P.height + ' cm' : '', b ? 'IMC ' + b.v : ''].filter(Boolean).map(esc).join(' · '), 1) +
      row('Sonno e recupero', [A.sleepH ? A.sleepH + ' ore' : '', A.sleepReg ? 'orari: ' + A.sleepReg.toLowerCase() : '', A.sleepQ ? 'qualità ' + A.sleepQ.toLowerCase() : ''].filter(Boolean).map(esc).join(' · '), 11) +
      row('Alimentazione e acqua', [A.diet, A.meals ? A.meals + ' pasti' : '', A.drinkHab].filter(Boolean).map(esc).join(' · '), 12) + '</div>' +
      '<div class="sec" style="margin-top:14px"><b>Varianti consigliate</b></div><div class="card" style="padding:6px 14px;margin-top:8px">' + vh + '</div>' +
      (notes.length ? '<div class="card" style="padding:12px 14px;margin-top:8px">' + notes.map(function (n) { return '<div class="note" style="padding:3px 0">• ' + esc(n) + '</div>'; }).join('') + '</div>' : '') +
      '<div class="note" style="padding:12px 4px">Il programma ha la stessa struttura per tutti: Hypertrophy per 3 settimane, poi Deload per 1. Le risposte cambiano solo le varianti.</div>';
  }

  function bindPage(pg, sc) {
    $$('[data-q]', sc).forEach(function (i) { i.addEventListener('input', function () { A[i.dataset.q] = i.value.trim(); save(); }); });
    $$('[data-qc]', sc).forEach(function (g) { $$('.chip', g).forEach(function (c) { c.addEventListener('click', function () { H.tap(); var k = g.dataset.qc, o = c.dataset.o; A[k] = A[k] === o ? undefined : o; save(); render(); }); }); });
    $$('[data-qm]', sc).forEach(function (g) { $$('.chip', g).forEach(function (c) { c.addEventListener('click', function () { H.tap(); var k = g.dataset.qm, o = c.dataset.o, l = A[k] || (A[k] = []), i = l.indexOf(o); if (i >= 0) l.splice(i, 1); else l.push(o); save(); c.classList.toggle('sel'); c.style.cssText = l.indexOf(o) >= 0 ? '' : 'background:var(--card);box-shadow:var(--sh)'; }); }); });
    $$('[data-qo]', sc).forEach(function (g) { $$('.opt', g).forEach(function (c) { c.addEventListener('click', function () { H.tap(); A[g.dataset.qo] = c.dataset.o; save(); render(); }); }); });
    $$('[data-ev]', sc).forEach(function (g) { $$('.chip', g).forEach(function (c) { c.addEventListener('click', function () { H.tap(); var k = g.dataset.ev, i = +c.dataset.i; if (A.ev[k] === i) delete A.ev[k]; else A.ev[k] = i; save(); render(); }); }); });
    $$('[data-j]', sc).forEach(function (r) { r.addEventListener('click', function () { H.tap(); jump(+r.dataset.j); }); });
    if (pg.kind === 'body') {
      var w = $('#o-w', sc), hh = $('#o-h', sc);
      function up() { var wv = parseFloat(w.value.replace(',', '.')), hv = parseFloat(hh.value); A.weight = isFinite(wv) ? wv : null; A.height = isFinite(hv) ? hv : null; save(); $('#o-bmi', sc).innerHTML = bmiHtml(bmiOf(A.weight, A.height)); }
      w.addEventListener('input', up); hh.addEventListener('input', up);
    }
    if (pg.kind === 'goals') {
      $$('[data-g]', sc).forEach(function (el) {
        el.addEventListener('click', function (e) {
          H.tap(); var g = el.dataset.g, sel = A.goals || (A.goals = []), st = e.target.closest('[data-star]');
          if (st) { A.main = st.dataset.star; }
          else { var i = sel.indexOf(g); if (i >= 0) { sel.splice(i, 1); if (A.main === g) A.main = sel[0] || ''; } else { sel.push(g); if (!A.main) A.main = g; } }
          save(); var y = sc.scrollTop; render(); sc.scrollTop = y;
        });
      });
    }
  }

  function finishOnb() {
    syncProfile(); var s = ST(), P = s.profile;
    s.goals = proposeGoals();
    s.plan.start = S.dkey(S.monday(new Date())); s.plan.sub = {};
    s.ob.done = true; s.ob.a = A; s.ob.step = 0; S.save(true); H.heavy();
    root.style.transition = 'opacity .4s, transform .5s var(--ease)'; root.style.opacity = 0; root.style.transform = 'scale(1.03)';
    setTimeout(function () { root.remove(); root = null; $('#app').classList.remove('noanim'); App.go('home'); App.refresh(true); }, 420);
  }

  window.Onb = { start: start };
})();
