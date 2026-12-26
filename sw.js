/* MORSEL - service worker
   Deja la app completa en la Cache Storage para que abra sin red (modo avion) y
   para que el movil la pueda instalar. No toca para nada la camara ni la linterna:
   esas APIs no pasan por aqui (solo intercepta fetch GET del mismo origen).

   Al publicar: se sube VERSION (abajo) y con eso cambia el nombre del cache; el
   activate borra las versiones viejas. No hay otra cifra que tocar. */
'use strict';

/* Version: TIENE que ser la misma que la VERSION de index.html (lo comprueba el
   arnes del proyecto). De aqui sale el nombre del cache, asi que subir la
   version ya es, automaticamente, abrir un cache nuevo y barrer el viejo. */
const VERSION = '1.0.1';
const V = 'morsel-v' + VERSION;

/* La app entera es un unico HTML: si esto esta guardado, la app abre sin red. */
const REQUIRED = ['./index.html'];
/* Todo lo demas falta solo empeora el detalle (manifest e iconos): si uno de estos
   falla se avisa y el install sigue adelante. */
const OPTIONAL = ['./manifest.webmanifest', './',
                  './icons/icon-192.png', './icons/icon-512.png',
                  './icons/maskable-512.png', './icons/apple-touch-icon.png'];

/* OJO aqui con la tentacion de encadenar then: Cache.addAll() se resuelve con
   undefined, asi que un `.then(c => c.addAll(REQUIRED)).then(c => c.add(...))`
   deja el segundo `c` en undefined, peta dentro del waitUntil, el install se
   declara redundant y el worker no llega a controlar NUNCA. Con red eso no se
   nota; en modo avion sale el "No tienes conexion" del navegador. Por eso va
   en async/await, con el cache en una variable viva. */
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(REQUIRED);
    const r = await Promise.allSettled(OPTIONAL.map(u => c.add(u)));
    const rotos = [];
    r.forEach((x, i) => { if (x.status === 'rejected') rotos.push(OPTIONAL[i]); });
    if (rotos.length) console.warn('MORSEL sw: sin guardar', rotos.join(' '));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Guarda una respuesta del navegador en el cache de esta version. El clone va
   aqui, en sincronico: si se espera a caches.open() el cuerpo ya lo ha consumido
   la pagina y clone() peta. */
function save(req, res){
  if (!res || res.status !== 200 || res.type !== 'basic') return;
  let copy = null;
  try { copy = res.clone(); } catch (e){ return; }
  caches.open(V).then(c => c.put(req, copy)).catch(() => {});
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* Navegaciones: primero la red (asi una version publicada se ve), y si no hay
     red se saca el HTML del cache. ignoreSearch hace que ?source=pwa y cualquier
     ruta dentro del scope caigan en la app guardada. */
  if (req.mode === 'navigate'){
    e.respondWith(
      fetch(req).then(res => { save(req, res); return res; })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then(hit => hit || caches.match('./index.html'))
          .then(hit => hit || caches.match('./')))
    );
    return;
  }

  /* Resto de recursos: cache primero (es lo que hace que esto abra sin nada). */
  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => { save(req, res); return res; });
    })
  );
});

/* El boton ACTUALIZAR de la pestana SISTEMA manda esto. */
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
