// AHU Studio — site ayarları
// Supabase paneli → Project Settings → API sayfasındaki iki değeri buraya yaz.
// "publishable" anahtarı tarayıcıda durmak için yapılmıştır; asıl koruma veritabanındaki
// RLS kurallarıdır (supabase/kurulum.sql). "secret" anahtarını ASLA buraya yazma.
window.AHU_AYAR = {
  SUPABASE_URL: 'https://eqekvkfbysjzueywfiya.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_M2sVgklDJcK-6dcSNEfkcQ_PLsLY-mJ',
  KOVA: 'uygulama',                       // programların durduğu özel depolama kovası
  // Cloudflare Turnstile (robot koruması) — SİTE anahtarı herkese açıktır; GİZLİ anahtar yalnız Supabase'de
  TURNSTILE_SITE_KEY: '0x4AAAAAAFRqsqcVe9JvrZkv',
  LISANS_KONTROL_DK: 30,                  // açıkken lisans kaç dakikada bir yeniden sorulur
  PROGRAM_ONBELLEK: true,                 // 03.12.2026: indirilen program bu tarayıcıda saklansın, değişmediyse yeniden inmesin (program-onbellek.js); false = kapalı

  // PROGRAMLAR — renk = kartın ve sekme simgesinin rengi; simge ikonlar.js'te (anahtar = id).
  // yöneticinin ana sayfasında birer kart olur. İlki varsayılandır:
  // Pro/Normal kullanıcı girişte DOĞRUDAN onu açar (AHU Studio; sade sürüm 31.12.2026'da siteden kaldırıldı).
  // Yeni program eklerken: dosyayı Yönetim → Program dosyaları'ndan yükle, buraya bir
  // satır ekle ve kullanıcıların da açabilmesi gerekiyorsa supabase/kurulum.sql'deki
  // dosya_izni() fonksiyonuna dosya adını ekle (eklenmezse yalnız yönetici açar).
  PROGRAMLAR: [
    { id: 'ahu', renk: '#4d8dff', ad: 'AHU Studio', aciklama: 'Klima santrali panel konfigüratörü: 3B tasarım, DXF üretme, profil kesim listesi ve sac yerleşimi.',
      dosyalar: { tam: 'index.html' } },
    // 06.11.2026 — AHU Studio Light: DXF -> Otomatik Doldur -> sac / profil / plastik Excel'i (hesap sunucuda, işlem 'light')
    { id: 'ahulight', renk: '#36c5d6', ad: 'AHU Studio Light', aciklama: "Santral DXF'lerini yükleyin: kapaklar otomatik doldurulur, sac · profil · plastik analizi Excel olarak iner.", dosyalar: { tek: 'araclar/ahu-light.html' } },
    // Araçlarım (08.10.2026) — yalnız yönetici açar (dosya_izni bu adları vermez)
    { id: 'hesap', renk: '#8b7bff', ad: 'Hesap Merkezi', aciklama: '447 hesap, 7 araç — mekanik tesisat hesapları tek yerde.', dosyalar: { tek: 'araclar/hesap-merkezi.html' } },
    // 20.10.2026 — Hesap Merkezi'ndeki Otopark Projelendirme modülü kendi programına ayrıldı
    { id: 'otoproje', renk: '#f2794e', ad: 'Otopark Projelendirme', aciklama: 'Kapalı otopark duman tahliyesi ve taze hava: kat / zon bazlı şaft debileri, kesitler, karşı basınç, fan seçimi, damper ve jet fan listesi, Excel ve PDF.', dosyalar: { tek: 'araclar/otopark-projelendirme.html' } },
    { id: 'batarya', renk: '#f0b445', ad: 'Batarya Onay Resmi Kontrolü', aciklama: "İmalatçının onay resmini sipariş föyü ve cihaz DXF'iyle karşılaştırır; ölçü ve kasa uyumunu denetler.", dosyalar: { tek: 'araclar/batarya.html' } },
    { id: 'order', renk: '#3fcf8e', ad: 'İş Emri & Malzeme Listesi', aciklama: "Projeler, iş emirleri ve malzeme listeleri; DXF'ten teknik resim ve PDF çıktısı.", dosyalar: { tek: 'araclar/order.html' } },
    { id: 'cfd', renk: '#22b8cf', ad: 'CFD Analiz Raporu', aciklama: 'Otopark jet fan CFD raporunu form üzerinden üretir; yazdır → PDF.', dosyalar: { tek: 'araclar/cfd-rapor.html' } },
    // 03.12.2026 — RTU Seçim Aracı (rtu) ve Isı Pompalı Rooftop Denge Hesabı (denge) KALDIRILDI (Cenk: «artık rooftop hesap sihirbazımız
    // olduğuna göre ısı pompalı rooftop denge hesabı ve rtu seçim aracımızı kaldıralım siteden»); dosyaları kovada (araclar/rtu.html,
    // araclar/isi-pompasi-rooftop-denge.html) duruyor.
    { id: 'nem', renk: '#6fc3ff', ad: 'Buharlı Nemlendirici Seçimi', aciklama: 'Kapasite, ısıtıcı gücü, hazne hacmi, elektrik, buhar hattı ve yıllık işletme gideri — psikrometri ile.', dosyalar: { tek: 'araclar/buharli-nemlendirici.html' } },
    { id: 'sukacagi', renk: '#2ec4a6', ad: 'Su Kaçağı Koruma Setleri', aciklama: 'Aqara ve Tuya tabanlı 5 set: saha durumuna göre öneri, düzenlenebilir fiyat listesi ve maliyet karşılaştırması.', dosyalar: { tek: 'araclar/su-kacagi.html' } },
    { id: 'plan', renk: '#e563c9', ad: 'Ev ve Araç Alım Planı', aciklama: '120 aylık birikim projeksiyonu, BDDK kredi sınırları, kur şoku testi ve tasarruf finansmanı karşılaştırması.', dosyalar: { tek: 'araclar/ev-arac-plani.html' } },
    { id: 'uvc', renk: '#b07cff', ad: 'UV-C Lamba Seçimi', aciklama: 'Klima santrali kasasına UV-C lamba modeli, adedi ve yerleşimi; serpantin ışınımı ve hava dezenfeksiyonu dozu.', dosyalar: { tek: 'araclar/uvc-lamba.html' } },
    { id: 'otopark', renk: '#ef6461', ad: 'Otopark Akış Simülatörü', aciklama: 'Jet fan, egzoz ve basınçlandırmanın 2B akış simülasyonu: ölü bölge, duman yayılımı ve bekleme süresi analizi.', dosyalar: { tek: 'araclar/otopark-akis.html' } },
    // 08.10.2026 ikinci parti. '.gz' dosya: yükleyici açarken çözer (10 MB üstü programlar)
    { id: 'sartname', renk: '#5ce1e6', ad: 'Şartname Çözümleyici', aciklama: 'AHU, rooftop ve IGK şartnamelerini (PDF, Word, Excel, taranmış belge) okuyup çözümler.', dosyalar: { tek: 'araclar/sartname-cozumleyici.html.gz' } },
    { id: 'lazer', renk: '#ff4d9d', ad: 'Lazer ERP', aciklama: 'Lazer kesim üretim yönetimi: işler, planlama ve atölye takibi.', dosyalar: { tek: 'araclar/lazer-erp.html' } },
    { id: 'atolye', renk: '#c9a26b', ad: 'Atölye Hesap Araçları', aciklama: 'Sac/profil ağırlığı, profil kesim planı, DXF metrajı; paslanmaz ve bakır boru/fitings ölçüleri; buhar, kondens, su, hava ve gaz hesapları.', dosyalar: { tek: 'araclar/atolye-hesap-araclari.html' } },
    { id: 'bukum', renk: '#91a7bd', ad: 'Sac Büküm Simülatörü', aciklama: 'Sac büküm simülasyonu ve büküm raporu.', dosyalar: { tek: 'araclar/sac-bukum-simulatoru.html' } },
    { id: 'maliyet', renk: '#ffd43b', ad: 'HVAC Proje Maliyet', aciklama: 'HVAC projelerinin maliyet hesabı.', dosyalar: { tek: 'araclar/hvac-maliyet.html' } },
    { id: 'kontrol', renk: '#a9e34b', ad: 'Kontrol Tezgâhı', aciklama: 'Nem alma santrali kontrol tezgâhı: santral tasarımı, ESP32 yazılımı (.bin) ve kaynak kodu.', dosyalar: { tek: 'araclar/kontrol-tezgahi.html' } },
    // 09.10.2026
    { id: 'plc', renk: '#ff6b6b', ad: 'Otomasyon Atölyesi', aciklama: 'PLC ve elektrik-elektronik devre simülasyonu: pano kurma, kumanda devreleri ve otomasyon denemeleri.', dosyalar: { tek: 'araclar/plc-atolyesi.html' } },
    // 13.10.2026
    { id: 'radyal', renk: '#20c997', ad: 'Radyal Fan Tasarım', aciklama: 'Debi ve basınçtan radyal fan tasarımı: çark ölçüleri, kanat açıları, kasa, şaft, motor seçimi ve çizimler.', dosyalar: { tek: 'araclar/radyal-fan-tasarim.html' } },
    { id: 'ktatolye', renk: '#94d82d', ad: 'Kontrol Tezgâhı Atölyesi', aciklama: 'Nem alma santrali otomasyonu dersleri: psikrometri, pano ve alet tanıma, kablolama tahtası ve canlı santral denemeleri.', dosyalar: { tek: 'araclar/kontrol-tezgahi-atolyesi.html' } },
    // 08.11.2026 — Makine Hesap Defteri (G-0020)
    { id: 'makine', renk: '#e8590c', ad: 'Makine Hesap Defteri', aciklama: 'Makine mühendisliği lisans müfredatındaki hesaplar: statik, mukavemet, dinamik, titreşim, termodinamik, akışkanlar, sayısal yöntemler.', dosyalar: { tek: 'araclar/makine-hesap-defteri.html' } },
    // 09.11.2026 — Rooftop Hesap Sihirbazı
    { id: 'rooftop', renk: '#fa5252', ad: 'Rooftop Hesap Sihirbazı', aciklama: 'Adım adım rooftop hesabı: karışım havası, Friterm PDF çıktısından evaporatör ve kondenser kontrolü, kompresör dengesi, ısı pompası, fanlar, hatlar ve rapor.', dosyalar: { tek: 'araclar/rooftop-hesap-sihirbazi.html' } },
    // 18.11.2026 — Batarya Seçim Programı ve Batarya Fiyat Tahmini
    { id: 'bsecim', renk: '#748ffc', ad: 'Batarya Seçim Programı', aciklama: 'Lamelli borulu batarya hesabı ve seçimi: su / glikol, DX evaporatör ve kondenser, buharlı ısıtıcı; toplu seçim, maliyet, kalibrasyon ve rapor.', dosyalar: { tek: 'araclar/batarya-secim-programi.html' } },
    { id: 'bfiyat', renk: '#f59f00', ad: 'Batarya Fiyat Tahmini', aciklama: 'Friterm seçim çıktısını bırakın: Friterm, ThermoWay ve AC Tech tekliflerini, malzeme dökümünü ve birim fiyatları tahmin eder.', dosyalar: { tek: 'araclar/batarya-fiyat-tahmini.html' } },
    // 19.11.2026 — Kaynak Çarpılma Simülatörü (Cenk: «yeni program var sitemize ekleyeceğimiz»)
    { id: 'carpilma', renk: '#ff922b', ad: 'Kaynak Çarpılma Simülatörü', aciklama: 'STEP parçasından dikişleri bulur: ısı ve HAZ, 3B çarpılma, mastar (3-2-1 dayama, kelepçe), WPS / PQR, kaynak haritası ve rapor.', dosyalar: { tek: 'araclar/kaynak-carpilma-simulatoru.html' } },
    // 20.11.2026 — DXF Kulak Tıraşla (Cenk: «köşelerinde kulak gibi uzantılar var, bunu otomatik yapacak program lazım» · «ayrı kart olsun»)
    { id: 'kulak', renk: '#e599f7', ad: 'DXF Kulak Tıraşla', aciklama: 'Birleşik DXF’leri bırakın: parça köşelerinde çentikten taşan kulakları bulur, çentiği düz L basamağına çevirir; önce / sonra görünümü ve tıraşlı DXF.', dosyalar: { tek: 'araclar/kulak-tirasla.html' } },
    // 25.11.2026 — Chiller Hesap Sihirbazı (Cenk: «rooftop hesap sihirbazı yapmıştık … şimdi chiller hesap sihirbazı yapalım aynı şekilde ama ondan ayrı kart olarak olsun»)
    { id: 'chiller', renk: '#3bc9db', ad: 'Chiller Hesap Sihirbazı', aciklama: 'Hava soğutmalı chiller adım adım: scroll / vidalı kompresör, BPHE ya da shell & tube evaporatör, lamelli ya da mikrokanal kondenser, sistem dengesi, performans tablosu, SEER ve rapor.', dosyalar: { tek: 'araclar/chiller-hesap-sihirbazi.html' } },
    // 16.12.2026 — SMM Mekanik Tesisat Rehberi (Cenk: «sitemize yeni bir kart ekliycez … içinde bütün olması gereken hesaplar olucak ve öğrenilmesi gereken bütün mevzuatlar yer alıcak»; hesaplar Hesap Merkezi’nden)
    { id: 'smm', renk: '#4dabf7', ad: 'SMM Mekanik Tesisat Rehberi', aciklama: 'Proje müellifi için hesap ve mevzuat: ısı yükü, debi, kanal-fan, duman tahliye ve basınçlandırma hesapları; yangın, enerji ve meslek mevzuatı, 2007 ↔ 2026 yangın yönetmeliği, soru kartları ve 8 haftalık plan.', dosyalar: { tek: 'araclar/smm-rehberi.html' } },
    // 17.12.2026 — AHU Studio · Alarko 39HQ (Cenk: «ahu studio alarko modu ekleyelim ama bana özel olsun … bizimkileri bozma» · «kısacası alarko tasarımını yapabilmektir amaç»).
    // YALNIZ YÖNETİCİ: programlar kataloğuna (2-program-izinleri.sql) EKLENMEDİ → dosya_izni yalnız yonetici_mi() ile geçer;
    // yalnizYonetici: yönetim panelinde atama düğmesi çıkmaz, kullanıcı ana sayfasında görünmez (kontrolcu 17.12).
    // Dosya: SANTRAL APP/index.html (tam) KOPYASINA Alarko yaması (yeni programlar/alarko-kaynak/studio/uret-studio.mjs) — AHU Studio'ya dokunulmaz.
    { id: 'alarko', yalnizYonetici: true, renk: '#d9480f', ad: 'AHU Studio · Alarko 39HQ', aciklama: 'AHU Studio’nun kendisi + Alarko 39HQ çıktısı: tasarımı Alarko modülüne çevirir; panel ve kapı DXF açınımları (gerçek Alarko şablonundan), malzeme Excel’i, sac yerleşimi ve profil kesimi.', dosyalar: { tek: 'araclar/alarko-studio.html' } },
    // 22.12.2026 — Filtre Seçim Aracı (Point Tema) ve Punch CAM (kendi görünümünde) — Cenk: «sitemize 2 yeni kart geliyor … temamızı sadece filter seçim aracına yap puncha yapma»
    { id: 'filtre', renk: '#66d9e8', ad: 'Filtre Seçim Aracı', aciklama: 'Debi, tür ve sınıfa göre torba, kompakt, panel, HEPA ve karbon filtre seçimi: 592 / 610 modül yerleşimleri, kasaya sığma, kör panel, ön yüz hızı ve katalog basınç kaybı.', dosyalar: { tek: 'araclar/filtre-secim-araci.html' } },
    { id: 'punch', renk: '#ff7a1a', ad: 'Punch CAM', aciklama: 'Durma TP63 punch için DXF’ten takım atama, sac yerleşimi ve stok, vuruş simülasyonu ve NC çıktısı.', dosyalar: { tek: 'araclar/punch-cam.html' } },
  ]
};
// Eski adla okuyan kod için (yönetim sayfasının dosya listesi)
window.AHU_AYAR.DOSYALAR = window.AHU_AYAR.PROGRAMLAR[0].dosyalar;
