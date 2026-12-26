// Panel > Kendi kodum: siteye HTML, CSS, JavaScript ve Liquid bölümü ekleme (yazma, canlı önizleme, yayınlama)
(() => {
'use strict';
const YER = [['Kendin seç', [['sec', 'Önizlemede seçtiğim yer']]], ['Davetiye sayfası (Önizle’ye basınca açılan)', [['dav-ust', 'İsim formunun üstü'], ['dav-form-alt', 'İsim formunun altı'], ['dav-alt', 'Müzik, domain ve ek dil seçeneklerinin altı']]], ['Ana sayfa', [['ust', 'Sayfanın en üstü'], ['koleksiyon-ust', 'Davetiyelerin üstü'], ['koleksiyon-alt', 'Davetiyelerin altı'], ['lcv-alt', 'Misafir listesi bölümünün altı'], ['paylas-alt', 'Paylaşım bölümünün altı'], ['nasil-alt', 'Nasıl çalışır bölümünün altı'], ['icd-alt', 'Neler dahil bölümünün altı'], ['sss-alt', 'Sık sorulan soruların altı'], ['yorum-alt', 'Yorumların altı'], ['son-alt', 'Sayfanın en altı']]], ['Bütün sayfalar', [['sabit', 'Ekranda sabit duran parça'], ['bas', 'Görünmeyen kod (takip kodu, genel CSS)']]]], yerAd = y => (YER.flatMap(g => g[1]).find(x => x[0] === y) || ['', ''])[1];
const HAZIR = [
  ['Açık davetiyenin adı ve fiyatı', '{{ davetiye.ad }} {{ davetiye.fiyat | money }}\n'],
  ['Davetiyeleri listele', '{% for d in davetiyeler limit: 6 %}\n  <a href="{{ d.link }}">\n    <img src="{{ d.kapak }}" alt="{{ d.ad }}" width="240">\n    <b>{{ d.ad }}</b> {{ d.fiyat | money }}\n  </a>\n{% endfor %}\n'],
  ['Kategorileri listele', '{% for k in kategoriler %}\n  <span>{{ k.ad }} ({{ k.adet }})</span>\n{% endfor %}\n'],
  ['Yorumları listele', '{% for y in yorumlar limit: 3 %}\n  <blockquote>{{ y.metin }}<br><b>{{ y.ad }}</b></blockquote>\n{% endfor %}\n'],
  ['WhatsApp linki', '<a href="{{ site.whatsapp_link }}">WhatsApp’tan yazın</a>\n'],
  ['Instagram linki', '<a href="{{ site.instagram }}">Instagram</a>\n'],
  ['Türkçe ve İngilizce ayrı yazı', '{% if dil == \'en\' %}English text{% else %}Türkçe yazı{% endif %}\n']];
const K = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), kopya = x => JSON.parse(JSON.stringify(x)), TS = 'dv_kodt';
let P, k0, L = [], E = [], D = null, cm = null, cer = null, hazir = false, hataL = '', hataJ = '', eksik = [], gen = 'tel', sf = '', simN = 0, sec = 0, orn = 0, zm = 0, semaS = '', dosyaHedef = null;
try { D = JSON.parse(localStorage.getItem(TS) || 'null'); } catch (e) {}
const taslak = () => { try { D && kirliMi() ? localStorage.setItem(TS, JSON.stringify(D)) : localStorage.removeItem(TS); } catch (e) {} P.kirli(!!(D && kirliMi())); };
const SAYFA = [['', 'Ana sayfa ve davetiyeler'], ['yorumlar', 'Yorumlar'], ['siparis', 'Sipariş takibi'], ['telif', 'Telif hakkı'], ['yasal', 'Yasal sayfalar']];
const dav = b => /^dav-/.test(b.yer) || b.yer === 'sec' && !!b.dv, yerY = b => b.yer === 'sec' ? `${b.sf ? (SAYFA.find(s => s[0] === b.sf) || ['', ''])[1] + ': ' : b.dv ? 'Davetiye sayfası: ' : ''}${b.et ? `“${b.et}”` : 'seçilen yer'} ${b.yon ? 'altında' : 'üstünde'}` : yerAd(b.yer), D0 = window.DV, hdAd = h => !h ? 'Bütün davetiyelerde' : h[0] === 'k' ? ((D0.KAT.find(k => 'k:' + k.id === h) || {}).ad || '') + ' davetiyelerinde' : (D0.HEP.find(d => 'u:' + d.u === h) || {}).n || 'Tek davetiyede';
const imza = b => JSON.stringify([b.ad, b.yer, b.kod, b.ay, b.hd || '', b.yer === 'sec' ? [b.hedef, b.yon, b.sf] : 0]), kirliMi = () => D && imza(D.b) !== D.ilk;
const yukle = (u, css) => new Promise((ok, er) => { const s = document.createElement(css ? 'link' : 'script'); if (css) { s.rel = 'stylesheet'; s.href = u; } else s.src = u; s.onload = ok; s.onerror = () => er(new Error('Editör yüklenemedi, sayfayı yenileyin.')); document.head.append(s); });
let edY; const editorYukle = () => edY = edY || yukle('editor.js?v=1').then(() => {
  const C = window.CodeMirror; C.defineMode('dvliquid', c => C.overlayMode(C.getMode(c, 'htmlmixed'), { token(s) { if (s.match('{{') || s.match('{%')) { let x; while ((x = s.next()) != null) if ((x === '}' || x === '%') && s.peek() === '}') { s.next(); break; } return 'liquid'; } while (s.next() != null && !s.match('{{', false) && !s.match('{%', false)); return null; } }, true));
}).catch(h => { edY = null; throw h; });
let cssY; const cssYukle = () => cssY = cssY || yukle('kod.css?v=3', 1).catch(() => {});

/* ---- sunucu ---- */
async function sakla(Y, m) { const r = await P.ist({ islem: 'kod-kaydet', liste: Y }); L = r.liste; E = r.eski || E; if (m) P.toast(m); }

/* ---- liste ---- */
function liste() {
  cm = cer = null; k0.classList.remove('kdg'); const kart = (b, i) => `<div class="kdb${b.ac ? '' : ' kp'}" data-id="${b.id}"><div class="ys1"><button type="button" data-kyk aria-label="${K(b.ad)} yukarı" ${i ? '' : 'disabled'}>${P.I.yk}</button><button type="button" data-kas aria-label="${K(b.ad)} aşağı" ${i < L.length - 1 ? '' : 'disabled'}>${P.I.as}</button></div><button type="button" class="kdn" data-kac><b>${K(b.ad)}</b><small>${K(yerY(b))}${dav(b) ? ' · ' + hdAd(b.hd) : ''}</small></button><label class="anh"><input type="checkbox" data-kyy ${b.ac ? 'checked' : ''}><i></i><span>${b.ac ? 'Yayında' : 'Kapalı'}</span></label><button type="button" class="btn l" data-kac>Düzenle</button><button type="button" class="ksl" data-ksil data-emin="Silinsin mi?">Sil</button></div>`;
  k0.innerHTML = P.bas('Kendi kodum', '<button type="button" class="btn w" data-kyeni>Bölüm ekle</button>') + `<p class="ack">HTML, CSS, JavaScript ve Shopify’daki gibi Liquid kodu ekleyebilirsiniz. Siz yayınlamadan hiçbir şey sitede görünmez.</p>` + (L.length ? `<div class="kdl">${L.map(kart).join('')}</div>` : P.bosK('Henüz bölüm yok', 'Kodunuzu yapıştırın, sayfada nerede duracağını seçin, önizleyip yayınlayın.', '<button type="button" class="btn w" data-kyeni>İlk bölümü ekle</button>'))
    + (E.length ? `<details class="kt2 kde"><summary><h2>Önceki kayıtlar</h2></summary><p class="ack">Bir şey bozulursa eski haline dönün. Son 10 kayıt tutulur.</p><ul>${E.map(x => `<li><span>${P.tarS(x.t)}<small>${x.n ? x.n + ' bölüm' : 'Bölüm yok'}</small></span><button type="button" class="btn l" data-kger="${x.t}" data-emin="Bu kayda dönülsün mü?">Geri dön</button></li>`).join('')}</ul></details>` : '');
}

/* ---- düzenleme ---- */
const yeniId = () => { let s = ''; const h = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint8Array(8)); for (const x of r) s += h[x % h.length]; return s; };
const ac = b => { D = b ? { b: kopya(b), ilk: imza(b), yeni: 0 } : (() => { const n = { id: yeniId(), ad: '', yer: 'koleksiyon-alt', ac: 0, kod: '', ay: {} }; return { b: n, ilk: imza(n), yeni: 1 }; })(); return duzenle(); };
async function duzenle() {
  hataL = hataJ = ''; eksik = []; semaS = ''; hazir = false; sec = 0; k0.classList.add('kdg'); const b = D.b; sf = b.yer === 'sec' && b.sf || '';
  k0.innerHTML = `<div class="bs2 kdu"><button type="button" class="kgr" data-kgeri>${P.I.ok}<span>Bölümler</span></button><div class="sg" id="kDg"></div></div>
  <div class="kdi"><div class="kds"><div class="kdf"><label class="al1"><span>Bölümün adı</span><input id="kAd" maxlength="80" placeholder="Örn. Kampanya yazısı" value="${K(b.ad)}"></label><label class="al1"><span>Sayfada nerede dursun?</span><select id="kYer">${YER.map(([g, l]) => `<optgroup label="${g}">${l.map(([k, a]) => `<option value="${k}" ${k === b.yer ? 'selected' : ''}>${a}</option>`).join('')}</optgroup>`).join('')}</select></label><div class="kys" id="kYs"></div><label class="al1 kdhd" id="kHdL" ${dav(b) ? '' : 'hidden'}><span>Hangi davetiyelerde görünsün?</span><select id="kHd"><option value="">Hepsinde</option><optgroup label="Türe göre">${D0.KAT.filter(k => D0.HEP.some(d => d.c === k.id || d.c2 === k.id)).map(k => `<option value="k:${k.id}" ${b.hd === 'k:' + k.id ? 'selected' : ''}>${K(k.ad)}</option>`).join('')}</optgroup><optgroup label="Tek davetiye">${D0.HEP.map(d => `<option value="u:${d.u}" ${b.hd === 'u:' + d.u ? 'selected' : ''}>${K(d.n)}</option>`).join('')}</optgroup></select></label></div>
  <div class="kda"><button type="button" data-kgor>Görsel ekle</button><details class="kdh"><summary>Site bilgisi ekle</summary><div>${HAZIR.map((h, i) => `<button type="button" data-kh="${i}">${h[0]}</button>`).join('')}</div></details><button type="button" data-korn aria-pressed="${!!orn}">Örnek sayılarla dene</button></div>
  <div class="kde1"><textarea id="kKod" spellcheck="false" aria-label="Kod"></textarea></div><p class="kdx" id="kHt" role="alert" hidden></p><p class="kdn1">Yalnızca kaynağını bildiğiniz kodu ekleyin. Buradaki kod sitenizde tam yetkiyle çalışır.</p><div id="kAy"></div></div>
  <div class="kdo"><div class="kdt" role="group" aria-label="Önizleme boyutu"><button type="button" data-kgen="tel">Telefon</button><button type="button" data-kgen="pc">Bilgisayar</button><select id="kSf" aria-label="Önizlenen sayfa">${SAYFA.map(([k, a]) => `<option value="${k}" ${k === sf ? 'selected' : ''}>${a}</option>`).join('')}</select><button type="button" class="kyn" data-kyen>Yenile</button></div><div class="kdp" id="kPr"><iframe title="Önizleme" src="${adr()}"></iframe></div></div></div><input type="file" id="kDos" accept="image/png,image/jpeg,image/webp,image/gif" hidden>`;
  cer = k0.querySelector('iframe'); dugmeler(); genislik(); ayarlar(); yerYaz(); const t = k0.querySelector('#kKod'); t.value = b.kod; scrollTo(0, 0);
  try { await editorYukle(); } catch (h) { P.toast(h.message); t.oninput = () => { b.kod = t.value; degisti(); }; return; }
  if (!t.isConnected || !D || D.b !== b) return; if (t.value !== b.kod) b.kod = t.value;
  cm = window.CodeMirror.fromTextArea(t, { mode: 'dvliquid', lineNumbers: true, lineWrapping: true, matchBrackets: true, autoCloseBrackets: true, autoCloseTags: true, tabSize: 2, indentUnit: 2, viewportMargin: 40, placeholder: 'Kodunuzu buraya yapıştırın', extraKeys: { Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('  '), 'Shift-Tab': c => c.indentSelection('subtract'), Esc: c => c.getInputField().blur() } });
  cm.on('change', () => { b.kod = cm.getValue(); degisti(); }); if (D.yeni && matchMedia('(hover:hover)').matches && !b.kod) cm.focus();
}
function dugmeler() { const x = k0.querySelector('#kDg'); if (!x) return; const b = D.b, c = D.yeni || kirliMi(); x.innerHTML = `<span class="gnt">${b.ac ? (kirliMi() ? 'Yayında, değişiklikler henüz yayınlanmadı' : 'Yayında') : D.yeni ? 'Yeni bölüm' : 'Yayında değil'}</span>${b.ac ? '<button type="button" class="btn l" data-kkay="0">Yayından kaldır</button>' : `<button type="button" class="btn l" data-kkay="0" ${c ? '' : 'disabled'}>Taslak kaydet</button>`}<button type="button" class="btn w" data-kkay="1" ${b.ac && !c ? 'disabled' : ''}>${b.ac ? 'Değişikliği yayınla' : 'Yayınla'}</button>`; }
let dz = ''; function degisti() { const y = [kirliMi(), D.b.ac].join(); if (y !== dz) { dz = y; dugmeler(); } taslak(); clearTimeout(zm); zm = setTimeout(() => { ayarlar(); gonder(); }, 550); }

/* ---- yer seçme: önizlemede dokunulan yere konur, oklarla bir adım kayar ---- */
const adr = () => `../${sf ? sf + '/' : ''}?kodon=1&y=${Date.now()}`;
function yerYaz() {
  const e = k0 && k0.querySelector('#kYs'); if (!e || !D) return; const b = D.b, s = b.yer === 'sec'; k0.querySelector('.kdp').classList.toggle('scl', !!sec); k0.querySelector('#kHdL').hidden = !dav(b);
  e.innerHTML = `<button type="button" class="btn ${s && b.hedef && !sec ? 'l' : 'w'}" data-ksec>${sec ? 'Vazgeç' : s && b.hedef ? 'Yerini değiştir' : 'Yerini önizlemede seç'}</button>` + (sec ? '<p>Önizlemede istediğiniz yere dokunun. Kırmızı çizgi, kodun geleceği yeri gösterir.</p>' : s && b.hedef ? `<p><b>${K(yerY(b))}</b></p><span class="kok"><button type="button" data-kkay1="-1" aria-label="Bir adım yukarı">${P.I.yk}</button><button type="button" data-kkay1="1" aria-label="Bir adım aşağı">${P.I.as}</button></span>` : '<p>İstediğiniz yere dokunarak koyun. Davetiye sayfasına koymak için önizlemede önce bir davetiyeyi açın.</p>');
}
function secMod(a) { if (a && !hazir) return P.toast('Önizleme açılıyor, bir saniye.'); sec = a; yerYaz(); cer.contentWindow.postMessage({ tur: 'dv-kod-sec', ac: a, o: cer.offsetWidth / cer.getBoundingClientRect().width }, location.origin); if (a && matchMedia('(max-width:1100px)').matches) k0.querySelector('.kdo').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function yerGeldi(d) {
  sec = 0; if (!d.hedef) return yerYaz(); const b = D.b, dv = d.dv ? 1 : 0; if (dv !== (b.dv || 0)) b.hd = ''; Object.assign(b, { yer: 'sec', hedef: d.hedef, yon: d.yon ? 1 : 0, et: d.et || '', dv, sf: d.sf || '' }); k0.querySelector('#kYer').value = 'sec'; k0.querySelector('#kHd').value = b.hd || ''; yerYaz(); sonYer = yerI(b); degisti(); clearTimeout(zm); gonder();
}

/* ---- önizleme ---- */
const js = k => /<script|\{%-?\s*javascript/i.test(k); let sonKod = '', sonYer = ''; const yerI = b => b.yer + (b.hd || '') + (b.yer === 'sec' ? b.hedef + b.yon : '');
let sonDav = false; function gonder(git) {
  if (!cer || !cer.isConnected || !hazir || !D) return; const b = D.b; if (sonKod !== b.kod && sonKod && (js(b.kod) || js(sonKod))) { yenile(); return; } // aynı kod ikinci kez çalışınca çakışmasın diye sayfa baştan açılır
  if (sonDav && !dav(b) && b.yer !== 'sec') { yenile(); return; } if (sonYer !== yerI(b)) git = 1; sonDav = dav(b); sonKod = b.kod; sonYer = yerI(b); hataJ = ''; const Y = L.filter(x => x.ac || x.id === b.id).map(x => x.id === b.id ? b : x); if (!L.some(x => x.id === b.id)) Y.push(b);
  cer.contentWindow.postMessage({ tur: 'dv-kod', liste: Y.map(({ id, yer, kod, ay, hd, hedef, yon, dv, sf }) => ({ id, yer, kod, ay, hd, hedef, yon, dv, sf })), sec: b.id, git: !!git, sim: simN }, location.origin);
}
const ornYolla = () => { if (hazir && cer) cer.contentWindow.postMessage({ tur: 'dv-kod-ornek', ac: orn }, location.origin); };
function yenile() { if (!cer) return; hazir = false; sonKod = ''; sonYer = ''; sonDav = false; hataJ = ''; if (sec) { sec = 0; yerYaz(); } cer.src = adr(); }
const trk = m => m.replace(/, file:[^,]*/, '').replace(/, line:(\d+), col:(\d+)/, ' (satır $1)').replace(/^tag (\{%.*?%\}) not closed/, '$1 etiketi kapatılmamış').replace(/^output (.*?) not closed/, '$1 kapatılmamış').replace(/^tag "(.*?)" not found/, '{% $1 %} etiketi tanınmıyor').replace(/^tag (.*?) not closed/, '$1 etiketi kapatılmamış').replace(/^unexpected token/, 'beklenmeyen ifade:');
function hataYaz() { const p = k0 && k0.querySelector('#kHt'); if (!p) return; const m = hataL ? 'Kodda hata var: ' + trk(hataL) : hataJ ? 'JavaScript hatası: ' + hataJ : eksik.length ? `Bu kod Shopify temanızdaki şu dosyaları istiyor, burada olmadıkları için o kısımlar boş kalır: ${eksik.join(', ')}` : ''; p.hidden = !m; p.textContent = m; p.classList.toggle('uy', !hataL && !hataJ); }
addEventListener('message', e => { if (e.origin !== location.origin || !cer || e.source !== cer.contentWindow || !e.data) return; const d = e.data; if (d.tur === 'dv-kod-hazir') { hazir = true; sonKod = ''; ornYolla(); gonder(1); } else if (d.tur === 'dv-kod-sim') simN = d.u; else if (d.tur === 'dv-kod-yer' && D) yerGeldi(d); else if (d.tur === 'dv-kod-hata' && D && d.id === D.b.id) { hataL = d.m || ''; eksik = d.eksik || []; hataYaz(); } else if (d.tur === 'dv-kod-js') { hataJ = d.m || ''; hataYaz(); } });
function genislik() { const p = k0 && k0.querySelector('#kPr'); if (!p || !cer) return; const w = p.clientWidth, h = p.clientHeight, g = gen === 'pc' ? 1366 : Math.min(390, Math.max(320, w)), s = Math.min(1, w / g); cer.style.width = g + 'px'; cer.style.height = h / s + 'px'; cer.style.transform = `translateX(${Math.max(0, (w - g * s) / 2)}px) scale(${s})`; k0.querySelectorAll('[data-kgen]').forEach(b => b.setAttribute('aria-pressed', b.dataset.kgen === gen)); }
addEventListener('resize', genislik);

/* ---- koddaki {% schema %} ayarları ---- */
const semaOku = k => { const m = /\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/.exec(k); if (!m) return null; try { return JSON.parse(m[1]); } catch (e) { return null; } };
const et = (l, y) => { if (l && typeof l === 'object') l = l.tr || l.en || Object.values(l)[0]; l = String(l || ''); return !l || /^t:/.test(l) ? String(y || '').replace(/_/g, ' ') : l; };
function ayarlar() {
  const kt = k0 && k0.querySelector('#kAy'); if (!kt || !D) return; const S = semaOku(D.b.kod), l = S && Array.isArray(S.settings) ? S.settings.filter(x => x && x.type) : [], s = JSON.stringify(l); if (s === semaS) return; semaS = s; if (!l.length) { kt.innerHTML = ''; return; }
  const on = ((S.presets || [])[0] || {}).settings || {}, v = x => D.b.ay[x.id] !== undefined ? D.b.ay[x.id] : on[x.id] !== undefined ? on[x.id] : x.default ?? '', al = x => {
    const a = K(et(x.label, x.id)), i = `data-ks="${K(x.id)}"`, d = v(x), bl = x.info ? `<small class="kin">${K(et(x.info))}</small>` : '';
    if (x.type === 'header') return `<h4>${K(et(x.content))}</h4>`; if (x.type === 'paragraph') return `<p class="ack">${K(et(x.content))}</p>`; if (!x.id) return '';
    if (x.type === 'checkbox') return `<div><label class="anh"><input type="checkbox" ${i} ${d ? 'checked' : ''}><i></i><span>${a}</span></label>${bl}</div>`;
    if (/^(select|radio)$/.test(x.type)) return `<label class="al1"><span>${a}</span><select ${i}>${(x.options || []).map(o => `<option value="${K(o.value)}" ${String(o.value) === String(d) ? 'selected' : ''}>${K(et(o.label, o.value))}</option>`).join('')}</select>${bl}</label>`;
    if (x.type === 'range') return `<label class="al1"><span>${a} <b data-kr>${K(d)}${K(x.unit || '')}</b></span><input type="range" ${i} data-n data-u="${K(x.unit || '')}" min="${+x.min || 0}" max="${+x.max || 100}" step="${+x.step || 1}" value="${K(d)}">${bl}</label>`;
    if (x.type === 'number') return `<label class="al1"><span>${a}</span><input type="number" ${i} data-n value="${K(d)}">${bl}</label>`;
    if (/^color/.test(x.type)) return `<label class="al1 krn"><span>${a}</span><input type="color" data-kc value="${/^#[0-9a-f]{6}$/i.test(d) ? d : '#5e1224'}" aria-label="${a} rengi"><input ${i} value="${K(d)}" maxlength="80">${bl}</label>`;
    if (x.type === 'image_picker') return `<div class="al1 kgs"><span>${a}</span><div>${d ? `<img src="${K(d)}" alt="">` : ''}<button type="button" class="btn l" data-kgs="${K(x.id)}">${d ? 'Değiştir' : 'Görsel seç'}</button>${d ? `<button type="button" class="ksl" data-kgk="${K(x.id)}">Kaldır</button>` : ''}</div>${bl}</div>`;
    return `<label class="al1"><span>${a}</span>${/textarea|richtext|html|liquid/.test(x.type) ? `<textarea ${i} maxlength="6000">${K(d)}</textarea>` : `<input ${i} value="${K(d)}" maxlength="2000">`}${bl}</label>`;
  };
  kt.innerHTML = `<section class="kt2 kay"><h2>Bölüm ayarları</h2>${l.map(al).join('')}</section>`;
}

/* ---- görsel ---- */
async function gorselHazirla(f) {
  if (f.size > 4e7) throw new Error('Görsel çok büyük, 40 MB altı seçin.'); const oku = b => new Promise((ok, er) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => er(new Error('Görsel okunamadı.')); r.readAsDataURL(b); }), SN = 880000;
  if (f.type === 'image/gif') { const d = await oku(f); if (d.length > SN) throw new Error('GIF en fazla 650 KB olabilir.'); return d; } if (f.size < 640000 && /webp|jpeg|png/.test(f.type)) { const d = await oku(f); if (d.length < SN) return d; }
  const r = await new Promise((ok, er) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => er(new Error('Görsel açılamadı. JPG, PNG veya WebP seçin.')); i.src = u; });
  for (const en of [2400, 2000, 1600, 1200, 900]) { const o = Math.min(1, en / Math.max(r.naturalWidth, r.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(r.naturalWidth * o); c.height = Math.round(r.naturalHeight * o); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(r, 0, 0, c.width, c.height); for (const q of en > 1200 ? [.92, .86, .8] : [.86, .76, .64]) { let d = c.toDataURL('image/webp', q); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', q); if (d.length < SN) return d; } } throw new Error('Görsel küçültülemedi.');
}
async function gorselYukle(f, dg) { const h = dosyaHedef; P.toast('Görsel yükleniyor…'); if (dg) dg.disabled = true; try { const r = await P.ist({ islem: 'gorsel', v: await gorselHazirla(f) }); if (!D) return; if (h) { D.b.ay[h] = r.url; semaS = ''; ayarlar(); degisti(); } else araya(`<img src="${r.url}" alt="${K(f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '))}" style="max-width:100%;height:auto">\n`); P.toast('Görsel eklendi'); } catch (x) { P.toast(x.message); } if (dg && dg.isConnected) dg.disabled = false; }
function araya(m) { if (cm) { cm.replaceSelection(m); cm.focus(); } else { const t = k0.querySelector('#kKod'); t.setRangeText(m, t.selectionStart, t.selectionEnd, 'end'); D.b.kod = t.value; degisti(); } }

/* ---- olaylar ---- */
const isle = async (b, f) => { b.disabled = true; try { await f(); } catch (h) { P.toast(h.message); if (b.isConnected) b.disabled = false; } };
function olaylar() {
  k0.addEventListener('click', e => {
    const q = s => e.target.closest(s), sat = q('.kdb'), i = sat ? L.findIndex(x => x.id === sat.dataset.id) : -1; let b;
    if (q('[data-kyeni]')) return ac(); if (q('[data-kac]')) return ac(L[i]);
    if ((b = q('[data-kyk]')) || (b = q('[data-kas]'))) { const y = kopya(L), j = i + (b.hasAttribute('data-kyk') ? -1 : 1); if (j < 0 || j >= y.length) return; [y[i], y[j]] = [y[j], y[i]]; return isle(b, async () => { await sakla(y, 'Sıra değişti'); liste(); }); }
    if (b = q('[data-ksil]')) { if (!P.emin(b)) return; return isle(b, async () => { await sakla(L.filter((x, n) => n !== i), 'Bölüm silindi'); liste(); }); }
    if (b = q('[data-kger]')) { if (!P.emin(b)) return; return isle(b, async () => { const r = await P.ist({ islem: 'kod-eski', t: +b.dataset.kger }); await sakla(r.liste, 'Eski kayda dönüldü'); liste(); }); }
    if (!D) return; if (b = q('[data-kgeri]')) { if (kirliMi()) { if (b.dataset.e !== '1') { b.dataset.e = '1'; b.querySelector('span').textContent = 'Kaydetmeden çıkılsın mı?'; setTimeout(() => { if (b.isConnected) { b.dataset.e = ''; b.querySelector('span').textContent = 'Bölümler'; } }, 4000); return; } } D = null; taslak(); return liste(); }
    if (b = q('[data-kkay]')) {
      const y = +b.dataset.kkay; if (!D.b.kod.trim()) return P.toast('Önce kodu yapıştırın.'); if (y && hataL) { P.toast('Kodda hata var, önce onu düzeltin.'); return; } if (!D.b.ad.trim()) { D.b.ad = 'Bölüm ' + (L.length + 1); k0.querySelector('#kAd').value = D.b.ad; }
      return isle(b, async () => { const n = { ...kopya(D.b), ac: y }, Y = kopya(L), j = Y.findIndex(x => x.id === n.id); j < 0 ? Y.push(n) : Y[j] = n; const eski = D.b.ac; await sakla(Y, y ? 'Yayında, sitede görünüyor' : eski ? 'Yayından kaldırıldı' : 'Taslak kaydedildi'); D.b.ac = y; D.yeni = 0; D.ilk = imza(n); dz = ''; dugmeler(); taslak(); });
    }
    if (b = q('[data-korn]')) { orn = orn ? 0 : 1; b.setAttribute('aria-pressed', !!orn); ornYolla(); return; } if (q('[data-ksec]')) return secMod(sec ? 0 : 1); if (b = q('[data-kkay1]')) return cer.contentWindow.postMessage({ tur: 'dv-kod-kay', id: D.b.id, y: +b.dataset.kkay1 }, location.origin);
    if (q('[data-kgor]')) { dosyaHedef = null; return k0.querySelector('#kDos').click(); } if (b = q('[data-kgs]')) { dosyaHedef = b.dataset.kgs; return k0.querySelector('#kDos').click(); } if (b = q('[data-kgk]')) { D.b.ay[b.dataset.kgk] = ''; semaS = ''; ayarlar(); return degisti(); }
    if (b = q('[data-kh]')) { b.closest('details').open = false; return araya(HAZIR[b.dataset.kh][1]); } if (b = q('[data-kgen]')) { gen = b.dataset.kgen; genislik(); setTimeout(() => gonder(1), 350); return; } if (q('[data-kyen]')) return yenile();
  });
  document.addEventListener('click', e => { const d = k0 && k0.querySelector('.kdh[open]'); if (d && !d.contains(e.target)) d.open = false; });
  k0.addEventListener('change', e => { const t = e.target; if (t.id === 'kDos') { const f = t.files[0]; t.value = ''; if (f) gorselYukle(f, k0.querySelector('[data-kgor]')); } else if (t.matches('[data-kyy]')) { const y = kopya(L), b = y.find(x => x.id === t.closest('.kdb').dataset.id); b.ac = t.checked ? 1 : 0; t.disabled = true; sakla(y, b.ac ? 'Yayında, sitede görünüyor' : 'Yayından kaldırıldı').catch(h => P.toast(h.message)).then(liste); } });
  k0.addEventListener('input', e => { const t = e.target; if (!D) return; if (t.id === 'kAd') D.b.ad = t.value; else if (t.id === 'kSf') { sf = t.value; return yenile(); } else if (t.id === 'kYer') { const h = D.b.hedef; if (t.value === 'sec' && !h) { t.value = D.b.yer; return secMod(1); } D.b.yer = t.value; if (t.value !== 'sec' && sf) { sf = ''; k0.querySelector('#kSf').value = ''; yerYaz(); degisti(); return yenile(); } yerYaz(); } else if (t.id === 'kHd') D.b.hd = t.value; else if (t.matches('[data-kc]')) { const i = t.nextElementSibling; i.value = t.value; D.b.ay[i.dataset.ks] = t.value; } else if (t.dataset.ks) { D.b.ay[t.dataset.ks] = t.type === 'checkbox' ? t.checked : t.hasAttribute('data-n') ? +t.value : t.value; const r = t.parentNode.querySelector('[data-kr]'); if (r) r.textContent = t.value + t.dataset.u; } else return; degisti(); });
}
window.DVKODP = async (el, api) => { if (!el || el.dataset.kd) return; el.dataset.kd = 1; P = api; k0 = el; await Promise.all([cssYukle(), (async () => { const r = await P.ist({ islem: 'kod' }); L = r.liste; E = r.eski; })()]); if (!el.isConnected) return; olaylar(); dz = ''; if (D) { const v = L.find(x => x.id === D.b.id); if (v) { D.b.ac = v.ac; D.yeni = 0; } await duzenle(); P.kirli(true); P.toast('Yarım kalan bölümünüz açıldı'); } else liste(); };
})();
