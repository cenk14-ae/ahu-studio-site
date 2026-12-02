// Yasal sayfalar (24.11.2026): iletişim e-postası sayfa kaynağında düz yazılmaz (e-posta toplayan botlar),
// index-tanitim.js'teki gibi parçalardan kurulur. Satır içi betik yok (sıkı CSP).
// 02.12.2026 Point Tema (Cenk: «tasarım klasöründeki temayı tamamıyla bizim siteye uygula»): tema + zemin fotoğrafı +
// sıvı cam kurulur; koyu/açık düğmesi (tercih bütün sitede ortak, PT.tema saklar).
(function () {
  'use strict';
  var p = ['cenk.altinay', 'gmail.com'].join(String.fromCharCode(64));
  document.querySelectorAll('.posta').forEach(function (a) { a.textContent = p; a.href = 'mailto:' + p; });

  var PT = window.PT;
  if (!PT) return;   // tema dosyası inmediyse metin yine okunur (yalnız biçimsiz)
  try { PT.tema.baslat(); PT.zemin.kur(); PT.simgeleriKur(); } catch (e) { console.warn('Point Tema', e); }
  var d = document.querySelector('[data-yasal-tema]');
  if (!d) return;
  function yaz() {
    var koyu = PT.tema.oku() !== 'acik';
    d.querySelector('span:not(.pt-simge)').textContent = koyu ? 'Açık tema' : 'Koyu tema';
    d.setAttribute('data-pt-simge', koyu ? 'gunes' : 'ay');
    PT.simgeleriKur(d.parentNode);
  }
  d.addEventListener('click', function () { PT.tema.degistir(); });
  document.addEventListener('pt:tema', yaz);
  yaz();
})();
