// Eventos de analítica. Van al panel propio (componente Medidor) y también a dataLayer, por si se suma GTM/GA4.
type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export const EVENTO_ADN = "adn:track";

export function track(evento: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: evento, ...params });
  window.dispatchEvent(new CustomEvent(EVENTO_ADN, { detail: { evento, params } }));
  if (process.env.NODE_ENV !== "production") console.debug("[track]", evento, params);
}
