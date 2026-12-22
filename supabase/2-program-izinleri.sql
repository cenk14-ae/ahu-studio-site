-- ============================================================================
-- AHU Studio — 2. adım: KULLANICI BAŞINA PROGRAM İZİNLERİ + antet adı (08.10.2026)
-- kurulum.sql'den SONRA çalışır; birden çok kez çalıştırılabilir.
-- ============================================================================

-- 1) Program kataloğu — hangi dosya hangi programa ait (depo kuralı buradan okur)
--    Arayüzdeki ad/simge config.js'tedir; kimlikler (id) iki yerde AYNI olmalı.
create table if not exists public.programlar (
  id       text primary key,
  ad       text not null,
  dosyalar text[] not null default '{}'
);
alter table public.programlar enable row level security;
drop policy if exists program_oku on public.programlar;
create policy program_oku on public.programlar for select using (auth.uid() is not null);
revoke all on public.programlar from anon;
grant select on public.programlar to authenticated;

insert into public.programlar (id, ad, dosyalar) values
  ('ahu',      'AHU Studio',                  '{index.html,index-sade.html}'),
  ('hesap',    'Hesap Merkezi',               '{araclar/hesap-merkezi.html}'),
  ('batarya',  'Batarya Onay Resmi Kontrolü', '{araclar/batarya.html}'),
  ('order',    'İş Emri & Malzeme Listesi',   '{araclar/order.html}'),
  ('cfd',      'CFD Analiz Raporu',           '{araclar/cfd-rapor.html}'),
  ('rtu',      'RTU Seçim Aracı',             '{araclar/rtu.html}'),
  ('nem',      'Buharlı Nemlendirici Seçimi', '{araclar/buharli-nemlendirici.html}'),
  ('sukacagi', 'Su Kaçağı Koruma Setleri',    '{araclar/su-kacagi.html}'),
  ('plan',     'Ev ve Araç Alım Planı',       '{araclar/ev-arac-plani.html}'),
  ('uvc',      'UV-C Lamba Seçimi',           '{araclar/uvc-lamba.html}'),
  ('otopark',  'Otopark Akış Simülatörü',     '{araclar/otopark-akis.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 2) Kullanıcının açabildiği programlar — yeni kayıt yalnız AHU Studio ile başlar
alter table public.lisanslar add column if not exists programlar text[] not null default '{ahu}';

-- 3) Depo kuralı: geçerli lisans + programa izin. AHU'da rol sürümü belirler
--    (Normal → yalnız sade dosya, Pro → ikisi). Yönetici her şeyi açar.
create or replace function public.dosya_izni(dosya text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.yonetici_mi() or exists (
    select 1 from public.lisanslar l
    where l.user_id = auth.uid()
      and public.lisans_gecerli_mi(l)
      and (
        ( 'ahu' = any(l.programlar)
          and ( dosya = 'index-sade.html' or (dosya = 'index.html' and l.surum = 'tam') ) )
        or exists (
          select 1 from public.programlar p
          where p.id <> 'ahu' and p.id = any(l.programlar) and dosya = any(p.dosyalar) )
      )
  );
$$;

-- 4) Giriş sayfasının sorduğu durum: + izinli programlar + antet adı (Ad Soyad)
create or replace function public.lisans_durumu()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'var',        l.user_id is not null,
    'aktif',      coalesce(l.aktif, false),
    'surum',      l.surum,
    'bitis',      l.bitis,
    'gecerli',    coalesce(public.lisans_gecerli_mi(l), false),
    'yonetici',   public.yonetici_mi(),
    'programlar', coalesce(l.programlar, '{}'),
    'ad',         l.ad
  )
  from (select 1) d
  left join public.lisanslar l on l.user_id = auth.uid();
$$;

-- 5) Yöneticinin kendi Ad Soyad'ı boşsa doldur (antetin ÇİZEN hücresi)
update public.lisanslar set ad = 'Cenk Altınay'
where user_id in (select user_id from public.yoneticiler) and coalesce(ad, '') = '';

-- 6) İkinci parti (08.10.2026) — '.gz' = sıkıştırılmış saklanır, yükleyici çözer
insert into public.programlar (id, ad, dosyalar) values
  ('sartname', 'Şartname Çözümleyici',  '{araclar/sartname-cozumleyici.html.gz}'),
  ('lazer',    'Lazer ERP',             '{araclar/lazer-erp.html}'),
  ('atolye',   'Atölye Hesap Araçları', '{araclar/atolye-hesap-araclari.html}'),
  ('bukum',    'Sac Büküm Simülatörü',  '{araclar/sac-bukum-simulatoru.html}'),
  ('maliyet',  'HVAC Proje Maliyet',    '{araclar/hvac-maliyet.html}'),
  ('kontrol',  'Kontrol Tezgâhı',       '{araclar/kontrol-tezgahi.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 7) 09.10.2026
insert into public.programlar (id, ad, dosyalar) values
  ('plc', 'Otomasyon Atölyesi', '{araclar/plc-atolyesi.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 8) 13.10.2026
insert into public.programlar (id, ad, dosyalar) values
  ('radyal', 'Radyal Fan Tasarım', '{araclar/radyal-fan-tasarim.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 9) 13.10.2026 (öğleden sonra)
insert into public.programlar (id, ad, dosyalar) values
  ('denge', 'Isı Pompalı Rooftop Denge Hesabı', '{araclar/isi-pompasi-rooftop-denge.html}'),
  ('ktatolye', 'Kontrol Tezgâhı Atölyesi', '{araclar/kontrol-tezgahi-atolyesi.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 10) 20.10.2026 — Otopark Projelendirme, Hesap Merkezi'nden ayrı program
insert into public.programlar (id, ad, dosyalar) values
  ('otoproje', 'Otopark Projelendirme', '{araclar/otopark-projelendirme.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 11) 06.11.2026 — AHU Studio Light: DXF -> Otomatik Doldur -> sac / profil / plastik Excel'i (hesap sunucuda,
--     cekirdek işlemi 'light'; sunucu ayrıca 'ahulight' ya da 'ahu' program iznini ister)
insert into public.programlar (id, ad, dosyalar) values
  ('ahulight', 'AHU Studio Light', '{araclar/ahu-light.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 12) 08.11.2026 — Makine Hesap Defteri (G-0020; canlıya uygulandı)
insert into public.programlar (id, ad, dosyalar) values
  ('makine', 'Makine Hesap Defteri', '{araclar/makine-hesap-defteri.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 13) 09.11.2026 — Rooftop Hesap Sihirbazı
insert into public.programlar (id, ad, dosyalar) values
  ('rooftop', 'Rooftop Hesap Sihirbazı', '{araclar/rooftop-hesap-sihirbazi.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 14) 18.11.2026 — Batarya Seçim Programı ve Batarya Fiyat Tahmini
insert into public.programlar (id, ad, dosyalar) values
  ('bsecim', 'Batarya Seçim Programı', '{araclar/batarya-secim-programi.html}'),
  ('bfiyat', 'Batarya Fiyat Tahmini',  '{araclar/batarya-fiyat-tahmini.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 15) 19.11.2026 — Kaynak Çarpılma Simülatörü (STEP → dikiş, ısı/HAZ, çarpılma, mastar, WPS/PQR, kaynak haritası)
insert into public.programlar (id, ad, dosyalar) values
  ('carpilma', 'Kaynak Çarpılma Simülatörü', '{araclar/kaynak-carpilma-simulatoru.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 16) 20.11.2026 — DXF Kulak Tıraşla (birleşik DXF parça köşelerindeki çentikten taşan kulakları keser)
insert into public.programlar (id, ad, dosyalar) values
  ('kulak', 'DXF Kulak Tıraşla', '{araclar/kulak-tirasla.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 17) 25.11.2026 — Chiller Hesap Sihirbazı (hava soğutmalı chiller: kompresör, evaporatör, kondenser, denge, SEER, rapor)
insert into public.programlar (id, ad, dosyalar) values
  ('chiller', 'Chiller Hesap Sihirbazı', '{araclar/chiller-hesap-sihirbazi.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 18) 16.12.2026 — SMM Mekanik Tesisat Rehberi (hesap + mevzuat; hesaplar Hesap Merkezi araçlarının kopyası)
insert into public.programlar (id, ad, dosyalar) values
  ('smm', 'SMM Mekanik Tesisat Rehberi', '{araclar/smm-rehberi.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;

-- 19) 22.12.2026 — Filtre Seçim Aracı ve Punch CAM
insert into public.programlar (id, ad, dosyalar) values
  ('filtre', 'Filtre Seçim Aracı', '{araclar/filtre-secim-araci.html}'),
  ('punch', 'Punch CAM', '{araclar/punch-cam.html}')
on conflict (id) do update set ad = excluded.ad, dosyalar = excluded.dosyalar;
