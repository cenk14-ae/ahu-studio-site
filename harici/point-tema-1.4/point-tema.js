/* ---------------------------------------------------------------------------
   Point Tema — zemin (buz kristalleri)
   Fotoğraf kullanmadan, koyu lacivert üstüne kırağı dalları çizer. Buz kristali
   altıgen yapıdadır; dallar ana gövdeden 60° ile ayrılır. Üç derinlik katmanı
   vardır: uzak (bulanık), orta, yakın (keskin). Tohum sabit olduğu için her
   açılışta aynı görüntü oluşur.
   --------------------------------------------------------------------------- */
(function (root) {
  'use strict';

  // Tekrarlanabilir rastgele sayı üreteci (mulberry32)
  function rastgele(tohum) {
    var a = tohum >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var ALTMIS = Math.PI / 3;
  var PALET = {
    koyu: { ust: '#040a13', alt: '#07111d', isima: ['30, 112, 184', 0.62], uzak: '120, 168, 208', orta: '176, 212, 238', yakin: '238, 248, 255', kenar: ['2, 5, 10', 0.62] },
    acik: { ust: '#b3c5d6', alt: '#c9d7e3', isima: ['255, 255, 255', 0.55], uzak: '226, 236, 244', orta: '240, 246, 251', yakin: '255, 255, 255', kenar: ['150, 172, 194', 0.30] }
  };
  // Açık temada zeminin inebileceği en koyu ton (kontrast hesabı bunu kullanır; testte doğrulanır)
  var EN_KOYU_ACIK = [150, 172, 194];
  // Koyu temada, cam bulanıklığından sonra zeminin çıkabileceği en açık ton (testte ölçülerek doğrulanır)
  var EN_ACIK_KOYU = [176, 196, 214];

  /** Bir kristal dalını yola ekler. seviye: 2 gövde, 1 yan dal, 0 iğne taşıyan uç dal */
  function dal(yol, rnd, x, y, aci, boy, seviye, igne) {
    var adim = seviye === 2 ? 7 : seviye === 1 ? 5.5 : 4.5;
    var n = Math.max(3, Math.round(boy / adim));
    var egri = (rnd() - 0.5) * 0.006, a = aci, px = x, py = y;
    var aralik = seviye === 2 ? 4 : 3;
    for (var i = 0; i < n; i++) {
      var t = i / n;
      a += egri * adim;
      var nx = px + Math.cos(a) * adim, ny = py + Math.sin(a) * adim;
      yol[seviye].push(px, py, nx, ny);
      if (seviye > 0 && i > 0 && i % aralik === 0) {
        // Yan dal tabanda kısa başlar, gövdenin ilk çeyreğinde en uzun olur, uca doğru kısalır
        var L = boy * (seviye === 2 ? 0.40 : 0.36) * Math.pow(1 - t, 0.9) * Math.min(1, 0.3 + t * 5) * (0.6 + 0.4 * rnd());
        if (L > 9) {
          dal(yol, rnd, nx, ny, a + ALTMIS + (rnd() - 0.5) * 0.16, L, seviye - 1, igne);
          dal(yol, rnd, nx, ny, a - ALTMIS + (rnd() - 0.5) * 0.16, L, seviye - 1, igne);
        }
      } else if (seviye === 0 && igne) {
        var k = (2.5 + 4 * rnd()) * (1 - 0.6 * t);
        yol[0].push(nx, ny, nx + Math.cos(a + ALTMIS) * k, ny + Math.sin(a + ALTMIS) * k);
        yol[0].push(nx, ny, nx + Math.cos(a - ALTMIS) * k, ny + Math.sin(a - ALTMIS) * k);
      }
      px = nx; py = ny;
    }
  }

  function katman(ctx, rnd, G, Y, adet, boyAz, boyCok, renk, saydam, kalin, igne, bosluk) {
    var yol = [[], [], []];
    for (var i = 0; i < adet; i++) {
      // Dallar kenarlardan içeri doğru büyür; sağ ortadaki boşluğa az dal girer
      var kenar = rnd(), x, y, aci;
      if (kenar < 0.42) { x = -20 + rnd() * G * 0.75; y = -20; aci = 0.5 + rnd() * 1.5; }
      else if (kenar < 0.74) { x = -20; y = rnd() * Y; aci = -0.7 + rnd() * 1.4; }
      else if (kenar < 0.90) { x = rnd() * G * 0.8; y = Y + 20; aci = -2.2 + rnd() * 1.5; }
      else { x = G + 20; y = Y * (0.55 + rnd() * 0.5); aci = 2.5 + rnd() * 1.2; }
      var boy = (boyAz + rnd() * (boyCok - boyAz)) * Math.max(G, Y);
      var ucX = x + Math.cos(aci) * boy * 0.7, ucY = y + Math.sin(aci) * boy * 0.7;
      var bx = (ucX - G * bosluk[0]) / (G * bosluk[2]), by = (ucY - Y * bosluk[1]) / (Y * bosluk[2]);
      if (bx * bx + by * by < 1 && rnd() < 0.8) continue;
      dal(yol, rnd, x, y, aci, boy, 2, igne);
    }
    ctx.lineCap = 'round';
    for (var s = 2; s >= 0; s--) {
      var p = yol[s]; if (!p.length) continue;
      ctx.beginPath();
      for (var j = 0; j < p.length; j += 4) { ctx.moveTo(p[j], p[j + 1]); ctx.lineTo(p[j + 2], p[j + 3]); }
      ctx.lineWidth = kalin * (s === 2 ? 1.9 : s === 1 ? 1.25 : 0.8);
      ctx.strokeStyle = 'rgba(' + renk + ',' + (saydam * (s === 0 ? 0.82 : 1)) + ')';
      ctx.stroke();
    }
  }

  /**
   * Zemini tuvale çizer.
   * @param {HTMLCanvasElement} tuval
   * @param {{tema?:'koyu'|'acik', tohum?:number, genislik?:number, yukseklik?:number}} ayar
   */
  function ciz(tuval, ayar) {
    ayar = ayar || {};
    var tema = ayar.tema === 'acik' ? 'acik' : 'koyu', P = PALET[tema];
    var G = Math.max(64, Math.round(ayar.genislik || 1280)), Y = Math.max(64, Math.round(ayar.yukseklik || 800));
    var rnd = rastgele(ayar.tohum == null ? 11 : ayar.tohum);
    var doc = tuval.ownerDocument;
    tuval.width = G; tuval.height = Y;
    var ctx = tuval.getContext('2d');
    var bosluk = [0.70, 0.46, 0.30];                       // sakin bölge: merkez x, y ve yarıçap (oran)

    var g = ctx.createLinearGradient(0, 0, 0, Y);
    g.addColorStop(0, P.ust); g.addColorStop(1, P.alt);
    ctx.fillStyle = g; ctx.fillRect(0, 0, G, Y);
    var r = ctx.createRadialGradient(G * bosluk[0], Y * bosluk[1], 0, G * bosluk[0], Y * bosluk[1], Math.max(G, Y) * 0.62);
    // Geçişin iki ucu aynı renkte olmalı; saydam siyaha giden geçiş arada grileşir
    r.addColorStop(0, 'rgba(' + P.isima[0] + ',' + P.isima[1] + ')'); r.addColorStop(1, 'rgba(' + P.isima[0] + ',0)');
    ctx.fillStyle = r; ctx.fillRect(0, 0, G, Y);

    // Uzak ve orta katman küçük tuvale çizilip büyütülür: alan derinliği bulanıklığı
    function yumusak(olcek, adet, boyAz, boyCok, renk, saydam, kalin) {
      var t = doc.createElement('canvas'); t.width = Math.ceil(G / olcek); t.height = Math.ceil(Y / olcek);
      var c = t.getContext('2d'); c.scale(1 / olcek, 1 / olcek);
      katman(c, rnd, G, Y, adet, boyAz, boyCok, renk, saydam, kalin * olcek * 0.55, false, bosluk);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(t, 0, 0, G, Y);
    }
    yumusak(7, 9, 0.42, 0.78, P.uzak, tema === 'koyu' ? 0.34 : 0.80, 3.0);
    yumusak(2.6, 8, 0.32, 0.60, P.orta, tema === 'koyu' ? 0.50 : 0.88, 1.5);

    // Yakın katman: keskin dallar ve üstüne hafif ışıma
    var yakin = doc.createElement('canvas'); yakin.width = G; yakin.height = Y;
    var yc = yakin.getContext('2d');
    katman(yc, rnd, G, Y, 9, 0.24, 0.46, P.yakin, tema === 'koyu' ? 0.95 : 1, 1.2, true, bosluk);
    var isik = doc.createElement('canvas'); isik.width = Math.ceil(G / 10); isik.height = Math.ceil(Y / 10);
    isik.getContext('2d').drawImage(yakin, 0, 0, isik.width, isik.height);
    ctx.globalCompositeOperation = tema === 'koyu' ? 'lighter' : 'source-over';
    ctx.globalAlpha = tema === 'koyu' ? 0.38 : 0.5;
    ctx.drawImage(isik, 0, 0, G, Y);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.drawImage(yakin, 0, 0);

    // Kenar kararması: bakışı ortada tutar
    var k = ctx.createRadialGradient(G / 2, Y / 2, Math.min(G, Y) * 0.35, G / 2, Y / 2, Math.max(G, Y) * 0.78);
    k.addColorStop(0, 'rgba(' + P.kenar[0] + ',0)'); k.addColorStop(1, 'rgba(' + P.kenar[0] + ',' + P.kenar[1] + ')');
    ctx.fillStyle = k; ctx.fillRect(0, 0, G, Y);
    return tuval;
  }

  var api = { ciz: ciz, EN_KOYU_ACIK: EN_KOYU_ACIK, EN_ACIK_KOYU: EN_ACIK_KOYU, _rastgele: rastgele };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PTZemin = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* ===========================================================================
   Point Tema 1.1 — yardımcılar (bağımlılık yok)
   window.PT altında: simge, bicim, say, tema, zemin, sekmeler, bolmeli,
   bildirim, balon, grafik.{sutun, cizgi, halka, pay, yay, minik}
   =========================================================================== */
(function (root) {
  'use strict';
  var doc = root.document;
  var PT = { surum: '1.4.0' };
  var NS = 'http://www.w3.org/2000/svg';

  /* ---- Küçük araçlar ----------------------------------------------------- */
  function el(etiket, ozellik, metin) {
    var e = doc.createElement(etiket);
    if (ozellik) for (var k in ozellik) if (ozellik[k] != null) e.setAttribute(k, ozellik[k]);
    if (metin != null) e.textContent = metin;
    return e;
  }
  function svg(etiket, ozellik, metin) {
    var e = doc.createElementNS(NS, etiket);
    if (ozellik) for (var k in ozellik) if (ozellik[k] != null) e.setAttribute(k, ozellik[k]);
    if (metin != null) e.textContent = metin;
    return e;
  }
  function azHareket() {
    return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function sinirla(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function depoOku(anahtar) { try { return root.localStorage.getItem(anahtar); } catch (e) { return null; } }
  function depoYaz(anahtar, deger) {
    try { if (deger == null) root.localStorage.removeItem(anahtar); else root.localStorage.setItem(anahtar, deger); return true; }
    catch (e) { return false; }
  }
  function izle(kutu, is) {
    // Kapsayıcının genişliği değişince yeniden çiz
    var son = 0;
    if (!root.ResizeObserver) return;
    new root.ResizeObserver(function () {
      var g = Math.round(kutu.clientWidth);
      if (g && g !== son) { var ilk = son === 0; son = g; if (!ilk) is(); }
    }).observe(kutu);
  }

  /* ---- Sayı biçimi (Türkçe: binlik nokta, ondalık virgül) ------------------ */
  var bicimler = {};
  PT.bicim = function (n, ondalik) {
    if (typeof n !== 'number' || !isFinite(n)) return '—';
    var o = ondalik == null ? 0 : ondalik;
    var b = bicimler[o] || (bicimler[o] = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: o, maximumFractionDigits: o }));
    var s = b.format(n);
    if (s === '-0' || /^-0,0+$/.test(s)) return s.slice(1);       // "-0" yazma
    return s.charAt(0) === '-' ? '\u2212' + s.slice(1) : s;      // gerçek eksi işareti
  };

  /** Eksen için "güzel" adım: 1, 2, 2,5 veya 5 × 10ⁿ */
  PT.adim = function (enCok, hedef) {
    if (!(enCok > 0)) return 1;
    var ham = enCok / (hedef || 4);
    var us = Math.pow(10, Math.floor(Math.log10(ham)));
    var k = ham / us;
    var guzel = k <= 1 ? 1 : k <= 2 ? 2 : k <= 2.5 ? 2.5 : k <= 5 ? 5 : 10;
    return guzel * us;
  };
  function adimOndalik(adim) {
    var s = String(+adim.toPrecision(6));
    var i = s.indexOf('.');
    return i < 0 ? 0 : s.length - i - 1;
  }

  /* ---- Sayaç: sayı eski değerinden yenisine sayarak geçer -------------------- */
  PT.say = function (hedefEl, deger, ayar) {
    ayar = ayar || {};
    var ondalik = ayar.ondalik || 0;
    var onceki = typeof hedefEl._ptDeger === 'number' ? hedefEl._ptDeger : (ayar.baslangic || 0);
    hedefEl._ptDeger = deger;
    if (hedefEl._ptKare) root.cancelAnimationFrame(hedefEl._ptKare);
    if (azHareket() || !isFinite(deger) || onceki === deger || ayar.sure === 0) {
      hedefEl.textContent = PT.bicim(deger, ondalik);
      hedefEl.classList.remove('pt-sayiyor');
      return;
    }
    var sure = ayar.sure || 650, t0 = null;
    hedefEl.classList.add('pt-sayiyor');
    function kare(t) {
      if (t0 === null) t0 = t;
      var p = sinirla((t - t0) / sure, 0, 1);
      var e = 1 - Math.pow(1 - p, 3);                         // yavaşlayarak dur
      hedefEl.textContent = PT.bicim(onceki + (deger - onceki) * e, ondalik);
      if (p < 1) hedefEl._ptKare = root.requestAnimationFrame(kare);
      else { hedefEl.textContent = PT.bicim(deger, ondalik); hedefEl.classList.remove('pt-sayiyor'); }
    }
    hedefEl._ptKare = root.requestAnimationFrame(kare);
  };

  /* ---- Simgeler ---------------------------------------------------------------- */
  var SIMGE = {
    pano: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    hesap: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
    bilesen: '<path d="M12 3.5 3.5 8l8.5 4.5L20.5 8z"/><path d="m3.5 12 8.5 4.5 8.5-4.5"/><path d="m3.5 16 8.5 4.5 8.5-4.5"/>',
    gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    ay: '<path d="M20 14.5A8.2 8.2 0 0 1 9.5 4 7.6 7.6 0 1 0 20 14.5z"/>',
    gorsel: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 17 4.5-4 3.5 3 2.5-2 4.5 3.5"/>',
    onay: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    uyari: '<path d="M12 4.5 20.5 19h-17z"/><path d="M12 10v4.5M12 16.8h.01"/>',
    hata: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    bilgi: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
    arti: '<path d="M12 5v14M5 12h14"/>',
    yazdir: '<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="9" rx="2"/><path d="M7 14h10v6H7z"/>',
    tablo: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M3.5 10h17M3.5 14.5h17M9.5 10v9"/>',
    grafik: '<path d="M3.5 20.5h17M7 17v-6M12 17V5M17 17v-9"/>',
    fan: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.5"/><path d="M12 10.5c-1.2-2.8.2-5 2.4-5.4M13.3 12.8c3 .5 4.2 2.8 3.4 4.9M10.7 12.8c-1.8 2.4-4.4 2.3-5.9.8"/>',
    filtre: '<path d="M4 5v14M20 5v14M6.5 6.5 9.5 17.5l2.5-11 2.5 11 3-11"/>',
    batarya: '<path d="M5 4v16M19 4v16M5 8h9.5a2 2 0 0 1 0 4h-5a2 2 0 0 0 0 4H19"/>',
    damper: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m7.5 9.5 9-3M7.5 13.5l9-3M7.5 17.5l9-3"/>',
    esanjor: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4.6 4.6l14.8 14.8M19.4 4.6 4.6 19.4"/>',
    susturucu: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8.5 8.5v7M12 8.5v7M15.5 8.5v7"/>',
    damla: '<path d="M12 4c3 3.8 5 6.4 5 9.5a5 5 0 0 1-10 0C7 10.4 9 7.8 12 4z"/>',
    ayar: '<path d="M4.5 7h8.5M19 7h.5M4.5 17h.5M11 17h8.5"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>',
    yenile: '<path d="M19 12a7 7 0 1 1-2.2-5.1"/><path d="M19 4.5V8h-3.5"/>',
    hava: '<path d="M3 9h10.5A2.5 2.5 0 1 0 11 6.5M3 15h13.5A2.5 2.5 0 1 1 14 17.5M3 12h7"/>',
    ara: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    cetvel: '<path d="M4 8h16v8H4zM8 8v3M12 8v4M16 8v3"/>',
    menu: '<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>',
    asagi: '<path d="m6 9.5 6 6 6-6"/>',
    hedef: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6"/>',
    sicaklik: '<path d="M10 14.5V5.5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
    cam: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12.5l4.5-4.5M8 16.5l8.5-8.5"/>',
    kopya: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    ileri: '<path d="m9.5 6 6 6-6 6"/>'
  };
  PT.simgeler = Object.keys(SIMGE);
  /**
   * Çember ölçer: tam çember iz, üstünde oran kadar yay (yuvarlak uçlu), ortada değer ve kısa ad.
   *   PT.cember(kap, { oran: 0..1, deger: '%64', ad: 'motor yükü', durum: null|'uyari'|'hata', etiket: 'erişilebilir ad' })
   * Yay rengi durum yoksa vurgu dolgusudur. Değer metni ekran okuyucuya etiketle birlikte verilir.
   */
  PT.cember = function (kap, a) {
    var r = 42, c = 2 * Math.PI * r, oran = Math.max(0, Math.min(1, +a.oran || 0));
    kap.classList.add('pt-cember');
    if (a.durum) kap.setAttribute('data-durum', a.durum); else kap.removeAttribute('data-durum');
    kap.setAttribute('role', 'img'); kap.setAttribute('aria-label', a.etiket || ((a.ad || '') + ' ' + (a.deger || '')));
    kap.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle class="pt-cember-iz" cx="50" cy="50" r="' + r + '"/>' +
      '<circle class="pt-cember-yay" cx="50" cy="50" r="' + r + '" transform="rotate(-90 50 50)" stroke-dasharray="' + (c * oran).toFixed(2) + ' ' + c.toFixed(2) + '"/></svg>' +
      '<span class="pt-cember-ic"><b></b><span></span></span>';
    kap.querySelector('b').textContent = a.deger || '';
    kap.querySelector('.pt-cember-ic > span').textContent = a.ad || '';
    return kap;
  };
  /** Simgeyi SVG metni olarak verir. */
  PT.simge = function (ad, sinif) {
    return '<svg class="pt-simge' + (sinif ? ' ' + sinif : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (SIMGE[ad] || SIMGE.bilgi) + '</svg>';
  };
  /** data-pt-simge="ad" taşıyan öğelerin içine simgeyi yerleştirir. */
  PT.simgeleriKur = function (kok) {
    var liste = (kok || doc).querySelectorAll('[data-pt-simge]');
    for (var i = 0; i < liste.length; i++) {
      var e = liste[i];
      if (e._ptSimge === e.getAttribute('data-pt-simge')) continue;
      e._ptSimge = e.getAttribute('data-pt-simge');
      var eski = e.querySelector(':scope > .pt-simge');
      if (eski) eski.remove();
      e.insertAdjacentHTML('afterbegin', PT.simge(e._ptSimge));
    }
  };

  /* ---- Tema ------------------------------------------------------------------------ */
  PT.tema = {
    oku: function () { return doc.documentElement.getAttribute('data-pt-tema') === 'acik' ? 'acik' : 'koyu'; },
    ayarla: function (ad, kaydetme) {
      ad = ad === 'acik' ? 'acik' : 'koyu';
      doc.documentElement.setAttribute('data-pt-tema', ad);
      if (!kaydetme) depoYaz('pt-tema', ad);
      doc.dispatchEvent(new root.CustomEvent('pt:tema', { detail: { tema: ad } }));
      return ad;
    },
    degistir: function () { return PT.tema.ayarla(PT.tema.oku() === 'koyu' ? 'acik' : 'koyu'); },
    /** Kayıtlı tercihi uygular; yoksa sayfadaki değeri korur. */
    baslat: function () {
      var k = depoOku('pt-tema');
      if (PT.cam) PT.cam.baslat();               // cam tercihi de görünüm tercihidir; birlikte uygulanır
      return PT.tema.ayarla(k === 'acik' || k === 'koyu' ? k : PT.tema.oku(), true);
    }
  };

  /* ---- Cam kipi: buzlu (varsayılan, okunaklı yüzey) ya da saydam (görsel seçilir, yazıda hale) ---- */
  PT.cam = {
    oku: function () { return doc.documentElement.getAttribute('data-pt-cam') === 'saydam' ? 'saydam' : 'buzlu'; },
    ayarla: function (ad, kaydetme) {
      ad = ad === 'saydam' ? 'saydam' : 'buzlu';
      doc.documentElement.setAttribute('data-pt-cam', ad);
      if (!kaydetme) depoYaz('pt-cam', ad);
      doc.dispatchEvent(new root.CustomEvent('pt:cam', { detail: { cam: ad } }));
      return ad;
    },
    degistir: function () { return PT.cam.ayarla(PT.cam.oku() === 'saydam' ? 'buzlu' : 'saydam'); },
    /** Kayıtlı tercihi uygular; yoksa sayfadaki değeri korur. PT.tema.baslat() bunu da çağırır. */
    baslat: function () {
      var k = depoOku('pt-cam');
      return PT.cam.ayarla(k === 'saydam' || k === 'buzlu' ? k : PT.cam.oku(), true);
    }
  };

  /* ---- Zemin: buz kristalleri ya da kullanıcının fotoğrafı ------------------------------ */
  PT.zemin = {
    _kutu: null, _tuval: null, _resim: null, _tur: null,
    /**
     * Zemini kurar. Kaynak sırası: kullanıcının seçtiği fotoğraf → point-tema-zemin.js ile gelen hazır fotoğraf
     * (window.PT_ZEMIN_FOTO) → tarayıcıda çizilen buz kristalleri. WebGL varsa zemin sıvı cam katmanından çizilir.
     */
    kur: function (kutu) {
      kutu = kutu || doc.querySelector('.pt-zemin');
      if (!kutu) { kutu = el('div', { 'class': 'pt-zemin', 'aria-hidden': 'true' }); doc.body.insertBefore(kutu, doc.body.firstChild); }
      this._kutu = kutu;
      if (!this._tuval) { this._tuval = el('canvas'); kutu.appendChild(this._tuval); }
      if (PT.mercek) PT.mercek.kur(kutu);
      var kayitli = depoOku('pt-zemin-gorsel');
      if (kayitli && kayitli.indexOf('data:image/') === 0) this._resimGoster(kayitli, 'kullanici');
      else if (this.hazirVar()) this._resimGoster(root.PT_ZEMIN_FOTO, 'hazir');
      else this.ciz();
      doc.addEventListener('pt:tema', function () { if (!PT.zemin._resim) PT.zemin.ciz(); });
      return this;
    },
    /** point-tema-zemin.js yüklendiyse hazır fotoğraf vardır. */
    hazirVar: function () { return typeof root.PT_ZEMIN_FOTO === 'string' && root.PT_ZEMIN_FOTO.indexOf('data:image/') === 0; },
    ciz: function () {
      var z = this, kutu = this._kutu;
      if (!kutu || !root.PTZemin) return;
      var oran = sinirla((root.innerHeight || 800) / (root.innerWidth || 1280), 0.45, 2.2);
      var g = oran > 1 ? 720 : 1400;
      // İlk boyamayı geciktirmemek için çizim bir sonraki boş ana bırakılır
      root.setTimeout(function () {
        root.PTZemin.ciz(z._tuval, { tema: PT.tema.oku(), genislik: g, yukseklik: Math.round(g * oran) });
        kutu.setAttribute('data-hazir', '');
        if (!z._resim && PT.mercek) PT.mercek.kaynak(z._tuval);
        z._duyur();
      }, 20);
    },
    _resimGoster: function (veri, tur) {
      var z = this;
      if (!this._resim) { this._resim = el('img', { alt: '' }); this._kutu.appendChild(this._resim); }
      this._resim.onload = function () { if (PT.mercek) PT.mercek.kaynak(z._resim); z._duyur(); };
      this._resim.onerror = function () { z._resim.remove(); z._resim = null; z._tur = null; z._kutu.removeAttribute('data-gorsel'); z.ciz(); };
      this._resim.src = veri; this._tur = tur;
      doc.documentElement.setAttribute('data-pt-zemin', tur);
      this._kutu.setAttribute('data-gorsel', tur);
      this._kutu.setAttribute('data-hazir', '');
      // Fotoğraflı kartlar (pt-fotokart) aynı görseli kullanır
      doc.documentElement.style.setProperty('--pt-zemin-foto', 'url("' + veri + '")');
    },
    /* <html data-pt-zemin="hazir | kullanici | cizim">: sayfa zemine göre yazı rengi seçebilsin diye
       (hazır fotoğrafın tepesi sisli ve açıktır; telefonda tepe yazısı o yüzden koyu mürekkeple yazılır) */
    _duyur: function () {
      doc.documentElement.setAttribute('data-pt-zemin', this._tur || 'cizim');
      doc.dispatchEvent(new root.CustomEvent('pt:zemin', { detail: { tur: this._tur || 'cizim' } }));
    },
    /** Kullanıcının seçtiği görseli zemin yapar (en çok 1920 px'e küçültülür). */
    gorsel: function (dosya) {
      var z = this;
      return new Promise(function (tamam, red) {
        if (!dosya || !/^image\//.test(dosya.type || '')) { red(new Error('Görsel dosyası seçin (JPG, PNG ya da WebP).')); return; }
        var okuyucu = new root.FileReader();
        okuyucu.onerror = function () { red(new Error('Dosya okunamadı.')); };
        okuyucu.onload = function () {
          var im = new root.Image();
          im.onerror = function () { red(new Error('Görsel açılamadı.')); };
          im.onload = function () {
            var k = Math.min(1, 1920 / Math.max(im.width, im.height));
            var t = el('canvas'); t.width = Math.round(im.width * k); t.height = Math.round(im.height * k);
            t.getContext('2d').drawImage(im, 0, 0, t.width, t.height);
            var veri = t.toDataURL('image/jpeg', 0.82);
            z._resimGoster(veri, 'kullanici');
            tamam({ kaydedildi: depoYaz('pt-zemin-gorsel', veri) });
          };
          im.src = okuyucu.result;
        };
        okuyucu.readAsDataURL(dosya);
      });
    },
    /** Kullanıcının fotoğrafını kaldırır; hazır fotoğrafa (yoksa çizilen zemine) döner. */
    sifirla: function () {
      depoYaz('pt-zemin-gorsel', null);
      if (this.hazirVar()) { this._resimGoster(root.PT_ZEMIN_FOTO, 'hazir'); return; }
      if (this._resim) { this._resim.remove(); this._resim = null; }
      this._tur = null;
      if (this._kutu) this._kutu.removeAttribute('data-gorsel');
      doc.documentElement.style.removeProperty('--pt-zemin-foto');
      this.ciz();
    },
    /** Kullanıcı kendi fotoğrafını seçtiyse true. */
    gorselVar: function () { return this._tur === 'kullanici'; }
  };

  /* ---- Sekmeler -------------------------------------------------------------------------- */
  PT.sekmeler = function (liste, degisince) {
    var sekmeler = [].slice.call(liste.querySelectorAll('[role="tab"]'));
    function sec(s, odak) {
      sekmeler.forEach(function (t) {
        var secili = t === s;
        t.setAttribute('aria-selected', secili ? 'true' : 'false');
        t.tabIndex = secili ? 0 : -1;
        var p = doc.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !secili;
      });
      if (odak) s.focus();
      if (degisince) degisince(s);
    }
    sekmeler.forEach(function (t, i) {
      t.addEventListener('click', function () { sec(t); });
      t.addEventListener('keydown', function (o) {
        var y = o.key === 'ArrowRight' ? 1 : o.key === 'ArrowLeft' ? -1 : 0;
        if (o.key === 'Home') { o.preventDefault(); sec(sekmeler[0], true); }
        else if (o.key === 'End') { o.preventDefault(); sec(sekmeler[sekmeler.length - 1], true); }
        else if (y) { o.preventDefault(); sec(sekmeler[(i + y + sekmeler.length) % sekmeler.length], true); }
      });
    });
    var ilk = sekmeler.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || sekmeler[0];
    if (ilk) sec(ilk);
    return { sec: function (kimlik) { var s = sekmeler.filter(function (t) { return t.id === kimlik; })[0]; if (s) sec(s); } };
  };

  /* ---- Telefon: menü düğmesi ve çekmece ---------------------------------------------------------- */
  PT.ray = {
    /** Telefonda rayı sağ üstte bir menü düğmesine indirir. Masaüstünde görünüm değişmez. */
    kur: function (nav) {
      nav = nav || doc.querySelector('.pt-ray'); if (!nav) return null;
      var d = nav.querySelector('.pt-ray-ac');
      if (!d) {
        d = el('button', { type: 'button', 'class': 'pt-ray-ac pt-yuvarlak pt-sivi pt-mercek', 'aria-label': 'Menü', 'aria-expanded': 'false' });
        d.insertAdjacentHTML('afterbegin', PT.simge('menu')); nav.insertBefore(d, nav.firstChild);
      }
      nav.setAttribute('data-menu', ''); doc.documentElement.setAttribute('data-pt-menu', '');
      function ayarla(acik) { if (acik) nav.setAttribute('data-acik', ''); else nav.removeAttribute('data-acik'); d.setAttribute('aria-expanded', acik ? 'true' : 'false'); }
      d.addEventListener('click', function (o) { o.stopPropagation(); ayarla(!nav.hasAttribute('data-acik')); });
      nav.addEventListener('click', function (o) { if (o.target.closest('.pt-ray-oge')) ayarla(false); });
      doc.addEventListener('click', function (o) { if (!nav.contains(o.target)) ayarla(false); });
      doc.addEventListener('keydown', function (o) { if (o.key === 'Escape') ayarla(false); });
      return { kapat: function () { ayarla(false); } };
    }
  };
  /**
   * Çekmece: ekranın altından açılan sekmeli panel. Başlığı aşağı çekince kapanır, yukarı çekince açılır.
   * @param {HTMLElement} kutu  .pt-cekmece
   * @param {{altinda?:HTMLElement, bosluk?:number, enAz?:number, yuzen?:HTMLElement, degisince?:Function}} [secenek]
   *   altinda: çekmecenin üstüne taşmayacağı öğe; yuzen: çekmece kapalıyken görünen .pt-yuzen-sar
   * @returns {{ac:Function, kapat:Function, acik:Function, olc:Function, sec:Function}}
   */
  PT.cekmece = function (kutu, secenek) {
    if (typeof secenek === 'function') secenek = { degisince: secenek };
    secenek = secenek || {};
    var kok = doc.documentElement, yuzen = secenek.yuzen || null;
    var ok = kutu.querySelector('.pt-cekmece-ok'), bas = kutu.querySelector('.pt-cekmece-bas');
    var liste = kutu.querySelector('[role="tablist"]');
    function acikMi() { return !kutu.hasAttribute('data-kapali'); }
    // Ekrandaki gerçek alt kenar (dönüşümler dahil), sayfa kaydırmasından bağımsız
    function altKenar(e) { return e.getBoundingClientRect().bottom + (root.pageYOffset || 0); }
    /* Çekmece "altinda" verilen öğenin üstüne taşmaz; bildirimler de çekmecenin hemen üstünde çıkar. */
    function olc() {
      if (secenek.altinda) {
        var bos = window.innerHeight - altKenar(secenek.altinda) - (secenek.bosluk == null ? 18 : secenek.bosluk);
        kutu.style.setProperty('--pt-cekmece-en-cok', Math.max(secenek.enAz || 240, Math.round(bos)) + 'px');
      }
      if (!kutu.getClientRects().length) { kok.style.removeProperty('--pt-bildirim-alt'); kok.removeAttribute('data-pt-bildirim'); kok.removeAttribute('data-pt-cekmece'); return; }
      kok.setAttribute('data-pt-cekmece', '');          // sayfanın altında, kapalı çekmece kadar boşluk bırakılır
      kok.style.setProperty('--pt-bildirim-alt', (acikMi() ? kutu.offsetHeight + 18 : (yuzen ? 148 : 82)) + 'px');
      // Çekmece ile üstündeki öğe arasında bildirim sığmıyorsa bildirim ekranın tepesine alınır
      if (acikMi() && secenek.altinda && kutu.getBoundingClientRect().top + (root.pageYOffset || 0) - altKenar(secenek.altinda) < 66) kok.setAttribute('data-pt-bildirim', 'ust');
      else kok.removeAttribute('data-pt-bildirim');
      devam();
    }
    var govde = kutu.querySelector('.pt-cekmece-govde');
    function devam() {
      if (!govde) return;
      if (govde.scrollHeight - govde.clientHeight - govde.scrollTop > 6) govde.setAttribute('data-devami', ''); else govde.removeAttribute('data-devami');
    }
    if (govde) govde.addEventListener('scroll', devam, { passive: true });
    function ayarla(acik, odak) {
      if (acik) kutu.removeAttribute('data-kapali'); else kutu.setAttribute('data-kapali', '');
      if (ok) { ok.setAttribute('aria-expanded', acik ? 'true' : 'false'); ok.setAttribute('aria-label', acik ? 'Paneli kapat' : 'Paneli aç'); }
      if (yuzen) yuzen.hidden = acik;
      if (acik && odak && liste) { var secili = liste.querySelector('[aria-selected="true"]'); if (secili) secili.focus(); }
      olc();
      if (secenek.degisince) secenek.degisince(acik);
    }
    /* Seçili sekmenin altındaki ışık: sekmeden sekmeye kayan iç cam (WebGL varsa mercek, yoksa açık yüzey) */
    var isik = null;
    function isikYaz() {
      var s = isik && liste.querySelector('[aria-selected="true"]'); if (!s) return;
      isik.style.width = s.offsetWidth + 'px'; isik.style.transform = 'translateX(' + s.offsetLeft + 'px)';
    }
    if (liste) { isik = el('span', { 'class': 'pt-sekme-isik pt-mercek', 'aria-hidden': 'true' }); liste.insertBefore(isik, liste.firstChild); liste.setAttribute('data-isik', ''); }
    var sekme = liste ? PT.sekmeler(liste, function () { if (govde) govde.scrollTop = 0; isikYaz(); if (!acikMi()) ayarla(true); else olc(); }) : null;
    isikYaz(); root.addEventListener('resize', isikYaz);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(isikYaz);
    if (ok) ok.addEventListener('click', function () { ayarla(!acikMi()); });
    if (yuzen) yuzen.addEventListener('click', function (o) { if (o.target.closest('button')) ayarla(true, true); });
    var y0 = null;
    if (bas) {
      bas.addEventListener('touchstart', function (o) { y0 = o.touches[0].clientY; }, { passive: true });
      bas.addEventListener('touchend', function (o) {
        if (y0 === null) return; var dy = o.changedTouches[0].clientY - y0; y0 = null;
        if (dy > 36) ayarla(false); else if (dy < -36) ayarla(true);
      }, { passive: true });
    }
    window.addEventListener('resize', olc);
    doc.addEventListener('animationend', olc);                  // açılış kaymaları bitince yer yeniden ölçülür
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(olc);
    // Üstteki öğenin yeri, atalarından biri büyüyünce de değişir (ör. bir satır alta kayınca): atalar da izlenir
    if (window.ResizeObserver) {
      var gozcu = new ResizeObserver(olc); gozcu.observe(kutu); gozcu.observe(doc.body);
      for (var ata = secenek.altinda && secenek.altinda.parentElement; ata && ata !== doc.body; ata = ata.parentElement) gozcu.observe(ata);
    }
    ayarla(acikMi());
    return { ac: function () { ayarla(true); }, kapat: function () { ayarla(false); }, acik: acikMi, olc: olc, sec: function (kimlik) { if (sekme) sekme.sec(kimlik); } };
  };

  /* ---- Bölmeli seçim (tek seçim) -------------------------------------------------------------- */
  PT.bolmeli = function (kutu, degisince) {
    var dugmeler = [].slice.call(kutu.querySelectorAll('button'));
    function sec(d, sessiz) {
      dugmeler.forEach(function (b) { b.setAttribute('aria-pressed', b === d ? 'true' : 'false'); });
      if (!sessiz && degisince) degisince(d.value || d.getAttribute('data-deger'), d);
    }
    dugmeler.forEach(function (b) { b.addEventListener('click', function () { sec(b); }); });
    return { sec: function (deger) { var d = dugmeler.filter(function (b) { return (b.value || b.getAttribute('data-deger')) === deger; })[0]; if (d) sec(d, true); } };
  };

  /* ---- Bildirim ------------------------------------------------------------------------------- */
  PT.bildirim = function (metin, ayar) {
    ayar = ayar || {};
    var kap = doc.querySelector('.pt-bildirimler');
    if (!kap) { kap = el('div', { 'class': 'pt-bildirimler', role: 'status', 'aria-live': 'polite' }); doc.body.appendChild(kap); }
    var tur = ayar.tur || 'bilgi';
    var b = el('div', { 'class': 'pt-bildirim', 'data-tur': tur });
    b.insertAdjacentHTML('afterbegin', PT.simge(tur === 'iyi' ? 'onay' : tur === 'uyari' ? 'uyari' : tur === 'hata' ? 'hata' : 'bilgi'));
    b.appendChild(el('span', null, metin));
    kap.appendChild(b);
    var kapat = function () { b.setAttribute('data-cikiyor', ''); root.setTimeout(function () { b.remove(); }, 260); };
    root.setTimeout(kapat, ayar.sure || 3600);
    return { kapat: kapat };
  };

  /* ---- Balon (grafik ipucu) --------------------------------------------------------------------- */
  var balon = null;
  PT.balon = {
    /** satirlar: [{deger:'612 Pa', ad:'Fan', renk?:'var(--pt-seri-1)'}] ; x,y ekran koordinatı */
    goster: function (x, y, satirlar, baslik) {
      if (!balon) { balon = el('div', { 'class': 'pt-balon', role: 'tooltip' }); doc.body.appendChild(balon); }
      balon.textContent = '';
      if (baslik) balon.appendChild(el('div', { 'class': 'pt-balon-ad' }, baslik));
      satirlar.forEach(function (s) {
        var satir = el('div', { 'class': 'pt-balon-satir' });
        if (s.renk) { var c = el('span', { 'class': 'pt-aciklama-cizgi' }); c.style.background = s.renk; satir.appendChild(c); }
        satir.appendChild(el('span', { 'class': 'pt-balon-deger' }, s.deger));
        if (s.ad) satir.appendChild(el('span', { 'class': 'pt-balon-ad' }, s.ad));
        balon.appendChild(satir);
      });
      balon.setAttribute('data-acik', '');
      var g = balon.offsetWidth, h = balon.offsetHeight;
      var sol = sinirla(x - g / 2, 8, (root.innerWidth || 1000) - g - 8);
      var ust = y - h - 12; if (ust < 8) ust = y + 16;
      balon.style.left = sol + 'px'; balon.style.top = ust + 'px';
    },
    gizle: function () { if (balon) balon.removeAttribute('data-acik'); }
  };

  /* ---- Grafikler ---------------------------------------------------------------------------------- */
  PT.grafik = {};

  function gizliTablo(kutu, baslik, sutunlar, satirlar) {
    // Tablo bir kutunun içinde durur: tablo öğesi taşmayı kendisi kesemez
    var eski = kutu.querySelector(':scope > .pt-g-tablo');
    var gorunur = eski && !eski.classList.contains('pt-gizli-gorsel');
    if (eski) eski.remove();
    var sar = el('div', { 'class': 'pt-g-tablo pt-tablo-sar' + (gorunur ? '' : ' pt-gizli-gorsel') });
    var t = el('table', { 'class': 'pt-tablo' });
    if (baslik) t.appendChild(el('caption', { 'class': 'pt-gizli-gorsel' }, baslik));
    var bas = el('tr'); sutunlar.forEach(function (s, i) { bas.appendChild(el('th', { scope: 'col', 'class': i ? 'pt-sag' : null }, s)); });
    var th = el('thead'); th.appendChild(bas); t.appendChild(th);
    var govde = el('tbody');
    satirlar.forEach(function (r) {
      var tr = el('tr'); r.forEach(function (h, i) { tr.appendChild(el(i ? 'td' : 'th', i ? { 'class': 'pt-sag' } : { scope: 'row' }, h)); });
      govde.appendChild(tr);
    });
    t.appendChild(govde); sar.appendChild(t); kutu.appendChild(sar);
    return t;
  }
  function tabloGorunumu(kutu, ac) {
    var t = kutu.querySelector(':scope > .pt-g-tablo'), s = kutu.querySelector(':scope > svg'), a = kutu.querySelector(':scope > .pt-aciklama');
    if (!t) return;
    t.classList.toggle('pt-gizli-gorsel', !ac);
    if (s) s.style.display = ac ? 'none' : '';
    if (a) a.style.display = ac ? 'none' : '';
  }
  var gecisNo = 0;
  /** SVG'ye dikey renk geçişi ekler, kimliğini döndürür. duraklar: [[konum, renk, saydamlık], …] */
  function gecis(s, duraklar) {
    var id = 'ptg' + (++gecisNo);
    var defs = s.querySelector('defs') || s.insertBefore(svg('defs'), s.firstChild);
    var g = svg('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 });
    duraklar.forEach(function (d) { var st = svg('stop', { offset: d[0] }); st.style.stopColor = d[1]; st.style.stopOpacity = d[2]; g.appendChild(st); });
    defs.appendChild(g);
    return 'url(#' + id + ')';
  }
  function ustuYuvarlak(x, y, g, h, r) {
    r = Math.min(r, g / 2, Math.max(0, h));
    return 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + g - r) + 'Q' + (x + g) + ',' + y + ' ' + (x + g) + ',' + (y + r) + 'V' + (y + h) + 'Z';
  }

  /**
   * Sütun grafiği — büyüklük karşılaştırma; tek sütun vurgulanır, diğerleri gri kalır.
   * ayar: { veri:[{etiket, kisa?, deger}], birim, ondalik, vurgu:'enBuyuk'|sıra no|null, yukseklik, baslik }
   */
  PT.grafik.sutun = function (kutu, ayar) {
    var ilk = true, etkin = -1;
    kutu.classList.add('pt-grafik');
    kutu.tabIndex = 0;
    kutu.setAttribute('role', 'group');

    function ciz() {
      var veri = ayar.veri || [], n = veri.length;
      var G = Math.max(240, kutu.clientWidth || 480), Y = ayar.yukseklik || 220;
      var ust = 38, alt = 28, sag = 6;
      var enCok = Math.max.apply(null, veri.map(function (d) { return d.deger; }).concat([0]));
      var adim = PT.adim(enCok || 1, 4), tavan = Math.max(adim, Math.ceil(enCok / adim - 1e-9) * adim);
      var od = Math.max(ayar.ondalik || 0, adimOndalik(adim));
      var sol = 14 + PT.bicim(tavan, adimOndalik(adim)).length * 7;
      var pg = G - sol - sag, py = Y - ust - alt, bant = pg / Math.max(1, n);
      var kalin = Math.max(4, Math.min(14, bant * 0.42));
      var vurgu = ayar.vurgu === 'enBuyuk' ? veri.reduce(function (b, d, i) { return d.deger > veri[b].deger ? i : b; }, 0) : ayar.vurgu;
      var s = svg('svg', { viewBox: '0 0 ' + G + ' ' + Y, width: G, height: Y, 'aria-hidden': 'true' });
      // Çubuk dolgusu: tepede dolu, tabana doğru solan renk geçişi
      var gNotr = gecis(s, [[0, 'var(--pt-grafik-notr)', 1], [1, 'var(--pt-grafik-notr)', 0.16]]);
      var gVurgu = gecis(s, [[0, 'var(--pt-vurgu-dolgu)', 1], [1, 'var(--pt-vurgu-derin)', 0.55]]);
      for (var v = 0; v <= tavan + 1e-9; v += adim) {
        var yy = Math.round(ust + py - (v / tavan) * py) + 0.5;
        s.appendChild(svg('line', { 'class': 'pt-g-iz', x1: sol, x2: G - sag, y1: yy, y2: yy }));
        s.appendChild(svg('text', { 'class': 'pt-g-eksen', x: sol - 8, y: yy + 4, 'text-anchor': 'end' }, PT.bicim(v, adimOndalik(adim))));
      }
      var sutunlar = [];
      veri.forEach(function (d, i) {
        var h = d.deger > 0 ? Math.max(kalin, (d.deger / tavan) * py) : 0;      // küçük değer nokta olarak kalır
        var x = sol + bant * i + (bant - kalin) / 2, y = ust + py - h;
        var p = svg('rect', { 'class': 'pt-g-sutun', x: x, y: y, width: kalin, height: h, rx: kalin / 2 });
        p.style.fill = i === vurgu ? gVurgu : gNotr;
        if (i === vurgu) p.setAttribute('data-vurgu', '');
        if (ilk && !azHareket()) {
          p.style.transformBox = 'fill-box'; p.style.transformOrigin = '50% 100%'; p.style.transform = 'scaleY(0)';
          p.style.transition = 'transform 760ms cubic-bezier(.2,.8,.2,1) ' + (i * 45) + 'ms';
        }
        s.appendChild(p); sutunlar.push(p);
        var kisa = bant < 58 ? (d.kisa || d.etiket) : d.etiket;
        // Banda sığmayan etiket kısaltılır; tam ad balonda ve tabloda durur
        var sigan = Math.max(2, Math.floor((bant - 4) / 6.4));
        if (kisa.length > sigan) kisa = kisa.slice(0, Math.max(1, sigan - 1)) + '…';
        s.appendChild(svg('text', { 'class': 'pt-g-eksen', x: sol + bant * (i + 0.5), y: Y - 8, 'text-anchor': 'middle' }, kisa));
        if (i === vurgu) {
          // Vurgulu çubuğun üstünde değer etiketi (dolgulu hap)
          var yazi = PT.bicim(d.deger, od) + (ayar.birim ? ' ' + ayar.birim : ''), eg = yazi.length * 7.2 + 20;
          var ex = sinirla(sol + bant * (i + 0.5) - eg / 2, sol, G - sag - eg), ey = Math.max(2, y - 30);
          s.appendChild(svg('rect', { 'class': 'pt-g-cip', x: ex, y: ey, width: eg, height: 22, rx: 11 }));
          s.appendChild(svg('text', { 'class': 'pt-g-cip-yazi', x: ex + eg / 2, y: ey + 15.5, 'text-anchor': 'middle' }, yazi));
        }
        var alan = svg('rect', { 'class': 'pt-g-vur', 'data-sira': i, x: sol + bant * i, y: ust, width: bant, height: py + alt, fill: 'transparent' });
        alan.addEventListener('pointerenter', function () { isaretle(i, true); });
        alan.addEventListener('pointerleave', function () { isaretle(-1); });
        s.appendChild(alan);
      });
      var eski = kutu.querySelector(':scope > svg'); if (eski) eski.remove();
      kutu.insertBefore(s, kutu.firstChild);
      kutu._ptSutun = { sutunlar: sutunlar, veri: veri, od: od };
      kutu.setAttribute('aria-label', (ayar.baslik || 'Sütun grafiği') + '. Ok tuşlarıyla sütunlar arasında gezin.');
      gizliTablo(kutu, ayar.baslik, [ayar.sutunAdi || 'Kalem', (ayar.degerAdi || 'Değer') + (ayar.birim ? ' (' + ayar.birim + ')' : '')],
        veri.map(function (d) { return [d.etiket, PT.bicim(d.deger, od)]; }));
      if (ilk && !azHareket()) root.requestAnimationFrame(function () { root.requestAnimationFrame(function () { sutunlar.forEach(function (p) { p.style.transform = 'scaleY(1)'; }); }); });
      ilk = false;
    }
    function isaretle(i, fare) {
      var d = kutu._ptSutun; if (!d) return;
      etkin = i;
      d.sutunlar.forEach(function (p, k) { if (k === i) p.setAttribute('data-etkin', ''); else p.removeAttribute('data-etkin'); });
      if (i < 0 || !d.veri[i]) { PT.balon.gizle(); return; }
      var r = d.sutunlar[i].getBoundingClientRect();
      PT.balon.goster(r.left + r.width / 2, r.top, [{ deger: PT.bicim(d.veri[i].deger, d.od) + (ayar.birim ? ' ' + ayar.birim : ''), ad: d.veri[i].etiket }]);
    }
    kutu.addEventListener('keydown', function (o) {
      var n = (ayar.veri || []).length; if (!n) return;
      if (o.key === 'ArrowRight' || o.key === 'ArrowLeft') { o.preventDefault(); isaretle(((etkin < 0 ? (o.key === 'ArrowRight' ? -1 : 0) : etkin) + (o.key === 'ArrowRight' ? 1 : -1) + n) % n); }
      else if (o.key === 'Escape') isaretle(-1);
    });
    kutu.addEventListener('blur', function () { isaretle(-1); });
    ciz(); izle(kutu, ciz);
    return {
      guncelle: function (yeni) { for (var k in yeni) ayar[k] = yeni[k]; ciz(); },
      tablo: function (ac) { tabloGorunumu(kutu, ac); }
    };
  };

  /**
   * Çizgi grafiği — bir ya da birkaç eğri; imleç en yakın x'e oturur.
   * ayar: { seriler:[{ad, renk?, noktalar:[[x,y]...], alan?}], xBirim, yBirim, xOndalik, yOndalik,
   *         isaret:{x, y, etiket, yon:'sol'|'sag'}, yukseklik, baslik, xAdi }
   */
  PT.grafik.cizgi = function (kutu, ayar) {
    var etkin = -1, olcek = null;
    kutu.classList.add('pt-grafik');
    kutu.tabIndex = 0;
    kutu.setAttribute('role', 'group');
    var RENK = ['var(--pt-vurgu)', 'var(--pt-seri-2)', 'var(--pt-seri-3)', 'var(--pt-seri-4)', 'var(--pt-seri-5)'];

    function ciz() {
      var seriler = ayar.seriler || [];
      var G = Math.max(240, kutu.clientWidth || 480), Y = ayar.yukseklik || 240;
      var hepsi = []; seriler.forEach(function (s) { hepsi = hepsi.concat(s.noktalar); });
      if (ayar.isaret) hepsi.push([ayar.isaret.x, ayar.isaret.y]);
      if (!hepsi.length) return;
      var xEnAz = Math.min.apply(null, hepsi.map(function (p) { return p[0]; }));
      var xEnCok = Math.max.apply(null, hepsi.map(function (p) { return p[0]; }));
      var yEnCok = Math.max.apply(null, hepsi.map(function (p) { return p[1]; }));
      var yAdim = PT.adim(yEnCok || 1, 4), yTavan = Math.max(yAdim, Math.ceil(yEnCok / yAdim - 1e-9) * yAdim);
      var yOd = adimOndalik(yAdim);
      var ust = 16, alt = 30, sag = 14, sol = 14 + PT.bicim(yTavan, yOd).length * 7;
      var pg = G - sol - sag, py = Y - ust - alt;
      var X = function (x) { return sol + (xEnCok === xEnAz ? 0.5 : (x - xEnAz) / (xEnCok - xEnAz)) * pg; };
      var Yk = function (y) { return ust + py - (y / yTavan) * py; };
      olcek = { X: X, Yk: Yk, sol: sol, pg: pg, ust: ust, py: py };
      var s = svg('svg', { viewBox: '0 0 ' + G + ' ' + Y, width: G, height: Y, 'aria-hidden': 'true' });
      for (var v = 0; v <= yTavan + 1e-9; v += yAdim) {
        var yy = Math.round(Yk(v)) + 0.5;
        s.appendChild(svg('line', { 'class': 'pt-g-iz', x1: sol, x2: G - sag, y1: yy, y2: yy }));
        s.appendChild(svg('text', { 'class': 'pt-g-eksen', x: sol - 8, y: yy + 4, 'text-anchor': 'end' }, PT.bicim(v, yOd)));
      }
      var xAdim = PT.adim(xEnCok - xEnAz || 1, G < 420 ? 3 : 5), xOd = adimOndalik(xAdim);
      for (var xv = Math.ceil(xEnAz / xAdim - 1e-9) * xAdim; xv <= xEnCok + 1e-9; xv += xAdim) {
        s.appendChild(svg('text', { 'class': 'pt-g-eksen', x: X(xv), y: Y - 9, 'text-anchor': 'middle' }, PT.bicim(xv, xOd)));
      }
      seriler.forEach(function (sr, i) {
        var renk = sr.renk || RENK[i % RENK.length];
        var yol = sr.noktalar.map(function (p, k) { return (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Yk(p[1]).toFixed(1); }).join('');
        if (sr.alan && sr.noktalar.length > 1) {
          var a = svg('path', { 'class': 'pt-g-alan', d: yol + 'L' + X(sr.noktalar[sr.noktalar.length - 1][0]).toFixed(1) + ',' + Yk(0) + 'L' + X(sr.noktalar[0][0]).toFixed(1) + ',' + Yk(0) + 'Z' });
          a.style.fill = gecis(s, [[0, renk, 0.38], [1, renk, 0]]); s.appendChild(a);
        }
        var c = svg('path', { 'class': 'pt-g-cizgi', d: yol }); c.style.stroke = renk; s.appendChild(c);
        if (seriler.length === 1) c.setAttribute('data-isima', '');
      });
      var nisan = svg('line', { 'class': 'pt-g-nisan', y1: ust, y2: ust + py, visibility: 'hidden' }); s.appendChild(nisan);
      var noktalar = seriler.map(function (sr, i) {
        var d = svg('circle', { 'class': 'pt-g-nokta', r: 4.5, visibility: 'hidden' }); d.style.fill = sr.renk || RENK[i % RENK.length]; s.appendChild(d); return d;
      });
      if (ayar.isaret) {
        var ix = X(ayar.isaret.x), iy = Yk(ayar.isaret.y);
        var halka = svg('circle', { 'class': 'pt-g-nokta', cx: ix, cy: iy, r: 5.5 }); halka.style.fill = 'var(--pt-murekkep)'; s.appendChild(halka);
        if (ayar.isaret.etiket) {
          var saga = ayar.isaret.yon ? ayar.isaret.yon === 'sag' : ix < sol + pg * 0.62;
          s.appendChild(svg('text', { 'class': 'pt-g-etiket', x: ix + (saga ? 11 : -11), y: iy - 9, 'text-anchor': saga ? 'start' : 'end' }, ayar.isaret.etiket));
        }
      }
      var yuzey = svg('rect', { x: sol, y: ust, width: pg, height: py, fill: 'transparent' });
      yuzey.addEventListener('pointermove', function (o) {
        var r = yuzey.getBoundingClientRect();
        var oran = sinirla((o.clientX - r.left) / r.width, 0, 1);
        var xs = seriler[0].noktalar, hedef = xEnAz + oran * (xEnCok - xEnAz), en = 0;
        xs.forEach(function (p, k) { if (Math.abs(p[0] - hedef) < Math.abs(xs[en][0] - hedef)) en = k; });
        isaretle(en);
      });
      yuzey.addEventListener('pointerleave', function () { isaretle(-1); });
      s.appendChild(yuzey);
      var eski = kutu.querySelector(':scope > svg'); if (eski) eski.remove();
      kutu.insertBefore(s, kutu.firstChild);
      kutu._ptCizgi = { nisan: nisan, noktalar: noktalar, svg: s };

      var eskiA = kutu.querySelector(':scope > .pt-aciklama'); if (eskiA) eskiA.remove();
      if (seriler.length > 1) {
        var ul = el('ul', { 'class': 'pt-aciklama' });
        seriler.forEach(function (sr, i) {
          var li = el('li'); var c = el('span', { 'class': 'pt-aciklama-cizgi' }); c.style.background = sr.renk || RENK[i % RENK.length];
          li.appendChild(c); li.appendChild(el('span', null, sr.ad)); ul.appendChild(li);
        });
        kutu.appendChild(ul);
      }
      kutu.setAttribute('aria-label', (ayar.baslik || 'Çizgi grafiği') + '. Ok tuşlarıyla noktalar arasında gezin.');
      var xs0 = seriler[0].noktalar;
      gizliTablo(kutu, ayar.baslik,
        [(ayar.xAdi || 'x') + (ayar.xBirim ? ' (' + ayar.xBirim + ')' : '')].concat(seriler.map(function (sr) { return sr.ad + (ayar.yBirim ? ' (' + ayar.yBirim + ')' : ''); })),
        xs0.map(function (p, k) { return [PT.bicim(p[0], ayar.xOndalik || 0)].concat(seriler.map(function (sr) { return sr.noktalar[k] ? PT.bicim(sr.noktalar[k][1], ayar.yOndalik == null ? 1 : ayar.yOndalik) : '—'; })); }));
    }
    function isaretle(k) {
      var d = kutu._ptCizgi, seriler = ayar.seriler || []; if (!d || !olcek) return;
      etkin = k;
      if (k < 0 || !seriler[0] || !seriler[0].noktalar[k]) {
        d.nisan.setAttribute('visibility', 'hidden'); d.noktalar.forEach(function (n) { n.setAttribute('visibility', 'hidden'); });
        PT.balon.gizle(); return;
      }
      var x = seriler[0].noktalar[k][0], px = olcek.X(x), enUst = 1e9;
      d.nisan.setAttribute('x1', Math.round(px) + 0.5); d.nisan.setAttribute('x2', Math.round(px) + 0.5); d.nisan.setAttribute('visibility', 'visible');
      var satirlar = seriler.map(function (sr, i) {
        var p = sr.noktalar[k]; if (!p) return null;
        var yk = olcek.Yk(p[1]); enUst = Math.min(enUst, yk);
        d.noktalar[i].setAttribute('cx', px); d.noktalar[i].setAttribute('cy', yk); d.noktalar[i].setAttribute('visibility', 'visible');
        return { deger: PT.bicim(p[1], ayar.yOndalik == null ? 1 : ayar.yOndalik) + (ayar.yBirim ? ' ' + ayar.yBirim : ''), ad: seriler.length > 1 ? sr.ad : null, renk: seriler.length > 1 ? (sr.renk || RENK[i % RENK.length]) : null };
      }).filter(Boolean);
      var r = d.svg.getBoundingClientRect(), kat = r.width / (d.svg.viewBox.baseVal.width || r.width);
      PT.balon.goster(r.left + px * kat, r.top + enUst * kat, satirlar, PT.bicim(x, ayar.xOndalik || 0) + (ayar.xBirim ? ' ' + ayar.xBirim : ''));
    }
    kutu.addEventListener('keydown', function (o) {
      var n = ayar.seriler && ayar.seriler[0] ? ayar.seriler[0].noktalar.length : 0; if (!n) return;
      if (o.key === 'ArrowRight' || o.key === 'ArrowLeft') { o.preventDefault(); isaretle(sinirla((etkin < 0 ? (o.key === 'ArrowRight' ? -1 : n) : etkin) + (o.key === 'ArrowRight' ? 1 : -1), 0, n - 1)); }
      else if (o.key === 'Escape') isaretle(-1);
    });
    kutu.addEventListener('blur', function () { isaretle(-1); });
    ciz(); izle(kutu, ciz);
    return {
      guncelle: function (yeni) { for (var k in yeni) ayar[k] = yeni[k]; etkin = -1; ciz(); },
      tablo: function (ac) { tabloGorunumu(kutu, ac); }
    };
  };

  /** Minik grafik — ölçü karosunda eğilimi gösterir (eksen ve ipucu yok). ayar: { veri:[sayı], yukseklik, alan, tur:'cubuk' } */
  PT.grafik.minik = function (kutu, ayar) {
    kutu.classList.add('pt-grafik');
    function ciz() {
      var v = ayar.veri || []; if (v.length < 2) return;
      var G = Math.max(80, kutu.clientWidth || 160), Y = ayar.yukseklik || 44, b = 5;
      var az = Math.min.apply(null, v), cok = Math.max.apply(null, v), ar = cok - az || 1;
      var X = function (i) { return b + (i / (v.length - 1)) * (G - 2 * b); };
      var Yk = function (d) { return Y - b - ((d - az) / ar) * (Y - 2 * b); };
      var yol = v.map(function (d, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Yk(d).toFixed(1); }).join('');
      var s = svg('svg', { viewBox: '0 0 ' + G + ' ' + Y, width: G, height: Y, role: 'img', 'aria-label': ayar.baslik || 'Eğilim' });
      if (ayar.tur === 'cubuk') {
        // Çubuk türü: her değer ince bir çizgi ve tepesinde nokta; en büyüğü vurgulu
        var enB = v.indexOf(cok);
        v.forEach(function (d, i) {
          var yk = Y - b - (d / (cok || 1)) * (Y - 2 * b - 2), vur = i === enB;
          var l = svg('line', { x1: X(i), x2: X(i), y1: Y - 2, y2: yk, 'stroke-width': 2, 'stroke-linecap': 'round' });
          l.style.stroke = vur ? 'var(--pt-vurgu)' : 'var(--pt-grafik-notr)'; l.style.opacity = vur ? 1 : 0.55; s.appendChild(l);
          var n = svg('circle', { cx: X(i), cy: yk, r: vur ? 4 : 3 }); n.style.fill = vur ? 'var(--pt-vurgu)' : 'var(--pt-grafik-notr)';
          if (vur) n.setAttribute('class', 'pt-g-isik'); s.appendChild(n);
        });
        kutu.textContent = ''; kutu.appendChild(s); return;
      }
      if (ayar.alan !== false) { var a = svg('path', { 'class': 'pt-g-alan', d: yol + 'L' + X(v.length - 1) + ',' + Y + 'L' + X(0) + ',' + Y + 'Z' }); a.style.fill = gecis(s, [[0, 'var(--pt-vurgu)', 0.40], [1, 'var(--pt-vurgu)', 0]]); s.appendChild(a); }
      var c = svg('path', { 'class': 'pt-g-cizgi', d: yol, 'data-isima': '' }); c.style.stroke = 'var(--pt-vurgu)'; s.appendChild(c);
      var n = svg('circle', { 'class': 'pt-g-nokta', cx: X(v.length - 1), cy: Yk(v[v.length - 1]), r: 4 }); n.style.fill = 'var(--pt-vurgu)'; s.appendChild(n);
      kutu.textContent = ''; kutu.appendChild(s);
    }
    ciz(); izle(kutu, ciz);
    return { guncelle: function (yeni) { for (var k in yeni) ayar[k] = yeni[k]; ciz(); } };
  };

  /**
   * Yay ölçer — tek oran, sınıra karşı (yarım daire).
   * ayar: { deger, enCok, onEk ('%' gibi), birim, ad (ekran okuyucu adı), etiket (sayının altındaki yazı), ondalik, durum:'uyari'|'hata'|null, genislik }
   */
  PT.grafik.yay = function (kutu, ayar) {
    kutu.classList.add('pt-grafik', 'pt-yay');
    var G = ayar.genislik || 176, kal = 12, r = (G - kal) / 2, Y = r + kal / 2 + 2;
    var boy = Math.PI * r;
    var s = svg('svg', { viewBox: '0 0 ' + G + ' ' + Y, width: G, height: Y, 'aria-hidden': 'true' });
    s.style.maxWidth = G + 'px'; s.style.margin = '0 auto';
    var d = 'M' + (kal / 2) + ',' + (Y - 2) + 'A' + r + ',' + r + ' 0 0 1 ' + (G - kal / 2) + ',' + (Y - 2);
    var iz = svg('path', { 'class': 'pt-g-yay-iz', d: d, 'stroke-width': kal });
    var yay = svg('path', { 'class': 'pt-g-yay', d: d, 'stroke-width': kal, 'stroke-dasharray': boy + ' ' + boy, 'stroke-dashoffset': boy });
    s.appendChild(iz); s.appendChild(yay); kutu.appendChild(s);
    var orta = el('div', { 'class': 'pt-yay-orta' });
    var deger = el('div', { 'class': 'pt-deger' }); var on = el('span'); var sayi = el('span'); var birim = el('span', { 'class': 'pt-birim' });
    deger.appendChild(on); deger.appendChild(sayi); deger.appendChild(birim);
    var etiket = el('div', { 'class': 'pt-not' });
    orta.appendChild(deger); orta.appendChild(etiket); kutu.appendChild(orta);
    kutu.setAttribute('role', 'img');
    function uygula(ilk) {
      var oran = sinirla(ayar.deger / (ayar.enCok || 100), 0, 1);
      on.textContent = ayar.onEk || ''; birim.textContent = ayar.birim || ''; etiket.textContent = ayar.etiket || '';
      [iz, yay].forEach(function (p) { if (ayar.durum) p.setAttribute('data-durum', ayar.durum); else p.removeAttribute('data-durum'); });
      PT.say(sayi, ayar.deger, { ondalik: ayar.ondalik || 0 });
      kutu.setAttribute('aria-label', (ayar.ad || ayar.etiket ? (ayar.ad || ayar.etiket) + ': ' : '') + (ayar.onEk || '') + PT.bicim(ayar.deger, ayar.ondalik || 0) + (ayar.birim ? ' ' + ayar.birim : ''));
      var hedef = String(boy * (1 - oran));
      if (ilk && !azHareket()) root.requestAnimationFrame(function () { root.requestAnimationFrame(function () { yay.setAttribute('stroke-dashoffset', hedef); }); });
      else yay.setAttribute('stroke-dashoffset', hedef);
    }
    uygula(true);
    return { guncelle: function (yeni) { for (var k in yeni) ayar[k] = yeni[k]; uygula(false); } };
  };

  /**
   * Pay çubuğu — bir bütünün en çok 6 parçası; pay (%) sığarsa parçanın üstüne yazılır.
   * ayar: { parcalar:[{ad, deger}], birim, ondalik, ince, baslik }
   */
  PT.grafik.pay = function (kutu, ayar) {
    kutu.classList.add('pt-grafik');
    function ciz() {
      var p = (ayar.parcalar || []).filter(function (x) { return x.deger > 0; });
      var toplam = p.reduce(function (t, x) { return t + x.deger; }, 0) || 1;
      kutu.textContent = '';
      var cubuk = el('div', ayar.ince ? { 'class': 'pt-pay pt-pay-ince', 'aria-hidden': 'true' } : { 'class': 'pt-pay', role: 'group', 'aria-label': ayar.baslik || 'Dağılım' });
      var aciklama = el('ul', { 'class': 'pt-aciklama pt-ust-bosluk' });
      p.forEach(function (x, i) {
        var yuzde = Math.round((x.deger / toplam) * 100);
        var metin = x.ad + ': ' + PT.bicim(x.deger, ayar.ondalik || 0) + (ayar.birim ? ' ' + ayar.birim : '') + ' (%' + yuzde + ')';
        // İnce çubuk etkileşimsizdir: rakamları açıklama satırı taşır
        var parca = el('div', ayar.ince ? { 'class': 'pt-pay-parca', 'data-seri': i + 1 } : { 'class': 'pt-pay-parca', 'data-seri': i + 1, tabindex: 0, role: 'img', 'aria-label': metin });
        parca.style.flex = x.deger + ' 1 0'; parca.style.background = 'var(--pt-seri-' + ((i % 5) + 1) + ')';
        if (!ayar.ince) parca.appendChild(el('span', null, '%' + yuzde));
        var goster = function () { var r = parca.getBoundingClientRect(); PT.balon.goster(r.left + r.width / 2, r.top, [{ deger: PT.bicim(x.deger, ayar.ondalik || 0) + (ayar.birim ? ' ' + ayar.birim : ''), ad: x.ad + ' (%' + yuzde + ')' }]); };
        if (!ayar.ince) {
          parca.addEventListener('pointerenter', goster); parca.addEventListener('focus', goster);
          parca.addEventListener('pointerleave', PT.balon.gizle); parca.addEventListener('blur', PT.balon.gizle);
        }
        cubuk.appendChild(parca);
        var li = el('li'); var renk = el('span', { 'class': 'pt-aciklama-renk' }); renk.style.background = 'var(--pt-seri-' + ((i % 5) + 1) + ')';
        li.appendChild(renk);
        // İnce çubukta yazı yoktur; rakamı açıklama taşır
        li.appendChild(el('span', null, ayar.ince ? x.ad + ' ' + PT.bicim(x.deger, ayar.ondalik || 0) + (ayar.birim ? ' ' + ayar.birim : '') : x.ad));
        aciklama.appendChild(li);
      });
      kutu.appendChild(cubuk); kutu.appendChild(aciklama);
      // Sığmayan pay yazısı kırpılmaz, kaldırılır (değer balonda ve tabloda durur)
      [].forEach.call(cubuk.children, function (parca) { var y = parca.firstChild; if (y && y.offsetWidth + 14 > parca.clientWidth) parca.textContent = ''; });
      gizliTablo(kutu, ayar.baslik, ['Parça', 'Değer' + (ayar.birim ? ' (' + ayar.birim + ')' : ''), 'Pay'],
        p.map(function (x) { return [x.ad, PT.bicim(x.deger, ayar.ondalik || 0), '%' + Math.round((x.deger / toplam) * 100)]; }));
    }
    ciz(); izle(kutu, ciz);
    return { guncelle: function (yeni) { for (var k in yeni) ayar[k] = yeni[k]; ciz(); } };
  };

  /**
   * Halka — bir bütünün en çok 4 parçası; her parça kendi halkasında, payı kadar yay çizer.
   * ayar: { parcalar:[{ad, deger}], birim, ondalik, orta:{deger, etiket}, baslik, boyut }
   */
  PT.grafik.halka = function (kutu, ayar) {
    var ilk = true;
    kutu.classList.add('pt-grafik', 'pt-halka');
    function ciz() {
      var p = (ayar.parcalar || []).filter(function (x) { return x.deger > 0; }).slice(0, 4);
      var toplam = p.reduce(function (t, x) { return t + x.deger; }, 0) || 1;
      var B = ayar.boyut || 164, kal = 9, bos = 5, od = ayar.ondalik || 0;
      kutu.textContent = '';
      var sar = el('div', { 'class': 'pt-halka-cizim' }); sar.style.width = B + 'px'; sar.style.height = B + 'px';
      var s = svg('svg', { viewBox: '0 0 ' + B + ' ' + B, width: B, height: B, 'aria-hidden': 'true' });
      var liste = el('ul', { 'class': 'pt-halka-liste' }), yaylar = [];
      p.forEach(function (x, i) {
        var r = B / 2 - kal / 2 - i * (kal + bos), cevre = 2 * Math.PI * r, pay = x.deger / toplam;
        var koyuluk = [1, 0.72, 0.48, 0.30][i];
        s.appendChild(svg('circle', { 'class': 'pt-g-yay-iz', cx: B / 2, cy: B / 2, r: r, 'stroke-width': kal }));
        var y = svg('circle', { 'class': 'pt-g-halka', cx: B / 2, cy: B / 2, r: r, 'stroke-width': kal, 'stroke-dasharray': cevre + ' ' + cevre,
          'stroke-dashoffset': ilk && !azHareket() ? cevre : cevre * (1 - pay), transform: 'rotate(-90 ' + B / 2 + ' ' + B / 2 + ')' });
        y.style.strokeOpacity = koyuluk; if (i === 0) y.setAttribute('data-isima', '');
        s.appendChild(y); yaylar.push([y, cevre * (1 - pay)]);
        var li = el('li'); var nokta = el('span', { 'class': 'pt-halka-nokta' }); nokta.style.opacity = koyuluk;
        var ad = el('span', { 'class': 'pt-halka-ad' }, x.ad);
        var deger = el('span', { 'class': 'pt-halka-pay' }, '%' + Math.round(pay * 100));
        li.appendChild(nokta); li.appendChild(ad); li.appendChild(deger);
        li.setAttribute('title', PT.bicim(x.deger, od) + (ayar.birim ? ' ' + ayar.birim : ''));
        liste.appendChild(li);
      });
      sar.appendChild(s);
      if (ayar.orta) {
        var orta = el('div', { 'class': 'pt-halka-orta' });
        orta.appendChild(el('div', { 'class': 'pt-halka-deger' }, typeof ayar.orta.deger === 'number' ? PT.bicim(ayar.orta.deger, od) : ayar.orta.deger));
        if (ayar.orta.etiket) orta.appendChild(el('div', { 'class': 'pt-not' }, ayar.orta.etiket));
        sar.appendChild(orta);
      }
      kutu.appendChild(sar); kutu.appendChild(liste);
      gizliTablo(kutu, ayar.baslik, ['Parça', 'Değer' + (ayar.birim ? ' (' + ayar.birim + ')' : ''), 'Pay'],
        p.map(function (x) { return [x.ad, PT.bicim(x.deger, od), '%' + Math.round((x.deger / toplam) * 100)]; }));
      if (ilk && !azHareket()) root.requestAnimationFrame(function () { root.requestAnimationFrame(function () { yaylar.forEach(function (c) { c[0].setAttribute('stroke-dashoffset', c[1]); }); }); });
      ilk = false;
    }
    ciz();
    return { guncelle: function (yeni) { for (var k in yeni) ayar[k] = yeni[k]; ciz(); } };
  };

  PT._arac = { el: el, svg: svg, sinirla: sinirla, azHareket: azHareket };
  if (typeof module !== 'undefined' && module.exports) module.exports = PT;
  root.PT = PT;
})(typeof window !== 'undefined' ? window : globalThis);

/* Point Tema — sıvı cam (mercek)
 * Zemin görselini WebGL ile çizer ve .pt-mercek öğelerinin arkasında camı taklit eder:
 *  - kenara yakın yerde arkadaki görüntüyü büker (kırılma), kenarda renklere ayırır (saçak),
 *  - içeride hafif bulanıklaştırır ve karartır, üst-sol kenarda ışık çizgisi verir.
 * CSS backdrop-filter bunları yapamaz (Safari'de SVG süzgeci de çalışmaz); WebGL her tarayıcıda çalışır.
 * WebGL yoksa ya da "saydamlığı azalt" açıksa hiçbir şey yapmaz: .pt-mercek öğeleri CSS camında kalır.
 * Kural: .pt-mercek yalnızca zeminin hemen üstünde duran öğeye (ya da başka bir .pt-mercek'in içine) verilir.
 * Arkasından başka bir sayfa öğesi geçen yere verilirse o öğe camın ardında bulanıksız görünür. */
(function (root) {
  'use strict';
  var PT = root.PT; if (!PT || !root.document) return;
  var doc = root.document, EN_COK = 24;   // üst sınır; kur() cihaza göre düşürebilir

  var VS = 'attribute vec2 a;uniform vec2 uRes;varying vec2 p;' +
    'void main(){p=vec2((a.x*0.5+0.5)*uRes.x,(0.5-a.y*0.5)*uRes.y);gl_Position=vec4(a,0.0,1.0);}';
  /* n: aynı anda çizilebilen mercek sayısı. Her mercek 5 uniform vektörü kullanır; n, cihazın
     MAX_FRAGMENT_UNIFORM_VECTORS sınırına göre seçilir (WebGL1 en az 16 garanti eder, telefonlarda 64 ve üstü). */
  function FS(n) { return [
    'precision highp float;',
    'varying vec2 p;',
    'uniform sampler2D uImg; uniform sampler2D uBlur;',
    'uniform vec4 uFit; uniform int uN; uniform float uDpr; uniform vec2 uIsik; uniform float uSacak; uniform vec3 uKaz; uniform vec3 uKal;',
    'uniform vec4 uR[' + n + ']; uniform vec4 uK[' + n + ']; uniform vec4 uC[' + n + ']; uniform vec4 uL[' + n + ']; uniform vec4 uT[' + n + '];',
    'vec2 uv(vec2 q){ return q*uFit.xy+uFit.zw; }',
    'vec3 ayar(vec3 c){ float L=dot(c,vec3(0.2126,0.7152,0.0722)); return c*uKaz+uKal*(1.0-L); }',
    'float sd(vec2 q, vec2 b, float r){ vec2 d=abs(q)-b+vec2(r); return length(max(d,0.0))+min(max(d.x,d.y),0.0)-r; }',
    'void main(){',
    '  vec2 off=vec2(0.0); vec3 m=vec3(1.0); vec3 ek=vec3(0.0); float kir=0.0; float bl=0.0; vec3 isik=vec3(0.0); float ic=0.0;',
    '  for(int i=0;i<' + n + ';i++){',
    '    if(i>=uN) break;',
    '    vec4 R=uR[i]; vec4 K=uK[i]; vec4 C=uC[i]; vec4 L=uL[i]; vec4 T=uT[i];',
    '    if(p.x<L.x||p.y<L.y||p.x>L.z||p.y>L.w) continue;',
    '    vec2 b=R.zw*0.5; vec2 q=p-(R.xy+b); float r=min(K.x,min(b.x,b.y)); float d=sd(q,b,r);',
    '    if(d>=0.0) continue;',
    '    ic=1.0;',
    '    float h=1.0; vec2 g=vec2(sd(q+vec2(h,0.0),b,r)-sd(q-vec2(h,0.0),b,r), sd(q+vec2(0.0,h),b,r)-sd(q-vec2(0.0,h),b,r));',
    '    vec2 n=g/max(length(g),1e-4);',
    '    float t=clamp(1.0+d/K.y,0.0,1.0); float k=t*t;',
    '    off += -n*k*K.z - vec2(0.0,q.y)*K.w;',
    '    kir=max(kir,k*T.w); bl=max(bl,C.w);',
    '    vec3 mi=vec3(C.x*(1.0-C.y)); vec3 ai=T.rgb*C.y+vec3(C.z);',
    '    ek=ek*mi+ai; m=m*mi;',
    '    float yon=max(dot(n,uIsik),0.0);',
    '    float kenar=1.0-smoothstep(0.0,1.4*uDpr,-d);',
    '    float ters=max(dot(n,-uIsik),0.0);',
    '    isik += vec3(0.62)*kenar*(0.25+0.75*yon) + vec3(0.16)*kenar*ters + vec3(0.20)*pow(yon,3.0)*t*t*t;',
    '  }',
    '  vec3 c;',
    '  if(ic<0.5){ c=ayar(texture2D(uImg,uv(p)).rgb); }',
    '  else {',
    '    vec2 s=p+off; vec2 y=off/max(length(off),1e-4); float ca=kir*uSacak*uDpr;',
    '    vec3 net=vec3(texture2D(uImg,uv(s+y*ca)).r, texture2D(uImg,uv(s)).g, texture2D(uImg,uv(s-y*ca)).b);',
    '    vec3 yum=vec3(texture2D(uBlur,uv(s+y*ca)).r, texture2D(uBlur,uv(s)).g, texture2D(uBlur,uv(s-y*ca)).b);',
    '    c=ayar(mix(net,yum,bl))*m+ek+isik;',
    '  }',
    '  gl_FragColor=vec4(c,1.0);',
    '}'
  ].join('\n'); }

  /* Cam ayarları: [parlaklık, ton saydamlığı, açma, bulanıklık karışımı] ve [kenar bandı px, kırılma px, gövde büyütmesi].
     Dış cam zeminin üstünde durur; iç cam (başka bir merceğin içindeki) yalnızca kendi kenarını büker ve biraz açar.
     Öğe kendi tonunu ve büyütmesini CSS ile seçebilir: --pt-mercek-ton: koyu | acik | berrak; --pt-mercek-buyut: 0…0,6.
     Kenar bandı küçük öğede kısalır (kısa kenarın %28'i), kırılma da aynı oranda: dar hücre aşırı bükülmez. */
  var AYAR = {
    koyu: { ton: [10 / 255, 17 / 255, 26 / 255], dis: [0.66, 0.18, 0.0, 0.55], ic: [1.0, 0.0, 0.045, 0.55], bant: [26, 20, 0.035], icBant: [16, 11, 0.0] },
    acik: { ton: [1, 1, 1], dis: [1.04, 0.40, 0.0, 0.55], ic: [1.0, 0.0, 0.06, 0.55], bant: [26, 20, 0.035], icBant: [16, 11, 0.0] },
    // Berrak: neredeyse renksiz cam; yalnızca kenar kırılması ve ışık (sahnedeki hücreler, yuvarlak düğmeler)
    berrak: { ton: [1, 1, 1], dis: [0.97, 0.06, 0.0, 0.0], ic: [1.0, 0.0, 0.03, 0.0], bant: [22, 16, 0.0], icBant: [14, 10, 0.0] }
  };

  var M = PT.mercek = {
    etkin: false, _gl: null, _kaynak: null, _istek: 0, _sakin: 0, _son: '', _kirli: true, _kirpCache: null,
    /** Zemin kutusuna WebGL tuvalini koyar. Başarısızsa false döner (CSS camı kalır). */
    kur: function (kutu) {
      if (M._gl) return true;
      if (root.matchMedia && root.matchMedia('(prefers-reduced-transparency: reduce)').matches) return false;
      var tuval = doc.createElement('canvas'); tuval.className = 'pt-gl'; tuval.setAttribute('aria-hidden', 'true');
      var gl = null;
      try { gl = tuval.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false }) || tuval.getContext('experimental-webgl'); } catch (e) { gl = null; }
      if (!gl) return false;
      function golgelendirici(tur, kaynak) {
        var s = gl.createShader(tur); gl.shaderSource(s, kaynak); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { if (root.console) root.console.warn('Point Tema mercek:', gl.getShaderInfoLog(s)); return null; }
        return s;
      }
      // Her mercek 5 vektör; 8 vektör genel uniform'lara ve sürücü payına ayrılır
      var vektor = gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) || 16;
      EN_COK = Math.max(1, Math.min(24, Math.floor((vektor - 8) / 5)));
      var vs = golgelendirici(gl.VERTEX_SHADER, VS), fs = golgelendirici(gl.FRAGMENT_SHADER, FS(EN_COK));
      if (!vs || !fs) return false;
      var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
      gl.useProgram(pr);
      var tampon = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      var U = {}; ['uRes', 'uImg', 'uBlur', 'uFit', 'uN', 'uDpr', 'uIsik', 'uSacak', 'uKaz', 'uKal', 'uR', 'uK', 'uC', 'uL', 'uT'].forEach(function (ad) { U[ad] = gl.getUniformLocation(pr, ad); });
      function doku() { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
      M._gl = gl; M._U = U; M.enCok = EN_COK; M._tex = doku(); M._blur = doku(); M._tuval = tuval; M._kutu = kutu;
      gl.uniform1i(U.uImg, 0); gl.uniform1i(U.uBlur, 1);
      var isik = [-0.38, -0.925]; gl.uniform2f(U.uIsik, isik[0], isik[1]);
      kutu.appendChild(tuval);
      tuval.addEventListener('webglcontextlost', function (o) { o.preventDefault(); M.birak(); });
      M._olaylar();
      return true;
    },
    /** Zemin görselini (img ya da canvas) dokuya yükler. */
    kaynak: function (kaynak) {
      if (!M._gl || !kaynak) return;
      var gl = M._gl, w = kaynak.naturalWidth || kaynak.width, h = kaynak.naturalHeight || kaynak.height;
      if (!w || !h) return;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, M._tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, kaynak);
      // Bulanık eşi: yarıya yarıya küçültülür (her adım ikili ortalama), en kısa kenar ~380 px'e inince durur
      var k = kaynak, kw = w, kh = h;
      while (Math.min(kw, kh) > 760) {
        var t = doc.createElement('canvas'); t.width = Math.max(1, Math.round(kw / 2)); t.height = Math.max(1, Math.round(kh / 2));
        var c = t.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(k, 0, 0, t.width, t.height);
        k = t; kw = t.width; kh = t.height;
      }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, M._blur);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, k);
      M._kaynak = { w: w, h: h };
      M.etkin = true; doc.documentElement.setAttribute('data-pt-mercek', '');
      M._kutu.setAttribute('data-gl', '');
      M._kirli = true; M.uyandir();
    },
    birak: function () {
      M.etkin = false; doc.documentElement.removeAttribute('data-pt-mercek');
      [].forEach.call(doc.querySelectorAll('[data-pt-gl]'), function (el) { el.removeAttribute('data-pt-gl'); });
      if (M._kutu) M._kutu.removeAttribute('data-gl');
      if (M._tuval && M._tuval.parentNode) M._tuval.parentNode.removeChild(M._tuval);
      M._gl = null;
    },
    uyandir: function () {
      M._sakin = 0;
      if (!M._istek && M._gl) M._istek = root.requestAnimationFrame(M._kare);
    },
    _olaylar: function () {
      var u = M.uyandir, sec = { passive: true, capture: true };
      ['scroll', 'touchmove', 'pointerdown', 'pointerup', 'keydown', 'transitionrun', 'transitionend', 'animationstart', 'animationend'].forEach(function (o) { doc.addEventListener(o, u, sec); });
      ['pt:tema', 'pt:cam', 'pt:zemin'].forEach(function (o) { doc.addEventListener(o, function () { M._kirli = true; M._kirpCache = null; u(); }); });
      root.addEventListener('resize', function () { M._kirpCache = null; u(); });
      if (root.MutationObserver) new root.MutationObserver(function () { M._kirpCache = null; u(); }).observe(doc.body || doc.documentElement, { subtree: true, childList: true, attributes: true });
    },
    /* Taşan içeriği kesen atalar: mercek bunların dışına taşmaz */
    _kirpicilar: function (el) {
      if (!M._kirpCache) M._kirpCache = new root.WeakMap();
      var c = M._kirpCache.get(el); if (c) return c;
      c = []; var a = el.parentElement;
      while (a && a !== doc.body && a !== doc.documentElement) {
        if (M._kutu && a.contains(M._kutu)) { a = a.parentElement; continue; }   // zemini de içine alan kapsayıcı camı kesmez
        var s = root.getComputedStyle(a);
        if (s.overflowX !== 'visible' || s.overflowY !== 'visible') c.push(a);
        a = a.parentElement;
      }
      M._kirpCache.set(el, c); return c;
    },
    _topla: function (W, H, dpr) {
      // Konumlar zemin kutusuna göredir: kutu ekranın başında değilse (gömülü önizleme gibi) kayma olmaz
      var liste = doc.querySelectorAll('.pt-mercek'), aday = [], K = M._kutu ? M._kutu.getBoundingClientRect() : { left: 0, top: 0 };
      for (var i = 0; i < liste.length; i++) {
        var el = liste[i], v = M._olc(el, W, H, dpr, K);
        if (v) aday.push(v); else if (el.hasAttribute('data-pt-gl')) el.removeAttribute('data-pt-gl');
      }
      // Sınırdan fazlaysa büyük öğeler önce; sığmayan öğe CSS camında kalır (data-pt-gl almaz)
      if (aday.length > EN_COK) {
        var sira = aday.slice().sort(function (x, y) { return y.w * y.h - x.w * x.h; }), kalan = sira.slice(EN_COK);
        kalan.forEach(function (v) { if (v.el.hasAttribute('data-pt-gl')) v.el.removeAttribute('data-pt-gl'); });
        aday = aday.filter(function (v) { return kalan.indexOf(v) < 0; });
      }
      aday.forEach(function (v) { if (!v.el.hasAttribute('data-pt-gl')) v.el.setAttribute('data-pt-gl', ''); });
      return aday;
    },
    _olc: function (el, W, H, dpr, K) {
      if (!el.getClientRects().length) return null;
      var b = el.getBoundingClientRect(), ox = K ? K.left : 0, oy = K ? K.top : 0;
      var r = { left: b.left - ox, top: b.top - oy, right: b.right - ox, bottom: b.bottom - oy, width: b.width, height: b.height };
      if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.right < 0 || r.top > H || r.left > W) return null;
      var s = root.getComputedStyle(el);
      if (s.visibility !== 'visible' || parseFloat(s.opacity) < 0.05) return null;
      var x0 = 0, y0 = 0, x1 = W, y1 = H, kp = M._kirpicilar(el);
      for (var j = 0; j < kp.length; j++) { var k = kp[j].getBoundingClientRect(); x0 = Math.max(x0, k.left - ox); y0 = Math.max(y0, k.top - oy); x1 = Math.min(x1, k.right - ox); y1 = Math.min(y1, k.bottom - oy); }
      if (x1 <= x0 || y1 <= y0) return null;
      var ic = !!(el.parentElement && el.parentElement.closest('.pt-mercek'));
      var ton = s.getPropertyValue('--pt-mercek-ton').trim(), buyut = parseFloat(s.getPropertyValue('--pt-mercek-buyut'));
      var yc = parseFloat(s.borderTopLeftRadius) || 0;
      if (/%$/.test(s.borderTopLeftRadius)) yc = Math.min(r.width, r.height) * parseFloat(s.borderTopLeftRadius) / 100;
      return { el: el, x: r.left * dpr, y: r.top * dpr, w: r.width * dpr, h: r.height * dpr, yc: Math.min(yc, r.width / 2, r.height / 2) * dpr, ic: ic,
        ton: AYAR[ton] ? ton : '', buyut: isFinite(buyut) ? Math.max(0, Math.min(0.6, buyut)) : null, kisa: Math.min(r.width, r.height),
        k: [x0 * dpr, y0 * dpr, x1 * dpr, y1 * dpr] };
    },
    _kare: function () {
      M._istek = 0;
      var gl = M._gl; if (!gl || !M._kaynak) return;
      var kutu = M._kutu, W = kutu.clientWidth || root.innerWidth, H = kutu.clientHeight || root.innerHeight;
      var dpr = Math.min(root.devicePixelRatio || 1, 3);
      if (W * H * dpr * dpr > 7.5e6) dpr = Math.sqrt(7.5e6 / (W * H));
      var tw = Math.round(W * dpr), th = Math.round(H * dpr);
      if (M._tuval.width !== tw || M._tuval.height !== th) { M._tuval.width = tw; M._tuval.height = th; M._kirli = true; }
      var veri = M._topla(W, H, dpr);
      var imza = veri.map(function (v) { return [v.x, v.y, v.w, v.h, v.k[1], v.k[3]].map(function (n) { return Math.round(n); }).join(',') + v.ton + v.buyut; }).join(';');
      if (imza !== M._son || M._kirli) { M._ciz(veri, tw, th, dpr); M._son = imza; M._kirli = false; M._sakin = 0; }
      else M._sakin++;
      if (M._sakin < 40) M._istek = root.requestAnimationFrame(M._kare);
    },
    _ciz: function (veri, tw, th, dpr) {
      var gl = M._gl, U = M._U, tema = PT.tema.oku(), A0 = AYAR[tema] || AYAR.koyu;
      gl.viewport(0, 0, tw, th);
      gl.uniform2f(U.uRes, tw, th); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uSacak, 3.2);
      // Zemin renk ayarı (kazanç, gölge kaldırma): CSS'teki --pt-zemin-kazanc / --pt-zemin-kaldir, yoksa nötr
      var st = root.getComputedStyle(M._kutu);
      var oku3 = function (ad, v) { var a = st.getPropertyValue(ad).trim().split(/[\s,]+/).map(parseFloat); return a.length === 3 && a.every(isFinite) ? a : v; };
      var kaz = oku3('--pt-zemin-kazanc', [1, 1, 1]), kal = oku3('--pt-zemin-kaldir', [0, 0, 0]);
      gl.uniform3f(U.uKaz, kaz[0], kaz[1], kaz[2]); gl.uniform3f(U.uKal, kal[0], kal[1], kal[2]);
      M._renk = { kazanc: kaz, kaldir: kal };
      // Görsel ekranı kaplar (cover): kenarlardan eşit kırpılır
      var iw = M._kaynak.w, ih = M._kaynak.h, o = Math.max(tw / iw, th / ih), dw = iw * o, dh = ih * o, ox = (tw - dw) / 2, oy = (th - dh) / 2;
      gl.uniform4f(U.uFit, 1 / dw, 1 / dh, -ox / dw, -oy / dh);
      var n = EN_COK, R = new Float32Array(n * 4), K = new Float32Array(n * 4), C = new Float32Array(n * 4), L = new Float32Array(n * 4), T = new Float32Array(n * 4);
      M._son_ayar = [];
      veri.forEach(function (v, i) {
        var A = AYAR[v.ton] || A0, c = v.ic ? A.ic : A.dis, b = v.ic ? A.icBant : A.bant;
        var bant = Math.min(b[0], 0.28 * v.kisa), kirilma = b[1] * bant / b[0];          // CSS px
        var buyut = v.buyut !== null && !v.ic ? v.buyut : b[2];
        R.set([v.x, v.y, v.w, v.h], i * 4);
        K.set([v.yc, Math.max(1, bant * dpr), kirilma * dpr, buyut], i * 4);
        C.set(c, i * 4);
        L.set(v.k, i * 4);
        T.set([A.ton[0], A.ton[1], A.ton[2], bant / b[0]], i * 4);                      // saçak da bantla küçülür
        M._son_ayar.push({ ton: v.ton || tema, bant: bant, kirilma: kirilma, buyut: buyut });
      });
      gl.uniform1i(U.uN, veri.length);
      gl.uniform4fv(U.uR, R); gl.uniform4fv(U.uK, K); gl.uniform4fv(U.uC, C); gl.uniform4fv(U.uL, L); gl.uniform4fv(U.uT, T);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, M._tex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, M._blur);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      M.cizimSayisi = (M.cizimSayisi || 0) + 1;
    }
  };
})(typeof window !== 'undefined' ? window : this);
