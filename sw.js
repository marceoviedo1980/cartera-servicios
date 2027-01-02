const CACHE_NAME = "cartera-servicios-v14-online-only";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("cartera-servicios-"))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

const OFFLINE_HTML = `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sin conexión a internet</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 20px;
      background: #eef4fb;
      color: #172033;
      font-family: Arial, Helvetica, sans-serif;
      box-sizing: border-box;
    }
    .card {
      max-width: 420px;
      width: 100%;
      padding: 28px 24px;
      background: #ffffff;
      border: 1px solid #d7e2ef;
      border-radius: 10px;
      box-shadow: 0 14px 36px rgba(22, 62, 104, 0.12);
      text-align: center;
    }
    h1 { margin: 0 0 10px; font-size: 22px; color: #0e4f91; }
    p { margin: 0 0 18px; color: #60708a; font-size: 15px; line-height: 1.5; }
    button {
      padding: 12px 22px;
      border: 0;
      border-radius: 8px;
      background: #1668b7;
      color: #ffffff;
      font-size: 15px;
      font-weight: 800;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <main class="card">
    <h1>Sin conexión a internet</h1>
    <p>Esta aplicación requiere conexión a internet para funcionar. Conéctate a una red e inténtalo nuevamente.</p>
    <button type="button" onclick="location.reload()">Reintentar</button>
  </main>
</body>
</html>`;

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request.url, { cache: "no-store" }).catch(
        () =>
          new Response(OFFLINE_HTML, {
            status: 503,
            statusText: "Service Unavailable",
            headers: { "Content-Type": "text/html; charset=utf-8" }
          })
      )
    );
    return;
  }

  event.respondWith(
    fetch(event.request.url, { cache: "no-store" }).catch(() => Response.error())
  );
});
