export const config = { matcher: '/((?!msk/|duzce/|api/).*)' };
// Ayrı alan adları -> repodaki klasör
const HOSTS = { 'msk-insaat.vercel.app': '/msk', 'arz-duzce.vercel.app': '/duzce', 'truetime-northgarden.vercel.app': '/northgarden', 'anilkaya-mimarlik.vercel.app': '/kose', 'zerayapi-rezidans.vercel.app': '/ikiblok' };
export default function middleware(request) {
  const url = new URL(request.url);
  const base = HOSTS[url.hostname];
  if (!base || url.pathname.startsWith(base + '/') || url.pathname.startsWith('/api/') || /^\/davessa\/(alt\.js|f\/|img\/)/.test(url.pathname)) return;
  url.pathname = base + (url.pathname === '/' ? '/' : url.pathname);
  return new Response(null, { headers: { 'x-middleware-rewrite': url.toString() } });
}
