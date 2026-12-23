/* SİTE TEMASI — Point Tema 1.4 (02.12.2026)
   Cenk: «tasarım klasöründeki temayı tamamıyla bizim siteye uygula teması animasyonu vs tamamen uygulamalısın
   sadece parola ile giriş ekranımız değişmesin».
   - Giriş kartı (#giris_sahne + kozmik arka plan) ESKİ görünümünde kalır; tema yalnız .pt taşıyan bölümlerde
     (ana sayfa, açılır pencereler, program menüsü, oturum perdesi) ve yönetim/yasal sayfalarda geçerlidir.
   - Zemin fotoğrafı (tema/point-tema-zemin.js, ~650 KB) giriş ekranında İNMEZ; ana sayfa ilk açıldığında
     yüklenir (CSP script-src 'self' — dış dosya). Yüklenemezse tema buz kristali çizimine düşer.
   - Tema tercihi (koyu/açık) PT.tema tarafından tarayıcıda saklanır; bütün sayfalarda aynıdır.
   - 02.12.2026 (2) Cenk: «siteye giriş yavaşlamış» — ölçüm: tema stilleri <head>'de ilk çizimi ~230 ms geciktiriyordu.
     index.html'de tema stil dosyaları artık BURADAN, sayfa çizildikten sonra eklenir (giriş kartı onları kullanmaz).
   - 02.12.2026 (2) Cenk: «kartlar süzülerek geliyordu ve saydam cam buzlu cam gibi seçenekler vardı» — Saydam/Buzlu cam
     ve Zemin görseli düğmeleri (örnek ekrandaki gibi, düğme geçilecek kipin adını yazar); kartlar zemin hazır olunca süzülür. */
(function () {
  'use strict';
  var SURUM = '20261203e';          // site-tema.css
  var RENK_SURUM = '20261223a';     // site-renk.css — yönetim/yasal sayfalardaki <link> ile aynı damga
  var TEMA_SURUM = '20261203a';     // tema/ dosyaları (03.12.2026: point-tema.css 1.4.1 okunurluk yaması) — yönetim/yasal sayfalarla aynı damga, tek önbellek
  var PT = window.PT;
  if (!PT) return;   // tema dosyası inemediyse site eski görünümüyle çalışmaya devam eder

  try { PT.tema.baslat(); } catch (e) {}
  // Giriş sayfası (index.html) tema stillerini <head>'de taşımaz; burada (gövde sonunda) eklenir → ilk çizim beklemez.
  // Sıra stil.css'ten SONRA (aynı basamak sırası). Yönetim/yasal sayfalar stilleri kendileri bağlar.
  // Stiller gelene kadar tema bölümleri (.pt) GİZLİ: yavaş bağlantıda oturum yanıtı stilden önce dönerse ana sayfa /
  // pencereler bir an biçimsiz görünmesin (kontrolcü bulgusu). Giriş kartı .pt değildir, etkilenmez. En geç 5 sn.
  if (document.getElementById('giris_sahne') && !document.querySelector('link[data-site-tema]')) {
    var bekle = document.createElement('style'); bekle.textContent = '.pt{visibility:hidden!important}';
    document.head.appendChild(bekle);
    var kalan = 3;
    var biri = function () { if (--kalan <= 0 && bekle.parentNode) bekle.parentNode.removeChild(bekle); };
    setTimeout(function () { kalan = 0; biri(); }, 5000);
    [['tema/point-tema.css', TEMA_SURUM], ['site-tema.css', SURUM], ['site-renk.css', RENK_SURUM]].forEach(function (h) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h[0] + '?v=' + h[1]; l.setAttribute('data-site-tema', '');
      l.onload = biri; l.onerror = biri;
      document.head.appendChild(l);
    });
  }
  // Pencerelerdeki simgeler (data-pt-simge) hemen kurulur; pencereler giriş ekranından da açılabilir
  function simgeler(kok) { try { PT.simgeleriKur(kok); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { simgeler(); });
  else simgeler();

  /* ---- RENK TEMASI (23.12.2026) — Cenk: «beğendiğim renklerin kodları … tema seçilebilir olsun» ------------------------
     Paletler Cenk'in «renk paleti» resimlerinden; değişkenler site-renk.css'te. Tercih 'pt-renk' (tarayıcıda, bütün sitede
     ortak); boşsa özgün görünüm. Giriş kartı etkilenmez (.pt değildir). Hazır zemin fotoğrafı tarayıcıda palete çevrilir:
     her noktanın IŞIKLILIĞI korunur, yalnız rengi paletten gelir → temanın yazı okunurluğu kuralları geçerli kalır.
     Kullanıcının kendi fotoğrafına dokunulmaz. */
  var RENKLER = {
    bakir: { ad: 'Bakır', r: ['#211b1a', '#382a28', '#60433d', '#916b60', '#c1a094', '#e8d8ce'] },
    orman: { ad: 'Orman', r: ['#17251f', '#344b3a', '#65745a', '#a6a078', '#d6c99a', '#f1ebdd'] },
    bordo: { ad: 'Bordo', r: ['#1d1015', '#421b29', '#702b40', '#a64c61', '#d28b96', '#f1dde0'] },
    gece: { ad: 'Gece mavisi', r: ['#111522', '#1e263b', '#303d59', '#536684', '#98a9c4', '#dce3ef'] }
  };
  var OZGUN = { ad: 'Kar (özgün)', r: ['#0a1017', '#0f1820', '#2f7db8', '#7fc6f2', '#b4c2ce', '#eaf1f6'] };
  function renkOku() { var k = document.documentElement.getAttribute('data-pt-renk') || ''; return RENKLER.hasOwnProperty(k) ? k : ''; }
  function renkUygula(ad) {
    if (RENKLER.hasOwnProperty(ad)) document.documentElement.setAttribute('data-pt-renk', ad);
    else document.documentElement.removeAttribute('data-pt-renk');
  }
  try { renkUygula(localStorage.getItem('pt-renk') || ''); } catch (e) {}
  var zeminBellek = {};
  function palettenGecir(im, renkler) {
    var k = Math.min(1, 1920 / im.width), t = document.createElement('canvas');
    t.width = Math.round(im.width * k); t.height = Math.round(im.height * k);
    var c = t.getContext('2d'); c.drawImage(im, 0, 0, t.width, t.height);
    var v = c.getImageData(0, 0, t.width, t.height), d = v.data, L = function (r) { return 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2]; };
    // Duraklar: siyah → 6 palet rengi → beyaz; her durağın yeri kendi ışıklılığı → sonuç ışıklılığı girdiyle aynı
    var dur = [[0, 0, 0]].concat(renkler.map(function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }), [[255, 255, 255]]);
    var tablo = new Uint8ClampedArray(256 * 3), j = 0;
    for (var l = 0; l < 256; l++) {
      while (j < dur.length - 2 && l > L(dur[j + 1])) j++;
      var a = dur[j], b = dur[j + 1], o = Math.max(0, Math.min(1, (l - L(a)) / (L(b) - L(a))));
      for (var q = 0; q < 3; q++) tablo[l * 3 + q] = a[q] + (b[q] - a[q]) * o;
    }
    for (var i = 0; i < d.length; i += 4) {
      var s = Math.round(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) * 3;
      d[i] = tablo[s]; d[i + 1] = tablo[s + 1]; d[i + 2] = tablo[s + 2];
    }
    c.putImageData(v, 0, 0);
    return t.toDataURL('image/jpeg', 0.86);
  }
  var ozgunGoster = PT.zemin._resimGoster, istek = 0;
  PT.zemin._resimGoster = function (veri, tur) {
    var z = this, ad = renkOku(), no = ++istek;
    if (tur !== 'hazir' || !ad) return ozgunGoster.call(z, veri, tur);
    if (zeminBellek[ad]) return ozgunGoster.call(z, zeminBellek[ad], tur);
    z._tur = tur;
    var im = new Image();
    im.onload = function () {
      var sonuc = veri;
      try { sonuc = zeminBellek[ad] = palettenGecir(im, RENKLER[ad].r); } catch (e) { console.warn('Renk teması: zemin çevrilemedi', e); }
      if (no === istek) ozgunGoster.call(z, sonuc, tur);   // bu arada başka renk / fotoğraf seçildiyse eskisi basılmaz
    };
    im.onerror = function () { if (no === istek) ozgunGoster.call(z, veri, tur); };
    im.src = veri;
  };
  function renkSec(ad) {
    renkUygula(ad);
    try { if (renkOku()) localStorage.setItem('pt-renk', renkOku()); else localStorage.removeItem('pt-renk'); } catch (e) {}
    if (PT.zemin._kutu && !PT.zemin.gorselVar() && PT.zemin.hazirVar()) PT.zemin._resimGoster(window.PT_ZEMIN_FOTO, 'hazir');
    document.dispatchEvent(new CustomEvent('pt:tema', { detail: { tema: PT.tema.oku() } }));   // cam katmanı yeniden ölçsün
    renkIsaret();
  }
  var renkKutu = null, renkDugme = null;
  function renkIsaret() {
    if (!renkKutu) return;
    Array.prototype.forEach.call(renkKutu.children, function (b) {
      var s = b.getAttribute('data-renk') === renkOku(); b.setAttribute('aria-checked', s ? 'true' : 'false'); b.tabIndex = s ? 0 : -1;
    });
  }
  function renkKapat(odak) { if (!renkKutu || renkKutu.hidden) return; renkKutu.hidden = true; renkDugme.setAttribute('aria-expanded', 'false'); if (odak) renkDugme.focus(); }
  function renkAc(d) {
    if (!renkKutu) {
      renkKutu = document.createElement('div'); renkKutu.className = 'site-renk'; renkKutu.hidden = true;
      renkKutu.setAttribute('role', 'radiogroup'); renkKutu.setAttribute('aria-label', 'Renk teması');
      [''].concat(Object.keys(RENKLER)).forEach(function (k) {
        var t = k ? RENKLER[k] : OZGUN, b = document.createElement('button'), o = document.createElement('span'), y = document.createElement('span');
        b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('data-renk', k); o.className = 'site-renk-ornek'; o.setAttribute('aria-hidden', 'true');
        t.r.forEach(function (h) { var i = document.createElement('i'); i.style.background = h; o.appendChild(i); });
        y.textContent = t.ad; b.appendChild(o); b.appendChild(y); renkKutu.appendChild(b);
        b.addEventListener('click', function () { renkSec(k); });
      });
      renkKutu.addEventListener('keydown', function (e) {
        var y = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (!y) return;
        e.preventDefault(); var L = Array.prototype.slice.call(renkKutu.children), n = L[(L.indexOf(document.activeElement) + y + L.length) % L.length];
        renkSec(n.getAttribute('data-renk')); n.focus();
      });
    }
    document.body.appendChild(renkKutu);   // gövdenin sonunda: çerez bandı ve pencerelerin üstünde kalır
    renkDugme = d; var r = d.getBoundingClientRect(); renkIsaret(); renkKutu.hidden = false; d.setAttribute('aria-expanded', 'true');
    // Düğmenin yanında (ray) ya da altında; ekran dışına taşmaz
    var g = renkKutu.offsetWidth, h = renkKutu.offsetHeight, ray = d.classList.contains('pt-ray-oge') && r.right + g + 20 < innerWidth;
    renkKutu.style.left = Math.max(12, Math.min(innerWidth - g - 12, ray ? r.right + 12 : r.left)) + 'px';
    renkKutu.style.top = Math.max(12, Math.min(innerHeight - h - 12, ray ? r.top - 60 : r.bottom + 8)) + 'px';
    var s = renkKutu.querySelector('[aria-checked="true"]'); if (s) s.focus({ preventScroll: true });
  }
  // Düğme, her sayfadaki açık/koyu tema düğmesinin hemen önüne konur (ana sayfa, yönetim, yasal sayfalar)
  function renkDugmeleri() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-site-tema-dugme],[data-yasal-tema],.pt-ray #tema'), function (t) {
      if (t.previousElementSibling && t.previousElementSibling.hasAttribute('data-site-renk-dugme')) return;
      var d = document.createElement('button'), y = document.createElement('span'); d.type = 'button'; d.className = t.className; y.textContent = 'Renk teması';
      d.setAttribute('data-site-renk-dugme', ''); d.setAttribute('data-pt-simge', 'damla'); d.setAttribute('aria-expanded', 'false'); d.appendChild(y);
      t.parentNode.insertBefore(d, t);
      d.addEventListener('click', function () { var acik = renkKutu && !renkKutu.hidden && renkDugme === d; renkKapat(); if (!acik) renkAc(d); });
    });
    simgeler();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renkDugmeleri); else renkDugmeleri();
  document.addEventListener('click', function (e) { if (e.target.closest && !e.target.closest('.site-renk,[data-site-renk-dugme]')) renkKapat(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') renkKapat(true); });
  window.addEventListener('resize', function () { renkKapat(); });

  var zeminSozu = null;
  function zeminYukle() {
    if (zeminSozu) return zeminSozu;
    zeminSozu = new Promise(function (bitti) {
      if (PT.zemin.hazirVar()) { bitti(); return; }
      var s = document.createElement('script');
      s.src = 'tema/point-tema-zemin.js?v=20261202a';   // 03.12: yönetim/yasal sayfalarla aynı damga (650 KB tek önbellek)
      s.onload = function () { bitti(); };
      s.onerror = function () { console.warn('Point Tema: zemin fotoğrafı inemedi, çizim zemin kullanılıyor'); bitti(); };
      document.head.appendChild(s);
    });
    return zeminSozu;
  }

  // Tema düğmesi: koyudayken «Açık tema» (güneş), açıktayken «Koyu tema» (ay) yazar
  function temaDugmeleri() {
    var koyu = PT.tema.oku() !== 'acik';
    Array.prototype.forEach.call(document.querySelectorAll('[data-site-tema-dugme]'), function (d) {
      var yazi = d.querySelector('span:not(.pt-simge)') || d;
      yazi.textContent = koyu ? 'Açık tema' : 'Koyu tema';
      d.setAttribute('data-pt-simge', koyu ? 'gunes' : 'ay');
      d.setAttribute('aria-label', koyu ? 'Açık temaya geç' : 'Koyu temaya geç');
      simgeler(d.parentNode);
    });
  }
  // Cam düğmesi: buzlu camdayken «Saydam cam», saydamdayken «Buzlu cam» (tercih PT.cam'da saklanır, bütün sitede ortak)
  function camDugmeleri() {
    var saydam = PT.cam.oku() === 'saydam';
    Array.prototype.forEach.call(document.querySelectorAll('[data-site-cam-dugme]'), function (d) {
      (d.querySelector('span:not(.pt-simge)') || d).textContent = saydam ? 'Buzlu cam' : 'Saydam cam';
      d.setAttribute('aria-label', saydam ? 'Buzlu cama geç' : 'Saydam cama geç');
    });
  }
  // ZEMİN GÖRSELİ yalnız BU SEKMENİN oturum belleğinde (sessionStorage) tutulur — kontrolcü bulgusu: tema onu localStorage'a
  // yazıyordu; programların proje verisiyle aynı kotayı yiyebilir (QuotaExceededError → kayıt kaybı) ve ortak bilgisayarda
  // sonraki kullanıcıya görünürdü. Sekme kapanınca ve her Çıkış'ta silinir.
  var OG = 'pt-zemin-gorsel';
  function ogOku() { try { return sessionStorage.getItem(OG); } catch (e) { return null; } }
  function ogSil() { try { sessionStorage.removeItem(OG); } catch (e) {} try { localStorage.removeItem(OG); } catch (e) {} }
  try { localStorage.removeItem(OG); } catch (e) {}
  function oturumGorseli() {
    var v = ogOku();
    if (v && v.indexOf('data:image/') === 0 && PT.zemin._kutu && !PT.zemin.gorselVar()) { try { PT.zemin._resimGoster(v, 'kullanici'); } catch (e) {} }
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#ana_cikis,#menu_cikis,#cikis,#ko_cikis,#ez_cikis,#oturum_cikis,#mfa_cikis,#acik_vazgec')) ogSil();
  }, true);
  // Zemin düğmesi: kullanıcının kendi fotoğrafı varken «Hazır zemine dön», yokken «Zemin görseli»
  function zeminDugmeleri() {
    var var_ = PT.zemin.gorselVar() || !!ogOku();
    Array.prototype.forEach.call(document.querySelectorAll('[data-site-zemin-dugme]'), function (d) {
      (d.querySelector('span:not(.pt-simge)') || d).textContent = var_ ? 'Hazır zemine dön' : 'Zemin görseli';
    });
  }
  function dugmeler() { temaDugmeleri(); camDugmeleri(); zeminDugmeleri(); }
  var dosyaGirdi = null;
  function zeminSec() {
    if (!dosyaGirdi) {
      dosyaGirdi = document.createElement('input'); dosyaGirdi.type = 'file'; dosyaGirdi.accept = 'image/*'; dosyaGirdi.hidden = true;
      document.body.appendChild(dosyaGirdi);
      dosyaGirdi.addEventListener('change', function () {
        var dosya = this.files && this.files[0]; this.value = '';
        if (!dosya) return;
        PT.zemin.gorsel(dosya).then(function () {
          var v = null; try { v = localStorage.getItem(OG); localStorage.removeItem(OG); } catch (e) {}
          if (!v && PT.zemin._resim) v = PT.zemin._resim.src;
          var tuttu = false; try { if (v) { sessionStorage.setItem(OG, v); tuttu = true; } } catch (e) {}
          zeminDugmeleri();
          PT.bildirim(tuttu ? 'Zemin görseli değişti (bu sekme açık kaldıkça).' : 'Zemin görseli değişti; yenileyince hazır zemine döner.', { tur: 'iyi' });
        }, function (hata) { PT.bildirim(hata.message, { tur: 'hata' }); });
      });
    }
    dosyaGirdi.click();
  }
  document.addEventListener('pt:tema', temaDugmeleri);
  document.addEventListener('pt:cam', camDugmeleri);
  document.addEventListener('pt:zemin', zeminDugmeleri);
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-site-tema-dugme]')) PT.tema.degistir();
    else if (e.target.closest('[data-site-cam-dugme]')) PT.cam.degistir();
    else if (e.target.closest('[data-site-zemin-dugme]')) {
      if (PT.zemin.gorselVar() || ogOku()) { ogSil(); PT.zemin.sifirla(); zeminDugmeleri(); PT.bildirim('Hazır zemine dönüldü.', { tur: 'iyi' }); }
      else zeminSec();
    }
  });
  // yönetim / yasal sayfalar zemini kendi betikleriyle kurar (DOMContentLoaded'dan önce) → oturum görseli burada uygulanır
  function hazir() { dugmeler(); oturumGorseli(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hazir); else hazir();

  // PT.zemin TEK nesnedir (tek fotoğraf, tek WebGL tuvali). Sayfada birden çok tema bölümü var (ana sayfa, e-posta
  // doğrulama, oturum perdesi); hangisi açılırsa zeminin içeriği (img + tuvaller + durum öznitelikleri) onun
  // .pt-zemin kutusuna TAŞINIR. Tuval DOM'da taşınınca WebGL bağlamı korunur; ikinci kurulum yapılmaz.
  var zeminSozuKur = null, aktifZemin = null;
  // Program açıkken zemin gizlidir: sıvı cam katmanı sayfadaki her DOM değişikliğinde (nabız, menü) uyanıp boşa
  // çizmesin. Sarmalayıcı mercek KURULMADAN takılır (tema olay dinleyicileri uyandir'ı kurulumda yakalar).
  if (PT.mercek && PT.mercek.uyandir) {
    var gercekUyandir = PT.mercek.uyandir;
    PT.mercek.uyandir = function () {
      if (aktifZemin && !aktifZemin.getClientRects().length) return;
      return gercekUyandir.apply(this, arguments);
    };
  }
  var ZEMIN_OZ = ['data-gorsel', 'data-hazir', 'data-gl'];
  function zeminTasi(hedef) {
    if (!aktifZemin || aktifZemin === hedef) return;
    while (aktifZemin.firstChild) hedef.appendChild(aktifZemin.firstChild);
    ZEMIN_OZ.forEach(function (a) {
      if (aktifZemin.hasAttribute(a)) hedef.setAttribute(a, aktifZemin.getAttribute(a)); else hedef.removeAttribute(a);
      aktifZemin.removeAttribute(a);
    });
    PT.zemin._kutu = hedef; aktifZemin = hedef;
    if (PT.mercek) PT.mercek._kutu = hedef;   // WebGL bağlamı düşerse data-gl doğru kutudan silinsin
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}   // sıvı cam katmanı yeniden çizsin
  }
  function zeminKur(kutu) {
    if (!zeminSozuKur) {
      aktifZemin = kutu;
      zeminSozuKur = zeminYukle().then(function () {
        try { PT.zemin.kur(aktifZemin); oturumGorseli(); } catch (e) { console.warn('Point Tema zemin', e); }
      });
      return;
    }
    zeminSozuKur.then(function () { zeminTasi(kutu); });
  }

  // AÇILIŞ: [data-site-acilis] kapsayıcısının çocukları (kartlar) zemin fotoğrafı hazır olunca (en geç 0,5 sn) temanın
  // kayma hareketiyle (data-pt-acilis) sırayla süzülür; o ana kadar görünmez (visibility — cam bozulmasın diye opacity değil).
  // Hareket yalnız ilk gösterimde; 1,5 sn sonra data-pt-acilis kalkar — sürükle-sırala kartı DOM'da taşıyınca animasyon
  // yeniden başlayıp kart titremesin (kontrolcü bulgusu, 02.12.2026).
  function acilis(kok) {
    var kaplar = kok.querySelectorAll('[data-site-acilis]');
    if (!kaplar.length) return;
    Array.prototype.forEach.call(kaplar, function (k) { k.setAttribute('data-site-acilis', 'bekliyor'); });
    var oldu = false;
    function basla() {
      if (oldu) return; oldu = true;
      Array.prototype.forEach.call(kaplar, function (k) { k.setAttribute('data-pt-acilis', ''); k.setAttribute('data-site-acilis', 'oldu'); });
      setTimeout(function () { Array.prototype.forEach.call(kaplar, function (k) { k.removeAttribute('data-pt-acilis'); }); }, 1500);
    }
    if (PT.zemin._tur) setTimeout(basla, 30);   // zemin zaten hazır (bölümler arası geçiş)
    else { document.addEventListener('pt:zemin', basla, { once: true }); setTimeout(basla, 500); }
  }

  var kurulan = [];
  window.SiteTema = {
    /** Tema bölümü ekrana gelince çağrılır (ör. ana sayfa): zemin + sıvı cam + telefon menüsü + simgeler. */
    ac: function (kok) {
      if (!kok) return;
      simgeler(kok);
      dugmeler();
      var zemin = kok.querySelector('.pt-zemin');
      if (zemin) zeminKur(zemin);   // her açılışta: zemin görünen bölüme gelir
      if (kurulan.indexOf(kok) >= 0) return;
      kurulan.push(kok);
      acilis(kok);
      var nav = kok.querySelector('.pt-ray');
      if (nav) { try { PT.ray.kur(nav); } catch (e) { console.warn('Point Tema ray', e); } }
    },
    simgeler: simgeler,
    bildirim: function (metin, tur) { try { PT.bildirim(metin, { tur: tur }); } catch (e) {} }
  };
})();
