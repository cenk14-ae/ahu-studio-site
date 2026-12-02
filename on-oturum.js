// KAYITLI OTURUMLA AÇILIŞ (03.12.2026) — Cenk: «bi karttan ana ekrana dönerken giriş ekranına uğruyor kısa süre».
// Sayfa yenilenince oturum denetlenene dek giriş kartı görünüyordu. Tarayıcıda kayıtlı Supabase oturumu varsa (ve sitenin
// nabzı tazeyse — oturum-kapisi.js'in kuralı) <html> «oturum-bekle» sınıfını alır: giriş kartı ve kozmik arka plan
// gizli kalır, yerine sade bir bekleme göstergesi. index.js ilk sonuç ekranında (ana sayfa, program, lisans iletisi,
// giriş formu) sınıfı kaldırır; ne olursa olsun 12 sn sonra kalkar. <head>'de, satır içi betik yasak (CSP) → dış dosya.
(function () {
  'use strict';
  try {
    var var_ = false;
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^sb-.+-auth-token$/.test(k)) { var_ = true; break; } }
    var son = +(localStorage.getItem('ahu_son_nabiz') || 0);
    var cerez = document.cookie.split('; ').some(function (c) { return c.indexOf('ahu_tarayici=') === 0; });
    if (!var_ || !cerez || !son || Date.now() - son > 10 * 60 * 1000) return;
    var h = document.documentElement; h.classList.add('oturum-bekle');
    setTimeout(function () { h.classList.remove('oturum-bekle'); }, 12000);
  } catch (e) {}
})();
