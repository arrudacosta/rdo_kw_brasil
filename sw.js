// Service worker do formulário KW Brasil.
// Guarda os arquivos do formulário no aparelho para ele abrir mesmo sem internet.
// Com internet, sempre busca a versão mais nova primeiro.
const CACHE = 'kw-form-v3';   // mudar este nome força todos os aparelhos a trocarem os arquivos guardados
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-512-maskable.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // envios para a planilha passam direto
  if (new URL(req.url).origin !== self.location.origin) return;  // Apps Script/planilha: sempre direto
  // A página em si vem sempre da internet, sem passar pelo cache do navegador (assim a versão nova aparece na hora)
  const pagina = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  e.respondWith(
    fetch(req, pagina ? { cache: 'no-store' } : undefined)
      .then(resp => {
        if (resp.ok) { const copia = resp.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
        return resp;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
