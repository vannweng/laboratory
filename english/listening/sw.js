"use strict";

const CACHE_PREFIX = "line-by-line-shell-";
const CACHE = CACHE_PREFIX + "v42";
const SHELL = [
  "./index.html",
  "./roots.html",
  "./video.html",
  "./today.mjs?v=recall-text-1",
  "./plan.mjs?v=recall-text-1",
  "./roots.mjs?v=dictionary-audio-2",
  "./word-families.mjs?v=root-origins-1",
  "./styles.css?v=dictionary-audio-2",
  "./app.js?v=recall-text-1",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./theme.js",
  "../../assets/palette.css?v=warm-2",
  "../../assets/site-header.css?v=work-intro-2",
  "../../assets/iconoven.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  url.hash = "";
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  const withinApp = request.url.startsWith(self.registration.scope);
  const isPage = request.mode === "navigate" && withinApp;
  const isAsset = SHELL.some((path) => url.href === new URL(path, self.registration.scope).href);
  if (!isPage && !isAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      return await fetch(request);
    } catch {
      const fallback = ["./roots.html", "./video.html"].find(path =>
        new URL(path, self.registration.scope).pathname === url.pathname) ?? "./index.html";
      return (await cache.match(isPage ? fallback : request)) ?? Response.error();
    }
  })());
});
