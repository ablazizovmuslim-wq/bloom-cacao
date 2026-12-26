/* Bloom & Cacao — useful extras: smart search, product card (composition, taste), tea + chocolate pairs, tea timer,
   step-by-step recipes, live order page, map pin, gift address, wishlist, calendar of dates */
(function () {
  'use strict';
  var M = window.MAVI, t = M.t, tl = M.tl, $ = M.$, $$ = M.$$, esc = M.esc, som = M.som, S = M.state;
  I18N.add({
    se_ph: ['Qidirish: malina, choy, sovgʻa…', 'Поиск: малина, чай, подарок…', 'Search: raspberry, tea, gift…'], se_none: ['«{0}» boʻyicha hech narsa topilmadi', 'По запросу «{0}» ничего не нашлось', 'Nothing found for “{0}”'], se_clear: ['Tozalash', 'Очистить', 'Clear'],
    pv_taste: ['Taʼm shkalasi', 'Шкала вкуса', 'Taste scale'], ts_sweet: ['Shirin', 'Сладость', 'Sweet'], ts_bitter: ['Achchiq', 'Горечь', 'Bitter'], ts_sour: ['Nordon', 'Кислинка', 'Sour'], ts_crunch: ['Qarsildoq', 'Хруст', 'Crunch'],
    pv_ing: ['Tarkibi', 'Состав', 'Ingredients'], pv_unknown: ['Tarkibi hali kiritilmagan. Allergiyangiz boʻlsa, buyurtmadan oldin bizdan soʻrang.', 'Состав ещё не указан. Если у вас аллергия, спросите нас до заказа.', 'Ingredients are not listed yet. If you have an allergy, please ask us before ordering.'],
    pv_al: ['Allergenlar', 'Аллергены', 'Allergens'], pv_kcal: ['100 g da', 'в 100 г', 'per 100 g'], pv_weight: ['Ogʻirligi', 'Вес', 'Weight'], pv_shelf: ['Saqlash muddati', 'Срок годности', 'Shelf life'], pv_days: ['{0} kun', '{0} дн.', '{0} days'], pv_g: ['g', 'г', 'g'], pv_kc: ['kkal', 'ккал', 'kcal'],
    pv_best: ['{0} gacha isteʼmol qiling', 'Употребить до {0}', 'Best before {0}'], pv_more: ['Batafsil', 'Подробнее', 'Details'], pv_4d: ['📱 Telefonni qimirlating', '📱 Наклоните телефон', '📱 Tilt your phone'],
    al_milk: ['sut', 'молоко', 'milk'], al_nuts: ['yongʻoqlar', 'орехи', 'tree nuts'], al_peanut: ['yeryongʻoq', 'арахис', 'peanut'], al_gluten: ['gluten', 'глютен', 'gluten'], al_egg: ['tuxum', 'яйцо', 'egg'], al_soy: ['soya', 'соя', 'soy'], al_honey: ['asal', 'мёд', 'honey'], al_sesame: ['kunjut', 'кунжут', 'sesame'],
    pair_t: ['Bunga mos juftlik', 'Идеальная пара', 'Perfect pair'], pair_tea: ['Choy va shokolad juftligi', 'Пара: чай и шоколад', 'Tea & chocolate pair'], pair_lead: ['Shokoladni tanlang — unga mos gulli choyni topamiz.', 'Выберите шоколад — подберём к нему цветочный чай.', 'Pick a chocolate — we match a flower tea.'], pair_both: ['Ikkalasini savatga', 'Обе в корзину', 'Add both'],
    pair_bitter: ['Achchiq shokolad gul hidini yanada ochib beradi.', 'Горький шоколад раскрывает аромат цветов.', 'Dark chocolate brings out the floral notes.'], pair_sweet: ['Yengil gulli choy shirin taʼmni muvozanatlaydi.', 'Лёгкий цветочный чай уравновешивает сладость.', 'A light flower tea balances the sweetness.'], pair_sour: ['Meva nordonligi va gul hidi — yozgi bogʻdek.', 'Ягодная кислинка и цветы — как летний сад.', 'Berry tartness and flowers — like a summer garden.'],
    tt_btn: ['⏱ Choy taymeri', '⏱ Таймер чая', '⏱ Tea timer'], tt_t: ['Gul ochilmoqda', 'Цветок раскрывается', 'The flower is opening'], tt_p: ['Qaynoq suv quying va boshlang — ekrandagi gul choynakdagisi bilan birga ochiladi.', 'Залейте кипяток и нажмите старт — цветок на экране раскроется вместе с настоящим.', 'Pour hot water and start — the flower on screen opens with the real one.'], tt_start: ['Boshlash', 'Старт', 'Start'], tt_stop: ['Toʻxtatish', 'Остановить', 'Stop'], tt_min: ['{0} daqiqa', '{0} мин', '{0} min'], tt_done: ['Choy tayyor! 🌸', 'Чай готов! 🌸', 'Your tea is ready! 🌸'],
    rc_btn: ['👩‍🍳 Qanday tayyorlanadi?', '👩‍🍳 Как приготовить?', '👩‍🍳 How to make it?'], rc_step: ['{0}-qadam / {1}', 'Шаг {0} из {1}', 'Step {0} of {1}'], rc_next: ['Keyingisi', 'Дальше', 'Next'], rc_prev: ['Orqaga', 'Назад', 'Back'], rc_end: ['Tayyor! 🎉', 'Готово! 🎉', 'Done! 🎉'], rc_timer: ['⏱ {0} daqiqa', '⏱ {0} мин', '⏱ {0} min'],
    tr_btn: ['Jonli kuzatish', 'Следить вживую', 'Track live'], tr_t: ['Buyurtma #{0}', 'Заказ №{0}', 'Order #{0}'], tr_live: ['jonli', 'вживую', 'live'], tr_when: ['Yetkazish: {0}', 'Доставка: {0}', 'Delivery: {0}'], tr_photo: ['Tayyor boksingiz', 'Ваш готовый бокс', 'Your finished box'], tr_ok: ['👍 Yoqdi, yuboring', '👍 Нравится, отправляйте', '👍 Love it, send it'], tr_fix: ['✏️ Izoh yozish', '✏️ Оставить замечание', '✏️ Leave a comment'], tr_fix_ph: ['Nimani oʻzgartiraylik?', 'Что изменить?', 'What should we change?'], tr_said_ok: ['Siz tasdiqladingiz 👍', 'Вы подтвердили 👍', 'You approved it 👍'], tr_said_fix: ['Izohingiz yuborildi: «{0}»', 'Ваше замечание отправлено: «{0}»', 'Your comment was sent: “{0}”'], tr_wait: ['⏳ Sovgʻa oluvchi manzilni kiritishini kutyapmiz', '⏳ Ждём, пока получатель укажет адрес', '⏳ Waiting for the recipient’s address'], tr_link: ['Kuzatish havolasi', 'Ссылка для отслеживания', 'Tracking link'],
    st_packed: ['Qadoqlandi', 'Упакован', 'Packed'],
    mp_btn: ['📍 Xaritada belgilash', '📍 Отметить на карте', '📍 Mark on the map'], mp_set: ['✓ Nuqta belgilandi — oʻzgartirish', '✓ Точка отмечена — изменить', '✓ Pin set — change'], mp_t: ['Xaritani suring — belgi manzilingizda tursin', 'Двигайте карту, чтобы метка стала на ваш дом', 'Move the map so the pin is on your address'], mp_me: ['Men turgan joy', 'Где я', 'My location'], mp_ok: ['Shu yer', 'Здесь', 'Here'], mp_nogeo: ['Joylashuvni aniqlab boʻlmadi — xaritani qoʻlda suring', 'Не удалось определить место — двигайте карту вручную', 'Could not get your location — move the map by hand'], mp_fail: ['Xarita ochilmadi. Manzilni yozib qoldiring.', 'Карта не открылась. Напишите адрес словами.', 'The map did not open. Please type the address.'],
    gp_chk: ['Manzil va vaqtni oluvchi oʻzi tanlasin', 'Адрес и время укажет сам получатель', 'Let the recipient choose the address and time'], gp_hint: ['Buyurtmadan keyin havola beramiz — uni sovgʻa oluvchiga yuboring. Tumanni siz tanlaysiz, narx shunga bogʻliq.', 'После заказа дадим ссылку — отправьте её получателю. Район выбираете вы, от него зависит цена.', 'After ordering you get a link to send to the recipient. You choose the district, as the price depends on it.'], gp_t: ['Qayerga yetkazaylik?', 'Куда доставить?', 'Where shall we deliver?'], gp_p: ['Tuman: {0} · Sana: {1}. Bu maʼlumotni yuboruvchi koʻrmaydi.', 'Район: {0} · Дата: {1}. Отправитель этих данных не увидит.', 'District: {0} · Date: {1}. The sender will not see this.'], gp_send: ['Manzilni yuborish', 'Отправить адрес', 'Send address'], gp_ok: ['Rahmat! Manzil qabul qilindi 🤍', 'Спасибо! Адрес принят 🤍', 'Thank you! Address received 🤍'], gp_wait: ['⏳ Oluvchi hali manzil kiritmadi', '⏳ Получатель ещё не указал адрес', '⏳ The recipient has not set the address yet'], gp_done: ['✓ Oluvchi manzilni tanladi', '✓ Получатель выбрал адрес', '✓ The recipient chose the address'],
    err_wait_address: ['Avval oluvchi manzilni kiritishi kerak', 'Сначала получатель должен указать адрес', 'The recipient must set the address first'], err_too_late: ['Buyurtma allaqachon yoʻlga chiqqan', 'Заказ уже в пути', 'The order is already on its way'],
    ws_note: ['Doʻstlarga izoh (ixtiyoriy)', 'Записка друзьям (по желанию)', 'A note for friends (optional)'], ws_btn: ['🔗 Istaklarimni ulashish', '🔗 Поделиться желаниями', '🔗 Share my wishes'], ws_taken: ['Allaqachon sovgʻa qilinmoqda 🎁', 'Уже дарят 🎁', 'Already being gifted 🎁'], ws_empty: ['Avval ♥ bilan mahsulot belgilang', 'Сначала отметьте товары ♥', 'Mark products with ♥ first'],
    cl_add: ['Sana qoʻshish', 'Добавить дату', 'Add a date'], cl_bday: ['🎂 Tugʻilgan kun', '🎂 День рождения', '🎂 Birthday'], cl_wedding: ['💍 Toʻy sanasi', '💍 Годовщина', '💍 Anniversary'], cl_other: ['✨ Boshqa', '✨ Другое', '✨ Other'], cl_before: ['{0} kun oldin', 'за {0} дн.', '{0} days before'], cl_in: ['{0} kun qoldi', 'через {0} дн.', 'in {0} days'], cl_today: ['Bugun!', 'Сегодня!', 'Today!'], cl_p: ['Sanani belgilang — Telegramda oldindan eslatamiz.', 'Отметьте дату — заранее напомним в Telegram.', 'Mark a date — we remind you in Telegram.'], cl_notg: ['Eslatma kelishi uchun Telegram orqali kiring.', 'Чтобы получать напоминания, войдите через Telegram.', 'Sign in with Telegram to get reminders.'], cl_gift: ['Sovgʻa tanlash', 'Выбрать подарок', 'Pick a gift'],
    rp_last: ['↻ Oxirgi buyurtmani takrorlash', '↻ Повторить последний заказ', '↻ Repeat last order'], rp_skip: ['Hozir yoʻq, qoʻshilmadi: {0}', 'Сейчас нет, не добавили: {0}', 'Not available now, skipped: {0}']
  });

  /* ---------------- 1. smart search: any of the 3 languages, Cyrillic or Latin, small typos ---------------- */
  var CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' };
  function norm(s) { return String(s || '').toLowerCase().replace(/[а-яёўқғҳ]/g, function (c) { return CYR[c]; }).replace(/[ʻʼ'’‘`´]/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  // words people type for a whole section or an ingredient
  var SYN = { shok: 'shokolad chocolate plitka bar', choy: 'choy chay tea gul flower tsvetok sovga', boks: 'boks box nabor toplam set sovga podarok gift', zefir: 'zefir marshmallow guldasta buket bouquet sovga podarok gift', lava: 'bonbon bon-bon konfet nachinka lava sovga', brule: 'krem brule brulee desert dessert shirinlik' };
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var d = p[0]; p[0] = i; for (j = 1; j <= b.length; j++) { var x = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = x; } }
    return p[b.length];
  }
  function words(p) {
    if (p._w) return p._w;
    var n = p.name || {}, s = p.sub || {}, g = (p.info && p.info.ing) || {};
    return (p._w = norm([n.uz, n.ru, n.en, s.uz, s.ru, s.en, g.uz, g.ru, g.en, SYN[p.cat]].join(' ')).split(' ').filter(Boolean));
  }
  M.match = function (p, q) {
    var qs = norm(q).split(' ').filter(Boolean); if (!qs.length) return true;
    var w = words(p);
    return qs.every(function (x) {
      return w.some(function (y) { return y.indexOf(x) === 0 || (x.length > 3 && y.indexOf(x) > 0); }) ||
        (x.length > 3 && w.some(function (y) { var k = x.length > 6 ? 2 : 1; return lev(x, y, k) <= k || (y.length > x.length && lev(x, y.slice(0, x.length), k) <= k); }));
    });
  };
  M.renderSearch = function () {
    var el = $('#search'); if (!el) return;
    if (!el._b) {
      el._b = true; el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg><input type="search" id="seIn" autocomplete="off" enterkeyhint="search"><button type="button" class="sx" hidden>×</button>';
      var i = $('#seIn'), x = $('.sx', el), tm;
      var go = function () { S.q = i.value.trim(); x.hidden = !i.value; M.renderMenu(true); };
      i.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(go, 120); });
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); i.blur(); } });
      x.addEventListener('click', function () { i.value = ''; go(); i.focus(); });
    }
    $('#seIn').placeholder = t('se_ph'); $('#seIn').setAttribute('aria-label', t('se_ph')); $('.sx', el).setAttribute('aria-label', t('se_clear'));
  };

  /* ---------------- 2. product page: composition, taste, pair, live 3D tilt ---------------- */
  function infoHtml(f) {
    if (!f || !f.known) return '<p class="hint pv-un">ℹ ' + t('pv_unknown') + '</p>';
    var chips = [];
    if (f.kcal) chips.push('<b>' + f.kcal + ' ' + t('pv_kc') + '</b><small>' + t('pv_kcal') + '</small>');
    if (f.weight) chips.push('<b>' + f.weight + ' ' + t('pv_g') + '</b><small>' + t('pv_weight') + '</small>');
    if (f.shelf) chips.push('<b>' + t('pv_days', f.shelf) + '</b><small>' + t('pv_shelf') + '</small>');
    return (chips.length ? '<div class="pv-chips">' + chips.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>' : '') +
      '<p><b>' + t('pv_ing') + ':</b> ' + esc(tl(f.ing)) + '</p>' + (f.al.length ? '<p class="pv-al">⚠ <b>' + t('pv_al') + ':</b> ' + f.al.map(function (a) { return t('al_' + a); }).join(', ') + '</p>' : '');
  }
  M.infoHtml = infoHtml;
  function tasteHtml(ts) {
    return '<div class="taste">' + ['sweet', 'bitter', 'sour', 'crunch'].map(function (k, i) {
      return '<div><span>' + t('ts_' + k) + '</span><i class="tbar tb-' + k + '" role="img" aria-label="' + ts[k] + '/5">' + [1, 2, 3, 4, 5].map(function (n) { return '<u class="' + (n <= ts[k] ? 'on' : '') + '" style="--d:' + (i * .08 + n * .07).toFixed(2) + 's"></u>'; }).join('') + '</i></div>';
    }).join('') + '</div>';
  }
  M.pairOf = function (p) {
    var isTea = p.cat === 'choy', pool = S.cat.products.filter(function (x) { return (x.cat === 'choy') !== isTea && !x.locked && x.left > 0 && x.cat !== 'brule'; }); if (!pool.length) return null;
    var why = function (ts) { return ts.bitter >= 3 ? 'bitter' : ts.sour >= 3 ? 'sour' : 'sweet'; };
    var fit = { bitter: /atirgul|rose|roz/, sour: /yasmin|jasm/, sweet: /liliya|lily|toplam/ };
    if (!isTea) { var k = why(p.taste); return { p: pool.find(function (x) { return fit[k].test(norm(x.name.uz)); }) || pool[0], why: k }; }
    var nm = norm(p.name.uz), kind = Object.keys(fit).find(function (k2) { return fit[k2].test(nm); }) || 'bitter';
    return { p: pool.find(function (x) { return why(x.taste) === kind; }) || pool[0], why: kind };
  };
  function pairHtml(p) {
    var r = M.pairOf(p); if (!r) return '';
    return '<div class="pairbox"><b class="serif">' + t('pair_t') + '</b><div class="pr2"><img src="' + esc(p.img) + '" alt=""><i>+</i><button type="button" data-prod="' + r.p.id + '"><img src="' + esc(r.p.img) + '" alt=""></button><div><b>' + esc(tl(r.p.name)) + '</b><small>' + t('pair_' + r.why) + '</small></div></div>' +
      '<button type="button" class="ghost" data-both="' + p.id + ',' + r.p.id + '">+ ' + t('pair_both') + ' · ' + som(p.dealPrice + r.p.dealPrice) + '</button></div>';
  }
  M.prodView = function (id) {
    var p = M.prod(id); if (!p) return;
    var can = !p.locked && p.left - M.inCart(p.id) > 0;
    var b = M.modal('<div class="prodv"><div class="p4d" id="p4d"><div class="p4in"><img class="p4b" src="' + esc(p.img) + '" alt=""><img class="p4f" src="' + esc(p.img) + '" alt="' + esc(tl(p.name)) + '"><i class="p4l"></i></div></div>' +
      '<div class="pvin"><h2 class="serif">' + esc(tl(p.name)) + '</h2><p class="hint">' + esc(tl(p.sub)) + '</p>' + infoHtml(p.info) +
      '<h4>' + t('pv_taste') + '</h4>' + tasteHtml(p.taste) + pairHtml(p) + (p.cat === 'choy' ? '<button type="button" class="ghost" data-teat>' + t('tt_btn') + '</button>' : '') +
      '<div class="pvbuy"><span class="price-big">' + som(p.dealPrice) + '</span>' + (can ? '<button type="button" class="order" data-pvadd="' + p.id + '">' + t('add') + '</button>' : '') + '</div></div></div>', true);
    b.classList.add('pvbox'); tilt($('#p4d'));
    b.onclick = function (e) {
      var x;
      if ((x = e.target.closest('[data-pvadd]'))) { M.addLine({ type: 'product', id: x.dataset.pvadd, qty: 1 }, $('.p4f', b)); M.closeModal(); }
      else if ((x = e.target.closest('[data-both]'))) { x.dataset.both.split(',').forEach(function (i) { var q = M.prod(i); if (q && q.left - M.inCart(i) > 0) M.addLine({ type: 'product', id: i, qty: 1 }); }); M.closeModal(); }
    };
  };
  // "4D": the picture follows the finger, the mouse or the tilt of the phone; a tap gives a small vibration
  function tilt(el) {
    if (!el || FX.reduce) return;
    var x = 0, y = 0, tx = 0, ty = 0, on = true, inn = el.firstChild, b0 = null;
    var mv = function (e) { var r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; };
    var gy = function (e) { if (e.gamma == null) return; if (b0 == null) b0 = e.beta; tx = Math.max(-.5, Math.min(.5, e.gamma / 50)); ty = Math.max(-.5, Math.min(.5, (e.beta - b0) / 50)); };
    el.addEventListener('pointermove', mv, { passive: true }); el.addEventListener('pointerleave', function () { tx = ty = 0; });
    el.addEventListener('click', function () {
      try { navigator.vibrate && navigator.vibrate(18); } catch (e) {}
      if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(function (r) { if (r === 'granted') addEventListener('deviceorientation', gy); }).catch(function () {});
      inn.classList.remove('hit'); void inn.offsetWidth; inn.classList.add('hit');
    });
    if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', gy);
    var t0 = performance.now();
    (function step(n) {
      if (!el.isConnected || !on) { removeEventListener('deviceorientation', gy); return; }
      var idle = Math.sin((n - t0) / 1400) * .12; x += ((tx || idle) - x) * .1; y += ((ty || idle * .6) - y) * .1;
      inn.style.setProperty('--rx', (-y * 22).toFixed(2) + 'deg'); inn.style.setProperty('--ry', (x * 26).toFixed(2) + 'deg'); inn.style.setProperty('--lx', (x * -60).toFixed(1) + '%');
      requestAnimationFrame(step);
    })(t0);
  }

  /* pair picker inside the tea section */
  M.renderPair = function () {
    var el = $('#pairApp'); if (!el) return;
    var ch = S.cat.products.filter(function (p) { return p.cat !== 'choy' && p.cat !== 'brule' && !p.locked && p.left > 0; });
    if (!ch.length || !S.cat.products.some(function (p) { return p.cat === 'choy' && p.left > 0; })) { el.innerHTML = '<div style="text-align:center"><button type="button" class="cta sm" data-teat>' + t('tt_btn') + '</button></div>'; return; }
    if (!ch.some(function (p) { return p.id === M._pair; })) M._pair = ch[0].id;
    el.innerHTML = '<div class="pairs rv"><div><h3 class="serif gold">' + t('pair_tea') + '</h3><p class="lead2 corm">' + t('pair_lead') + '</p><div class="plist">' + ch.slice(0, 12).map(function (p) { return '<button type="button" class="' + (p.id === M._pair ? 'on' : '') + '" data-pair="' + p.id + '" title="' + esc(tl(p.name)) + '" aria-label="' + esc(tl(p.name)) + '"><img src="' + esc(p.img) + '" alt="" loading="lazy"></button>'; }).join('') + '</div></div>' +
      '<div class="pres">' + pairHtml(M.prod(M._pair)) + '<button type="button" class="cta sm" data-teat>' + t('tt_btn') + '</button></div></div>';
    FX.observe(el);
  };

  /* ---------------- 3. tea timer: the flower opens with the real one ---------------- */
  var tea = null;
  function flowerSvg() {
    var o = '', ring = function (n, len, w, c, r0) { for (var i = 0; i < n; i++) o += '<g transform="rotate(' + (i / n * 360 + r0) + ')"><path class="ptl r' + c + '" d="M0 0C' + -w + ' ' + -len * .45 + ' ' + -w * .7 + ' ' + -len + ' 0 ' + -len + 'C' + w * .7 + ' ' + -len + ' ' + w + ' ' + -len * .45 + ' 0 0Z"/></g>'; };
    ring(12, 92, 24, 0, 0); ring(10, 70, 21, 1, 18); ring(8, 46, 17, 2, 6);
    return '<svg viewBox="-110 -110 220 220" class="tflower" aria-hidden="true"><defs><radialGradient id="tp0" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="92"><stop offset="0" stop-color="#8e2445"/><stop offset="1" stop-color="#ff8fae"/></radialGradient><radialGradient id="tp1" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="70"><stop offset="0" stop-color="#c94b6d"/><stop offset="1" stop-color="#ffc4d3"/></radialGradient><radialGradient id="tp2" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="46"><stop offset="0" stop-color="#e2a23a"/><stop offset="1" stop-color="#fff0b0"/></radialGradient></defs>' + o + '<circle class="bud" r="26" fill="#5e6b2a"/><circle class="hrt" r="11" fill="#f7d36b"/></svg>';
  }
  function chime() { try { var AC = window.AudioContext || window.webkitAudioContext, a = M._ac || new AC(); [659, 784, 988, 1319].forEach(function (f, i) { var o = a.createOscillator(), g = a.createGain(), s = a.currentTime + i * .18; o.frequency.value = f; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.16, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + 1.4); o.connect(g); g.connect(a.destination); o.start(s); o.stop(s + 1.5); }); } catch (e) {} try { navigator.vibrate && navigator.vibrate([120, 80, 120, 80, 240]); } catch (e) {} }
  M.teaTimer = function () {
    var st = M.store('bc_tea'); if (st && st.end < Date.now() - 6e5) { st = null; M.store('bc_tea', null); }
    var len = st ? st.len : 10;
    var b = M.modal('<div class="teat"><h2 class="serif">' + t('tt_t') + '</h2><p class="hint">' + t('tt_p') + '</p><div class="tglass" id="tg">' + flowerSvg() + '</div><b class="tclock" id="tc" role="timer"></b><div class="opts" id="tl" style="justify-content:center">' + [5, 7, 10].map(function (n) { return '<button type="button" class="opt' + (n === len ? ' on' : '') + '" data-tl="' + n + '">' + t('tt_min', n) + '</button>'; }).join('') + '</div><button type="button" class="order" id="tgo"></button></div>');
    var lock = null, awake = function () { try { navigator.wakeLock && navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () {}); } catch (e) {} };
    var paint = function () {
      var g = $('#tg'); if (!g) return;
      var left = st ? Math.max(0, st.end - Date.now()) : len * 6e4, k = st ? 1 - left / (st.len * 6e4) : 0, s = Math.ceil(left / 1000);
      g.style.setProperty('--k', k.toFixed(4)); $('#tc').textContent = st && !left ? t('tt_done') : Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
      $('#tgo').textContent = st && left ? t('tt_stop') : t('tt_start'); $('#tl').hidden = !!(st && left);
    };
    b.onclick = function (e) {
      var x = e.target.closest('[data-tl]');
      if (x) { len = +x.dataset.tl; st = null; $$('[data-tl]', b).forEach(function (y) { y.classList.toggle('on', y === x); }); paint(); }
      else if (e.target.closest('#tgo')) { try { M._ac = M._ac || new (window.AudioContext || window.webkitAudioContext)(); M._ac.resume(); } catch (er) {} if (st && st.end > Date.now()) st = null; else { st = { end: Date.now() + len * 6e4, len: len }; awake(); } M.store('bc_tea', st); watchTea(); paint(); }
    };
    clearInterval(tea); tea = setInterval(paint, 500); paint(); if (st) awake();
    M._modalClose = function () { clearInterval(tea); if (lock) lock.release().catch(function () {}); };
  };
  var tw = null;
  function watchTea() { clearTimeout(tw); var st = M.store('bc_tea'); if (!st) return; var d = st.end - Date.now(); if (d < 0) return; tw = setTimeout(function () { chime(); M.toast(t('tt_done')); FX.burst(innerWidth / 2, innerHeight / 2, 40, true); }, d); }
  watchTea();

  /* ---------------- 4. recipes: one step on the screen, with timers ---------------- */
  var RC = {
    bonbon: [
      ['🫕', 0, ['Shokolad tomchilarining uchdan ikki qismini suv hammomida (idish suvga tegmasin) aralashtirib eriting. Shokoladga suv tushmasin.', 'Растопите две трети шоколадных капель на водяной бане, помешивая. Миска не должна касаться воды, и вода не должна попасть в шоколад.', 'Melt two thirds of the chocolate drops over a water bath, stirring. The bowl must not touch the water and no water may get into the chocolate.']],
      ['🥄', 3, ['Olovdan oling, qolgan tomchilarni soling va toʻliq erib, quyuqlashguncha aralashtiring. Shunda shokolad yaltiraydi va qarsillaydi.', 'Снимите с огня, добавьте остальные капли и мешайте, пока всё не растает и не загустеет. Так шоколад будет блестеть и хрустеть.', 'Take off the heat, add the rest and stir until melted and slightly thicker. This makes it glossy and snappy.']],
      ['🧁', 10, ['Qolipga quying, sekin taqillatib pufakchalarni chiqaring, keyin ortiqchasini toʻkib tashlang. Devorlari qotsin.', 'Залейте в форму, постучите, чтобы вышли пузырьки, и вылейте лишнее. Дайте стенкам застыть.', 'Pour into the mould, tap out the bubbles, then pour out the excess. Let the walls set.']],
      ['🍓', 0, ['Idishchadagi ichlikni soling — chetidan 2–3 mm joy qoldiring.', 'Положите начинку из баночки, оставив 2–3 мм до края.', 'Add the filling from the cup, leaving 2–3 mm to the edge.']],
      ['🍫', 20, ['Ustini shokolad bilan yoping, tekislang va sovuq joyda qotiring.', 'Закройте сверху шоколадом, разровняйте и дайте застыть в холоде.', 'Cover with chocolate, level it and let it set in the cold.']],
      ['🎁', 0, ['Qolipni ohista bukib, bon-bonlarni chiqaring. Oshpaz — siz!', 'Осторожно согните форму и достаньте бон-боны. Шеф — вы!', 'Gently bend the mould and take the bonbons out. You are the chef!']]
    ],
    kino: [
      ['🕯', 0, ['Isitgichni tekis, issiqqa chidamli joyga qoʻying. Parda, qogʻoz va bolalardan uzoq tursin.', 'Поставьте подогреватель на ровную жаропрочную поверхность, подальше от штор, бумаги и детей.', 'Place the warmer on a flat heat-proof surface, away from curtains, paper and children.']],
      ['🔥', 0, ['Shamni kattalar yoqsin. Yonayotgan shamni qarovsiz qoldirmang.', 'Свечу зажигает взрослый. Не оставляйте горящую свечу без присмотра.', 'An adult lights the candle. Never leave a burning candle unattended.']],
      ['🍫', 7, ['Idishga shokolad tomchilarini soling va erib boʻlguncha aralashtirib turing.', 'Положите шоколадные капли в чашу и помешивайте, пока не растают.', 'Put the chocolate drops in the bowl and stir until melted.']],
      ['🍓', 0, ['Meva va pechenyeni sanchqida shokoladga botiring. Mevalar quruq boʻlsin.', 'Макайте фрукты и печенье вилочкой. Фрукты должны быть сухими.', 'Dip fruit and cookies with the fork. Keep the fruit dry.']],
      ['🎬', 0, ['Idishchalardagi bezakdan seping va kinoni yoqing! Oxirida shamni oʻchirishni unutmang.', 'Посыпьте добавками из баночек и включайте кино! В конце не забудьте погасить свечу.', 'Sprinkle the toppings and start the movie! Remember to put the candle out at the end.']]
    ]
  };
  M.hasRecipe = function (id) { return !!RC[id]; };
  M.recipe = function (id) {
    var L = RC[id], i = 0, iv = null, li = { uz: 0, ru: 1, en: 2 }[I18N.lang]; if (!L) return;
    var b = M.modal('<div id="rcv"></div>');
    var paint = function () {
      clearInterval(iv); var x = L[i];
      $('#rcv', b).innerHTML = '<div class="rcv"><p class="lab">' + t('rc_step', i + 1, L.length) + '</p><div class="rcp">' + L.map(function (_, k) { return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="rci">' + x[0] + '</div><p class="rct">' + x[2][li] + '</p>' +
        (x[1] ? '<button type="button" class="ghost" data-rct="' + x[1] + '">' + t('rc_timer', x[1]) + '</button>' : '') +
        '<div class="rcn"><button type="button" class="ghost" data-rcp' + (i ? '' : ' disabled') + '>' + t('rc_prev') + '</button><button type="button" class="order" data-rcx>' + t(i < L.length - 1 ? 'rc_next' : 'rc_end') + '</button></div></div>';
    };
    b.onclick = function (e) {
      var x = e.target.closest('[data-rct]');
      if (x) { try { M._ac = M._ac || new (window.AudioContext || window.webkitAudioContext)(); M._ac.resume(); } catch (er) {} var end = Date.now() + x.dataset.rct * 6e4; x.disabled = true; clearInterval(iv); iv = setInterval(function () { var s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); x.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (!s) { clearInterval(iv); chime(); x.textContent = '✓'; } }, 250); }
      else if (e.target.closest('[data-rcp]')) { i--; paint(); }
      else if (e.target.closest('[data-rcx]')) { if (i < L.length - 1) { i++; paint(); } else { M.closeModal(); FX.burst(innerWidth / 2, innerHeight / 2, 40); } }
    };
    paint(); M._modalClose = function () { clearInterval(iv); };
  };

  /* ---------------- 5. live order page (#track-CODE) ---------------- */
  var STEPS = ['new', 'accepted', 'packed', 'on_way', 'delivered'], ICO = { new: '📝', accepted: '👩‍🍳', packed: '🎀', on_way: '🚚', delivered: '🎁' };
  M.trackView = async function (code) {
    var o, last = '', iv; try { o = await API.call('trackView', { code: code }); } catch (e) { M.err(e); return; }
    var b = M.modal('<div id="trv"></div>', true);
    var hm = function (ms) { var d = new Date(ms + 5 * 36e5); return ('0' + d.getUTCDate()).slice(-2) + '.' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + ' · ' + ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2); };
    var paint = function () {
      var k = JSON.stringify([o.status, o.photos.length, o.photoOk, o.wait, I18N.lang]); if (k === last) return; last = k;
      var cur = STEPS.indexOf(o.status), at = {}; o.history.forEach(function (h) { at[h.s] = h.at; });
      var sent = cur >= 3 || o.status === 'cancelled';
      $('#trv', b).innerHTML = '<div class="trv st-' + o.status + '"><h2 class="serif">' + t('tr_t', o.id) + ' <span class="livedot">' + t('tr_live') + '</span></h2><p class="hint">' + t('tr_when', o.date.split('-').reverse().join('.') + (o.time ? ', ' + esc(o.time) : '')) + '</p>' +
        (o.status === 'cancelled' ? '<p class="pv-al">✕ ' + t('st_cancelled') + '</p>' : '<div class="trroad" style="--p:' + (cur / 4) + '"><i></i><span>' + ICO[o.status] + '</span></div><ol class="trs">' + STEPS.map(function (s, i) { return '<li class="' + (i < cur ? 'ok' : i === cur ? 'cur' : '') + '"><b>' + ICO[s] + '</b><span>' + t('st_' + s) + '</span><small>' + (at[s] ? hm(at[s]) : '') + '</small></li>'; }).join('') + '</ol>') +
        (o.wait ? '<p class="pv-un">' + t('tr_wait') + '</p>' : '') +
        (o.photos.length ? '<h4>📸 ' + t('tr_photo') + '</h4><div class="ophs big">' + o.photos.map(function (u) { return '<img src="' + esc(u) + '" alt="">'; }).join('') + '</div>' +
          (o.photoOk ? '<p class="hint">' + (o.photoOk.ok ? t('tr_said_ok') : t('tr_said_fix', esc(o.photoOk.text))) + '</p>' : sent ? '' : '<div class="acts2"><button type="button" class="order" data-pok>' + t('tr_ok') + '</button><button type="button" class="ghost" data-pfix>' + t('tr_fix') + '</button></div><form class="stack" id="pfF" hidden><textarea class="ta" name="tx" maxlength="300" required placeholder="' + t('tr_fix_ph') + '"></textarea><button class="order">' + t('send') + '</button></form>') : '') +
        '<ul class="pv-list">' + o.lines.map(function (l) { return '<li><span class="pth">' + M.lineThumb(l) + '</span><span><b>' + esc(M.lineName(l)) + '</b><small>' + esc(M.lineSub(l) || '') + '</small></span><em>× ' + l.qty + '</em></li>'; }).join('') + '</ul></div>';
      var f = $('#pfF', b); if (f) f.onsubmit = function (e) { e.preventDefault(); say(false, f.tx.value.trim()); };
    };
    var say = async function (ok, text) { if (!ok && !text) return; try { o.photoOk = await M.call('trackOk', { code: code, ok: ok, text: text }); paint(); if (ok) FX.burst(innerWidth / 2, innerHeight / 2, 40, true); } catch (e) {} };
    b.onclick = function (e) { if (e.target.closest('[data-pok]')) say(true, ''); else if (e.target.closest('[data-pfix]')) { $('#pfF', b).hidden = false; $('#pfF', b).tx.focus(); } };
    paint();
    iv = setInterval(async function () { if (document.hidden) return; try { var was = o.status; o = await API.call('trackView', { code: code }); if (!$('#trv')) return; var f = $('#pfF', b); if (f && !f.hidden && f.tx.value) return; paint(); if (was !== o.status) { FX.burst(innerWidth / 2, innerHeight * .35, 30); try { navigator.vibrate && navigator.vibrate(60); } catch (e2) {} } } catch (e) {} }, 12000);
    M._modalClose = function () { clearInterval(iv); if (/^#track-/.test(location.hash)) history.replaceState(null, '', location.pathname); };
  };

  /* ---------------- 6. pin on the map (Leaflet + OpenStreetMap, loaded only when opened) ---------------- */
  function loadMap() {
    if (window.L && window.L.map) return Promise.resolve();
    return M._lf || (M._lf = new Promise(function (ok, bad) { var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'js/vendor/leaflet/leaflet.css'; document.head.appendChild(c); var s = document.createElement('script'); s.src = 'js/vendor/leaflet/leaflet.js'; s.onload = ok; s.onerror = function () { M._lf = null; bad(); }; document.head.appendChild(s); }));
  }
  M.mapPick = async function (geo, done) {
    try { await loadMap(); } catch (e) { M.toast(t('mp_fail'), true); return; }
    var w = document.createElement('div'); w.className = 'mapov';
    w.innerHTML = '<div class="maphd"><b>' + t('mp_t') + '</b><button type="button" class="x" data-mapx aria-label="' + t('close') + '">×</button></div><div class="mapbx"><div id="mapEl"></div><svg class="mappin" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31s10-11 10-18a10 10 0 0 0-20 0c0 7 10 18 10 18z" fill="#c94b6d" stroke="#fff"/><circle cx="12" cy="13" r="4" fill="#fff"/></svg></div><div class="mapft"><button type="button" class="ghost" data-mapme>◎ ' + t('mp_me') + '</button><button type="button" class="order" data-mapok>' + t('mp_ok') + '</button></div>';
    document.body.appendChild(w);
    var map = window.L.map('mapEl', { zoomControl: true }).setView(geo ? [geo.lat, geo.lng] : [40.7821, 72.3442], geo ? 17 : 13);
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
    map.on('movestart', function () { w.classList.add('mv'); }); map.on('moveend', function () { w.classList.remove('mv'); });
    var close = function () { map.remove(); w.remove(); };
    w.addEventListener('click', function (e) {
      if (e.target.closest('[data-mapx]')) close();
      else if (e.target.closest('[data-mapok]')) { var c = map.getCenter(); close(); done({ lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6) }); }
      else if (e.target.closest('[data-mapme]')) { if (!navigator.geolocation) { M.toast(t('mp_nogeo'), true); return; } navigator.geolocation.getCurrentPosition(function (p) { if (w.isConnected) map.setView([p.coords.latitude, p.coords.longitude], 17); }, function () { M.toast(t('mp_nogeo'), true); }, { enableHighAccuracy: true, timeout: 9000 }); }
    });
  };
  M.mapBtn = function (geo) { return '<button type="button" class="ghost mapb' + (geo ? ' on' : '') + '" data-map>' + t(geo ? 'mp_set' : 'mp_btn') + '</button>'; };

  /* ---------------- 7. the recipient of a gift sets the address ---------------- */
  M.giftAddrForm = function (g, code, host) {
    if (!g.pick) return;
    if (g.picked) { host.innerHTML = '<p class="hint">' + t('gp_ok') + '</p>'; return; }
    if (['on_way', 'delivered', 'cancelled'].indexOf(g.status) >= 0) return;
    var geo = null;
    host.innerHTML = '<form class="stack gpf" id="gpF"><h3 class="serif">📍 ' + t('gp_t') + '</h3><p class="hint">' + t('gp_p', esc(I18N.district(g.district)), g.date.split('-').reverse().join('.')) + '</p><label class="field">' + t('f_address') + '<input name="a" maxlength="200" autocomplete="street-address" required></label><div class="mpw">' + M.mapBtn(null) + '</div><label class="field">' + t('f_phone') + '<input name="p" type="tel" placeholder="+998" autocomplete="tel" required></label><label class="field">' + t('f_time') + '<select name="tm">' + ['', '10:00–13:00', '13:00–16:00', '16:00–19:00', '19:00–21:00'].map(function (x) { return '<option value="' + x + '">' + (x || '—') + '</option>'; }).join('') + '</select></label><button class="order">' + t('gp_send') + '</button></form>';
    var f = $('#gpF', host);
    f.addEventListener('click', function (e) { if (e.target.closest('[data-map]')) M.mapPick(geo, function (x) { geo = x; $('.mpw', f).innerHTML = M.mapBtn(geo); }); });
    f.onsubmit = async function (e) { e.preventDefault(); try { await M.call('giftAddr', { code: code, address: f.a.value, phone: f.p.value, time: f.tm.value, geo: geo }); host.innerHTML = '<p class="hint">' + t('gp_ok') + '</p>'; FX.burst(innerWidth / 2, innerHeight / 2, 36, true); } catch (er) {} };
  };

  /* ---------------- 8. calendar of important dates ---------------- */
  var cm = null;
  function daysTo(md) { var td = S.cat.today, y = +td.slice(0, 4), a = Date.parse(td), d = Date.parse(y + '-' + md); if (!(d >= a)) d = Date.parse((y + 1) + '-' + md); return isNaN(d) ? 366 : Math.round((d - a) / 864e5); }
  M.calHtml = function (u) {
    var td = S.cat.today; if (!cm) cm = td.slice(0, 7);
    var y = +cm.slice(0, 4), m = +cm.slice(5), n = new Date(Date.UTC(y, m, 0)).getUTCDate(), f = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, loc = { uz: 'uz', ru: 'ru', en: 'en' }[I18N.lang], ds = u.dates || [], cells = '';
    for (var i = 0; i < f; i++) cells += '<span></span>';
    for (var d = 1; d <= n; d++) { var md = ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2), has = ds.some(function (x) { return x.md === md; }) || u.birthday === md; cells += '<button type="button" data-cday="' + y + '-' + md + '" class="' + (has ? 'has' : '') + (cm + '-' + ('0' + d).slice(-2) === td ? ' td' : '') + '">' + d + '</button>'; }
    var list = ds.map(function (x, i) { return { x: x, i: i, n: daysTo(x.md) }; }).sort(function (a, b) { return a.n - b.n; });
    return '<div class="cal"><div class="calh"><button type="button" data-cm="-1" aria-label="←">‹</button><b>' + new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString(loc, { month: 'long', year: 'numeric' }) + '</b><button type="button" data-cm="1" aria-label="→">›</button></div><div class="calg">' + cells + '</div></div>' +
      '<form class="calf" id="calF"><input name="n" maxlength="40" placeholder="' + t('who') + '" aria-label="' + t('who') + '" required><input name="d" type="date" required aria-label="' + t('f_date') + '"><select name="k">' + ['bday', 'wedding', 'other'].map(function (k) { return '<option value="' + k + '">' + t('cl_' + k) + '</option>'; }).join('') + '</select><select name="b">' + [3, 1, 7].map(function (k) { return '<option value="' + k + '">' + t('cl_before', k) + '</option>'; }).join('') + '</select><button class="order">' + t('cl_add') + '</button></form>' +
      list.map(function (r) { return '<div class="cald"><i>' + t('cl_' + (r.x.kind || 'bday')).split(' ')[0] + '</i><span><b>' + esc(r.x.name) + '</b><small>' + r.x.md.split('-').reverse().join('.') + ' · ' + t('cl_before', r.x.before || 3) + '</small></span><em>' + (r.n ? t('cl_in', r.n) : t('cl_today')) + '</em><button type="button" data-cdel="' + r.i + '" aria-label="×">×</button></div>'; }).join('') + (u.tg || API.mode === 'demo' ? '' : '<p class="hint">' + t('cl_notg') + '</p>');
  };
  M.calMove = function (n) { var y = +cm.slice(0, 4), m = +cm.slice(5) - 1 + n; cm = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7); };

  /* ---------------- 9. repeat an order ---------------- */
  M.repeat = function (o) {
    var skip = [];
    o.lines.forEach(function (l) {
      var c = Object.assign({}, l); ['price', 'sum', 'name', 'deal'].forEach(function (k) { delete c[k]; });
      if (c.type === 'product') { var p = M.prod(c.id), left = p && !p.locked ? p.left - M.inCart(p.id) : 0; if (left < c.qty) skip.push(tl((p && p.name) || l.name)); if (left <= 0) return; c.qty = Math.min(c.qty, left); }
      var ex = S.cart.find(function (x) { return x.type !== 'toy' && x.type !== 'club' && M.sameLine(x, c); });
      if (ex) ex.qty += c.qty; else S.cart.push(c);
    });
    if (!S.co) S.co = null; M.saveCart(); if (skip.length) M.toast(t('rp_skip', skip.join(', ')), true); M.openCart(); M.renderMenu(true);
  };

  document.addEventListener('click', function (e) {
    var x;
    if ((x = e.target.closest('[data-prod]'))) M.prodView(x.dataset.prod);
    else if (e.target.closest('[data-teat]')) M.teaTimer();
    else if ((x = e.target.closest('[data-rcp-open]'))) M.recipe(x.dataset.rcpOpen);
    else if ((x = e.target.closest('[data-track]'))) M.trackView(x.dataset.track);
    else if ((x = e.target.closest('[data-pair]'))) { M._pair = x.dataset.pair; M.renderPair(); $$('.pairs').forEach(function (y) { y.classList.add('in'); }); }
    else if ((x = e.target.closest('#pairApp [data-both]'))) x.dataset.both.split(',').forEach(function (i) { var q = M.prod(i); if (q && q.left - M.inCart(i) > 0) M.addLine({ type: 'product', id: i, qty: 1 }); });
  });
})();
