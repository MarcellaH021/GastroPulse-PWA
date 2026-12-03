const CACHE_ATUAL = "gastropulse-v1";
const ARQUIVOS = ["/", "/index.html", "/manifest.webmanifest"];

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CACHE_ATUAL).then((cache) => cache.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((nomes) =>
      Promise.all(nomes.filter((nome) => nome !== CACHE_ATUAL).map((nome) => caches.delete(nome)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (evento) => {
  if (evento.request.method !== "GET") return;

  const url = new URL(evento.request.url);

  // Arquivos do próprio app: tenta o cache primeiro.
  if (url.origin === self.location.origin) {
    evento.respondWith(
      caches.match(evento.request).then((salvo) =>
        salvo || fetch(evento.request).then((resposta) => {
          const copia = resposta.clone();
          caches.open(CACHE_ATUAL).then((cache) => cache.put(evento.request, copia));
          return resposta;
        }).catch(() => caches.match("/index.html"))
      )
    );
    return;
  }

  // Imagens externas: mostra o cache e atualiza quando possível.
  if (evento.request.destination === "image") {
    evento.respondWith(
      caches.open(CACHE_ATUAL).then(async (cache) => {
        const salvo = await cache.match(evento.request);
        const busca = fetch(evento.request).then((resposta) => {
          if (resposta.ok) cache.put(evento.request, resposta.clone());
          return resposta;
        });
        return salvo || busca;
      })
    );
  }
});

self.addEventListener("sync", (evento) => {
  if (evento.tag === "enviar-pedidos") {
    evento.waitUntil(self.clients.matchAll().then((clientes) =>
      clientes.forEach((cliente) => cliente.postMessage({ tipo: "SINCRONIZAR_PEDIDOS" }))
    ));
  }
});
