/* SİTE TEMASI — Point Tema 1.4 (02.12.2026)
   Cenk: «tasarım klasöründeki temayı tamamıyla bizim siteye uygula teması animasyonu vs tamamen uygulamalısın
   sadece parola ile giriş ekranımız değişmesin».
   - Giriş kartı (#giris_sahne + kozmik arka plan) ESKİ görünümünde kalır; tema yalnız .pt taşıyan bölümlerde
     (ana sayfa, açılır pencereler, program menüsü, oturum perdesi) ve yönetim/yasal sayfalarda geçerlidir.
   - Zemin fotoğrafı (tema/point-tema-zemin.js, ~650 KB) giriş ekranında İNMEZ; ana sayfa ilk açıldığında
     yüklenir (CSP script-src 'self' — dış dosya). Yüklenemezse tema buz kristali çizimine düşer.
   - Tema tercihi (koyu/açık) PT.tema tarafından tarayıcıda saklanır; bütün sayfalarda aynıdır. */
(function () {
  'use strict';
  var SURUM = '20261202a';
  var PT = window.PT;
  if (!PT) return;   // tema dosyası inemediyse site eski görünümüyle çalışmaya devam eder

  try { PT.tema.baslat(); } catch (e) {}
  // Pencerelerdeki simgeler (data-pt-simge) hemen kurulur; pencereler giriş ekranından da açılabilir
  function simgeler(kok) { try { PT.simgeleriKur(kok); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { simgeler(); });
  else simgeler();

  var zeminSozu = null;
  function zeminYukle() {
    if (zeminSozu) return zeminSozu;
    zeminSozu = new Promise(function (bitti) {
      if (PT.zemin.hazirVar()) { bitti(); return; }
      var s = document.createElement('script');
      s.src = 'tema/point-tema-zemin.js?v=' + SURUM;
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
  document.addEventListener('pt:tema', temaDugmeleri);
  document.addEventListener('click', function (e) {
    var d = e.target.closest && e.target.closest('[data-site-tema-dugme]');
    if (d) PT.tema.degistir();
  });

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
        try { PT.zemin.kur(aktifZemin); } catch (e) { console.warn('Point Tema zemin', e); }
      });
      return;
    }
    zeminSozuKur.then(function () { zeminTasi(kutu); });
  }

  var kurulan = [];
  window.SiteTema = {
    /** Tema bölümü ekrana gelince çağrılır (ör. ana sayfa): zemin + sıvı cam + telefon menüsü + simgeler. */
    ac: function (kok) {
      if (!kok) return;
      simgeler(kok);
      temaDugmeleri();
      var zemin = kok.querySelector('.pt-zemin');
      if (zemin) zeminKur(zemin);   // her açılışta: zemin görünen bölüme gelir
      if (kurulan.indexOf(kok) >= 0) return;
      kurulan.push(kok);
      // Açılış hareketi (data-pt-acilis) yalnız ilk gösterimde: sonra kaldırılır — sürükle-sırala kartı DOM'da taşıyınca
      // animasyon yeniden başlayıp kart titremesin (kontrolcü bulgusu, 02.12.2026)
      setTimeout(function () { Array.prototype.forEach.call(kok.querySelectorAll('[data-pt-acilis]'), function (e) { e.removeAttribute('data-pt-acilis'); }); }, 1500);
      var nav = kok.querySelector('.pt-ray');
      if (nav) { try { PT.ray.kur(nav); } catch (e) { console.warn('Point Tema ray', e); } }
    },
    simgeler: simgeler,
    bildirim: function (metin, tur) { try { PT.bildirim(metin, { tur: tur }); } catch (e) {} }
  };
})();
