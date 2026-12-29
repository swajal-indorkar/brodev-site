const SHELL_CACHE = "brodev-shell-v3";
const ASSET_CACHE = "brodev-assets-v3";

const SHELL_URLS = [
  "./",
  "./index.html",
  "./subjects.html",
  "./notes.html",
  "./pyqs.html",
  "./reels.html",
  "./styles.css",
  "./data.js",
  "./app.js",
  "./site.webmanifest",
  "./assets/logo-96.webp",
  "./assets/favicon-32.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png",
  "./assets/inter-500-normal.woff2",
  "./assets/inter-600-normal.woff2",
  "./assets/inter-700-normal.woff2",
  "./assets/inter-tight-latin-800-normal.woff2",
  "./assets/jetbrains-mono-latin-500-normal.woff2",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== SHELL_CACHE && k !== ASSET_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isExcludedPath(pathname) {
  return (
    /\.(?:mp4|webm|mp3|wav)$/i.test(pathname) ||
    pathname.includes("/tracker/") ||
    pathname.includes("/voices/") ||
    pathname.includes("/styles/") ||
    pathname.includes("/style-lab/")
  );
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("range")) return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (isExcludedPath(url.pathname)) return;

  const isShell =
    req.mode === "navigate" ||
    /\.(?:html|js|css|webmanifest)$/i.test(url.pathname);

  if (isShell) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
    );
    return;
  }

  if (/\.(?:webp|png|jpg|jpeg|woff2|otf|ttf)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const fetched = fetch(req)
          .then((res) => {
            if (res.ok) cache.put(req, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || fetched;
      })
    );
  }
});
