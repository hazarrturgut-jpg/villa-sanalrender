export const config = { matcher: '/((?!msk/|duzce/|api/).*)' };
// Ayrı alan adları -> repodaki klasör
const HOSTS = { 'msk-insaat.vercel.app': '/msk', 'arz-duzce.vercel.app': '/duzce', 'truetime-northgarden.vercel.app': '/northgarden', 'anilkaya-mimarlik.vercel.app': '/kose', 'zerayapi-rezidans.vercel.app': '/ikiblok', 'hira-life.vercel.app': '/hiralife', 'hiralife.vercel.app': '/hiralife', 'renderciniz.vercel.app': '/hiralife' };
// Kendi alan adı bağlanınca alt adresler hazır çalışır: northgarden.alanadi.com, msk.alanadi.com ...
const ALT = { northgarden: '/northgarden', truetime: '/northgarden', msk: '/msk', duzce: '/duzce', arz: '/duzce', anilkaya: '/kose', zera: '/ikiblok', hiralife: '/hiralife', velora: '/velora', nabelvista: '/nabelvista', nabel: '/nabelvista', panoramavadi: '/panoramavadi', panorama: '/panoramavadi', nehirlife: '/nehirlife', nehir: '/nehirlife', nehirlifeselect: '/nehirlife', gulseren: '/gulseren', gulserensitesi: '/gulseren', vizyon: '/vizyon', pusula: '/vizyon' };
export default function middleware(request) {
  const url = new URL(request.url);
  // The Davéssa'nın kendi alan adı: kök adres doğrudan mağazayı açar, davetiyeler ve sipariş aynen çalışır, diğer projeler bu adresten görünmez
  if (/davessa/.test(url.hostname) && !url.hostname.endsWith('.vercel.app')) { if (/^\/(davessa|davetiye\d*|api)\//.test(url.pathname)) return; url.pathname = '/davessa' + url.pathname; return new Response(null, { headers: { 'x-middleware-rewrite': url.toString() } }); }
  const alt = url.hostname.split('.')[0], base = HOSTS[url.hostname] || (!url.hostname.endsWith('.vercel.app') && Object.prototype.hasOwnProperty.call(ALT, alt) ? ALT[alt] : undefined) || (/gulseren/.test(url.hostname) ? '/gulseren' : undefined);
  if (!base || url.pathname.startsWith(base + '/') || url.pathname.startsWith('/api/') || /^\/davessa\/(alt\.js|f\/|img\/)/.test(url.pathname)) return;
  url.pathname = base + (url.pathname === '/' ? '/' : url.pathname);
  return new Response(null, { headers: { 'x-middleware-rewrite': url.toString() } });
}
