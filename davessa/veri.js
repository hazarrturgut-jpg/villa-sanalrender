// Koleksiyon. u: /davetiyeN klasörü · c: kategori · v: örnekte bulunan özellikler
// v harfleri: g geri sayım, k konum, l LCV, t takvime ekle, m müzik/ses, d iki dil, p program, y yemek menüsü, s şarkı önerisi
// c2: ikinci kategori · r: cok (en çok tercih edilen) / fav (favori) · y: yeni · ck: çocuk
window.DV = (() => {
  const KAT = [
    ['dugun', 'Düğün'], ['std', 'Save the Date'], ['nisan', 'Nişan'], ['kina', 'Kına'], ['dogum', 'Doğum günü'],
    ['baby', 'Baby shower'], ['cinsiyet', 'Cinsiyet partisi'], ['sunnet', 'Sünnet']
  ].map(([id, ad]) => ({ id, ad }));
  // fiyat grupları ve davetiyenin bölümleri (sıra, sitedeki sıradır)
  const URUN = { dugun: 'Düğün davetiyesi', std: 'Save the Date', diger: 'Diğer kutlama davetiyesi' };
  const sv = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const BOLUM = [
    { k: 'mesaj', x: 1, m: 1, ad: 'Davet mesajı', a: 'Davetiyenin başında yazacak birkaç cümle.', i: sv('<path d="M4 6.5h16v11H4z"/><path d="m4.5 7 7.5 6 7.5-6"/>') },
    { k: 'dil', m: 1, ad: 'Ek dil', a: 'Misafirleriniz davetiyeyi Türkçenin yanında kendi dilinde de okur.', i: sv('<circle cx="12" cy="12" r="8.2"/><path d="M3.8 12h16.4M12 3.8c2.6 2.5 3.8 5.2 3.8 8.2s-1.2 5.7-3.8 8.2c-2.6-2.5-3.8-5.2-3.8-8.2s1.2-5.7 3.8-8.2Z"/>') },
    { k: 'aile', x: 1, m: 1, ad: 'Aile bilgileri', a: 'Davet eden ailelerin isimleri.', i: sv('<circle cx="8.5" cy="8" r="3"/><circle cx="16.5" cy="9.5" r="2.3"/><path d="M3 19c.300-3.6 2.3-5.5 5.5-5.5S13.7 15.4 14 19M15.5 14.2c3.2-.5 5.1 1.2 5.5 4.3"/>') },
    { k: 'lcv', ad: 'LCV formu', a: 'Misafirleriniz geleceğini bildirir, siz şifreli listenizden görürsünüz.', i: sv('<circle cx="12" cy="12" r="8.2"/><path d="m8.3 12.3 2.5 2.5 5-5.3"/>') },
    { k: 'dilek', x: 1, std: 0, ad: 'Dilek ve temenniler', a: 'Misafirleriniz size birkaç satır bırakır.', i: sv('<path d="M12 19.5S4.5 15 4.5 9.7A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7.5 1.7c0 5.3-7.5 9.8-7.5 9.8Z"/>') },
    { k: 'harita', ad: 'Konum ve harita', a: 'Mekân bilgisi, misafiriniz dokununca haritada açılır.', i: sv('<path d="M12 20.5s6.5-5.7 6.5-10.7a6.5 6.5 0 0 0-13 0c0 5 6.5 10.7 6.5 10.7Z"/><circle cx="12" cy="9.8" r="2.3"/>') },
    { k: 'sayac', ad: 'Geri sayım', a: 'Büyük güne kalan süre davetiyede akar.', i: sv('<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4.5 8 4.5 8 8.5s-8 4-8 8.5M16 3.5c0 4.5-8 4.5-8 8.5s8 4 8 8.5"/>') },
    { k: 'program', ad: 'Program', a: 'Günün akışı, saat saat.', i: sv('<circle cx="12" cy="12" r="8.2"/><path d="M12 7.5V12l3 2"/>') },
    { k: 'menu', ad: 'Yemek menüsü', a: 'Misafirleriniz sofrada ne olduğunu önceden görür.', i: sv('<path d="M7 3.5v6M4.8 3.5v4a2.2 2.2 0 0 0 4.4 0v-4M7 9.7v10.8M16.5 20.5v-7M16.5 13.5c-2 0-2.7-1.7-2.7-4.5 0-3.3 1.3-5.5 2.7-5.5Z"/>') },
    { k: 'sarki', ad: 'Şarkı önerisi', a: 'Misafirleriniz çalmasını istediği şarkıyı kutucuğa yazar, siz listenizde görürsünüz.', i: sv('<path d="M14.5 16.800V5.200l5-1.200v3.600l-5 1.200"/><circle cx="12" cy="16.800" r="2.500"/><path d="M4 6.500h6.500M4 10.500h6.500M4 14.500h3.500"/>') },
    { k: 'iban', ad: 'Hediye hesabı', a: 'Hediyesini havaleyle göndermek isteyenler için.', i: sv('<path d="M4 9.5 12 4.5l8 5M5.5 9.5h13M6.5 17.5v-8M10.2 17.5v-8M13.8 17.5v-8M17.5 17.5v-8M4.5 19.5h15"/>') },
    { k: 'acilis', ad: 'Açılış animasyonu', a: 'Davetiye, tasarımın kendi açılışıyla başlar.', i: sv('<path d="M8.5 6.3v11.4l9-5.7z"/>') },
    { k: 'hikaye', ad: 'Hikâyemiz', a: 'Nasıl tanıştığınızı kendi cümlelerinizle anlatın.', i: sv('<path d="M12 6.500C9.500 4.800 6.800 4.500 4 5v13.500c2.800-.5 5.500-.2 8 1.500 2.500-1.700 5.200-2 8-1.500V5c-2.800-.5-5.500-.2-8 1.500ZM12 6.500V20"/>') },
    { k: 'dress', ad: 'Dress code', a: 'Misafirleriniz ne giyeceğini önceden bilsin.', i: sv('<path d="M12 7.800a2 2 0 1 0-2-2M12 7.800v1.700l8 6.300c.9.7.4 2.200-.8 2.200H4.800c-1.200 0-1.700-1.500-.8-2.200l8-6.300"/>') },
    { k: 'domain', ad: 'Domain', a: 'Davetiyenizin internetteki kendi adresi.', i: sv('<rect x="3.500" y="5" width="17" height="14" rx="3"/><path d="M3.500 9.200h17M6.500 7.100h.01M8.800 7.100h.01M8 14.200h8"/>') },
    { k: 'muzik', ad: 'Müzik', a: 'Davetiye açılınca seçtiğiniz parça çalar.', i: sv('<path d="M9.5 17.5V6l9-1.8v11.5"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="16" cy="15.7" r="2.5"/>') }
  ];
  // düğün tasarımlarının bölümleri: sıra, davetiyenin içindeki sayfa sırasıdır. Diğer bütün kutlamalarda yalnızca SADE seçenekler vardır
  const DBOL = { 4: ['acilis', 'sayac', 'hikaye', 'harita', 'program', 'dress', 'iban', 'lcv'], 2: ['acilis', 'sayac', 'harita', 'program', 'dress', 'lcv'], 7: ['acilis', 'sayac', 'harita', 'dress', 'iban', 'lcv'], 29: ['acilis', 'sayac', 'harita', 'menu', 'sarki', 'lcv'], 30: ['acilis', 'sayac', 'harita', 'program', 'menu', 'dress', 'lcv'] };
  const SADE = ['muzik', 'domain', 'dil'], bk = k => BOLUM.find(b => b.k === k);
  const sade = u => !DBOL[u], bolumler = u => (DBOL[u] ? [...DBOL[u], ...SADE] : SADE).map(bk);
  // Parçalarımız: { id, ad, k: kısa açıklama, s: süre (sn), d: aralık seçiminde çizilen ses dalgası, 60 rakam } · ses dosyası davessa/muzik/<id>.m4a. Yeni parça eklemek için dosyayı koyup buraya bir satır yazmak yeterli
  const MUZIK = [
    { id: 'kanon', ad: 'Kanon', k: 'Pachelbel · piyano ve yaylılar', s: 96, d: '455555565676678888677778878777789989889989999987767887978521' }, { id: 'inci-valsi', ad: 'İnci Valsi', k: 'Piyano ve arp', s: 70, d: '578796677766767867685577888777967696877877768977878997699421' }, { id: 'akdeniz-aksami', ad: 'Akdeniz Akşamı', k: 'Arp ve flüt', s: 93, d: '577887887799788799866889877677778777797677987776668677668431' },
    { id: 'kadife', ad: 'Kadife', k: 'Piyano ve viyolonsel', s: 119, d: '666658567776656888779677898978778767878877777776878777776721' }, { id: 'gymnopedie', ad: 'Gymnopédie No. 1', k: 'Satie · sakin piyano', s: 105, d: '656666989768666678797667656665565588977867666889767866667632' }, { id: 'kucuk-kutlama', ad: 'Küçük Kutlama', k: 'Müzik kutusu', s: 41, d: '377866468867858887756977585977667899976568877668778547942111' },
    { id: 'evet', ad: 'Evet', k: 'Sakin başlar, giderek yükselir', s: 130, d: '233543543554544467677667677665766768788879987999976543443321' },
    // g: yalnızca o kutlamanın davetiyelerinde, listenin başında çıkar (baby, dogum = yetişkin doğum günü, cocuk = çocuk doğum günü, cinsiyet)
    { id: 'ninni-kutusu', g: 'baby', ad: 'Ninni Kutusu', k: 'Müzik kutusu ve arp', s: 82, d: '565657877858877859978779889677788678787898887998896777574431' },
    { id: 'minik-adimlar', g: 'baby', ad: 'Minik Adımlar', k: 'Pizzicato ve marimba, oyuncu', s: 80, d: '556667677566778768777877777877889989878998877777867778977884' },
    { id: 'bulut-besigi', g: 'baby', ad: 'Bulut Beşiği', k: 'Yumuşak piyano ve yaylılar', s: 96, d: '556578688876976889867778898889778887577777978887868977765442' },
    { id: 'pamuk-seker', g: 'baby', ad: 'Pamuk Şeker', k: 'Ukulele ve ıslık, neşeli', s: 77, d: '555777676677788777777778777887888898787889889888888999987872' },
    { id: 'nice-yillara', g: 'dogum', ad: 'Nice Yıllara', k: 'Doğum günü ezgisi, caz üçlüsü', s: 55, d: '778778889887898867778777778777777767777988998899887687774852' },
    { id: 'sampanya', g: 'dogum', ad: 'Şampanya', k: 'Bossa nova, gitar ve vibrafon', s: 72, d: '556666888999978997878988988888888988898988899998999998886861' },
    { id: 'altin-saat', g: 'dogum', ad: 'Altın Saat', k: 'Elektro piyano, dans ritmi', s: 85, d: '666667888889788888888989888987777768878879898998989987776652' },
    { id: 'bir-yas-daha', g: 'dogum', ad: 'Bir Yaş Daha', k: 'Duygulu piyano ve yaylılar', s: 88, d: '556678578698775898557868997877768778888988898898888777443432' },
    { id: 'iyi-ki-dogdun', g: 'cocuk', ad: 'İyi ki Doğdun', k: 'Ksilofon, ukulele ve ıslık', s: 57, d: '776677667666677567677777786888878788867778699898889998775721' },
    { id: 'balon-alayi', g: 'cocuk', ad: 'Balon Alayı', k: 'Neşeli bando', s: 73, d: '556777788877778777778887888877878887788978899999989999987873' },
    { id: 'zip-zip', g: 'cocuk', ad: 'Zıp Zıp', k: 'Marimba ve el çırpma, hareketli', s: 79, d: '445446787787877877878777788998888889889866656799989899898841' },
    { id: 'atlikarinca', g: 'cocuk', ad: 'Atlıkarınca', k: 'Lunapark valsi', s: 60, d: '556567788887667778766777777767776677678999999888899986777863' },
    { id: 'pembe-mi-mavi-mi', g: 'cinsiyet', ad: 'Pembe mi Mavi mi', k: 'Meraklı klarnet ve fagot', s: 77, d: '566668777599988967777768998887787888877877689899888999986564' },
    { id: 'buyuk-an', g: 'cinsiyet', ad: 'Büyük An', k: 'Sakin başlar, orkestrayla coşar', s: 92, d: '445444567676666766677877777787777777778989999899999987788664' },
    { id: 'konfeti', g: 'cinsiyet', ad: 'Konfeti', k: 'Pop, dans ritmi', s: 73, d: '777777788888888888888898988888875655668999999999999999999831' },
    { id: 'minik-kalp', g: 'cinsiyet', ad: 'Minik Kalp', k: 'Kalp atışı, piyano ve viyolonsel', s: 98, d: '445586768676867697668879897777878878989898999899988666544431' }
  ];
  // kutlamaya özel parçaların grubu ve başlığı
  const MGR = { baby: 'Baby shower için', dogum: 'Doğum günü için', cocuk: 'Çocuk doğum günü için', cinsiyet: 'Cinsiyet partisi için' }, mgrup = u => { const d = bul(u) || {}, g = d.ck ? 'cocuk' : d.c; return MGR[g] ? g : ''; };
  // tasarımın kendi parçası; önizlemede bunu çalar. Düğün, nişan, kına ve sünnet satırları davessa/alt.js içindeki listeyle aynı
  const PARCA = { 2: 'inci-valsi', 4: 'akdeniz-aksami', 5: 'zip-zip', 6: 'iyi-ki-dogdun', 7: 'kadife', 9: 'pamuk-seker', 11: 'kadife', 12: 'balon-alayi', 13: 'kanon', 14: 'gymnopedie', 15: 'atlikarinca', 16: 'ninni-kutusu', 17: 'kanon', 18: 'iyi-ki-dogdun', 19: 'inci-valsi', 20: 'pembe-mi-mavi-mi', 21: 'kanon', 22: 'akdeniz-aksami', 23: 'kadife', 24: 'gymnopedie', 25: 'balon-alayi', 26: 'sampanya', 29: 'inci-valsi', 30: 'gymnopedie', 31: 'altin-saat', 32: 'kanon', 33: 'inci-valsi', 34: 'akdeniz-aksami', 35: 'bir-yas-daha', 36: 'bulut-besigi', 37: 'atlikarinca' }, parca = u => PARCA[u] || 'kucuk-kutlama';
  // tasarımdaki örnek isimler: alan adı önerisinde kullanılır
  const ORNEK = { 37: ['Alara', 1], 36: ['Ada'], 35: ['Esin', 23], 31: ['Büşra', 29], 5: ['Kıvanç', 6], 6: ['Derin', 3], 12: ['Kuzey', 4], 15: ['Vera', 1], 18: ['Mira', 3], 25: ['Mina', 1], 26: ['Lara', ''], 16: ['Dora'], 9: ['Dora'], 17: ['Doruk'], 23: ['Lara'] };
  const kat = (d, s) => d.c === 'std' && !s ? d.c2 || 'std' : d.c;
  const grup = (d, s) => { const k = kat(d, s); return k === 'std' || k === 'dugun' ? k : 'diger'; };
  // k: yok = ücretsiz, diger = düğün dışında ücretli, hep = her davetiyede ücretli
  const ucretli = (a, g, k) => { const e = (a.ek || {})[k] || { k: { muzik: 'diger', domain: 'hep', dil: 'hep' }[k] || 'yok' }; return e.k === 'hep' || (e.k === 'diger' && g !== 'dugun'); };
  // ekin fiyatı: düğün davetiyesinde ayrı fiyat varsa o
  const ekD = (a, g, k) => g === 'dugun' && +((a.ek || {})[k] || {}).d > 0, ekF = (a, g, k) => { const e = (a.ek || {})[k] || {}; return +(ekD(a, g, k) ? e.d : e.f) || 0; };
  // b: seçili bölümler. Fiyatı girilmemiş bir kalem varsa toplam 0 döner (fiyat sonradan iletilir)
  // tasarıma özel fiyat varsa o, yoksa türünün fiyatı
  const ozelK = (u, s) => u + (s && bul(u).c2 ? 's' : ''), taban = (a, u, s) => +((a.ozel || {})[ozelK(u, s)] || {}).f || +(a.fiyat || {})[grup(bul(u), s)] || 0;
  function hesap(a, g, b, f) {
    const taban = f === undefined ? +(a.fiyat || {})[g] || 0 : f, ek = BOLUM.filter(x => b[x.k] && ucretli(a, g, x.k)).map(x => ({ k: x.k, ad: x.ad, n: x.k === 'dil' ? b.dil.length : 1, f: ekF(a, g, x.k), d: ekD(a, g, x.k) })).filter(e => e.n);
    return { taban, ek, toplam: taban && ek.every(e => e.f) ? taban + ek.reduce((t, e) => t + e.f * e.n, 0) : 0 };
  }
  const OZ = { g: 'Geri sayım', k: 'Konum', l: 'LCV formu', t: 'Takvime ekle', m: 'Ses', d: 'Türkçe / İngilizce', p: 'Program', y: 'Yemek menüsü', s: 'Şarkı önerisi' };
  const T = [
    { u: 37, c: 'dogum', s: 'boncuk-sato', n: 'Boncuk Şato', t: 'Pembe kurdele çözülür, boncuktan bir şato gözünüzün önünde işlenir.', v: 't', y: 1, ck: 1 },
    { u: 36, c: 'baby', s: 'boncuk-masali', n: 'Boncuk Masalı', t: 'Pembe kurdele çözülür, kırlangıç uçar, masal boncuk boncuk işlenir.', v: 'mt', y: 1 },
    { u: 35, c: 'dogum', s: 'gumus-isilti', n: 'Gümüş Işıltı', t: 'Gümüş mühürlü zarf açılır, ışıltılar yukarıdan aşağı süzülür.', v: 'mt', y: 1 },
    { u: 34, c: 'nisan', s: 'mor-salkim', n: 'Mor Salkım', t: 'Saten kurdele çözülür, mor salkımların altında isimleriniz belirir.', v: 'mt', y: 1 },
    { u: 33, c: 'std', s: 'altin-yagmur', n: 'Altın Yağmur', t: 'Altın perde iki yana açılır, altın tozlar isimlerinizi yazar.', v: 'm', y: 1 },
    { u: 31, c: 'dogum', s: 'disko-gecesi', n: 'Disko Gecesi', t: 'Simli siyah zarf açılır, disko topları döner, konfeti patlar.', v: 'm', y: 1 },
    { u: 32, c: 'nisan', s: 'masum-ask', n: 'Masum Aşk', t: 'Kırmızı mühürlü zarftan kalpler ve çocukluk fotoğraflarınız çıkar.', v: 'mt', y: 1 },
    { u: 30, c: 'dugun', s: 'yildizli-gece', n: 'Yıldızlı Gece', t: 'Altın mühür ikiye ayrılır, boncuk işlemeli gökyüzü akmaya başlar.', v: 'gkpylmt', y: 1 },
    { u: 29, c: 'dugun', s: 'mercan-avize', n: 'Mercan Avize', t: 'Mercan zarf ağır ağır açılır, avizeli bir düğün sofrası canlanır.', v: 'gkyslmt', y: 1 },
    { u: 4, c: 'dugun', s: 'akdeniz-kurdelesi', n: 'Akdeniz Kurdelesi', t: 'Kurdele çözülür, suluboya Akdeniz kıyısı belirir.', v: 'gklmdp', r: 'fav' },
    { u: 22, c: 'std', s: 'bahce-cesmesi', n: 'Bahçe Çeşmesi', t: 'Saten kurdele çözülür, çiçekli bahçe canlanır.', v: 't', r: 'cok' },
    { u: 7, c: 'dugun', s: 'kirmizi-perde', n: 'Kırmızı Perde', t: 'Simlere dokunulur, kadife perde aralanır.', v: 'glmtd', r: 'fav' },
    { u: 24, c: 'std', s: 'ask-mektubu', n: 'Aşk Mektubu', t: 'Mühürlü bordo zarftan gümüş çerçeveli bir sürpriz çıkar.', v: 'gt', r: 'cok' },
    { u: 2, c: 'dugun', s: 'inci-perde', n: 'İnci Perde', t: 'İnci tül perde aralanır, mum ışığında uzun bir masa kurulur.', v: 'gklpt', r: 'fav' },
    { u: 11, c: 'std', s: 'bordo-gul', n: 'Bordo Gül', t: 'Kabartma güllü bordo zarf, inci mühür.', v: 'mt', r: 'cok' },
    { u: 21, c: 'std', s: 'zambak', n: 'Zambak', t: 'Yapraklardan örülmüş zarf, dev bir zambak gibi açılır.', v: 't', y: 1 },
    { u: 26, c: 'dogum', s: 'pembe-sampanya', n: 'Pembe Şampanya', t: 'Simli zarf açılır, kadehlere pembe şampanya dolar.', v: 'mt', r: 'cok' },
    { u: 5, c: 'dogum', s: 'uzay-roketi', n: 'Uzay Roketi', t: 'Yıldızların arasında kalkışa hazır bir roket.', v: 'm', r: 'cok', ck: 1 },
    { u: 23, c: 'kina', s: 'kadife-yelpaze', n: 'Kadife Yelpaze', t: 'Yelpazeler açılır, kadife kapıdan kına gecesine girilir.', v: 't', y: 1 },
    { u: 20, c: 'cinsiyet', s: 'bir-masal-basliyor', n: 'Bir Masal Başlıyor', t: 'Masal kitabı açılır, periler sihrini yapar: şövalye mi, prenses mi?', v: 't', y: 1 },
    { u: 18, c: 'dogum', s: 'masal-kitabi', n: 'Masal Kitabı', t: 'Kitabın sayfalarından pembe bir şato yükselir.', v: 't', y: 1, ck: 1 },
    { u: 19, c: 'nisan', s: 'mavi-porselen', n: 'Mavi Porselen', t: 'Fiyonk çözülür, porselen mavisi bir bahçe belirir.', v: 't', y: 1 },
    { u: 25, c: 'dogum', s: 'ayicik-balonlari', n: 'Ayıcık Balonları', t: 'Zarftan balonlar yükselir, iki ayıcık karşılar.', v: 't', y: 1, ck: 1 },
    { u: 17, c: 'sunnet', s: 'kraliyet-mavisi', n: 'Kraliyet Mavisi', t: 'Kabartma mavi zarf, altın taç mühür.', v: 'mt', y: 1 },
    { u: 13, c: 'std', s: 'fildisi-dantel', n: 'Fildişi Dantel', t: 'Dantel zarf açılır, kırmızı pullar saçılır.', v: 'mtd' },
    { u: 14, c: 'std', s: 'zeytin-lale', n: 'Zeytin Lale', t: 'Zeytin yeşili zarf, mum ışığında lale bahçesi.', v: 'mt' },
    { u: 16, c: 'baby', s: 'leylek-evi', n: 'Leylek Evi', t: 'Leylek uçar, pembe masal evi açılır.', v: 'm' },
    { u: 9, c: 'baby', s: 'oh-baby', n: 'Oh Baby', t: 'Zarftan ayıcık pikniği ve balonlar çıkar.', v: 'm' },
    { u: 6, c: 'dogum', s: 'gokkusagi-unicorn', n: 'Gökkuşağı Unicorn', t: 'Pastel bulutlar ve sihirli bir unicorn.', v: 'm', ck: 1 },
    { u: 12, c: 'dogum', s: 'dinozor-vadisi', n: 'Dinozor Vadisi', t: 'Zarftan volkan ve dinozor ormanı çıkar.', v: 'm', ck: 1 },
    { u: 15, c: 'dogum', s: 'atlikarinca', n: 'Atlıkarınca', t: 'Lila zarf, dönen atlıkarınca ve balonlar.', v: 'm', ck: 1 }
  ];
  // vitrin: panelden gizlenen tasarımlar, etiketler ve sıra. HEP katalogun tamamı, T sitede görünenlerdir
  const HEP = T.map(d => { d.r0 = d.r; d.y0 = d.y; return d; });
  function vitrin(tas, sira) {
    tas = tas || {}; sira = sira || []; const once = T.map(d => d.u + (d.r || '') + (d.y || '')).join();
    HEP.forEach(d => { const e = (tas[d.u] || {}).e; d.r = e === undefined ? d.r0 : e === 'cok' || e === 'fav' ? e : undefined; d.y = e === undefined ? d.y0 : e === 'yeni' ? 1 : undefined; });
    const yer = d => { const i = sira.indexOf(d.u); return i < 0 ? HEP.indexOf(d) - (sira.length ? 1000 : -1000) : i; }; // sıralama kaydedildikten sonra eklenen yeni tasarım en başta durur
    T.splice(0, T.length, ...HEP.filter(d => !(tas[d.u] || {}).g).sort((a, b) => yer(a) - yer(b))); return once !== T.map(d => d.u + (d.r || '') + (d.y || '')).join();
  }
  try { const v = JSON.parse(localStorage.getItem('dv_vitrin')); if (v) vitrin(v.tas, v.sira); } catch (e) {}
  const bul = u => HEP.find(d => d.u === +u);
  const yol = u => '/davetiye' + (+u === 1 ? '' : u) + '/';
  const para = v => '₺' + Number(v).toLocaleString(window.DVD && DVD.en ? 'en-GB' : 'tr-TR');
  const kacis = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function istek(govde, basliklar, ek) {
    let r, j;
    try { r = await fetch('/api/davessa' + (ek || ''), govde ? { method: 'POST', headers: { 'Content-Type': 'application/json', ...(basliklar || {}) }, body: JSON.stringify(govde) } : {}); j = await r.json(); }
    catch (e) { throw Object.assign(new Error('Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.'), { ag: true }); }
    if (!r.ok) throw Object.assign(new Error(j.hata || 'Bir sorun oluştu.'), { kod: r.status, ayar: j.ayar });
    return j;
  }
  const AY = (window.DVD && DVD.en) ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  return { KAT, URUN, BOLUM, OZ, T, HEP, vitrin, MUZIK, MGR, mgrup, parca, ORNEK, AY, bul, kat, grup, sade, bolumler, ucretli, hesap, taban, ozelK, ekF, yol, para, kacis, istek };
})();
window.DVZ = {"1":"#e2d8cb","2":"#e3d8cb","3":"#e5d6c9","4":"#dad5d4","5":"#dad1dd","6":"#e1cdd1","7":"#e6c8c8","8":"#e1d7cd","9":"#e1d7cd","10":"#c8e6d3","11":"#e6c8ca","12":"#dbded0","13":"#e2d8cc","14":"#e1d8cd","15":"#ded0d8","16":"#e6c9c8","17":"#cdd7e1","18":"#e5cbc9","19":"#d4dada","20":"#e1d8cd","21":"#dfcfd0","22":"#e4cacb","23":"#e6c8c8","24":"#e6c8cb","25":"#e4d3ca","26":"#e6c8c8","27":"#ccdad2","28":"#d3dde6","29":"#ecd2c4","30":"#cfd6e6","31":"#d8d4cf","32":"#edd3d2","33":"#d3d8e4","34":"#dfd6e4","35":"#ded8d3","36":"#d3dce7","37":"#ead7d6"}; // kart zemin renkleri
