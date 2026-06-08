export type PwaPlatform = "android" | "ios" | "desktop" | "unknown";

export type PwaDisplayMode = "standalone" | "browser" | "unknown";

export type PwaInstallMode = "native_prompt" | "ios_hint";

const DISMISS_KEY = "cero-fallos:pwa-install-dismissed-at";
const DISMISS_DAYS = 7;

export function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;

  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone ===
      true
  );
}

export function getPwaDisplayMode(): PwaDisplayMode {
  if (typeof window === "undefined") return "unknown";

  if (isStandaloneMode()) return "standalone";
  if (window.matchMedia("(display-mode: browser)").matches) return "browser";
  return "unknown";
}

export function getPwaPlatform(): PwaPlatform {
  if (typeof navigator === "undefined") return "unknown";

  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "android";
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  if (/Mobi|Android/i.test(ua)) return "unknown";
  return "desktop";
}

export function isIosSafari(): boolean {
  if (typeof navigator === "undefined") return false;

  const ua = navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIos && isSafari;
}

export function isInstallPromptDismissed(): boolean {
  if (typeof localStorage === "undefined") return false;

  const raw = localStorage.getItem(DISMISS_KEY);
  if (!raw) return false;

  const dismissedAt = Number.parseInt(raw, 10);
  if (!Number.isFinite(dismissedAt)) return false;

  const msElapsed = Date.now() - dismissedAt;
  return msElapsed < DISMISS_DAYS * 24 * 60 * 60 * 1000;
}

export function dismissInstallPrompt(): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(DISMISS_KEY, String(Date.now()));
}
