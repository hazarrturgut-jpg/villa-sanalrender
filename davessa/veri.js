// Koleksiyon. u: /davetiyeN klasörü · c: kategori · v: örnekte bulunan özellikler
// v harfleri: g geri sayım, k konum, l LCV, t takvime ekle, m müzik/ses, d iki dil, p program
window.DV = (() => {
  const KAT = [
    ['dugun', 'Düğün'], ['nisan', 'Nişan'], ['kina', 'Kına'], ['dogum', 'Doğum günü'],
    ['baby', 'Baby shower'], ['cinsiyet', 'Cinsiyet partisi'], ['sunnet', 'Sünnet']
  ].map(([id, ad]) => ({ id, ad }));
  const PAKET = { zarif: 'Zarif', premium: 'Premium', atolye: 'Atölye' };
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
  const ozel = { u: 0, c: '', s: 'ozel', n: 'Size özel tasarım', t: 'Sıfırdan, yalnızca sizin için çizilir.' };
  const bul = u => (+u === 0 ? ozel : T.find(d => d.u === +u));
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
  return { KAT, PAKET, OZ, T, ozel, bul, yol, para, kacis, istek };
})();
window.DVZ = {"1":"#e2d8cb","2":"#e3d8cb","3":"#e5d6c9","4":"#dad5d4","5":"#dad1dd","6":"#e1cdd1","7":"#e6c8c8","8":"#e1d7cd","9":"#e1d7cd","10":"#c8e6d3","11":"#e6c8ca","12":"#dbded0","13":"#e2d8cc","14":"#e1d8cd","15":"#ded0d8","16":"#e6c9c8","17":"#cdd7e1","18":"#e5cbc9","19":"#d4dada","20":"#e1d8cd","21":"#dfcfd0","22":"#e4cacb","23":"#e6c8c8","24":"#e6c8cb","25":"#e4d3ca","26":"#e6c8c8"}; // kart zemin renkleri
