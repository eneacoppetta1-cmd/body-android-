/* BODY - database alimenti: elenco locale indicativo + Open Food Facts (ricerca e codice a barre) */
(function () {
  /* valori indicativi per 100 g (stime medie, marcate come "Stimato") */
  var L = [
    ['Yogurt greco naturale', 97, 9, 4, 5], ['Yogurt bianco', 60, 4, 5, 3], ['Latte intero', 64, 3.3, 4.8, 3.6], ['Fiocchi d\'avena', 372, 13, 60, 7], ['Pane integrale', 247, 9, 41, 3.4], ['Pane bianco', 265, 8, 49, 3.2],
    ['Fette biscottate', 410, 11, 72, 6], ['Biscotti secchi', 430, 7, 74, 12], ['Cornetto', 400, 7, 45, 21], ['Marmellata', 250, 0.5, 60, 0.1], ['Miele', 304, 0.3, 82, 0],
    ['Pasta cotta', 158, 5.8, 31, 0.9], ['Pasta cruda', 355, 12, 72, 1.5], ['Riso cotto', 130, 2.7, 28, 0.3], ['Riso crudo', 350, 7, 78, 0.6], ['Patate lesse', 86, 1.8, 20, 0.1], ['Gnocchi', 150, 3.5, 32, 0.5],
    ['Petto di pollo cotto', 165, 31, 0, 3.6], ['Petto di tacchino', 135, 29, 0, 1.5], ['Manzo magro cotto', 190, 28, 0, 8], ['Prosciutto cotto', 215, 19, 1, 15], ['Prosciutto crudo', 250, 26, 0, 16], ['Tonno al naturale', 110, 25, 0, 1], ['Salmone', 208, 20, 0, 13], ['Merluzzo', 82, 18, 0, 0.7],
    ['Uovo', 143, 12.6, 0.7, 9.5], ['Albume', 52, 11, 0.7, 0.2], ['Mozzarella', 253, 18, 1, 20], ['Parmigiano', 392, 33, 0, 28], ['Ricotta', 146, 11, 3.5, 10], ['Formaggio fresco spalmabile', 160, 10, 4, 11],
    ['Lenticchie cotte', 116, 9, 20, 0.4], ['Ceci cotti', 164, 8.9, 27, 2.6], ['Fagioli cotti', 127, 8.7, 22, 0.5], ['Tofu', 76, 8, 2, 4.8],
    ['Insalata mista', 20, 1.4, 3, 0.2], ['Pomodori', 18, 0.9, 3.9, 0.2], ['Zucchine', 17, 1.2, 3.1, 0.3], ['Carote', 41, 0.9, 10, 0.2], ['Spinaci', 23, 2.9, 3.6, 0.4], ['Broccoli', 34, 2.8, 7, 0.4], ['Cetrioli', 15, 0.7, 3.6, 0.1],
    ['Mela', 52, 0.3, 14, 0.2], ['Banana', 89, 1.1, 23, 0.3], ['Arancia', 47, 0.9, 12, 0.1], ['Fragole', 32, 0.7, 7.7, 0.3], ['Uva', 69, 0.7, 18, 0.2], ['Kiwi', 61, 1.1, 15, 0.5],
    ['Mandorle', 579, 21, 22, 50], ['Noci', 654, 15, 14, 65], ['Burro di arachidi', 588, 25, 20, 50], ['Olio extravergine', 884, 0, 0, 100], ['Burro', 717, 0.9, 0.1, 81],
    ['Pizza margherita', 270, 11, 33, 10], ['Hamburger', 250, 17, 0, 20], ['Gelato', 207, 3.5, 24, 11], ['Cioccolato fondente', 546, 5, 61, 31], ['Patatine fritte', 312, 3.4, 41, 15], ['Cracker', 430, 10, 68, 12]
  ];
  var LOCAL = L.map(function (x, i) { return { id: 'l' + i, name: x[0], k100: x[1], p100: x[2], c100: x[3], f100: x[4], src: 'est', brand: '', serv: 0 }; });
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function searchLocal(q) {
    q = norm(q).trim(); if (!q) return LOCAL.slice(0, 12);
    var parts = q.split(/\s+/);
    return LOCAL.filter(function (f) { var n = norm(f.name); return parts.every(function (p) { return n.indexOf(p) >= 0; }); }).slice(0, 12);
  }
  function num(x) { var v = parseFloat(x); return isNaN(v) ? null : v; }
  function fromOFF(p) {
    if (!p) return null; var n = p.nutriments || {};
    var k = num(n['energy-kcal_100g']); if (k === null && num(n['energy_100g']) !== null) k = Math.round(num(n['energy_100g']) / 4.184);
    var pr = num(n.proteins_100g), c = num(n.carbohydrates_100g), f = num(n.fat_100g);
    var name = p.product_name_it || p.product_name || p.generic_name || ''; if (!name) return null;
    var missing = [k, pr, c, f].filter(function (v) { return v === null; }).length;
    return { id: 'off' + (p.code || Math.random()), code: p.code || '', name: name, brand: (p.brands || '').split(',')[0], k100: k || 0, p100: pr || 0, c100: c || 0, f100: f || 0,
      src: missing === 0 ? 'ver' : (missing === 4 ? 'miss' : 'inc'), ing: p.ingredients_text_it || p.ingredients_text || '', all: (p.allergens_tags || []).map(function (a) { return a.replace(/^[a-z]{2}:/, ''); }), serv: num(p.serving_quantity) || 0, quantity: p.quantity || '' };
  }
  var F = 'code,product_name,product_name_it,generic_name,brands,nutriments,ingredients_text,ingredients_text_it,allergens_tags,serving_quantity,quantity';
  function timeout(ms) { var c = new AbortController(); setTimeout(function () { c.abort(); }, ms); return c.signal; }
  function searchOFF(q) {
    var u = 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=' + encodeURIComponent(q) + '&search_simple=1&action=process&json=1&page_size=15&lc=it&fields=' + F;
    return fetch(u, { signal: timeout(9000) }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(function (j) { return (j.products || []).map(fromOFF).filter(Boolean); });
  }
  function byCode(code) {
    return fetch('https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=' + F, { signal: timeout(9000) }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) { return j.status === 1 ? fromOFF(j.product) : null; });
  }
  window.FoodDB = { LOCAL: LOCAL, searchLocal: searchLocal, searchOFF: searchOFF, byCode: byCode };
})();
