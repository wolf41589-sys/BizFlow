const CACHE_NAME = "bizflow-app-v2";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./icons/bizflow.svg"
];

const APP_URL = new URL("./", self.registration.scope);

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async cache => {
            await Promise.all(
                APP_FILES.map(async file => {
                    try {
                        const url = new URL(file, APP_URL);
                        const response = await fetch(url);

                        if (response.ok) {
                            await cache.put(url, response);
                        }
                    } catch (error) {
                        console.warn("Could not cache:", file, error);
                    }
                })
            );
        })
    );

    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(cacheNames =>
            Promise.all(
                cacheNames
                    .filter(name =>
                        name.startsWith("bizflow-app-") &&
                        name !== CACHE_NAME
                    )
                    .map(name => caches.delete(name))
            )
        )
    );

    self.clients.claim();
});

self.addEventListener("fetch", event => {
    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        (async () => {
            const cache = await caches.open(CACHE_NAME);

            try {
                const response = await fetch(request);

                if (response.ok) {
                    await cache.put(request, response.clone());
                }

                return response;
            } catch (error) {
                const cached = await cache.match(request, {
                    ignoreSearch: true
                });

                if (cached) return cached;

                if (request.mode === "navigate") {
                    const offlinePage = await cache.match(
                        new URL("./index.html", APP_URL)
                    );

                    if (offlinePage) return offlinePage;
                }

                return new Response(
                    "BizFlow is currently unavailable. Check your internet connection.",
                    {
                        status: 503,
                        headers: {
                            "Content-Type": "text/plain"
                        }
                    }
                );
            }
        })()
    );
});
