self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request));
  }
});

self.addEventListener("push", event => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch (error) {
    data = {
      title: "LEVEL UP",
      body: event.data ? event.data.text() : "لديك إشعار جديد"
    };
  }

  event.waitUntil(
    self.registration.showNotification(
      data.title || "LEVEL UP STORE",
      {
        body: data.body || "لديك إشعار جديد",
        icon: "/assets/level-up-icon-192.png",
        badge: "/assets/level-up-icon-192.png",
        tag: data.tag || "levelup-admin",
        data: { url: "/admin.html" },
        vibrate: [200, 100, 200]
      }
    )
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  event.waitUntil(
    self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(clients => {
      for (const client of clients) {
        if (client.url.includes("/admin.html")) {
          return client.focus();
        }
      }

      return self.clients.openWindow("/admin.html");
    })
  );
});
