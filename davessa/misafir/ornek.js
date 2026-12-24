// Örnek misafir listesi (#ornek). İsimler kurgudur, sunucuya hiçbir şey gitmez, sayfa kapanınca değişiklikler silinir.
window.DVORNEK = (() => {
  if (location.hash.toLowerCase() !== '#ornek') return null;
  const S = 36e5, G = 24 * S, z = Date.now(), iki = n => String(n).padStart(2, '0'), gun = n => { const d = new Date(z + n * G); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; };
  const bilgi = { kod: 'ORNEK', ad: 'Lara ve Hazar', tur: 'cift', tarih: gun(96), saat: '19:00', mekan: '', son: gun(66), kisi: true };
  const H = `Aylin Sezer|2|evet|a|2|Heyecanla bekliyoruz, sizi çok seviyoruz.
Baran Ateş|1|evet|b|5|
Defne ve Kaan Uysal|4|evet|a|9|Çocuklarla birlikte geliyoruz.
Deniz Aksoy|2|evet|b|14|
Ece Tunalı|1|evet|a|20|Dans pistinde görüşürüz.
Emir Sönmez|2|evet|b|26|
Gülsüm teyze|3|evet|a|31|Allah mesut etsin kuzularım.
İdil Karaca|2|evet|a|48|
Kerem Oral|2|evet|b|52|
Leyla ve Tuna Erdem|2|evet|a|70|İstanbul’a biletimizi aldık.
Mira Soylu|1|evet|a|75|
Orhan amca|5|evet|b|98|
Pelin Güney|2|evet|a|120|
Rüya Çetin|2|evet|a|130|
Umut Saygın|2|evet|b|150|
Ada Kurtuluş|2|yok|a||
Can Barlas|2|yok|b||
Ilgın Tekin|1|yok|a||
Mert Alkan|3|yok|b||
Selin Aras|2|yok|a||
Yaman ailesi|4|yok|b||
Bora Ünal|2|hayir|b|40|O hafta yurt dışındayım, kalbim sizinle.
Nil Özer|1|hayir|a|66|`;
  let L = H.split('\n').map((x, i) => { const [ad, k, d, taraf, s, msj] = x.split('|'); return { id: 'o' + i, ad, k: +k, d, taraf, tel: `0532 000 00 ${iki(i + 1)}`, msj: msj || '', t: z, ...(s ? { on: z - s * S } : {}) }; }), no = 100;
  const sade = a => String(a || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim(), kisi = k => Math.min(20, Math.max(1, Math.round(+k || 1)));
  const ist = async g => {
    if (g.islem === 'misafir') return { bilgi, liste: L.map(m => ({ ...m })) };
    if (g.islem === 'misafir-ekle') { const ad = new Set(L.map(m => sade(m.ad))), Y = []; for (const x of g.liste) { const n = sade(x.ad); if (n.length < 2 || ad.has(n)) continue; ad.add(n); Y.push({ id: 'o' + no++, ad: x.ad.trim(), tel: x.tel || '', k: kisi(x.k), d: 'yok', taraf: x.taraf || '', msj: '', t: Date.now() }); } L = [...L, ...Y]; return { eklenen: Y.length, liste: L.map(m => ({ ...m })) }; }
    if (g.islem === 'misafir-duzen') { const m = L.find(x => x.id === g.id); if (g.ad.trim().length < 2) throw new Error('İsim boş olamaz.'); Object.assign(m, { ad: g.ad.trim(), tel: g.tel, k: kisi(g.k), taraf: g.taraf || '' }); if (g.d && g.d !== m.d) { m.d = g.d; m.on = 0; m.el = Date.now(); } return { misafir: { ...m } }; }
    if (g.islem === 'misafir-sil') { L = L.filter(x => x.id !== g.id); return { ok: true }; }
    if (g.islem === 'misafir-ayar') { bilgi.son = g.son || ''; return { bilgi: { ...bilgi } }; }
    return { ok: true };
  };
  /* canlı yanıtın nasıl düştüğünü göstermek için bir örnek misafir birkaç saniye sonra yanıt verir */
  const yanit = () => { const m = L.find(x => x.id === 'o19' && x.d === 'yok'); if (!m) return null; Object.assign(m, { d: 'evet', on: Date.now(), msj: 'Mektubu açarken gözlerim doldu, geliyoruz!' }); return m; };
  return { ist, yanit };
})();
