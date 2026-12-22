// Eventos de analítica. Empuja a dataLayer (GTM/GA4) si existe; en desarrollo, loguea.
type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export function track(evento: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: evento, ...params });
  if (process.env.NODE_ENV !== "production") console.debug("[track]", evento, params);
}
