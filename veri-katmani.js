// KULLANICI VERİSİ — PROGRAMIN İÇİNDEKİ KATMAN (08.10.2026)
// Yükleyici (index.html → kullanici-verisi.js) bu dosyanın METNİNİ program HTML'inin <head>'inin en
// başına <script> olarak gömer; program betiklerinden ÖNCE koşar. Program DEĞİŞMEZ.
// Bütün programlar aynı kökende (blob belge = sitenin kökeni) çalıştığı için localStorage ve
// IndexedDB ortaktı: kullanıcılar ve programlar birbirinin verisini görüyordu. Bu katman:
//   · localStorage'ı ad alanlı (<uid>:<program>:) şeffaf bir Storage ile değiştirir
//   · indexedDB.open / deleteDatabase / databases adlarını aynı ad alanına çevirir
//   · her değişiklikte üst pencereye (yükleyici) haber verir — anlık görüntüyü yükleyici alır
//   · programın kendi açtığı srcdoc çerçevelerine (Hesap Merkezi, RTU) kendini yeniden gömer
// Ayar: window.__VK_AYAR = { ns: '<uid>:<program>:' } — yükleyici aynı <script>'in başına yazar.
// DİKKAT: bu dosyada kapanış script etiketi metni GEÇMEZ (srcdoc'a gömülürken belgeyi keserdi).
(function () {
  'use strict';
  var W = window;
  var KAYNAK = document.currentScript ? document.currentScript.textContent : '';

  // ---------------- PDF.JS KALKANI (28.11.2026) ----------------
  // Siber güvenlik bulgusu: programlar pdf.js 3.x yükler (CDN 3.11.174 / gömülü). CVE-2024-4367 (GHSA-wgrm-67xf-hhpq):
  // pdf.js ≤ 4.1.392'de zararlı bir PDF'in yazı tipiyle sayfada keyfi JS çalıştırılabilir. Resmî geçici çözüm:
  // getDocument'a isEvalSupported:false. Cenk «pdf açığını düzelt». Program DEĞİŞMEDEN: pdf.js (UMD) kendini
  // globalThis.pdfjsLib / globalThis["pdfjs-dist/build/pdf"]'a yazar → bu atama yakalanır, getDocument sarılır.
  (function () {
    if (W.__VK_PDF_KALKAN) return;
    W.__VK_PDF_KALKAN = true;
    function parametre(src) {
      var p;
      if (typeof src === 'string' || (typeof URL !== 'undefined' && src instanceof URL)) p = { url: src };
      else if (src && typeof src === 'object' && src.byteLength !== undefined) p = { data: src };   // başka çerçevenin dizisi de (pdf.js'in kendi denetimi)
      else p = Object.assign({}, src || {});
      p.isEvalSupported = false;
      return p;
    }
    function sar(lib) {
      try {
        if (!lib || (typeof lib !== 'object' && typeof lib !== 'function') || lib.__vkPdfKalkan) return lib;
        var gd = lib.getDocument;
        if (typeof gd !== 'function') return lib;
        var yeni = function (src) { return gd.call(lib, parametre(src)); };
        var d = Object.getOwnPropertyDescriptor(lib, 'getDocument');
        if (!d || d.configurable || d.writable) {     // doğrudan değiştirilebiliyor
          Object.defineProperty(lib, 'getDocument', { value: yeni, writable: true, configurable: true, enumerable: true });
          Object.defineProperty(lib, '__vkPdfKalkan', { value: true });
          return lib;
        }
        if (d.get) {                                    // webpack dışa aktarımı (değiştirilemez erişimci) → vekil
          return new Proxy(lib, { get: function (t, k) {
            if (k === 'getDocument') return yeni;
            if (k === '__vkPdfKalkan') return true;
            return Reflect.get(t, k);
          } });
        }
      } catch (e) { /* kalkan kurulamadı — program yine çalışır */ }
      try { console.warn('[veri katmanı] pdf.js kalkanı kurulamadı'); } catch (e) {}
      return lib;
    }
    ['pdfjsLib', 'pdfjs-dist/build/pdf'].forEach(function (ad) {
      var deger = sar(W[ad]);
      try {
        Object.defineProperty(W, ad, { configurable: true, enumerable: true,
          get: function () { return deger; }, set: function (v) { deger = sar(v); } });
      } catch (e) { /* tanımlanamadıysa geç */ }
    });
  })();

  var AYAR = W.__VK_AYAR;
  if (!AYAR || !AYAR.ns || W.__VK_KURULDU) return;
  W.__VK_KURULDU = true;
  var NS = String(AYAR.ns);

  function bildir(tur) {
    try { var t = W.top; if (t && t !== W && typeof t.__kullaniciVerisiDegisti === 'function') t.__kullaniciVerisiDegisti(tur, NS); } catch (e) { /* üst pencere yok */ }
  }

  // ---------------- localStorage ----------------
  var gercek = null;
  try { gercek = W.localStorage; } catch (e) { gercek = null; }
  if (gercek) {
    var SP = Storage.prototype;
    var gI = SP.getItem, sI = SP.setItem, rI = SP.removeItem, kI = SP.key;
    var uzG = Object.getOwnPropertyDescriptor(SP, 'length').get;
    var anahtarlar = function () {
      var a = [], n = uzG.call(gercek);
      for (var i = 0; i < n; i++) { var k = kI.call(gercek, i); if (k != null && k.indexOf(NS) === 0) a.push(k.slice(NS.length)); }
      return a;
    };
    // GÖRÜNÜM TERCİHİ (02.12.2026, Point Tema; Cenk: «giriş ekranı ve ahu studio harici heryere uygula»): koyu/açık tema ve
    // saydam/buzlu cam tercihi kişisel veri değildir; site ve bütün programlar AYNI tercihi görsün diye bu iki anahtar ad
    // alanına alınmaz ve bulut eşitlemesini tetiklemez. Başka hiçbir anahtar bu yoldan geçmez.
    var GENEL = { 'pt-tema': 1, 'pt-cam': 1 };
    var genel = function (k) { return sahipG.call(GENEL, String(k)); };
    var sahipG = Object.prototype.hasOwnProperty;
    var api = {
      getItem: function (k) { return gI.call(gercek, genel(k) ? String(k) : NS + String(k)); },
      setItem: function (k, v) { if (genel(k)) { sI.call(gercek, String(k), String(v)); return; } sI.call(gercek, NS + String(k), String(v)); bildir('ls'); },
      removeItem: function (k) { if (genel(k)) { rI.call(gercek, String(k)); return; } var ad = NS + String(k); if (gI.call(gercek, ad) !== null) { rI.call(gercek, ad); bildir('ls'); } },
      clear: function () { var a = anahtarlar(); for (var i = 0; i < a.length; i++) rI.call(gercek, NS + a[i]); if (a.length) bildir('ls'); },
      key: function (i) { var a = anahtarlar(); i = Number(i) | 0; return i >= 0 && i < a.length ? a[i] : null; }
    };
    var sahip = Object.prototype.hasOwnProperty;
    var vekil = new Proxy(Object.create(SP), {
      get: function (t, p) {
        if (typeof p === 'symbol') return p === Symbol.toStringTag ? 'Storage' : undefined;
        if (p === 'length') return anahtarlar().length;
        if (sahip.call(api, p)) return api[p];
        if (p === 'constructor') return Storage;
        if (p in Object.prototype) return Object.prototype[p];
        var v = api.getItem(p); return v === null ? undefined : v;
      },
      set: function (t, p, v) { if (typeof p !== 'symbol') api.setItem(p, v); return true; },
      has: function (t, p) { return typeof p !== 'symbol' && (sahip.call(api, p) || p === 'length' || api.getItem(p) !== null); },
      deleteProperty: function (t, p) { if (typeof p !== 'symbol') api.removeItem(p); return true; },
      ownKeys: function () { return anahtarlar(); },
      getOwnPropertyDescriptor: function (t, p) {
        if (typeof p === 'symbol') return undefined;
        var v = api.getItem(p);
        return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true };
      },
      defineProperty: function (t, p, d) { if (typeof p !== 'symbol') api.setItem(p, d && d.value); return true; }
    });
    try { Object.defineProperty(W, 'localStorage', { configurable: true, enumerable: true, get: function () { return vekil; } }); }
    catch (e) { /* tanımlanamazsa: Storage.prototype yolu da aynı ad alanına çevrilir (aşağıda) */ }
    // Storage.prototype.getItem.call(localStorage, …) gibi doğrudan çağrılar ve defineProperty başarısızsa
    // gerçek nesneye giden çağrılar da ad alanına düşsün
    SP.getItem = function (k) { return this === gercek ? api.getItem(k) : gI.call(this, k); };
    SP.setItem = function (k, v) { return this === gercek ? api.setItem(k, v) : sI.call(this, k, v); };
    SP.removeItem = function (k) { return this === gercek ? api.removeItem(k) : rI.call(this, k); };
    SP.key = function (i) { return this === gercek ? api.key(i) : kI.call(this, i); };
    var spClear = SP.clear;
    SP.clear = function () { return this === gercek ? api.clear() : spClear.call(this); };
  }

  // ---------------- IndexedDB ----------------
  if (W.indexedDB && W.IDBFactory) {
    var FP = IDBFactory.prototype;
    var acA = FP.open, silA = FP.deleteDatabase, listeA = FP.databases;
    FP.open = function (ad, surum) {
      var r = (arguments.length > 1 && surum !== undefined) ? acA.call(this, NS + String(ad), surum) : acA.call(this, NS + String(ad));
      var yukseltme = false;
      try {
        r.addEventListener('upgradeneeded', function () { yukseltme = true; });
        r.addEventListener('success', function () { if (yukseltme) bildir('idb'); });
      } catch (e) { /* yok say */ }
      return r;
    };
    FP.deleteDatabase = function (ad) {
      var r = silA.call(this, NS + String(ad));
      try { r.addEventListener('success', function () { bildir('idb'); }); } catch (e) { /* yok say */ }
      return r;
    };
    if (listeA) FP.databases = function () {
      return listeA.call(this).then(function (l) {
        return (l || []).filter(function (d) { return d && typeof d.name === 'string' && d.name.indexOf(NS) === 0; })
          .map(function (d) { return { name: d.name.slice(NS.length), version: d.version }; });
      });
    };
    if (W.IDBDatabase) {
      var DP = IDBDatabase.prototype;
      var adD = Object.getOwnPropertyDescriptor(DP, 'name');
      if (adD && adD.get) Object.defineProperty(DP, 'name', { configurable: true, enumerable: adD.enumerable,
        get: function () { var n = adD.get.call(this); return typeof n === 'string' && n.indexOf(NS) === 0 ? n.slice(NS.length) : n; } });
      var txA = DP.transaction;
      DP.transaction = function (depolar, kip) {
        var tx = txA.apply(this, arguments);
        if (kip === 'readwrite' || kip === 'versionchange') { try { tx.addEventListener('complete', function () { bildir('idb'); }); } catch (e) { /* yok say */ } }
        return tx;
      };
    }
  }

  // ---------------- programın kendi srcdoc çerçeveleri ----------------
  // Hesap Merkezi ve RTU araçlarını srcdoc çerçevesinde açar; o çerçevelerin kendi localStorage'ı vardır.
  // Katman aynı ayarla onların başına da gömülür.
  function gom(html) {
    html = String(html);
    if (!KAYNAK || html.indexOf('__VK_AYAR') >= 0) return html;
    var etiket = '<scr' + 'ipt>' + KAYNAK + '</scr' + 'ipt>';
    var m = /<head(\s[^>]*)?>/i.exec(html);
    if (m) return html.slice(0, m.index + m[0].length) + etiket + html.slice(m.index + m[0].length);
    m = /^\s*<!doctype[^>]*>/i.exec(html);
    if (m) return html.slice(0, m[0].length) + etiket + html.slice(m[0].length);
    return etiket + html;
  }
  if (W.HTMLIFrameElement) {
    var IP = HTMLIFrameElement.prototype, sdD = Object.getOwnPropertyDescriptor(IP, 'srcdoc');
    if (sdD && sdD.set) Object.defineProperty(IP, 'srcdoc', { configurable: true, enumerable: sdD.enumerable, get: sdD.get,
      set: function (v) { sdD.set.call(this, gom(v)); } });
    var saA = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (n, v) {
      if (this instanceof HTMLIFrameElement && String(n).toLowerCase() === 'srcdoc') v = gom(v);
      return saA.call(this, n, v);
    };
  }
})();
