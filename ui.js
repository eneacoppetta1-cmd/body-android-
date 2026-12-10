/* BODY - utilità UI: icone, haptic, carte fluttuanti, pagine push, toast, back stack */
(function () {
  var W = window;
  W.$ = function (s, r) { return (r || document).querySelector(s); };
  W.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  W.h = function (html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  W.ic = function (n, s, st) {
    s = s || 20; var p = (W.ICONS || {})[n] || '';
    return '<span class="ico" style="width:' + s + 'px;height:' + s + 'px' + (st ? ';' + st : '') + '"><svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg></span>';
  };
  W.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  W.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---- haptic ---- */
  function hp(t) {
    var ST = W.Store && Store.get(); if (ST && ST.settings.haptics === false) return;
    try {
      if (W.AndroidBridge && W.AndroidBridge.haptic) W.AndroidBridge.haptic(t);
      else if (navigator.vibrate) navigator.vibrate(t === 'tick' ? 8 : t === 'ok' ? [12, 40, 14] : t === 'heavy' ? 24 : [18, 50, 18]);
    } catch (e) { }
  }
  W.H = { tap: function () { hp('tick'); }, ok: function () { hp('ok'); }, heavy: function () { hp('heavy'); }, warn: function () { hp('warn'); } };

  /* ---- back stack ---- */
  var BACK = [];
  W.pushBack = function (fn) { BACK.push(fn); return fn; };
  W.popBack = function (fn) { var i = BACK.lastIndexOf(fn); if (i >= 0) BACK.splice(i, 1); };
  W.__back = function () {
    if (BACK.length) { var f = BACK.pop(); try { f(); } catch (e) { console.error(e); } return true; }
    return false;
  };

  /* ---- toast ---- */
  var tt;
  W.toast = function (msg) {
    var t = $('#toast'); if (!t) { t = h('<div class="toast" id="toast"></div>'); $('#app').appendChild(t); }
    t.textContent = msg; void t.offsetWidth; t.classList.add('in'); clearTimeout(tt);
    tt = setTimeout(function () { t.classList.remove('in'); }, 2200);
  };

  /* ---- carta fluttuante centrale ---- */
  W.fcard = function (o) {
    var b = h('<div class="fcb"><div class="fc"><h3></h3><div class="sub"></div><div class="body"></div><div class="acts"></div></div></div>');
    var fc = $('.fc', b), closed = false;
    $('h3', b).textContent = o.title || '';
    var sub = $('.sub', b); if (o.sub) sub.textContent = o.sub; else sub.remove();
    var body = $('.body', b);
    if (typeof o.body === 'string') body.innerHTML = o.body; else if (o.body) body.appendChild(o.body); else body.remove();
    var acts = $('.acts', b);
    if (o.acts && o.acts.length) {
      o.acts.forEach(function (a) {
        var bt = h('<button class="' + (a.pri ? 'pri' : '') + '">' + esc(a.l) + '</button>');
        bt.addEventListener('click', function () {
          H.tap();
          var r = a.fn ? a.fn(api) : null;
          if (r !== false && !a.keep) api.close();
        });
        acts.appendChild(bt);
      });
    } else acts.remove();
    var api = {
      el: b, fc: fc, body: body,
      close: function () {
        if (closed) return; closed = true; popBack(back);
        b.classList.add('out'); b.classList.remove('in');
        setTimeout(function () { b.remove(); }, 280);
        if (o.onclose) o.onclose();
      }
    };
    function back() { api.close(); }
    b.addEventListener('click', function (e) { if (e.target === b) { H.tap(); api.close(); } });
    $('#app').appendChild(b); pushBack(back);
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('in'); }); });
    if (o.onopen) o.onopen(api);
    return api;
  };

  /* stepper numerico */
  W.stepper = function (val, step, min, max, unit, big) {
    var id = 'st' + Math.random().toString(36).slice(2, 7);
    var html = '<div class="stepper" id="' + id + '"><button class="sb" data-d="-1">' + ic('minus', 20) + '</button><input inputmode="decimal" value="' + val + '"><button class="sb" data-d="1">' + ic('plus', 20) + '</button></div>' + (unit ? '<div class="g" style="text-align:center;margin-top:-6px">' + unit + '</div>' : '');
    return { html: html, id: id, bind: function (root, onch) {
      var el = $('#' + id, root), inp = $('input', el);
      function clamp(v) { v = parseFloat(String(v).replace(',', '.')); if (isNaN(v)) v = min; return Math.min(max, Math.max(min, v)); }
      $$('.sb', el).forEach(function (b) { b.addEventListener('click', function () { H.tap(); var v = clamp(clamp(inp.value) + step * (+b.dataset.d)); v = Math.round(v * 100) / 100; inp.value = v; if (onch) onch(v); }); });
      inp.addEventListener('input', function () { if (onch) onch(clamp(inp.value)); });
      return { get: function () { return clamp(inp.value); } };
    } };
  };

  /* ---- pagine (push) ---- */
  var pages = [];
  W.pushPage = function (o) {
    var bar = o.bar !== undefined && o.bar !== null;
    var p = h('<div class="page"><div class="pg' + (bar ? ' hasbar' : '') + '"></div>' + (bar ? '<div class="pageblur"></div><div class="pagebar"></div>' : '') + '</div>');
    var pg = $('.pg', p); pg.innerHTML = o.html || '';
    if (bar) $('.pagebar', p).innerHTML = o.bar;
    var prev = pages[pages.length - 1]; if (prev) prev.el.classList.add('under');
    var api = { el: p, pg: pg, bar: $('.pagebar', p), closed: false };
    function back() { if (o.onback) { if (o.onback(api) === false) { pushBack(back); return; } } api.close(); }
    api.close = function () {
      if (api.closed) return; api.closed = true; popBack(back);
      pages = pages.filter(function (x) { return x !== api; });
      var top = pages[pages.length - 1]; if (top) top.el.classList.remove('under');
      p.classList.remove('in');
      if (!pages.length) $('#app').classList.remove('pushed');
      setTimeout(function () { p.remove(); if (o.onclose) o.onclose(); }, 520);
    };
    api.back = back;
    pages.push(api); $('#app').appendChild(p); $('#app').classList.add('pushed'); pushBack(back);
    void p.offsetWidth; requestAnimationFrame(function () { p.classList.add('in'); });
    if (o.onopen) o.onopen(api);
    return api;
  };
  W.pageCount = function () { return pages.length; };
  W.closeAllPages = function () { pages.slice().forEach(function (p) { p.close(); }); };

  /* animazione barre */
  W.animBars = function (root) {
    var els = $$('[data-w]', root);
    requestAnimationFrame(function () { requestAnimationFrame(function () { els.forEach(function (e) { e.style.width = e.dataset.w + '%'; }); }); });
    var hs = $$('[data-h]', root);
    requestAnimationFrame(function () { requestAnimationFrame(function () { hs.forEach(function (e) { e.style.height = e.dataset.h + 'px'; }); }); });
  };
  W.fmt = { n: function (x, d) { return Store.nf(x, d || 0); } };

  /* tema */
  W.applyTheme = function () {
    var s = Store.get().settings, t = s.theme;
    if (!t) t = (W.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    try { if (W.AndroidBridge && AndroidBridge.setDark) AndroidBridge.setDark(t === 'dark'); } catch (e) { }
    return t;
  };
})();
