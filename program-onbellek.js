// PROGRAM ÖNBELLEĞİ (03.12.2026, Cenk «siteyi de hızlandır»)
// Programlar her açılışta kovadan baştan iniyordu (gzip'li hâlleri 10 KB – 7 MB). Artık indirilen dosya bu tarayıcıda
// (IndexedDB) kullanıcıya bağlı saklanır; sonraki açılışta kovaya yalnız küçük bir «sürüm ne?» isteği gider
// (index.js programIndir → storage /object/info/authenticated, indirmeyle AYNI RLS: dosya_izni). Sürüm + boyut aynıysa
// saklanan dosya açılır, değilse dosya eskisi gibi önbelleksiz iner ve saklananın yerine geçer.
//  · Bilgi isteği başarısızsa (ağ, yetki) önbellek KULLANILMAZ → normal indirme (yetki denetimi hep sunucuda).
//  · Eski program açılmaz: kovaya her yükleme nesneye yeni «version» verir (14.10.2026 eski-program sorunu tekrarlanmaz).
//  · Oturum yokken hepsi silinir: çıkış, giriş ekranı, başka cihaza geçiş, TARAYICI KAPANINCA (oturum-kapisi.js) —
//    önbellek yalnız aynı tarayıcı oturumunda yaşar (siber-güvenlik 03.12, OWASP ASVS V8.2.2). Başka kullanıcı girince
//    öncekinin kayıtları silinir; kovadan reddedilen dosyanın kaydı silinir.
//  · Kapatmak için config.js: PROGRAM_ONBELLEK: false (o zaman bu dosya çalışsa da index.js kullanmaz).
// IndexedDB takılırsa (gizli pencere, kota, bozuk veri) her işlem kısa sürede vazgeçer; program yine iner.
(function () {
  'use strict';
  var DB = 'altinay-program-onbellek', DEPO = 'dosya', SURE_MS = 2000;
  var acSozu = null;

  function zamanAsimi(soz, ms) {
    return new Promise(function (coz, red) {
      var t = setTimeout(function () { red(new Error('program önbelleği zaman aşımı')); }, ms);
      soz.then(function (v) { clearTimeout(t); coz(v); }, function (e) { clearTimeout(t); red(e); });
    });
  }
  function istek(r) {
    return new Promise(function (coz, red) { r.onsuccess = function () { coz(r.result); }; r.onerror = function () { red(r.error); }; });
  }
  function ac() {
    if (acSozu) return acSozu;
    acSozu = zamanAsimi(new Promise(function (coz, red) {
      if (!window.indexedDB) { red(new Error('IndexedDB yok')); return; }
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains(DEPO)) r.result.createObjectStore(DEPO); };
      r.onsuccess = function () { var db = r.result; db.onversionchange = function () { db.close(); acSozu = null; }; coz(db); };
      r.onerror = function () { red(r.error); };
      r.onblocked = function () { red(new Error('IndexedDB engellendi')); };
    }), SURE_MS);
    acSozu.catch(function () { acSozu = null; });
    return acSozu;
  }
  function islem(kip, fn, ms) {
    return zamanAsimi(ac().then(function (db) {
      return new Promise(function (coz, red) {
        var tx = db.transaction(DEPO, kip), sonuc;
        Promise.resolve(fn(tx.objectStore(DEPO))).then(function (v) { sonuc = v; }, red);
        tx.oncomplete = function () { coz(sonuc); };
        tx.onerror = tx.onabort = function () { red(tx.error || new Error('program önbelleği işlemi kesildi')); };
      });
    }), ms || SURE_MS * 2);
  }

  // kayıt: { surum, boyut, blob }
  function oku(anahtar, ms) { return islem('readonly', function (d) { return istek(d.get(anahtar)); }, ms); }
  function yaz(anahtar, kayit) { return islem('readwrite', function (d) { d.put(kayit, anahtar); }); }
  // Kovadan reddedilen (yetkisi kalkan / silinen) dosyanın kaydı
  function sil(anahtar) { return islem('readwrite', function (d) { d.delete(anahtar); }); }
  // Bu kullanıcıya ait olmayan (uid| ile başlamayan) kayıtları siler
  function kullaniciDisiniSil(uid) {
    return islem('readwrite', function (d) {
      return istek(d.getAllKeys()).then(function (l) {
        l.forEach(function (k) { if (String(k).indexOf(uid + '|') !== 0) d.delete(k); });
      });
    });
  }
  // Hepsini siler (çıkış)
  function temizle(ms) { return islem('readwrite', function (d) { d.clear(); }, ms); }

  window.ProgramOnbellek = { oku: oku, yaz: yaz, sil: sil, kullaniciDisiniSil: kullaniciDisiniSil, temizle: temizle };
})();
