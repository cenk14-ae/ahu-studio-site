// iPHONE / iPAD OTOMATİK YAKINLAŞTIRMA (03.12.2026) — Cenk: «mobil şifre girdikten sonra yakınlaştırılmış kalıyor benim
// uzaklaştırmam gerekiyor». iOS Safari, yazı boyu 16 px'ten küçük bir kutuya dokunulunca sayfayı büyütür ve geri almaz
// (giriş kutuları 14 px; giriş ekranının görünümü değişmesin diye yazı boyu büyütülmedi). Yalnız iOS'ta görüntü alanına
// maximum-scale=1 eklenir: iOS 10'dan beri kullanıcının iki parmakla yakınlaştırması YİNE çalışır (Apple bu sınırı
// erişilebilirlik için yok sayar), yalnız odakta kendiliğinden büyütme durur. Android'de dokunulmaz (orada parmakla
// yakınlaştırmayı kapatırdı). Programlar aynı sayfanın çerçevesinde açıldığı için onlardaki kutular da kapsanır.
(function () {
  'use strict';
  try {
    var ua = navigator.userAgent || '';
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);   // iPadOS masaüstü kimliği
    if (!ios) return;
    var m = document.querySelector('meta[name="viewport"]');
    if (m && !/maximum-scale/.test(m.content)) m.content += ', maximum-scale=1';
  } catch (e) {}
})();
