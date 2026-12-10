// MineBeat CRM — reçoit les notifications des tâches et des paiements et ouvre la bonne tâche au toucher.
// Aucune mise en cache : la page reste toujours la dernière version en ligne.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: "MineBeat CRM", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "MineBeat CRM", {
    body: d.body || "", tag: d.tag || undefined, renotify: !!d.tag, icon: "icon-192.png", badge: "icon-192.png", data: { url: d.url || "/" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/", self.location.origin);
  const tache = url.searchParams.get("tache"), paiement = url.searchParams.get("paiement");
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) {
      if (new URL(w.url).origin === self.location.origin) { await w.focus(); if (tache) w.postMessage({ tache }); if (paiement) w.postMessage({ paiement }); return; }
    }
    await self.clients.openWindow(url.href);
  })());
});
