export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      console.log("Joseph AI service worker registered:", registration.scope);
    } catch (error) {
      console.error("Joseph AI service worker registration failed:", error);
    }
  });
}