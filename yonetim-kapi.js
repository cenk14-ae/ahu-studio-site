// GİZLİ KAPI (31.12.2026, index.js «GİZLİ KAPI»): yönetim sayfası yalnız ana sayfada kapı açıkken görünür. Bayrak bu sekmenin
// sessionStorage'ındadır; yoksa sayfa hiç çizilmeden ana sayfaya dönülür. <head>'de, cerceve-kalkan.js'ten ÖNCE çalışır.
// Yalnız ekranı gizler; asıl yetki sunucudadır (RLS + yonetici_mi).
(function () {
  'use strict';
  function denetle() {
    var acik = false;
    try {
      var gecis = +(localStorage.getItem('ahu_kapi_gecis') || 0), yas = Date.now() - gecis;   // yeni sekme: tek kullanımlık, 30 sn
      localStorage.removeItem('ahu_kapi_gecis');
      if (gecis && yas >= 0 && yas < 30000) sessionStorage.setItem('ahu_kapi', '1');
      acik = sessionStorage.getItem('ahu_kapi') === '1';
    } catch (e) {}
    if (acik) return;
    document.documentElement.style.setProperty('display', 'none', 'important');
    location.replace('./');
  }
  denetle();
  window.addEventListener('pageshow', function (e) { if (e.persisted) denetle(); });   // geri tuşu: bellekten dönen sayfa
})();
