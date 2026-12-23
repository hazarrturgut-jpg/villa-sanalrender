// Koleksiyon. u: /davetiyeN klasörü · c: kategori · v: örnekte bulunan özellikler
// v harfleri: g geri sayım, k konum, l LCV, t takvime ekle, m müzik/ses, d iki dil, p program
window.DV = (() => {
  const KAT = [
    ['dugun', 'Düğün'], ['nisan', 'Nişan'], ['kina', 'Kına'], ['dogum', 'Doğum günü'],
    ['baby', 'Baby shower'], ['cinsiyet', 'Cinsiyet partisi'], ['sunnet', 'Sünnet']
  ].map(([id, ad]) => ({ id, ad }));
  // fiyat grupları ve davetiyenin bölümleri (sıra, sitedeki sıradır)
  const URUN = { dugun: 'Düğün ve nişan davetiyesi', diger: 'Diğer kutlama davetiyesi', std: 'Save the Date' };
  const sv = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const BOLUM = [
    { k: 'mesaj', m: 1, ad: 'Davet mesajı', a: 'Davetiyenin başında yazacak birkaç cümle.', i: sv('<path d="M4 6.5h16v11H4z"/><path d="m4.5 7 7.5 6 7.5-6"/>') },
    { k: 'dil', m: 1, ad: 'Ek dil', a: 'Yabancı misafirleriniz davetiyeyi kendi dilinde okur.', i: sv('<circle cx="12" cy="12" r="8.2"/><path d="M3.8 12h16.4M12 3.8c2.6 2.5 3.8 5.2 3.8 8.2s-1.2 5.7-3.8 8.2c-2.6-2.5-3.8-5.2-3.8-8.2s1.2-5.7 3.8-8.2Z"/>') },
    { k: 'aile', m: 1, ad: 'Aile bilgileri', a: 'Davet eden ailelerin isimleri.', i: sv('<circle cx="8.5" cy="8" r="3"/><circle cx="16.5" cy="9.5" r="2.3"/><path d="M3 19c.300-3.6 2.3-5.5 5.5-5.5S13.7 15.4 14 19M15.5 14.2c3.2-.5 5.1 1.2 5.5 4.3"/>') },
    { k: 'lcv', ad: 'LCV formu', a: 'Misafirleriniz geleceğini bildirir, siz şifreli listenizden görürsünüz.', i: sv('<circle cx="12" cy="12" r="8.2"/><path d="m8.3 12.3 2.5 2.5 5-5.3"/>') },
    { k: 'dilek', std: 0, ad: 'Dilek ve temenniler', a: 'Misafirleriniz size birkaç satır bırakır.', i: sv('<path d="M12 19.5S4.5 15 4.5 9.7A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7.5 1.7c0 5.3-7.5 9.8-7.5 9.8Z"/>') },
    { k: 'harita', ad: 'Konum ve harita butonu', a: 'Mekân bilgisi ve tek dokunuşla yol tarifi.', i: sv('<path d="M12 20.5s6.5-5.7 6.5-10.7a6.5 6.5 0 0 0-13 0c0 5 6.5 10.7 6.5 10.7Z"/><circle cx="12" cy="9.8" r="2.3"/>') },
    { k: 'sayac', ad: 'Geri sayım', a: 'Büyük güne kalan süre davetiyede akar.', i: sv('<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4.5 8 4.5 8 8.5s-8 4-8 8.5M16 3.5c0 4.5-8 4.5-8 8.5s8 4 8 8.5"/>') },
    { k: 'program', ad: 'Program', a: 'Günün akışı, saat saat.', i: sv('<circle cx="12" cy="12" r="8.2"/><path d="M12 7.5V12l3 2"/>') },
    { k: 'menu', ad: 'Yemek menüsü', a: 'Servis edilecek yemekler.', i: sv('<path d="M7 3.5v6M4.8 3.5v4a2.2 2.2 0 0 0 4.4 0v-4M7 9.7v10.8M16.5 20.5v-7M16.5 13.5c-2 0-2.7-1.7-2.7-4.5 0-3.3 1.3-5.5 2.7-5.5Z"/>') },
    { k: 'iban', ad: 'Hediye hesabı', a: 'Havaleyle göndermek isteyenlere IBAN’ınız.', i: sv('<path d="M4 9.5 12 4.5l8 5M5.5 9.5h13M6.5 17.5v-8M10.2 17.5v-8M13.8 17.5v-8M17.5 17.5v-8M4.5 19.5h15"/>') },
    { k: 'acilis', ad: 'Açılış animasyonu', a: 'Davetiye, tasarımın kendi açılışıyla başlar.', i: sv('<path d="M8.5 6.3v11.4l9-5.7z"/>') },
    { k: 'muzik', ad: 'Müzik', a: 'Davetiye açılınca seçtiğiniz parça çalar.', i: sv('<path d="M9.5 17.5V6l9-1.8v11.5"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="16" cy="15.7" r="2.5"/>') }
  ];
  const STDB = ['mesaj', 'dil', 'sayac', 'acilis', 'muzik']; // Save the Date yalnızca isim ve tarih duyurur
  const grup = (d, std) => std ? 'std' : ['dugun', 'nisan'].includes(d.c) ? 'dugun' : 'diger';
  const bolumler = std => BOLUM.filter(b => !std || STDB.includes(b.k));
  const ucretli = (a, g, k) => { const e = (a.ek || {})[k]; return !!e && (e.k === 'hep' || (e.k === 'diger' && g === 'diger')); };
  // b: seçili bölümler. Fiyatı girilmemiş bir kalem varsa toplam 0 döner (fiyat sonradan iletilir)
  function hesap(a, g, b) {
    const taban = +(a.fiyat || {})[g] || 0, ek = BOLUM.filter(x => b[x.k] && ucretli(a, g, x.k)).map(x => ({ k: x.k, ad: x.ad, n: x.k === 'dil' ? b.dil.length : 1, f: +a.ek[x.k].f || 0 })).filter(e => e.n);
    return { taban, ek, toplam: taban && ek.every(e => e.f) ? taban + ek.reduce((t, e) => t + e.f * e.n, 0) : 0 };
  }
  const OZ = { g: 'Geri sayım', k: 'Yol tarifi', l: 'LCV formu', t: 'Takvime ekle', m: 'Ses', d: 'Türkçe / İngilizce', p: 'Program' };
  const T = [
    { u: 21, c: 'dugun', s: 'zambak', n: 'Zambak', t: 'Yapraklardan örülmüş zarf, dev bir zambak gibi açılır.', v: 't', y: 1 },
    { u: 22, c: 'dugun', s: 'bahce-cesmesi', n: 'Bahçe Çeşmesi', t: 'Saten kurdele çözülür, çiçekli bahçe canlanır.', v: 't', y: 1 },
    { u: 24, c: 'dugun', s: 'ask-mektubu', n: 'Aşk Mektubu', t: 'Mühürlü bordo zarftan gümüş çerçeveli bir sürpriz çıkar.', v: 'gt', y: 1 },
    { u: 23, c: 'kina', s: 'kadife-yelpaze', n: 'Kadife Yelpaze', t: 'Yelpazeler açılır, kadife kapıdan kına gecesine girilir.', v: 't', y: 1 },
    { u: 19, c: 'nisan', s: 'mavi-porselen', n: 'Mavi Porselen', t: 'Fiyonk çözülür, porselen mavisi bir bahçe belirir.', v: 't', y: 1 },
    { u: 20, c: 'cinsiyet', s: 'bir-masal-basliyor', n: 'Bir Masal Başlıyor', t: 'Masal kitabı açılır, periler sihrini yapar: şövalye mi, prenses mi?', v: 't', y: 1 },
    { u: 18, c: 'dogum', s: 'masal-kitabi', n: 'Masal Kitabı', t: 'Kitabın sayfalarından pembe bir şato yükselir.', v: 't', y: 1 },
    { u: 26, c: 'dogum', s: 'pembe-sampanya', n: 'Pembe Şampanya', t: 'Simli zarf açılır, kadehlere pembe şampanya dolar.', v: 'mt', y: 1 },
    { u: 25, c: 'dogum', s: 'ayicik-balonlari', n: 'Ayıcık Balonları', t: 'Zarftan balonlar yükselir, iki ayıcık karşılar.', v: 't', y: 1 },
    { u: 17, c: 'sunnet', s: 'kraliyet-mavisi', n: 'Kraliyet Mavisi', t: 'Kabartma mavi zarf, altın taç mühür.', v: 'mt', y: 1 },
    { u: 27, c: 'dugun', s: 'zumrut-zarf', n: 'Zümrüt Zarf', t: 'Mühür kırılır, fildişi kart zümrüt yeşili kadifeden yükselir.', v: 'gkltp', y: 1 },
    { u: 28, c: 'dugun', s: 'beyaz-teras', n: 'Beyaz Teras', t: 'Gül kabartmalı zarf, Boğaz’a bakan beyaz bir terasa açılır.', v: 'gkltp', y: 1 },
    { u: 1, c: 'dugun', s: 'altin-ginkgo', n: 'Altın Ginkgo', t: 'Altın mühür açılır, avizenin altında isimleriniz belirir.', v: 'gklpt' },
    { u: 11, c: 'dugun', s: 'bordo-gul', n: 'Bordo Gül', t: 'Kabartma güllü bordo zarf, inci mühür.', v: 'mt' },
    { u: 13, c: 'dugun', s: 'fildisi-dantel', n: 'Fildişi Dantel', t: 'Dantel zarf açılır, kırmızı pullar saçılır.', v: 'mtd' },
    { u: 14, c: 'dugun', s: 'zeytin-lale', n: 'Zeytin Lale', t: 'Zeytin yeşili zarf, mum ışığında lale bahçesi.', v: 'mt' },
    { u: 2, c: 'dugun', s: 'inci-perde', n: 'İnci Perde', t: 'İnci tül perde aralanır, mum ışığında uzun bir masa kurulur.', v: 'gklpt' },
    { u: 3, c: 'dugun', s: 'sedef-kapi', n: 'Sedef Kapı', t: 'Sedef vitray kapılar güllerle çevrili sayfaya açılır.', v: 'gklt' },
    { u: 4, c: 'dugun', s: 'akdeniz-kurdelesi', n: 'Akdeniz Kurdelesi', t: 'Kurdele çözülür, suluboya Akdeniz kıyısı belirir.', v: 'gklmdp' },
    { u: 7, c: 'dugun', s: 'kirmizi-perde', n: 'Kırmızı Perde', t: 'Simlere dokunulur, kadife perde aralanır.', v: 'gklmtdp' },
    { u: 8, c: 'dugun', s: 'bahce-konagi', n: 'Bahçe Konağı', t: 'Çiçekli konağın kapıları ilk dansa açılır.', v: 'gklmtp' },
    { u: 9, c: 'baby', s: 'oh-baby', n: 'Oh Baby', t: 'Zarftan ayıcık pikniği ve balonlar çıkar.', v: 'm' },
    { u: 16, c: 'baby', s: 'leylek-evi', n: 'Leylek Evi', t: 'Leylek uçar, pembe masal evi açılır.', v: 'm' },
    { u: 5, c: 'dogum', s: 'uzay-roketi', n: 'Uzay Roketi', t: 'Yıldızların arasında kalkışa hazır bir roket.', v: 'm' },
    { u: 6, c: 'dogum', s: 'gokkusagi-unicorn', n: 'Gökkuşağı Unicorn', t: 'Pastel bulutlar ve sihirli bir unicorn.', v: 'm' },
    { u: 10, c: 'dogum', s: 'gatsby-gecesi', n: 'Gatsby Gecesi', t: 'Zümrüt zarf, altın mühür, art deco bir parti.', v: 'm' },
    { u: 12, c: 'dogum', s: 'dinozor-vadisi', n: 'Dinozor Vadisi', t: 'Zarftan volkan ve dinozor ormanı çıkar.', v: 'm' },
    { u: 15, c: 'dogum', s: 'atlikarinca', n: 'Atlıkarınca', t: 'Lila zarf, dönen atlıkarınca ve balonlar.', v: 'm' }
  ];
  const bul = u => T.find(d => d.u === +u);
  const yol = u => '/davetiye' + (+u === 1 ? '' : u) + '/';
  const para = v => '₺' + Number(v).toLocaleString('tr-TR');
  const kacis = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function istek(govde, basliklar) {
    let r, j;
    try { r = await fetch('/api/davessa', govde ? { method: 'POST', headers: { 'Content-Type': 'application/json', ...(basliklar || {}) }, body: JSON.stringify(govde) } : {}); j = await r.json(); }
    catch (e) { throw Object.assign(new Error('Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.'), { ag: true }); }
    if (!r.ok) throw Object.assign(new Error(j.hata || 'Bir sorun oluştu.'), { kod: r.status, ayar: j.ayar });
    return j;
  }
  return { KAT, URUN, BOLUM, OZ, T, bul, grup, bolumler, ucretli, hesap, yol, para, kacis, istek };
})();
window.DVZ = {"1":"#e2d8cb","2":"#e3d8cb","3":"#e5d6c9","4":"#dad5d4","5":"#dad1dd","6":"#e1cdd1","7":"#e6c8c8","8":"#e1d7cd","9":"#e1d7cd","10":"#c8e6d3","11":"#e6c8ca","12":"#dbded0","13":"#e2d8cc","14":"#e1d8cd","15":"#ded0d8","16":"#e6c9c8","17":"#cdd7e1","18":"#e5cbc9","19":"#d4dada","20":"#e1d8cd","21":"#dfcfd0","22":"#e4cacb","23":"#e6c8c8","24":"#e6c8cb","25":"#e4d3ca","26":"#e6c8c8","27":"#ccdad2","28":"#d3dde6"}; // kart zemin renkleri
