/* BODY - stato locale (localStorage). Nessun backend: tutto resta sul telefono. */
(function () {
  var KEY = 'body.state.v1';
  var MON = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  var DAYS = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  var DS = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dkey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function pkey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; }
  function monday(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var w = (x.getDay() + 6) % 7; return addDays(x, -w); }
  function daysBetween(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function fmtMin(m) { m = Math.round(m); return Math.floor(m / 60) + ' h ' + pad(m % 60) + ' min'; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function nf(x, d) { return (Math.round(x * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).toLocaleString('it-IT', { maximumFractionDigits: d || 0 }); }

  function fresh() {
    return {
      v: 1, created: Date.now(),
      ob: { done: false, step: 0, a: {} },
      profile: { name: '', ageR: '', weight: null, height: null, level: 'Principiante', goals: [], main: '', days: 3, minutes: 40, when: '', where: 'Casa', equipment: [], dislikes: [], sleepH: '', foodNotes: '' },
      settings: { theme: null, haptics: true, gemini: '', unitsKg: true },
      goals: { kcal: 2200, p: 120, c: 260, f: 70, water: 2500 },
      plan: { start: dkey(monday(new Date())), sub: {} },
      food: {}, drinks: {}, sleep: {}, sessions: [], live: null, lastExtra: {}
    };
  }
  var ST;
  function load() {
    try { var r = localStorage.getItem(KEY); if (r) { ST = JSON.parse(r); var f = fresh(); for (var k in f) if (!(k in ST)) ST[k] = f[k]; for (var k2 in f.settings) if (!(k2 in ST.settings)) ST.settings[k2] = f.settings[k2]; for (var k3 in f.profile) if (!(k3 in ST.profile)) ST.profile[k3] = f.profile[k3]; return; } } catch (e) { console.error('load', e); }
    ST = fresh();
  }
  var tmr = 0;
  function save(now) {
    if (now) { clearTimeout(tmr); tmr = 0; try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { console.error('save', e); } return; }
    if (tmr) return; tmr = setTimeout(function () { tmr = 0; try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { console.error('save', e); } }, 120);
  }
  load();
  window.addEventListener('pagehide', function () { save(true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(true); });

  /* ---- selettori sui dati ---- */
  function foodOf(k) { return ST.food[k] || (ST.food[k] = []); }
  function drinksOf(k) { return ST.drinks[k] || (ST.drinks[k] = []); }
  function calc(it) { var f = it.qty / 100; return { kcal: it.k100 * f, p: it.p100 * f, c: it.c100 * f, f: it.f100 * f }; }
  function totals(k) {
    var t = { kcal: 0, p: 0, c: 0, f: 0, ml: 0, nFood: 0 };
    (ST.food[k] || []).forEach(function (it) { var x = calc(it); t.kcal += x.kcal; t.p += x.p; t.c += x.c; t.f += x.f; t.nFood++; });
    (ST.drinks[k] || []).forEach(function (d) { t.ml += d.ml; t.kcal += d.kcal || 0; t.p += d.p || 0; t.c += d.c || 0; t.f += d.f || 0; });
    return t;
  }
  function sleepMin(bed, wake) {
    var b = bed.split(':'), w = wake.split(':'); var bm = +b[0] * 60 + +b[1], wm = +w[0] * 60 + +w[1];
    var d = wm - bm; if (d <= 0) d += 1440; return d;
  }
  function sessionsInWeek(mon) {
    var a = dkey(mon), b = dkey(addDays(mon, 6));
    return ST.sessions.filter(function (s) { return s.date >= a && s.date <= b; });
  }
  function reset() { var keepKey = ST.settings.gemini, th = ST.settings.theme; ST = fresh(); ST.settings.gemini = keepKey; ST.settings.theme = th; save(true); }

  window.Store = {
    get: function () { return ST; }, save: save, dkey: dkey, pkey: pkey, addDays: addDays, monday: monday, daysBetween: daysBetween,
    uid: uid, fmtMin: fmtMin, r1: r1, nf: nf, pad: pad, MON: MON, DAYS: DAYS, DS: DS,
    foodOf: foodOf, drinksOf: drinksOf, calc: calc, totals: totals, sleepMin: sleepMin, sessionsInWeek: sessionsInWeek, reset: reset, fresh: fresh,
    set: function (s) { ST = s; save(true); }
  };
})();
