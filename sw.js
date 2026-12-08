/* Service Worker - Bíblia Sagrada PWA (eumelazadev / elafullstack)
   Cache dos recursos essenciais para uso offline. */

var CACHE_NAME = 'biblia-elafullstack-20261208200500';

var RECURSOS_ESSENCIAIS = [
  './',
  './index.html',
  './manifest.json',
  './icon-biblia.jpg',
  './data/acf.json',
  './data/kja.json',
  './data/nvi.json'
];

self.addEventListener('install', function (evento) {
  evento.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return Promise.all(RECURSOS_ESSENCIAIS.map(function (url) {
          return cache.add(url).catch(function () { /* recurso ausente: ignora */ });
        }));
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', function (evento) {
  evento.waitUntil(
    caches.keys()
      .then(function (chaves) {
        return Promise.all(
          chaves
            .filter(function (chave) { return chave !== CACHE_NAME; })
            .map(function (chave) { return caches.delete(chave); })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', function (evento) {
  var requisicao = evento.request;
  if (requisicao.method !== 'GET') { return; }

  var url = new URL(requisicao.url);
  if (url.origin !== self.location.origin) { return; }

  var ehJson = url.pathname.indexOf('.json') !== -1;
  var ehHtmlOuNavegacao = requisicao.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/');

  if (ehJson || ehHtmlOuNavegacao) {
    evento.respondWith(
      fetch(requisicao)
        .then(function (resposta) {
          if (resposta && resposta.ok) {
            var copia = resposta.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(requisicao, copia);
            });
          }
          return resposta;
        })
        .catch(function () {
          return caches.match(requisicao, { ignoreSearch: true }).then(function (cachedo) {
            if (cachedo) { return cachedo; }
            if (requisicao.mode === 'navigate') {
              return caches.match('./index.html');
            }
            return undefined;
          });
        })
    );
    return;
  }

  evento.respondWith(
    caches.match(requisicao, { ignoreSearch: true })
      .then(function (cachedo) {
        if (cachedo) { return cachedo; }
        return fetch(requisicao)
          .then(function (resposta) {
            if (resposta && resposta.ok) {
              var copia = resposta.clone();
              caches.open(CACHE_NAME).then(function (cache) {
                cache.put(requisicao, copia);
              });
            }
            return resposta;
          });
      })
  );
});
