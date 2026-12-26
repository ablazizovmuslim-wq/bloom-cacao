/* Bloom & Cacao — Shirin, the chocolatier girl. She helps to build a box, answers every choice and never talks over an open window.
   Her poses are small rendered frame strips; the only running animation is one CSS transform. */
(function () {
  'use strict';
  var M = window.MAVI, $ = M.$, S = M.state, esc = M.esc, lang = function () { return { uz: 0, ru: 1, en: 2 }[I18N.lang] || 0; };
  var X = {
    hi: ['Assalomu alaykum! Men Shirin, shokoladchi qizman. Birga boks yigʻamizmi?', 'Здравствуйте! Я Ширин, шоколатье. Соберём бокс вместе?', 'Hello! I am Shirin, the chocolatier. Shall we build a box together?'],
    wel: ['Xush kelibsiz!', 'Xush kelibsiz!', 'Xush kelibsiz!'],
    back: ['Yana keldingiz, xursandman! Bugun nima qilamiz?', 'Вы снова здесь, как приятно! Что сделаем сегодня?', 'You are back, how nice! What shall we make today?'],
    b_box: ['Ha, yigʻamiz', 'Да, соберём', 'Yes, let’s'], b_gift: ['Sovgʻa tanlab bering', 'Подберите подарок', 'Pick a gift for me'], b_look: ['Oʻzim koʻraman', 'Сам посмотрю', 'Just looking'],
    menu: ['Qaysi taʼm yoqadi? Aytsangiz, bittasini tavsiya qilaman.', 'Какой вкус любите? Скажите, и я посоветую.', 'Which taste do you like? Tell me and I will suggest one.'], t_sweet: ['Shirin', 'Сладкий', 'Sweet'], t_bitter: ['Achchiq', 'Горький', 'Bitter'], t_sour: ['Mevali', 'С кислинкой', 'Fruity'],
    box0: ['Keling, boshlaymiz! Birinchi boʻlib {0} qoʻyamizmi?', 'Давайте начнём! Первый вкус — {0}?', 'Let’s begin! Shall we put {0} first?'],
    next: ['Endi {0} qoʻyamizmi? Yonida chiroyli turadi.', 'Теперь {0}? Рядом будет красиво.', 'Now {0}? It will look lovely next to it.'], next2: ['Bu yerga {0} qanday?', 'А сюда {0}?', 'How about {0} here?'], next3: ['Mana bunday qilsak-chi: {0}?', 'А если вот так: {0}?', 'What if we do it like this: {0}?'],
    half: ['Yarmi tayyor, zoʻr ketyapmiz! Endi {0}?', 'Половина готова, отлично идём! Теперь {0}?', 'Half is ready, we are doing great! Now {0}?'], one: ['Yana bittasi qoldi! Oxiriga {0} qoʻyamizmi?', 'Остался последний! Пусть будет {0}?', 'Just one left! Shall we finish with {0}?'],
    full: ['Vauuu, zoʻr yigʻildi! 🎉 Juda chiroyli boks boʻldi.', 'Вау, как здорово собрали! 🎉 Очень красивый бокс.', 'Wow, beautifully done! 🎉 What a lovely box.'],
    b_put: ['Qoʻyamiz', 'Положим', 'Put it'], b_other: ['Boshqasi', 'Другой', 'Another'], b_auto: ['✨ Oʻzingiz yigʻing', '✨ Соберите сами', '✨ You finish it'], b_cart: ['🛒 Savatga', '🛒 В корзину', '🛒 Add to cart'], b_rib: ['Lentani almashtiramiz', 'Сменим ленту', 'Change the ribbon'], b_again: ['Yana bittasini yigʻamiz', 'Соберём ещё один', 'Build another'],
    auto: ['Xoʻp, qarab turing!', 'Хорошо, смотрите!', 'All right, watch!'], rm: ['Mayli, oldik. Oʻrniga {0}?', 'Хорошо, убрали. Вместо него — {0}?', 'Okay, removed. {0} instead?'],
    rib: ['Bu lenta juda yarashdi!', 'Эта лента очень идёт!', 'This ribbon suits it so well!'], velvet: ['Baxmal quti — juda nafis tanlov.', 'Бархатная коробка — очень изысканно.', 'The velvet box is a very elegant choice.'], std: ['Shokolad rang quti — klassika.', 'Шоколадная коробка — классика.', 'The chocolate box is a classic.'], size: ['{0} talik boks. Nimadan boshlaymiz — {1}?', 'Бокс на {0} шт. С чего начнём — {1}?', 'A box of {0}. What first — {1}?'],
    carted: ['Savatga soldim! Yana nima qilamiz?', 'Положила в корзину! Что делаем дальше?', 'It is in the cart! What next?'],
    f_pista: ['Pista — yashil va yongʻoqli.', 'Фисташка — зелёная и ореховая.', 'Pistachio — green and nutty.'], f_bodom: ['Bodom — qarsildoqqina!', 'Миндаль — приятно хрустит!', 'Almond — a nice crunch!'], f_malina: ['Malina — ozgina nordonlik zoʻr.', 'Малина — лёгкая кислинка кстати.', 'Raspberry — a little tartness is great.'], f_asal: ['Asal — mayin shirinlik.', 'Мёд — мягкая сладость.', 'Honey — a gentle sweetness.'], f_qora: ['Qora shokolad — chuqur taʼm.', 'Тёмный шоколад — глубокий вкус.', 'Dark chocolate — a deep taste.'], f_oq: ['Oq shokolad — qaymoqdek.', 'Белый шоколад — как сливки.', 'White chocolate — like cream.'], f_moviy: ['Moviy — boksning yulduzi!', 'Голубой — звезда бокса!', 'Blue — the star of the box!'],
    bon: ['Bon-bonni qatlam-qatlam yasaymiz. Mana bunday qilamizmi: yurakcha, malina va pista?', 'Сделаем бон-бон по слоям. Может, так: сердечко, малина и фисташка?', 'Let’s build a bonbon layer by layer. How about a heart with raspberry and pistachio?'], b_yes: ['Ha, shunday', 'Да, так', 'Yes, like that'], b_idea: ['Boshqa gʻoya', 'Другая идея', 'Another idea'], b_mine: ['Oʻzim tanlayman', 'Выберу сам', 'I will choose'],
    b_shape: ['Shakli chiroyli chiqdi!', 'Форма получилась красивой!', 'The shape looks lovely!'], b_heart: ['Yurakcha — yaqin insoningizga!', 'Сердечко — для близкого человека!', 'A heart — for someone dear!'], b_color: ['Rangi juda jonli!', 'Цвет очень живой!', 'Such a lively colour!'], b_finish: ['Bezagi yaltirab ketdi ✨', 'Отделка так и сияет ✨', 'The finish really shines ✨'], b_shell: ['Qobigʻi yupqa va qarsildoq boʻladi.', 'Оболочка будет тонкой и хрустящей.', 'The shell will be thin and crisp.'], b_l1: ['Yuqori qatlam tayyor, qarang, oqib turibdi!', 'Верхний слой готов, смотрите, как стекает!', 'The top layer is ready, look at it drip!'], b_l2: ['Pastki qatlam mayin krem boʻldi.', 'Нижний слой — нежный крем.', 'The lower layer is a soft cream.'], b_dust: ['Ustiga sepdik, endi bosib yigʻilishini koʻring.', 'Посыпали сверху. Нажмите и смотрите, как соберётся.', 'Sprinkled. Tap to see it come together.'], bondo: ['Vau, juda chiroyli chiqdi!', 'Вау, получилось очень красиво!', 'Wow, that turned out beautiful!'],
    bar: ['Plitkaga nima sepamiz? Pista va malina qilamizmi?', 'Чем посыплем плитку? Может, фисташкой и малиной?', 'What shall we sprinkle? Pistachio and raspberry?'], bart: ['Sepdik! Yana nima qoʻshamiz?', 'Посыпали! Что ещё добавим?', 'Sprinkled! What else?'], barf: ['Vau, plitka toʻldi, zoʻr boʻldi!', 'Вау, плитка готова, отлично вышло!', 'Wow, the bar is full and looks great!'], barb: ['Shokolad quyildi!', 'Шоколад залит!', 'The chocolate is poured!'],
    kit: ['Idishchalarga nima solamiz? Men karamel va pistani tanlardim.', 'Что положим в баночки? Я бы выбрала карамель и фисташку.', 'What goes in the cups? I would choose caramel and pistachio.'], kitc: ['Zoʻr, idishcha toʻldi!', 'Отлично, баночка наполнена!', 'Great, the cup is filled!'],
    tea: ['Choyga qaysi shokolad mos? Tanlang, juftini topaman. Yoki taymerni yoqaman.', 'Какой шоколад к чаю? Выберите, найду пару. Или включу таймер.', 'Which chocolate goes with tea? Pick one and I will match it, or start the timer.'], b_timer: ['⏱ Taymer', '⏱ Таймер', '⏱ Timer'],
    toy: ['Toʻy boʻlsa, tabriklayman! Mehmonlar sonini yozing, hisoblab beraman.', 'Если у вас той, поздравляю! Укажите число гостей, я посчитаю.', 'A wedding? Congratulations! Enter the number of guests and I will do the maths.'],
    cart: ['Savatga tushdi! 🛒', 'В корзине! 🛒', 'In the cart! 🛒'], b_open: ['Savatni ochish', 'Открыть корзину', 'Open the cart'], idle: ['Yordam kerakmi? Men shu yerdaman.', 'Нужна помощь? Я рядом.', 'Need a hand? I am right here.'], hide: ['Mayli, kerak boʻlsam rasmimni bosing.', 'Хорошо. Понадоблюсь — нажмите на мой портрет.', 'Okay. Tap my picture when you need me.'], v_on: ['Ovozini yoqish', 'Включить голос', 'Turn the voice on'], v_off: ['Ovozini oʻchirish', 'Выключить голос', 'Turn the voice off'], name: ['Shirin — yordamchi qiz', 'Ширин — помощница', 'Shirin, your helper'], b_hide: ['Yashirish', 'Скрыть', 'Hide']
  };
  var T = function (k) { var a = arguments; return (X[k] || [k, k, k])[lang()].replace(/\{(\d)\}/g, function (_, i) { return a[+i + 1]; }); };
  var FR = { idle: 3, point: 3, think: 2, wave: 5, cheer: 5 }, still = FX.reduce, el, bub, txt, act, box, imgs = {}, pose = 'idle', fr = 0, timer = 0, blinkT = 0, typing = false, voiced = false, V = M.voice, hideT = 0, typeT = 0, seen = {}, lastSay = 0, on = false, sug = null;
  try { seen = JSON.parse(sessionStorage.getItem('bc_gz') || '{}'); } catch (e) {}

  function build() {
    el = document.createElement('div'); el.className = 'gz out'; el.innerHTML = '<div class="gzs" role="status"><div class="gzt"><span class="gh" aria-hidden="true"></span><span class="gl"></span></div><div class="gza"></div><button type="button" class="gzv"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/><path class="m" d="M17 9.500l5 5M22 9.500l-5 5"/></svg></button><button type="button" class="gzx">×</button></div><button type="button" class="gzb"><span class="gzi"></span></button>';
    document.body.appendChild(el); bub = $('.gzs', el); txt = $('.gl', el); act = $('.gza', el); box = $('.gzi', el);
    $('.gzx', el).setAttribute('aria-label', M.t('close')); $('.gzb', el).setAttribute('aria-label', T('name'));
    $('.gzx', el).addEventListener('click', function () { shut(); });
    var vb = $('.gzv', el), vl = function () { vb.classList.toggle('off', !V.on); vb.setAttribute('aria-pressed', V.on); vb.setAttribute('aria-label', T(V.on ? 'v_off' : 'v_on')); vb.title = T(V.on ? 'v_off' : 'v_on'); }; vl();
    vb.addEventListener('click', function (e) { e.stopPropagation(); V.set(!V.on); vl(); if (V.on && parts) speak(); });
    $('.gzb', el).addEventListener('click', function () { if (bub.classList.contains('on') && !docked) { shut(); return; } if (docked) SEC[docked](); else menu(); });
    document.documentElement.classList.add('hasgz');
  }
  function strip(p) { if (imgs[p]) return imgs[p]; var i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = 'img/r/g_' + p + '.webp'; box.appendChild(i); return (imgs[p] = i); }
  function frame(n) { fr = n; var i = imgs[pose]; if (i) i.style.transform = 'translateX(' + (-n * 100 / FR[pose]) + '%)'; }
  function setPose(p) {
    if (still && (p === 'wave' || p === 'cheer')) p = 'idle';
    var i = strip(p), go = function () { if (want !== p) return; Object.keys(imgs).forEach(function (k) { imgs[k].classList.toggle('on', k === p); }); pose = p; frame(0); run(); };
    want = p; if (i.complete && i.naturalWidth) go(); else i.onload = go;
  }
  var want = 'idle', seq = 0;
  function run() {
    clearInterval(timer); if (still) return; var n = 0;
    if (pose === 'wave' || pose === 'cheer') { timer = setInterval(function () { if (document.hidden) return; var k = n++ % 8; frame(k < 5 ? k : 8 - k); if (n > (pose === 'wave' ? 26 : 40)) setPose('idle'); }, pose === 'wave' ? 85 : 65); return; }
    timer = setInterval(function () {     // talk while the text is being typed, blink now and then
      if (document.hidden) return; n++;
      if (pose !== 'think' && (typing || voiced)) { frame(n % 2 ? (pose === 'idle' ? 2 : 0) : (pose === 'idle' ? 0 : 2)); return; }
      var rest = pose === 'point' ? 2 : 0; if (n > blinkT) { frame(1); blinkT = n + 18 + Math.random() * 26; } else frame(rest);
    }, 130);
  }
  function busy() { return !$('#modal').hidden || document.querySelector('.drawer.open,.mob.open') || !$('#chat').hidden || document.querySelector('.mapov'); }
  var DOCK = { boks: '#boxApp', bonbon: '#bonbonApp', plitka: '#barApp' }, docked = null;
  function shut(hard) { clearTimeout(hideT); if (hard !== undefined || !docked) parts = null; V.stop(); if (docked && hard !== true) { act.innerHTML = ''; return; } clearInterval(typeT); typing = false; bub.classList.remove('on'); }
  function place(id) {        // walk from the corner into the builder, and back
    var h = DOCK[id] && document.querySelector(DOCK[id] + ' .gzslot'); if (docked === (h ? id : null)) return false;
    shut(true); docked = h ? id : null; (h || document.body).appendChild(el); el.classList.toggle('dock', !!h); setPose('idle'); return !!h;
  }
  var parts = null;
  function speak() { voiced = false; V.say(parts, function () { voiced = true; }, function () { voiced = false; }); }
  function say(text, o) {       // text: one sentence or a list of them (each has its own recording)
    o = o || {}; if (!el || !on || busy()) return; parts = [].concat(text).filter(Boolean); text = parts.join(' '); speak(); clearInterval(typeT); clearTimeout(hideT); lastSay = Date.now(); seq++;
    $('.gh', el).textContent = text; txt.textContent = ''; act.innerHTML = '';
    (o.btns || []).forEach(function (b) { var x = document.createElement('button'); x.type = 'button'; x.textContent = b[0]; x.addEventListener('click', function (e) { e.stopPropagation(); b[1](); }); act.appendChild(x); });
    bub.classList.add('on'); setPose(o.pose || 'idle');
    if (still) txt.textContent = text; else { var ch = Array.from(text), i = 0; typing = true; typeT = setInterval(function () { i += 2; txt.textContent = ch.slice(0, i).join(''); if (i >= ch.length) { clearInterval(typeT); typing = false; } }, 34); }
    if (o.jump && !still) { el.classList.remove('jump'); void el.offsetWidth; el.classList.add('jump'); setTimeout(function () { el.classList.remove('jump'); }, 1700); }
    if (!docked) hideT = setTimeout(shut, Math.max(o.ms || (o.btns ? 14000 : 5200), V.len(parts) * 1000 + 900));
  }
  function to(id) { shut(); var s = document.getElementById(id); if (s) s.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }
  function menu() { say(T('idle'), { pose: 'wave', btns: [[T('b_box'), function () { to('boks'); seen.boks = 0; }], [T('b_gift'), function () { shut(); M.openChat('sell'); }], [T('b_hide'), minimise]] }); }
  function minimise() { say(T('hide'), { ms: 2600 }); setTimeout(function () { place(null); el.classList.add('out'); on = false; shut(true); document.documentElement.classList.remove('hasgz'); M.store('bc_gzoff', 1); mini(); }, 2700); }
  function mini() { var b = document.createElement('button'); b.type = 'button'; b.className = 'gzm'; b.setAttribute('aria-label', T('name')); b.innerHTML = '<img src="img/r/g_idle.webp" alt="">'; b.addEventListener('click', function () { b.remove(); document.documentElement.classList.remove('gzmini'); M.store('bc_gzoff', 0); if (!el) build(); on = true; document.documentElement.classList.add('hasgz'); setPose('idle'); el.classList.remove('out'); setTimeout(menu, 350); }); document.body.appendChild(b); document.documentElement.classList.add('gzmini'); }

  /* ---- helping with the box ---- */
  function fl(id) { return M.tl((M.findIn(M.set().flavors, id) || {}).name).toLowerCase(); }
  function choose(skip) {        // the flavour used least, different from its neighbours
    var b = M.boxApi.get(), c = b.size === 12 ? 4 : 3, i = 0; while (i < b.size && b.cells[i]) i++;
    var cnt = {}; b.cells.forEach(function (x) { if (x) cnt[x] = (cnt[x] || 0) + 1; }); var near = [b.cells[i - 1], b.cells[i - c]];
    var l = M.set().flavors.map(function (f, k) { return { id: f.id, s: (cnt[f.id] || 0) * 10 + (near.indexOf(f.id) >= 0 ? 25 : 0) + (f.id === skip ? 60 : 0) + ((k * 7 + i * 3) % 5) + Math.random() * 2 }; }).sort(function (a, z) { return a.s - z.s; }); return l[0].id;
  }
  function offer(k, pre) {
    sug = sug || choose(); var b = M.boxApi.get(), n = b.cells.filter(Boolean).length, left = b.size - n;
    if (!k) k = left === 1 ? 'one' : n === Math.ceil(b.size / 2) ? 'half' : n === 0 ? 'box0' : ['next', 'next2', 'next3'][n % 3];
    say([pre, k === 'size' ? T('size', b.size, fl(sug)) : T(k, fl(sug))], { pose: n % 3 === 1 ? 'think' : 'point', ms: 22000, btns: [[T('b_put'), function () { var s = sug; sug = null; M.boxApi.put(s); }], [T('b_other'), function () { sug = choose(sug); offer('next2'); }], [T('b_auto'), auto]] });
  }
  var autoOn = false;
  function auto() { autoOn = true; say(T('auto'), { pose: 'point', ms: 3500 }); (function go() { var b = M.boxApi.get(); if (b.cells.filter(Boolean).length >= b.size) return; M.boxApi.put(choose()); setTimeout(go, 330); })(); }
  var IDEAS = [{ shape: 'heart', color: 'ruby', finish: 'gloss', shell: 'dark', l1: 'malina', l2: 'pista', dust: 'oltin' }, { shape: 'dome', color: 'gold', finish: 'metal', shell: 'milk', l1: 'karamel', l2: 'yongoq', dust: 'kakao' }, { shape: 'flower', color: 'violet', finish: 'marble', shell: 'white', l1: 'olcha', l2: 'vanil', dust: 'malina' }, { shape: 'star', color: 'sky', finish: 'splash', shell: 'dark', l1: 'asal', l2: 'yalpiz', dust: 'oltin' }], idea = 0;
  function bonIdea(set) { if (set) { M.setBonbon(IDEAS[idea % 4]); } say(set ? T('bondo') : T('bon'), { pose: set ? 'cheer' : 'point', btns: [[set ? T('b_idea') : T('b_yes'), function () { if (set) idea++; bonIdea(true); }], [T('b_mine'), shut]] }); }

  var ribs = 0;
  function onEvent(n, v) {
    if (!on) return;
    if (n === 'box:put') { sug = null; if (!autoOn) offer(null, X['f_' + v] ? T('f_' + v) : ''); }
    else if (n === 'box:full') { autoOn = false; sug = null; setTimeout(function () { say(T('full'), { pose: 'cheer', jump: true, ms: 20000, btns: [[T('b_cart'), function () { M.boxApi.cart(); }], [T('b_rib'), ribbon]] }); }, 900); }
    else if (n === 'box:rm') { sug = null; offer('rm'); }
    else if (n === 'box:size') { sug = null; offer('size'); }
    else if (n === 'box:ribbon') { var full = M.boxApi.get().cells.filter(Boolean).length === M.boxApi.get().size; say(T('rib'), { pose: 'point', btns: full ? [[T('b_cart'), function () { M.boxApi.cart(); }], [T('b_rib'), ribbon]] : null }); }
    else if (n === 'box:pack') say(T(v === 'premium' ? 'velvet' : 'std'), { pose: 'think' });
    else if (n === 'box:cart') say(T('carted'), { pose: 'cheer', jump: true, btns: [[T('b_open'), function () { shut(); M.openCart(); }], [T('b_again'), function () { sug = null; offer('box0'); }]] });
    else if (n === 'cart' && v !== 'box') say(T('cart'), { pose: 'cheer', btns: [[T('b_open'), function () { shut(); M.openCart(); }]], ms: 6000 });
    else if (n.indexOf('bon:') === 0) say(T(n === 'bon:shape' && v === 'heart' ? 'b_heart' : 'b_' + n.slice(4)), { pose: n === 'bon:l1' || n === 'bon:dust' ? 'point' : 'idle' });
    else if (n === 'bar:base') say(T('barb'), { pose: 'point' });
    else if (n === 'bar:top') { var f = (M.store('mavi_bar') || { tops: [] }).tops.length >= M.set().maxToppings; say(T(f ? 'barf' : 'bart'), { pose: f ? 'cheer' : 'point', jump: f }); }
    else if (n === 'kit:cup') say(T('kitc'), { pose: 'cheer' });
  }
  function ribbon() { var r = M.set().ribbons, b = M.boxApi.get(), i = r.findIndex(function (x) { return x.id === b.ribbon; }); M.boxApi.set('ribbon', r[(i + 1) % r.length].id); }
  window.addEventListener('bc', function (e) { onEvent(e.detail.n, e.detail.v); });

  /* ---- one line per section, once per visit ---- */
  var SEC = {
    menu: function () { var pick = function (k) { return [T('t_' + k), function () { shut(); var l = S.cat.products.filter(function (p) { return !p.locked && p.left > 0 && p.cat !== 'choy'; }).sort(function (a, b) { return b.taste[k] - a.taste[k] || Math.random() - .5; }); if (l[0]) M.prodView(l[Math.floor(Math.random() * Math.min(3, l.length))].id); }]; }; say(T('menu'), { pose: 'think', btns: [pick('sweet'), pick('bitter'), pick('sour')] }); },
    boks: function () { if (M.boxApi.get().cells.filter(Boolean).length < M.boxApi.get().size) offer(); else onEvent('box:full'); }, bokslar: function () { say(T('kit'), { pose: 'think' }); }, bonbon: function () { bonIdea(false); },
    plitka: function () { say(T('bar'), { pose: 'point', btns: [[T('b_yes'), function () { ['pista', 'malina'].forEach(function (k, i) { setTimeout(function () { var x = document.querySelector('#barApp [data-top="' + k + '"]:not(.on)'); if (x) x.click(); }, i * 500); }); }], [T('b_mine'), shut]] }); },
    choy: function () { say(T('tea'), { pose: 'point', btns: [[T('b_timer'), function () { shut(); M.teaTimer(); }]] }); }, toy: function () { say(T('toy'), { pose: 'wave' }); }
  }, cur = null, wait = 0;
  function start() {
    if (!S.cat || (window.INTRO && INTRO.on)) { setTimeout(start, 400); return; }
    if (M.store('bc_gzoff')) { mini(); return; }
    // the welcome clip was watched without sound: she says the welcome herself at the first touch
    var quiet = !!(window.INTRO && INTRO.ran && !INTRO.heard); if (quiet) V.welcome = function () { return [T('wel')]; };
    build(); setPose('idle'); on = true; setTimeout(function () { el.classList.remove('out'); }, 60);
    setTimeout(function () { ['wave', 'point', 'think', 'cheer'].forEach(strip); }, 2500);
    setTimeout(function () { if (seen.hi || docked) return; seen.hi = 1; keep(); var again = M.store('bc_gzmet'); M.store('bc_gzmet', 1); say([quiet ? T('wel') : '', T(again ? 'back' : 'hi')], { pose: 'wave', btns: [[T('b_box'), function () { to('boks'); }], [T('b_gift'), function () { shut(); M.openChat('sell'); }], [T('b_look'), shut]] }); }, 1200);
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) cur = e.target.id; else if (cur === e.target.id) cur = null; }); clearTimeout(wait); wait = setTimeout(visit, 900); }, { rootMargin: '-45% 0px -45% 0px' });
    Object.keys(SEC).concat('clip', 'top', 'ai', 'story', 'club', 'sovga', 'korporativ', 'faq').forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    setInterval(function () { if (!docked && busy() && bub.classList.contains('on')) shut(); }, 700);
  }
  function visit() { if (!on || busy()) return; if (cur === 'clip') { shut(); return; } if (cur && place(cur)) { seen[cur] = 1; keep(); SEC[cur](); return; } if (docked && cur && !DOCK[cur]) place(null); if (!cur || docked || seen[cur]) return; if (Date.now() - lastSay < 2500) { wait = setTimeout(visit, 2600); return; } if (!SEC[cur]) return; seen[cur] = 1; keep(); SEC[cur](); }
  function keep() { try { sessionStorage.setItem('bc_gz', JSON.stringify(seen)); } catch (e) {} }
  M.girlPic = function (p) { return '<div class="gzpic" aria-hidden="true"><img src="img/r/g_' + p + '.webp" alt=""></div>'; };
  M.girl = { say: say, el: function () { return el; } };
  if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
})();
