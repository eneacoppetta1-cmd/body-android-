/* BODY - piano: Hypertrophy 3 settimane + Deload 1 settimana. Full Body A/B/C (lun, mer, ven), ~40 min. */
(function () {
  var S = window.Store;

  /* ---------- esercizi ---------- */
  var EX = {
    pushup_inc: { name: 'Push-up inclinati', anim: 'incline_pushup', role: 'main', unit: 'rep', reps: '8-12', rest: 75, equip: 'Sedia stabile o piano robusto',
      desc: 'Piegamenti con le mani su un appoggio rialzato e stabile. Più l\'appoggio è alto, più è facile.',
      steps: ['Appoggia le mani su una sedia stabile, un poco più larghe delle spalle, braccia tese.', 'Porta il corpo in linea dalla testa ai talloni, stringendo addome e glutei.', 'Scendi piegando i gomiti a circa 45° finché il petto si avvicina all\'appoggio.', 'Spingi con le mani e torna su senza inarcare la schiena.'],
      muscles: ['Petto', 'Spalle', 'Tricipiti', 'Core'], easier: 'Push-up al muro (appoggio più alto).', errors: ['Gomiti troppo aperti verso l\'esterno.', 'Bacino che cede o sale troppo.', 'Discesa troppo corta o testa spinta in avanti.'] },
    pushup_wall: { name: 'Push-up al muro', anim: 'wall_pushup', role: 'main', unit: 'rep', reps: '8-12', rest: 75, equip: 'Parete',
      desc: 'Piegamenti in piedi con le mani appoggiate a una parete: la versione più accessibile.',
      steps: ['Davanti al muro, mani all\'altezza del petto, un poco più larghe delle spalle.', 'Fai un passo indietro e tieni il corpo in linea, talloni a terra.', 'Piega i gomiti e avvicina il petto al muro, gomiti a 45°.', 'Spingi e torna a braccia tese.'],
      muscles: ['Petto', 'Spalle', 'Tricipiti'], easier: 'Avvicina i piedi al muro per ridurre il carico.', errors: ['Bacino che resta indietro.', 'Gomiti troppo aperti.', 'Movimento troppo veloce.'] },
    squat: { name: 'Squat a corpo libero', anim: 'squat', role: 'main', unit: 'rep', reps: '10-12', rest: 75, equip: '',
      desc: 'Il movimento base per le gambe: ti siedi all\'indietro e ti rialzi spingendo sui talloni.',
      steps: ['Piedi larghi come le spalle, punte leggermente aperte, petto alto.', 'Spingi il bacino indietro e scendi come per sederti, ginocchia in linea con le punte.', 'Scendi fino a cosce circa parallele, o fin dove resti comodo, talloni a terra.', 'Spingi sui talloni e risali stringendo i glutei.'],
      muscles: ['Quadricipiti', 'Glutei', 'Core'], easier: 'Squat con una sedia dietro: sfiora il sedile e rialzati.', errors: ['Ginocchia che cadono verso l\'interno.', 'Talloni che si sollevano.', 'Schiena che si arrotonda.'] },
    squat_ctrl: { name: 'Squat controllato', anim: 'squat_slow', role: 'main', unit: 'rep', reps: '10-12', rest: 75, equip: '',
      desc: 'Lo stesso squat con discesa lenta (circa 3 secondi) e breve pausa in basso.',
      steps: ['Posizione dello squat: piedi larghi come le spalle, petto alto.', 'Scendi lentamente contando fino a 3, bacino indietro.', 'Fermati un secondo in basso senza rilassarti.', 'Risali con decisione spingendo sui talloni.'],
      muscles: ['Quadricipiti', 'Glutei', 'Core'], easier: 'Scendi in 2 secondi o usa una sedia dietro come riferimento.', errors: ['Rimbalzare in basso.', 'Perdere l\'appoggio dei talloni.', 'Scendere troppo in fretta.'] },
    row_bag: { name: 'Rematore con zaino leggero', anim: 'bag_row', role: 'main', unit: 'rep', reps: '10-12', rest: 75, equip: 'Zaino leggero',
      desc: 'Tiri uno zaino leggero verso il busto per allenare la schiena, partendo con il busto inclinato.',
      steps: ['Prepara uno zaino leggero (libri o bottiglie) e impugnalo con le mani.', 'Piega le ginocchia e inclina il busto in avanti con la schiena dritta.', 'Tira lo zaino verso l\'ombelico portando i gomiti indietro, spalle lontane dalle orecchie.', 'Scendi lentamente fino a braccia tese.'],
      muscles: ['Dorsali', 'Romboidi', 'Bicipiti', 'Core'], easier: 'Zaino ancora più leggero o busto un po\' più alto.', errors: ['Schiena curva.', 'Usare lo slancio del busto.', 'Spalle alzate verso le orecchie.'] },
    glute_bridge: { name: 'Glute bridge', anim: 'glute_bridge', role: 'comp', unit: 'rep', reps: '12-15', rest: 45, equip: 'Tappetino (facoltativo)',
      desc: 'Da supino sollevi il bacino contraendo i glutei: attiva glutei e retro coscia.',
      steps: ['Sdraiati, ginocchia piegate, piedi vicino ai glutei larghi come il bacino.', 'Braccia lungo i fianchi, addome leggermente contratto.', 'Spingi sui talloni e solleva il bacino fino a formare una linea spalle-ginocchia.', 'Stringi i glutei per un secondo e scendi lentamente.'],
      muscles: ['Glutei', 'Femorali', 'Core'], easier: 'Solleva il bacino solo di poco, senza pausa in alto.', errors: ['Inarcare la zona lombare.', 'Spingere sulle punte dei piedi.', 'Ginocchia che si aprono o si chiudono.'] },
    dead_bug: { name: 'Dead bug', anim: 'dead_bug', role: 'core', unit: 'side', reps: '8', rest: 45, equip: 'Tappetino (facoltativo)',
      desc: 'Da supino allunghi braccio e gamba opposti mantenendo la schiena ferma: allena il core in sicurezza.',
      steps: ['Sdraiati, braccia verso il soffitto, gambe a 90° con le ginocchia sopra i fianchi.', 'Premi la zona lombare verso il pavimento.', 'Allunga lentamente braccio e gamba opposti senza staccare la schiena.', 'Torna al centro e cambia lato, espirando mentre allunghi.'],
      muscles: ['Core profondo', 'Addominali'], easier: 'Muovi solo le gambe, braccia ferme.', errors: ['Zona lombare che si stacca da terra.', 'Movimento veloce.', 'Trattenere il respiro.'] },
    split_squat: { name: 'Split squat assistito', anim: 'split_squat', role: 'main', unit: 'side', reps: '8', rest: 75, equip: 'Parete o sedia per l\'equilibrio',
      desc: 'Affondo da fermo con un piede avanti e uno indietro, con una mano su un appoggio per l\'equilibrio.',
      steps: ['Fai un passo lungo in avanti e appoggia una mano a una parete o a una sedia stabile.', 'Tieni il busto dritto e il piede davanti ben appoggiato.', 'Scendi piegando entrambe le ginocchia, il ginocchio dietro va verso terra.', 'Spingi sul piede davanti e risali senza muovere i piedi.'],
      muscles: ['Quadricipiti', 'Glutei', 'Adduttori'], easier: 'Scendi meno e appoggiati di più alla parete.', errors: ['Ginocchio davanti che cade all\'interno.', 'Busto inclinato in avanti.', 'Passo troppo corto.'] },
    hip_hinge: { name: 'Hip hinge a corpo libero', anim: 'hip_hinge', role: 'comp', unit: 'rep', reps: '10-12', rest: 45, equip: '',
      desc: 'Il movimento "a cerniera" dell\'anca: spingi il bacino indietro con la schiena dritta.',
      steps: ['Piedi larghi come i fianchi, ginocchia appena morbide, mani sui fianchi.', 'Spingi il bacino indietro e inclina il busto in avanti, schiena dritta.', 'Fermati quando senti allungarsi la parte posteriore delle cosce.', 'Spingi i fianchi in avanti e risali stringendo i glutei.'],
      muscles: ['Femorali', 'Glutei', 'Lombari'], easier: 'Scendi meno, con le mani appoggiate sulle cosce.', errors: ['Schiena che si arrotonda.', 'Piegare troppo le ginocchia (diventa uno squat).', 'Guardare in alto.'] },
    bird_dog: { name: 'Bird dog', anim: 'bird_dog', role: 'core', unit: 'side', reps: '8', rest: 45, equip: 'Tappetino (facoltativo)',
      desc: 'In quadrupedia allunghi braccio e gamba opposti restando stabile: core e schiena.',
      steps: ['Mani sotto le spalle e ginocchia sotto i fianchi, schiena piatta.', 'Allunga un braccio in avanti e la gamba opposta indietro.', 'Tieni 1-2 secondi senza ruotare il bacino.', 'Torna al centro e cambia lato.'],
      muscles: ['Core', 'Glutei', 'Spalle'], easier: 'Solleva solo il braccio o solo la gamba.', errors: ['Inarcare la zona lombare.', 'Ruotare il bacino.', 'Alzare la gamba oltre la linea del corpo.'] },
    reverse_lunge: { name: 'Reverse lunge assistito', anim: 'reverse_lunge', role: 'comp', unit: 'side', reps: '8', rest: 45, equip: 'Parete o sedia per l\'equilibrio',
      desc: 'Passo indietro con ginocchia piegate, con una mano su un appoggio per sentirti sicuro.',
      steps: ['In piedi, una mano su una parete o su una sedia stabile.', 'Fai un passo indietro con una gamba.', 'Scendi finché le ginocchia sono piegate a circa 90°.', 'Spingi sul piede davanti e torna in piedi.'],
      muscles: ['Glutei', 'Quadricipiti'], easier: 'Passo più corto e discesa meno profonda.', errors: ['Passo troppo corto.', 'Ginocchio che cade all\'interno.', 'Busto inclinato in avanti.'] },
    plank: { name: 'Plank', anim: 'plank', role: 'core', unit: 'sec', reps: '15-25', rest: 45, equip: 'Tappetino (facoltativo)',
      desc: 'Tieni il corpo in linea sugli avambracci: allena addome, spalle e glutei.',
      steps: ['Avambracci a terra, gomiti sotto le spalle.', 'Corpo in linea dalla testa ai talloni, glutei e addome contratti.', 'Sguardo a terra, respira con regolarità.', 'Mantieni il tempo indicato, poi appoggia le ginocchia per uscire.'],
      muscles: ['Core', 'Spalle', 'Glutei'], easier: 'Plank con le ginocchia a terra.', errors: ['Bacino troppo alto o troppo basso.', 'Spalle che cedono verso le orecchie.', 'Trattenere il respiro.'] },
    /* riscaldamento */
    w_march: { name: 'Marcia sul posto', anim: 'march', role: 'warm', unit: 'sec', secs: 60, desc: 'Marcia sul posto con ginocchia che si sollevano, per scaldare il corpo.', steps: ['Cammina sul posto sollevando le ginocchia.', 'Muovi le braccia in modo naturale.', 'Aumenta gradualmente il ritmo.'], muscles: ['Gambe', 'Core'], errors: ['Restare rigidi.', 'Trattenere il respiro.'], easier: 'Ritmo più lento.' },
    w_shoulders: { name: 'Rotazioni delle spalle', anim: 'shoulder_circles', role: 'warm', unit: 'sec', secs: 60, desc: 'Grandi cerchi con le braccia per mobilizzare le spalle.', steps: ['In piedi, braccia ai lati.', 'Disegna cerchi ampi con le braccia in avanti.', 'A metà tempo inverti il senso.'], muscles: ['Spalle', 'Scapole'], errors: ['Cerchi troppo piccoli.', 'Collo contratto.'], easier: 'Cerchi più piccoli.' },
    w_catcow: { name: 'Cat-cow', anim: 'cat_cow', role: 'warm', unit: 'sec', secs: 60, desc: 'In quadrupedia alterni schiena rotonda e schiena inarcata per mobilizzare la colonna.', steps: ['Quadrupedia: mani sotto le spalle, ginocchia sotto i fianchi.', 'Espira arrotondando la schiena e portando il mento al petto.', 'Inspira e porta il petto in avanti inarcando dolcemente.'], muscles: ['Colonna', 'Core'], errors: ['Movimento brusco.', 'Spingere oltre il comfort.'], easier: 'Riduci l\'ampiezza.' },
    w_hips: { name: 'Rotazioni delle anche', anim: 'hip_circles', role: 'warm', unit: 'sec', secs: 60, desc: 'Cerchi con il bacino per sciogliere le anche.', steps: ['Piedi larghi come le spalle, mani sui fianchi.', 'Disegna cerchi ampi con il bacino.', 'A metà tempo cambia direzione.'], muscles: ['Anche', 'Core'], errors: ['Muovere solo le spalle.', 'Cerchi troppo piccoli.'], easier: 'Cerchi più piccoli.' },
    w_squat: { name: 'Squat lento di preparazione', anim: 'squat_slow', role: 'warm', unit: 'sec', secs: 60, desc: 'Squat lenti e leggeri per preparare le gambe.', steps: ['Piedi larghi come le spalle.', 'Scendi lentamente per metà escursione.', 'Risali con calma senza fretta.'], muscles: ['Gambe', 'Glutei'], errors: ['Scendere troppo in fretta.', 'Talloni sollevati.'], easier: 'Scendi meno.' },
    w_hinge: { name: 'Hip hinge di preparazione', anim: 'hip_hinge', role: 'warm', unit: 'sec', secs: 60, desc: 'Cerniera dell\'anca leggera per preparare la catena posteriore.', steps: ['Piedi larghi come i fianchi, mani sui fianchi.', 'Spingi il bacino indietro con schiena dritta.', 'Risali con calma.'], muscles: ['Femorali', 'Glutei'], errors: ['Schiena arrotondata.', 'Piegare troppo le ginocchia.'], easier: 'Scendi meno.' },
    w_wall: { name: 'Push-up al muro leggeri', anim: 'wall_pushup', role: 'warm', unit: 'sec', secs: 60, desc: 'Piegamenti al muro lenti e leggeri per preparare spalle e braccia.', steps: ['Mani al muro all\'altezza del petto.', 'Piega i gomiti lentamente.', 'Spingi e torna su.'], muscles: ['Petto', 'Spalle'], errors: ['Bacino indietro.', 'Gomiti troppo larghi.'], easier: 'Piedi più vicini al muro.' },
    /* defaticamento */
    c_breath: { name: 'Respirazione profonda', anim: 'breath', role: 'cool', unit: 'sec', secs: 60, desc: 'Respiri lenti per far scendere battito e tensione.', steps: ['In piedi, spalle rilassate.', 'Inspira dal naso alzando le braccia.', 'Espira lentamente abbassandole.'], muscles: ['Diaframma'], errors: ['Respiri troppo corti.'], easier: 'Respira da seduto.' },
    c_chest: { name: 'Stretching del petto', anim: 'chest_stretch', role: 'cool', unit: 'sec', secs: 60, desc: 'Allungamento di petto e spalle con le braccia dietro la schiena.', steps: ['Intreccia le mani dietro la schiena.', 'Apri il petto e porta le mani indietro.', 'Respira e mantieni, senza dolore.'], muscles: ['Petto', 'Spalle'], errors: ['Inarcare la schiena.', 'Forzare l\'allungamento.'], easier: 'Mani meno indietro.' },
    c_quad: { name: 'Stretching quadricipiti', anim: 'quad_stretch', role: 'cool', unit: 'sec', secs: 60, desc: 'Allungamento davanti alla coscia, 30 secondi per lato.', steps: ['In piedi, afferra la caviglia dietro di te.', 'Ginocchia vicine, bacino in avanti.', 'Dopo 30 secondi cambia lato.'], muscles: ['Quadricipiti'], errors: ['Inarcare la zona lombare.', 'Ginocchio che si allontana.'], easier: 'Appoggiati a un muro.' },
    c_fold: { name: 'Flessione in avanti', anim: 'fold', role: 'cool', unit: 'sec', secs: 60, desc: 'Piegamento in avanti per allungare la parte posteriore delle gambe.', steps: ['In piedi, ginocchia morbide.', 'Lascia scendere busto e braccia verso il basso.', 'Respira e rilassa collo e spalle.'], muscles: ['Femorali', 'Schiena'], errors: ['Bloccare le ginocchia.', 'Forzare.'], easier: 'Piega di più le ginocchia.' },
    c_child: { name: 'Posizione del bambino', anim: 'child_pose', role: 'cool', unit: 'sec', secs: 60, desc: 'Posizione di riposo in ginocchio per rilassare schiena e anche.', steps: ['In ginocchio, siediti sui talloni.', 'Allunga le braccia in avanti sul pavimento.', 'Respira lentamente e rilassa.'], muscles: ['Schiena', 'Anche'], errors: ['Spingere le anche via dai talloni.'], easier: 'Metti un cuscino sotto il petto.' }
  };

  var WORKOUTS = {
    A: { name: 'Workout A', dow: 1, label: 'Lunedì', warm: ['w_march', 'w_shoulders', 'w_catcow', 'w_hips', 'w_squat'], main: ['pushup_inc', 'squat', 'row_bag', 'glute_bridge', 'dead_bug'], cool: ['c_breath', 'c_chest', 'c_quad', 'c_fold', 'c_child'] },
    B: { name: 'Workout B', dow: 3, label: 'Mercoledì', warm: ['w_march', 'w_hips', 'w_catcow', 'w_shoulders', 'w_hinge'], main: ['split_squat', 'pushup_wall', 'row_bag', 'hip_hinge', 'bird_dog'], cool: ['c_breath', 'c_chest', 'c_quad', 'c_fold', 'c_child'] },
    C: { name: 'Workout C', dow: 5, label: 'Venerdì', warm: ['w_march', 'w_shoulders', 'w_hips', 'w_catcow', 'w_wall'], main: ['squat_ctrl', 'pushup_inc', 'row_bag', 'reverse_lunge', 'plank'], cool: ['c_breath', 'c_chest', 'c_quad', 'c_fold', 'c_child'] }
  };
  /* alternative per sostituire un esercizio nello stesso ruolo */
  var ALTS = {
    pushup_inc: ['pushup_wall'], pushup_wall: ['pushup_inc'], squat: ['squat_ctrl'], squat_ctrl: ['squat'],
    split_squat: ['reverse_lunge'], reverse_lunge: ['split_squat'], dead_bug: ['bird_dog'], bird_dog: ['dead_bug'],
    hip_hinge: ['glute_bridge'], glute_bridge: ['hip_hinge'], plank: ['dead_bug', 'bird_dog']
  };
  var SETS = { main: [3, 4, 4, 2], comp: [2, 2, 3, 1], core: [2, 2, 2, 1] };
  var PLANK_S = [15, 20, 25, 15];
  var PHASE = ['Hypertrophy', 'Hypertrophy', 'Hypertrophy', 'Deload'];

  /* ---------- posizione nel ciclo ---------- */
  function cycle(date) {
    var st = S.get().plan.start, startD = S.pkey(st);
    var wi = Math.floor(S.daysBetween(startD, S.monday(date || new Date())) / 7);
    if (wi < 0) wi = 0;
    var cw = wi % 4;
    return { weekIdx: wi, cw: cw, cycleNo: Math.floor(wi / 4) + 1, phase: PHASE[cw], deload: cw === 3,
      label: PHASE[cw] === 'Deload' ? 'Deload · settimana 4 di 4' : 'Hypertrophy · settimana ' + (cw + 1) + ' di 3',
      short: 'Settimana ' + (cw + 1) + ' di 4' };
  }

  /* ---------- varianti dall'onboarding ---------- */
  function hasEq(k) { var eq = S.get().profile.equipment || []; return eq.indexOf(k) >= 0; }
  function evalAns(key) { var a = (S.get().ob.a || {}).ev || {}; return a[key] === undefined ? null : a[key]; }
  /* 0 lo so fare, 1 devo migliorare, 2 non lo conosco, 3 preferisco più semplice */
  function variantFor(id) {
    var P = S.get().profile, out = { id: id, easy: false, note: '' }, eq = P.equipment || [];
    var noChair = !hasEq('Sedia stabile'), noWall = !hasEq('Parete');
    if (id === 'pushup_inc') {
      var e = evalAns('pushup'), lvl = P.level;
      if (noChair && !noWall) { out.id = 'pushup_wall'; out.note = 'Hai indicato di non avere una sedia: uso la versione al muro.'; }
      else if (e === 2 || e === 3 || (lvl === 'Principiante' && e === 1)) { out.id = 'pushup_wall'; out.note = 'Parti dalla versione al muro, poi passa agli inclinati.'; }
    }
    if (id === 'pushup_wall' && !noWall) {
      var e2 = evalAns('pushup');
      if (e2 === 0 && P.level !== 'Principiante' && !noChair) { out.id = 'pushup_inc'; out.note = 'Sai già eseguire i push-up: uso gli inclinati.'; }
    }
    var map = { squat: 'squat', squat_ctrl: 'squat', split_squat: 'split', reverse_lunge: 'split', plank: 'plank', glute_bridge: 'bridge', dead_bug: 'dead', bird_dog: 'bird' };
    var k = map[out.id] || map[id];
    if (k) { var v = evalAns(k); if (v === 3 || v === 2) { out.easy = true; out.note = 'Versione facilitata consigliata: ' + (EX[out.id].easier || ''); } else if (v === 1 && !out.note) { out.note = 'Cura la tecnica: ' + (EX[out.id].errors[0] || ''); } }
    if (id === 'row_bag' && !hasEq('Zaino leggero')) out.note = 'Senza zaino puoi usare una borsa con qualche libro o bottiglie d\'acqua.';
    if ((id === 'split_squat' || id === 'reverse_lunge') && !hasEq('Parete') && !hasEq('Sedia stabile')) out.note = 'Cerca un appoggio stabile per l\'equilibrio, anche uno stipite.';
    return out;
  }

  /* ---------- gate della progressione ---------- */
  function gateOk() {
    var ss = S.get().sessions; if (!ss.length) return { ok: true, why: 'Primo allenamento del ciclo' };
    var last = ss[ss.length - 1];
    if (last.rating === 0) return { ok: false, why: 'L\'ultimo allenamento è andato male: mantieni le serie' };
    if (last.diff === 2) return { ok: false, why: 'L\'ultimo allenamento era troppo difficile: mantieni le serie' };
    if (last.incomplete) return { ok: false, why: 'L\'ultimo allenamento non era completo: mantieni le serie' };
    return { ok: true, why: 'Recupero e tecnica ok' };
  }

  /* ---------- costruzione sessione ---------- */
  function build(wk, opts) {
    opts = opts || {};
    var cy = cycle(), W = WORKOUTS[wk], P = S.get().plan, items = [], gate = gateOk();
    var extra = opts.extra === undefined ? gate.ok : opts.extra;
    function mk(id, role, idx, part) {
      var sub = (P.sub || {})[wk + idx]; var base = sub || id, v = variantFor(base), eid = sub ? sub : v.id, E = EX[eid];
      var n;
      if (part === 'main') {
        var tab = SETS[E.role === 'main' ? 'main' : E.role === 'comp' ? 'comp' : 'core'];
        var cw = cy.cw; n = tab[cw];
        if (!extra && !cy.deload) {
          /* serie extra solo se recupero e tecnica lo consentono */
          if (cw === 1) n = tab[0]; else if (cw === 2) n = (E.role === 'main') ? tab[0] : tab[1];
        }
      }
      var it = { key: part + idx, id: eid, role: E.role, part: part, name: E.name, anim: E.anim, unit: E.unit, reps: E.reps, rest: E.rest, sets: n || 1, secs: E.secs || 0, note: v.note, easy: v.easy, base: base };
      if (eid === 'plank') it.secs = PLANK_S[cy.cw];
      if (part === 'warm' || part === 'cool') { it.sets = 1; it.rest = 0; }
      return it;
    }
    W.warm.forEach(function (id, i) { items.push(mk(id, 'warm', i, 'warm')); });
    W.main.forEach(function (id, i) { items.push(mk(id, 'main', i, 'main')); });
    W.cool.forEach(function (id, i) { items.push(mk(id, 'cool', i, 'cool')); });
    var totalSets = items.filter(function (x) { return x.part === 'main'; }).reduce(function (a, x) { return a + x.sets; }, 0);
    return { wk: wk, name: W.name, items: items, cy: cy, gate: gate, extra: extra, totalSets: totalSets, minutes: estMinutes(items) };
  }
  function estMinutes(items) {
    var s = 0;
    items.forEach(function (x) {
      if (x.part !== 'main') { s += (x.secs || 60) + 5; return; }
      var work = x.unit === 'sec' ? x.secs : (x.unit === 'side' ? 50 : 40);
      s += x.sets * (work + x.rest) + 30;
    });
    return Math.round(s / 60);
  }
  function todayWorkout(d) { d = d || new Date(); var g = d.getDay(); return g === 1 ? 'A' : g === 3 ? 'B' : g === 5 ? 'C' : null; }
  function nextWorkout(d) {
    d = d || new Date();
    for (var i = 0; i < 8; i++) { var x = S.addDays(d, i), w = todayWorkout(x); if (w && (i > 0)) return { wk: w, date: x, i: i }; }
  }
  /* stato A/B/C nella settimana corrente */
  function weekStatus(d) {
    var mon = S.monday(d || new Date()), ss = S.sessionsInWeek(mon), res = {};
    ['A', 'B', 'C'].forEach(function (w) {
      var done = ss.filter(function (s) { return s.wk === w; })[0];
      var dd = S.addDays(mon, WORKOUTS[w].dow - 1);
      res[w] = { done: !!done, session: done, date: dd, today: S.dkey(dd) === S.dkey(new Date()), past: S.dkey(dd) < S.dkey(new Date()) };
    });
    return res;
  }
  function kcalEstimate(sec, kg) { return Math.round(3.5 * (kg || 70) * (sec / 3600)); }

  window.Plan = { EX: EX, WORKOUTS: WORKOUTS, ALTS: ALTS, cycle: cycle, build: build, variantFor: variantFor, gateOk: gateOk, todayWorkout: todayWorkout, nextWorkout: nextWorkout, weekStatus: weekStatus, kcalEstimate: kcalEstimate, estMinutes: estMinutes };
})();
