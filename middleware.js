// msk-insaat.vercel.app → /msk/ klasörünü kökten sun (adres çubuğu temiz kalır)
export const config = {
  matcher: [{ source: '/((?!msk/).*)', has: [{ type: 'host', value: 'msk-insaat.vercel.app' }] }],
};
export default function middleware(request) {
  const url = new URL(request.url);
  if (url.hostname !== 'msk-insaat.vercel.app' || url.pathname.startsWith('/msk/')) return;
  url.pathname = '/msk' + (url.pathname === '/' ? '/' : url.pathname);
  return new Response(null, { headers: { 'x-middleware-rewrite': url.toString() } });
}
