// Guarded service worker registration wrapper.
// Never registers in dev, Lovable preview, iframes, or when ?sw=off.

const APP_SW_URLS = ["/sw.js"];

function isBlockedEnvironment(): boolean {
  if (!import.meta.env.PROD) return true;
  if (typeof window === "undefined") return true;

  try {
    if (window.self !== window.top) return true;
  } catch {
    return true;
  }

  const url = new URL(window.location.href);
  if (url.searchParams.get("sw") === "off") return true;

  const host = window.location.hostname;
  if (host.startsWith("id-preview--") || host.startsWith("preview--")) return true;
  if (host === "lovableproject.com" || host.endsWith(".lovableproject.com")) return true;
  if (host === "lovableproject-dev.com" || host.endsWith(".lovableproject-dev.com")) return true;
  if (host === "beta.lovable.dev" || host.endsWith(".beta.lovable.dev")) return true;

  return false;
}

async function unregisterAppServiceWorkers() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      regs.map(async (reg) => {
        const scriptURL = reg.active?.scriptURL ?? reg.installing?.scriptURL ?? reg.waiting?.scriptURL ?? "";
        if (APP_SW_URLS.some((u) => scriptURL.endsWith(u))) {
          await reg.unregister();
        }
      }),
    );
  } catch {
    /* ignore */
  }
}

export async function registerAppServiceWorker(): Promise<void> {
  if (isBlockedEnvironment()) {
    await unregisterAppServiceWorkers();
    return;
  }

  try {
    const { registerSW } = await import("virtual:pwa-register");
    registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        // Light periodic check for updates while the app is open.
        setInterval(() => {
          registration.update().catch(() => {});
        }, 60 * 60 * 1000);
      },
      onNeedRefresh() {
        // Auto-update: the new SW takes over on next navigation.
        // We don't prompt — `skipWaiting: true` + `clientsClaim: true` handle activation.
      },
      onOfflineReady() {
        // Offline cache is primed.
      },
    });
  } catch (err) {
    console.warn("[pwa] register failed", err);
  }
}
