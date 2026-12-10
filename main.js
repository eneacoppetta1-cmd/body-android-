/* BODY - avvio, navigazione a schede, nav bar glass */
(function () {
  var S = Store, ST = function () { return S.get(); };
  var TABS = ['home', 'food', 'stats'], NAMES = { home: 'Home', food: 'Alimentazione', stats: 'Statistiche' }, ICON = { home: 'home', food: 'food', stats: 'stats' };
  var cur = 'home', seen = {}, lastDay = S.dkey();
  var R = { home: Home.render, food: Food.render, stats: Stats.render };

  function buildShell() {
    var app = $('#app');
    app.innerHTML = '<div class="homebg"></div><div id="tabs">' + TABS.map(function (t) { return '<div class="tab" id="tab-' + t + '"></div>'; }).join('') + '</div>' +
      '<div class="botblur"></div>' +
      '<nav class="navbar" id="nav"><div class="navind" id="navind"></div>' + TABS.map(function (t) {
        var n = NAVICONS[ICON[t]], r = n.ratio, w = r >= 1 ? 24 : Math.round(24 * r * 10) / 10, hh = r >= 1 ? Math.round(24 / r * 10) / 10 : 24;
        return '<button class="nb" data-tab="' + t + '" aria-label="' + NAMES[t] + '"><span class="nbi" style="width:' + w + 'px;height:' + hh + 'px;-webkit-mask-image:url(data:image/png;base64,' + n.b64 + ');mask-image:url(data:image/png;base64,' + n.b64 + ')"></span></button>';
      }).join('') + '</nav>';
    $$('.nb', app).forEach(function (b) { b.addEventListener('click', function () { var t = b.dataset.tab; if (t === cur) { var tb = $('#tab-' + t); tb.scrollTo({ top: 0, behavior: 'smooth' }); H.tap(); return; } H.tap(); go(t); }); });
    /* delega eventi dentro le schede */
    $('#tabs').addEventListener('click', function (e) {
      var el = e.target.closest('[data-act]'); if (!el) return; e.stopPropagation(); route(el.dataset.act);
    });
  }

  function route(a) {
    var p = a.split(':'), k = p[0];
    if (k === 'profile') { H.tap(); Profile.open(); }
    else if (k === 'start') { H.tap(); Work.openSummary(p[1]); }
    else if (k === 'prog' || k === 'work') { H.tap(); Work.openProgram(); }
    else if (k === 'resume') { H.tap(); Work.resume(); }
    else if (k === 'food') { H.tap(); go('food'); }
    else if (k === 'stats') { H.tap(); go('stats'); }
    else if (k === 'water') { H.tap(); Home.waterCard(); }
    else if (k === 'sleep') { H.tap(); Home.sleepCard(); }
    else if (cur === 'food') { Food.action(a); }
    else if (cur === 'stats') { Stats.action(a); }
  }

  function go(t) {
    var prev = cur; cur = t; var app = $('#app'); app.dataset.tab = t;
    $$('.tab').forEach(function (x) { x.classList.toggle('on', x.id === 'tab-' + t); });
    $$('.nb').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === t); });
    $('#navind').style.transform = 'translateX(' + (TABS.indexOf(t) * 66) + 'px)';
    var el = $('#tab-' + t), first = !seen[t]; seen[t] = true;
    renderTab(t, true); /* animazione di ingresso a ogni visita */
    if (prev !== t) el.scrollTop = 0;
  }

  function renderTab(t, anim) {
    var el = $('#tab-' + t), y = el.scrollTop;
    el.classList.toggle('noanim', !anim);
    try { R[t](el, anim); } catch (e) { console.error('render ' + t, e); el.innerHTML = '<div class="empty">Qualcosa non ha funzionato. Riavvia l\'app.</div>'; }
    if (!anim) el.scrollTop = y;
  }
  /* refresh: ridisegna la scheda attiva senza animazioni di ingresso (a meno di anim=true) */
  function refresh(anim) {
    if (!ST().ob.done) return;
    renderTab(cur, anim === true);
    TABS.forEach(function (t) { if (t !== cur) { var e = $('#tab-' + t); if (e) e.dataset.stale = '1'; } });
  }

  window.App = { go: go, refresh: refresh, route: route };

  function boot() {
    applyTheme();
    buildShell();
    var s = ST();
    if (!s.ob.done) { Onb.start(); go('home'); } else go('home');
    setTimeout(function () { var sp = $('.splash'); if (sp) { sp.style.opacity = 0; setTimeout(function () { sp.remove(); }, 500); } }, 150);
    window.addEventListener('pagehide', function () { S.save(true); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return; var d = S.dkey();
      if (d !== lastDay) { lastDay = d; Food.setDate(d); refresh(true); }
    });
    var mq = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
    if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (!ST().settings.theme) applyTheme(); });
    /* quando si cambia scheda rinfresca i dati se obsoleti */
    window.__back = (function (orig) {
      return function () {
        if (orig()) return true;
        if (cur !== 'home') { go('home'); return true; }
        return false;
      };
    })(window.__back);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
