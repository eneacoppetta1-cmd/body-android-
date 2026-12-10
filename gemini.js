/* BODY - Gemini integrato: analisi foto del piatto (REST, chiave API dell'utente) + filtro dei dati */
(function () {
  var MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  var PROMPT = 'Sei un assistente nutrizionale. Osserva la foto del piatto e identifica gli alimenti visibili. ' +
    'Per ciascun alimento stima la porzione in grammi (o ml per le bevande) e i valori nutrizionali TOTALI di quella porzione: kcal, proteine, carboidrati, grassi (in grammi). ' +
    'Non inventare alimenti non visibili. Se la foto non contiene cibo, restituisci items vuoto. ' +
    'Rispondi SOLO con JSON: {"items":[{"name":"nome in italiano","grams":numero,"kcal":numero,"protein":numero,"carbs":numero,"fat":numero,"confidence":"alta|media|bassa"}],"note":"breve nota facoltativa"}';

  function analyze(b64, mime, key) {
    if (!key) return Promise.reject({ code: 'nokey' });
    var body = { contents: [{ parts: [{ text: PROMPT }, { inline_data: { mime_type: mime || 'image/jpeg', data: b64 } }] }], generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } };
    function tryModel(i) {
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + MODELS[i] + ':generateContent?key=' + encodeURIComponent(key);
      var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 30000);
      return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal }).then(function (r) {
        clearTimeout(to);
        if (r.status === 400 || r.status === 403) return r.json().then(function (j) { throw { code: 'key', msg: (j.error && j.error.message) || 'Chiave non valida' }; });
        if (r.status === 404 && i + 1 < MODELS.length) return tryModel(i + 1);
        if (r.status === 429) throw { code: 'quota' };
        if (!r.ok) throw { code: 'http', msg: 'Errore ' + r.status };
        return r.json();
      }).then(function (j) {
        if (!j || !j.candidates) return j;
        var t = (((j.candidates[0] || {}).content || {}).parts || []).map(function (p) { return p.text || ''; }).join('');
        return parse(t);
      }, function (e) { clearTimeout(to); if (e && e.code) throw e; throw { code: 'net', msg: 'Connessione assente o troppo lenta' }; });
    }
    return tryModel(0);
  }
  function parse(t) {
    t = String(t || '').replace(/```json|```/g, '').trim(); var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b < 0) throw { code: 'parse', msg: 'Risposta non leggibile' };
    var j; try { j = JSON.parse(t.slice(a, b + 1)); } catch (e) { throw { code: 'parse', msg: 'Risposta non leggibile' }; }
    return clean(j);
  }
  /* filtro: scarta voci invalide, limita valori irreali, ricalcola kcal se incoerenti, arrotonda */
  function clean(j) {
    var out = [], seen = {};
    (j.items || []).forEach(function (x) {
      var name = String(x.name || '').trim(); if (!name) return;
      var g = +x.grams, k = +x.kcal, p = +x.protein, c = +x.carbs, f = +x.fat;
      if (!isFinite(g) || g <= 0 || g > 1500) return;
      p = isFinite(p) && p >= 0 ? Math.min(p, g) : 0; c = isFinite(c) && c >= 0 ? Math.min(c, g) : 0; f = isFinite(f) && f >= 0 ? Math.min(f, g) : 0;
      var calc = 4 * p + 4 * c + 9 * f, q = 'ia';
      if (!isFinite(k) || k < 0) { k = calc; q = 'inc'; }
      else if (calc > 20 && Math.abs(k - calc) / calc > 0.35) { k = calc; q = 'inc'; }
      if (k > 2500) return;
      var key = name.toLowerCase(); if (seen[key]) return; seen[key] = 1;
      out.push({ name: name.charAt(0).toUpperCase() + name.slice(1), grams: Math.round(g), k100: k / g * 100, p100: p / g * 100, c100: c / g * 100, f100: f / g * 100, conf: x.confidence || 'media', q: q });
    });
    return { items: out, note: String(j.note || '').slice(0, 200) };
  }
  window.Gemini = { analyze: analyze, clean: clean };
})();
