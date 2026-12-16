// İŞLENİYOR GÖSTERGESİ (08.10.2026) — Cenk: «1 saniyeden uzun süren işlemlerde öylece belirsiz
// bekletmektense ekrandan yükleniyor gibi bir şey çıksın; kullanıcı program dondu sanmasın».
// Programların İÇİNE DOKUNULMAZ: açık programın (ve iç çerçevelerinin) fetch'i sarılır; sunucu
// çekirdeğine (functions/v1/cekirdek) giden bir istek 1 sn'yi geçerse ortada gösterge çıkar,
// bütün istekler bitince kaybolur. İstek türüne göre ne yapıldığı yazılır.
//
// 16.12.2026 — Cenk: «bekleyin hazırlanıyor tarzı ilerleme çubuğu gitmesin kaybolmasın indirilene kadar».
// Excel gibi çok adımlı işler (plan → görseller tarayıcıda → santral santral sunucu) istekler ARASINDA
// göstergeyi kapatıyordu. Artık AHU Studio'nun kendi iş bayrağı (çerçevedeki sunucuF0Is) okunur: iş sürdükçe
// gösterge AÇIK kalır, alt satırda programın durum metni («[3/12] Excel dosyası sunucuda kuruluyor…») görünür.
// İş hatayla biterse (durum metni «⚠» ile başlar) kart hatayı ekranın ortasında yazar — eskiden yalnız küçük
// not satırına düşüyordu, kullanıcı inmediğini anlamıyordu. Program içi kod DEĞİŞMEDİ (yalnız okunur).
(function () {
  'use strict';
  var GECIKME = 1000;
  var HATA_SN = 15;
  var bekleyen = 0, bas = 0, etiket = '';
  var kutu = null, saat = null;
  var izlenen = [];                 // sarılan pencereler (iş bayrağı buradan okunur)
  var is = null;                    // { w, tur, bas, notBas, degisti } — süren program işi
  var hata = null;                  // { metin, son } — gösterilen hata
  var IS_ETIKET = {
    excel: 'Excel hazırlanıyor', analizExcel: 'Malzeme analizi hazırlanıyor', isAnalizExcel: 'İş analizi hazırlanıyor',
    planlama: 'Planlama dosyası hazırlanıyor', dxf: 'DXF dosyaları hazırlanıyor', toplu: 'Toplu analiz hazırlanıyor'
  };
  var HATA_BASLIK = {
    excel: 'Excel oluşturulamadı', analizExcel: 'Analiz oluşturulamadı', isAnalizExcel: 'İş analizi oluşturulamadı',
    planlama: 'Planlama dosyası hazırlanamadı', dxf: 'DXF hazırlanamadı', toplu: 'Toplu analiz alınamadı'
  };

  function kur() {
    if (kutu) return kutu;
    kutu = document.createElement('div');
    kutu.id = 'isleniyor';
    kutu.setAttribute('role', 'status');
    kutu.setAttribute('aria-live', 'polite');
    kutu.hidden = true;
    kutu.innerHTML = '<div class="isl-kart"><i class="isl-donen" aria-hidden="true"></i>' +
      '<div><b id="isl-baslik">İşleniyor…</b><span id="isl-alt">Sunucuda hesaplanıyor</span></div>' +
      '<em id="isl-sure">1 sn</em></div>';
    // hata kartı tıklanınca kapanır
    kutu.addEventListener('click', function () { if (hata) { hata = null; ciz(); } });
    document.body.appendChild(kutu);
    return kutu;
  }

  // İstek gövdesinden ne yapıldığını kestir (yalnız metin; gövde okunmaz değiştirilmez)
  function isAdi(govde) {
    var s = typeof govde === 'string' ? govde.slice(0, 400) : '';
    if (/"islem":"light"/.test(s)) return 'Sac · profil · plastik analizi hazırlanıyor';
    if (/excel/i.test(s)) return 'Excel hazırlanıyor';
    if (/analiz/i.test(s)) return 'Malzeme analizi hesaplanıyor';
    if (/planlama/i.test(s)) return 'Planlama dosyası hazırlanıyor';
    if (/nest/i.test(s)) return 'Sac yerleşimi hesaplanıyor';
    if (/dxfOku|dxfKur|dxfYuk/i.test(s)) return 'Çizim okunuyor';
    if (/gercek|gsm/i.test(s)) return 'Kapaklar yerleştiriliyor';
    if (/kizak|foy|pdf/i.test(s)) return 'Batarya föyü okunuyor';
    if (/tikla|toplu|btn-/i.test(s)) return 'DXF dosyaları üretiliyor';
    return 'İşleniyor';
  }

  // Programın iş bayrağı: çerçeve penceresindeki sunucuF0Is = { tür: sürüyor mu }
  function isBul() {
    for (var i = izlenen.length - 1; i >= 0; i--) {
      var w = izlenen[i];
      try {
        if (!w || w.closed) { izlenen.splice(i, 1); continue; }
        var b = w.sunucuF0Is;
        if (b && typeof b === 'object') for (var k in b) if (b[k]) return { w: w, tur: k };
      } catch (e) { izlenen.splice(i, 1); }
    }
    return null;
  }
  function notOku(w) {
    try { var n = w.document.getElementById('excel_note'); return n ? String(n.textContent || '').trim() : ''; }
    catch (e) { return ''; }
  }
  function yaz(id, metin) { var e = document.getElementById(id); if (e && e.textContent !== metin) e.textContent = metin; }

  // Tek çizim noktası: hata > program işi > sunucu isteği
  function ciz() {
    var simdi = Date.now();
    if (hata && simdi > hata.son) hata = null;
    var gorunur = !!hata || (is && simdi - is.bas >= GECIKME) || (bekleyen > 0 && simdi - bas >= GECIKME);
    if (!gorunur) { if (kutu) kutu.hidden = true; return; }
    kur();
    kutu.hidden = false;
    kutu.classList.toggle('isl-hata', !!hata);
    kutu.style.pointerEvents = hata ? 'auto' : '';
    // hata görünümü satır içi (stil dosyalarının sürüm zincirine dokunmadan): dönen halka yok, kırmızı kenar
    var kart = kutu.firstChild, halka = kart && kart.firstChild, bsl = document.getElementById('isl-baslik');
    if (kart) { kart.style.boxShadow = hata ? 'inset 0 0 0 2px #e5484d, 0 18px 50px -18px rgba(0,0,0,.6)' : ''; kart.style.cursor = hata ? 'pointer' : ''; }
    if (halka) halka.style.display = hata ? 'none' : '';
    if (bsl) bsl.style.color = hata ? '#ff8a8f' : '';
    if (hata) {
      yaz('isl-baslik', hata.baslik);
      yaz('isl-alt', hata.metin);
      yaz('isl-sure', 'Kapat ✕');
      return;
    }
    var t0 = is ? is.bas : bas;
    var sn = Math.max(1, Math.round((simdi - t0) / 1000));
    yaz('isl-sure', sn + ' sn');
    if (is) {
      yaz('isl-baslik', (IS_ETIKET[is.tur] || 'İşleniyor') + '…');
      var n = notOku(is.w);
      yaz('isl-alt', n && n.charAt(0) !== '⚠' ? n + (sn >= 8 ? ' — indirilene kadar lütfen bekleyin' : '') : 'İndirilene kadar lütfen bekleyin');
    } else {
      yaz('isl-baslik', (etiket || 'İşleniyor') + '…');
      yaz('isl-alt', sn >= 8 ? 'Büyük bir iş — biraz sürebilir, lütfen bekleyin' : 'Sunucuda hesaplanıyor');
    }
  }
  function tik() {
    var m = isBul();
    if (m) {
      if (!is || is.w !== m.w || is.tur !== m.tur) {
        var nb = is ? is.notBas : notOku(m.w);
        is = { w: m.w, tur: m.tur, bas: is ? is.bas : Date.now(), notBas: nb, degisti: is ? is.degisti : false };
      }
      // iş sürerken durum metni değişti mi (DXF Üret metne hiç dokunmaz, bitince eskisini geri koyar)
      if (notOku(m.w) !== is.notBas) is.degisti = true;
      hata = null;
    } else if (is) {
      // iş bitti: durum metni BU İŞTE değişip hata dediyse ortada göster — önceki bir işin «⚠» metni geri
      // konmuşsa (DXF Üret notu hiç yazmaz) başarılı iş hata sanılmasın (kontrolcü bulgusu, 16.12.2026)
      var n = notOku(is.w);
      if (n.charAt(0) === '⚠' && (is.degisti || n !== is.notBas)) {
        var bsl = HATA_BASLIK[is.tur] || 'İşlem tamamlanamadı', mt = n.replace(/^⚠\s*/, '');
        // «Excel oluşturulamadı: …», «DXF yükü hazırlanamadı: …», «Analiz hatası: …» öneki başlıkla iki kez okunmasın
        mt = mt.replace(/^[^:]{0,40}(oluşturulamadı|hazırlanamadı|hatası|alınamadı|okunamadı):\s*/, '');
        // ham sunucu ayrıntısı kartta gösterilmez (DEVELOPMENT_CONTEXT: hata iletisinde ham sunucu metni yok)
        mt = mt.replace(/^(Sunucu hatası \(\d+\)):[\s\S]*$/, '$1');
        hata = { baslik: bsl, metin: mt || bsl, son: Date.now() + HATA_SN * 1000 };
      }
      is = null;
    }
    ciz();
    var gerek = is || hata || bekleyen > 0;
    if (gerek && !saat) saat = setInterval(tik, 250);
    else if (!gerek && saat) { clearInterval(saat); saat = null; }
  }

  // DEMO: sunucu dosya üreten isteği 403 {hata:'demo'} ile reddederse ekranın ortasındaki uyarı kartı açılır
  function demoYanit(r) {
    try {
      if (!r || r.status !== 403 || typeof window.ahuDemoUyari !== 'function') return;
      r.clone().json().then(function (j) { if (j && j.hata === 'demo') window.ahuDemoUyari(); }).catch(function () {});
    } catch (e) {}
  }

  function sar(win) {
    try {
      if (!win || win.__islIzlendi || typeof win.fetch !== 'function') return;
      var asil = win.fetch;
      win.fetch = function (u, o) {
        var url = typeof u === 'string' ? u : (u && u.url) || '';
        if (url.indexOf('/functions/v1/cekirdek') < 0) return asil.apply(this, arguments);
        if (bekleyen === 0) { bas = Date.now(); etiket = isAdi(o && o.body); }
        bekleyen++;
        tik();
        var bitti = function () { bekleyen = Math.max(0, bekleyen - 1); tik(); };
        var p;
        try { p = asil.apply(this, arguments); } catch (e) { bitti(); throw e; }
        return p.then(function (r) { bitti(); demoYanit(r); return r; }, function (e) { bitti(); throw e; });
      };
      // Açık bağlantı (WebSocket) üzerinden gelen 403 demo yanıtı da kartı açar
      if (typeof win.WebSocket === 'function' && !win.WebSocket.__demo) {
        var WS = win.WebSocket;
        var Yeni = function (u, p) { var ws = p === undefined ? new WS(u) : new WS(u, p);
          try { ws.addEventListener('message', function (m) { if (typeof m.data === 'string' && m.data.indexOf('"demo"') >= 0 && typeof window.ahuDemoUyari === 'function') { try { var j = JSON.parse(m.data); if (JSON.stringify(j).indexOf('"hata":"demo"') >= 0) window.ahuDemoUyari(); } catch (e) {} } }); } catch (e) {}
          return ws; };
        Yeni.prototype = WS.prototype; ['CONNECTING','OPEN','CLOSING','CLOSED'].forEach(function (k) { Yeni[k] = WS[k]; });
        Yeni.__demo = true; win.WebSocket = Yeni;
      }
      win.__islIzlendi = true;
      izlenen.push(win);
      // iş düğmesine basılınca bayrak hemen kalkar: tıklamada bir kez yokla (sürekli sayaç yalnız iş/istek varken)
      try { win.addEventListener('click', function () { setTimeout(tik, 0); }, true); } catch (e) {}
    } catch (e) { /* başka köken ya da erişilemez — geç */ }
  }

  // Açık programın penceresi ve bütün iç çerçeveleri (AHU Studio: f0..f3) — çerçeveler sonradan
  // yüklendiği ya da yeniden yüklenebildiği için bir süre aralıklarla yoklanır.
  function tara(win, derinlik) {
    if (!win || derinlik > 3) return;
    sar(win);
    try {
      var fr = win.document.querySelectorAll('iframe');
      for (var i = 0; i < fr.length; i++) tara(fr[i].contentWindow, derinlik + 1);
    } catch (e) {}
  }

  document.addEventListener('DOMContentLoaded', function () {
    var f = document.getElementById('uygulama');
    if (!f) return;
    f.addEventListener('load', function () {
      var n = 0;
      (function yokla() { tara(f.contentWindow, 0); if (++n < 60) setTimeout(yokla, 500); })();
    });
  });
  // Yükleyicinin kendi penceresi de (ileride doğrudan çağrı olursa)
  sar(window);
})();
